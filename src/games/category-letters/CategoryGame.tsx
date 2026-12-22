import { gameHidden, onGameVisibilityChange } from '../../core/input/game-visibility';
/**
 * The Category Letters table: a menu (answer language, list size, timer, rounds, bots and their
 * skill, 1–4 humans sharing the device, alliteration bonus, full alphabet), the letter die roll,
 * the timed list, hand-overs between humans, the review with verdicts, duplicates and table votes,
 * running totals and the final ranking. "Watch the AI" lets an agent fill the list.
 */
import { Bot, Dices, Play, RotateCcw, Users } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { gameLink } from '../../app/router';
import { Modal } from '../../components/Modal';
import { ShareResult } from '../../components/ShareResult';
import { encodeTable, readTable } from './invitation';
import { Rng, randomSeed } from '../../core/game-engine/random';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator } from '../../core/i18n';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { pickAnswer } from './ai-adapter';
import {
  DEFAULT_SETTINGS,
  DIE,
  ALL_LETTERS,
  LIST_SIZES,
  MAX_BOTS,
  MAX_HUMANS,
  ROUND_COUNTS,
  TIMERS,
  categoryById,
  candidates,
  ballot,
  castVote,
  confirmRound,
  currentRound,
  humanIndexes,
  humansCanVote,
  isKnown,
  isValidState,
  keyLetter,
  newGame,
  roundPoints,
  scoreRound,
  setVote,
  submitList,
  winners,
  type CLState,
  type Settings,
  type Skill,
  type Verdict,
} from './engine';
import { STRINGS } from './i18n';
import styles from './CategoryLetters.module.css';
import { CL_SOUNDS } from './sounds';

interface Saved {
  state: CLState | null;
  draft: string[];
  remainingMs: number;
  settings: Settings;
  names: string[];
}

type Stage = 'roll' | 'pass' | 'fill' | 'review';
type TableKind = 'local' | 'challenge' | 'practice';
type Mode = 'menu' | 'play' | 'watch';

const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    (s.state === null || isValidState(s.state)) &&
    Array.isArray(s.draft) &&
    s.draft.every((a) => typeof a === 'string') &&
    Number.isFinite(s.remainingMs) &&
    s.remainingMs >= 0 &&
    typeof s.settings === 'object' &&
    Array.isArray(s.names)
  );
};

export function CategoryGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (s: CLState, unlock: (id: string) => void) => void;
}) {
  const { locale } = services;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () => services.saveSlot<Saved>({ schema: 1, validate: isSaved }),
    [services],
  );
  const table = readTable(services.launchParams.table);
  const [kind, setKind] = useState<TableKind>('local');
  const [loaded, setLoaded] = useState(false);
  const [confirmStart, setConfirmStart] = useState(false);
  const startButton = useRef<HTMLButtonElement>(null);
  const cancelStart = () => {
    setConfirmStart(false);
    requestAnimationFrame(() => startButton.current?.focus());
  };
  const isolated = kind !== 'local';
  const asked = Number(services.launchParams.deal);
  const fixedSeed = Number.isInteger(asked) && asked > 0 ? asked : null;

  const [mode, setMode] = useState<Mode>(services.launchParams.mode === 'watch' ? 'watch' : 'menu');
  const [settings, setSettings] = useState<Settings>({
    ...DEFAULT_SETTINGS,
    lang: locale === 'es' ? 'es' : 'en',
  });
  const [names, setNames] = useState<string[]>([]);
  const [resume, setResume] = useState<Saved | null>(null);
  const [state, setStateRaw] = useState<CLState | null>(null);
  const [stage, setStage] = useState<Stage>('roll');
  const [draft, setDraft] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(0);
  const clock = useRef({ left: 0, since: null as number | null });
  const pendingFill = useRef<Saved | null>(null);
  const timeLeft = () => {
    const { left, since } = clock.current;
    return Math.max(0, left - (since === null ? 0 : Math.max(0, Date.now() - since)));
  };
  const [rolling, setRolling] = useState('');
  const stateRef = useRef<CLState | null>(null);
  const draftRef = useLatest(draft);
  const stageRef = useRef<Stage>('roll');
  const setState = (s: CLState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };
  const go = (st: Stage) => {
    if (st === 'roll') setRolling('');
    stageRef.current = st;
    setStage(st);
  };

  useEffect(() => {
    let cancelled = false;
    void slot.load().then((d) => {
      if (cancelled) return;
      setLoaded(true);
      if (!d) return;
      setSettings(d.settings);
      setNames(d.names);
      if (d.state && d.state.phase !== 'done') setResume(d);
    });
    return () => {
      cancelled = true;
    };
  }, [slot]);

  const humanName = (i: number) =>
    names[i] ||
    (i === 0 && services.profileName ? services.profileName : t('menu.player', { n: i + 1 }));

  const persist = (s: CLState | null, d: string[], remainingMs: number) => {
    if (mode !== 'play' || isolated) return;
    void slot.save({ state: s, draft: d, remainingMs, settings, names });
  };

  const beginFill = (s: CLState) => {
    const saved = pendingFill.current;
    pendingFill.current = null;
    const maximum = s.settings.seconds * 1000;
    const remainingMs = saved?.remainingMs ? Math.min(saved.remainingMs, maximum) : maximum;
    const round = currentRound(s);
    const who = humanIndexes(s)[s.filler]!;
    setDraft(round.answers[who]!.map((a, i) => saved?.draft[i] ?? a));
    clock.current = { left: remainingMs, since: gameHidden() ? null : Date.now() };
    setRemaining(remainingMs);
    go('fill');
  };

  const afterRoll = (s: CLState, m: Mode) => {
    if (humanIndexes(s).length > 1 && m === 'play') go('pass');
    else beginFill(s);
  };

  // The roll owns one cancellable timer. Never start a list in the background.
  useEffect(() => {
    if (!state || stage !== 'roll' || state.phase !== 'fill' || mode === 'menu') return;
    const letter = currentRound(state).letter;
    const pool = state.settings.allLetters
      ? ALL_LETTERS[state.settings.lang]
      : DIE[state.settings.lang];
    const rng = new Rng(state.seed ^ state.rounds.length);
    servicesRef.current.playSound(CL_SOUNDS.roll);
    const reduced = services.reducedMotion;
    let tick = 0;
    const id = window.setInterval(
      () => {
        if (gameHidden() || stateRef.current !== state || stageRef.current !== 'roll') return;
        tick++;
        if (!reduced && tick < 14) setRolling(rng.pick([...pool]));
        if (!reduced && tick === 14) {
          setRolling(letter);
          servicesRef.current.playSound(CL_SOUNDS.land);
        }
        if (tick >= (reduced ? 6 : 24)) {
          window.clearInterval(id);
          afterRoll(state, mode);
        }
      },
      reduced ? 100 : 90,
    );
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, stage, mode]);

  const start = (m: Mode, choice: TableKind = 'local') => {
    const invitation = choice === 'challenge' ? table : null;
    setConfirmStart(false);
    setKind(choice);
    pendingFill.current = null;
    const config = invitation?.settings ?? settings;
    const humans = m === 'watch' ? 1 : config.humans;
    const s = newGame(
      { ...config, humans },
      invitation?.seed ?? fixedSeed ?? randomSeed() >>> 0,
      m === 'watch' ? ['AI'] : Array.from({ length: humans }, (_, i) => humanName(i)),
      invitation?.version ?? (fixedSeed !== null ? 1 : 5),
    );
    setState(s);
    setMode(m);
    if (m === 'play' && choice === 'local') {
      setResume(null);
      void slot.save({ state: s, draft: [], remainingMs: 0, settings, names });
    }
    go('roll');
  };

  useEffect(() => {
    if (mode === 'watch' && !state) {
      const id = window.setTimeout(() => start('watch'), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const handIn = () => {
    const s = stateRef.current;
    if (!s || stageRef.current !== 'fill') return;
    const next = submitList(s, draftRef.current);
    setState(next);
    servicesRef.current.playSound(CL_SOUNDS.stop);
    persist(next, [], 0);
    if (next.phase === 'review') go('review');
    else go('pass');
  };

  // Save the current draft on a tab switch or navigation, even before the
  // typing debounce. Only charge time spent with the list visible.
  useEffect(() => {
    if (stage !== 'fill' || !state) return;
    const checkpoint = () => {
      if (stateRef.current === state && stageRef.current === 'fill')
        persist(state, draftRef.current, Math.max(1, timeLeft()));
    };
    const visibility = () => {
      if (gameHidden()) {
        clock.current = { left: timeLeft(), since: null };
        setRemaining(clock.current.left);
        checkpoint();
      } else clock.current.since ??= Date.now();
    };
    let lastTick = -1;
    const id = window.setInterval(() => {
      if (gameHidden() || clock.current.since === null || stateRef.current !== state) return;
      const ms = timeLeft();
      setRemaining(ms);
      const left = Math.ceil(ms / 1000);
      if (left <= 10 && left > 0 && left !== lastTick) {
        lastTick = left;
        servicesRef.current.playSound(CL_SOUNDS.tick);
      }
      if (ms <= 0) {
        window.clearInterval(id);
        servicesRef.current.playSound(CL_SOUNDS.buzzer);
        handIn();
      }
    }, 200);
    const unsubscribeVisibility = onGameVisibilityChange(visibility);
    window.addEventListener('pagehide', checkpoint);
    return () => {
      window.clearInterval(id);
      unsubscribeVisibility();
      window.removeEventListener('pagehide', checkpoint);
      checkpoint();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, state, mode, isolated]);

  useEffect(() => {
    if (stage !== 'fill' || mode !== 'play' || isolated || !state) return;
    const id = window.setTimeout(() => {
      if (stageRef.current === 'fill' && stateRef.current === state)
        persist(state, draft, Math.max(1, timeLeft()));
    }, 400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, mode, stage, state, isolated]);

  // Watch the AI fill its list, one answer at a time.
  useEffect(() => {
    if (mode !== 'watch' || stage !== 'fill' || !state) return;
    const rng = new Rng(state.seed + state.rounds.length * 101);
    let i = 0;
    const id = window.setInterval(() => {
      const s = stateRef.current;
      if (gameHidden() || s !== state || stageRef.current !== 'fill') return;
      if (i >= currentRound(s).categories.length) {
        window.clearInterval(id);
        handIn();
        return;
      }
      const a = pickAnswer({ ...s, cursor: i }, rng, true);
      const idx = i;
      setDraft((d) => d.map((x, j) => (j === idx ? (a === 'skip' ? '' : a.slice(2)) : x)));
      i++;
    }, 650);
    return () => {
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stage, state?.rounds.length]);

  const finishRound = () => {
    const s = stateRef.current!;
    const next = confirmRound(s);
    setState(next);
    if (next.phase === 'done') {
      const svc = servicesRef.current;
      svc.playSound(CL_SOUNDS.win);
      persist(null, [], 0);
      if (mode === 'play' && !isolated) {
        const w = winners(next);
        const humans = humanIndexes(next);
        const humanWon = w.some((i) => humans.includes(i));
        svc.recordResult({
          outcome: next.settings.bots > 0 ? (humanWon ? 'win' : 'loss') : 'complete',
          score: next.totals[0]!,
          mode: next.settings.bots > 0 ? `bots:${next.settings.skill}` : 'local',
        });
        onFinish(next, (id) => svc.unlockAchievement(id));
      }
      return;
    }
    persist(next, [], next.settings.seconds * 1000);
    go('roll');
  };

  // Watch mode moves on from the review by itself.
  useEffect(() => {
    if (mode !== 'watch' || stage !== 'review' || state?.phase !== 'review') return;
    let ticks = 0;
    const id = window.setInterval(() => {
      if (gameHidden() || ++ticks < 40) return;
      window.clearInterval(id);
      if (stateRef.current === state) finishRound();
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stage, state?.phase, state?.rounds.length]);

  const toMenu = () => {
    if (mode === 'play' && !isolated && state && state.phase !== 'done') {
      const saved = {
        state,
        draft: stage === 'fill' ? draft : [],
        remainingMs: stage === 'fill' ? Math.max(1, timeLeft()) : 0,
        settings: state.settings,
        names,
      };
      setResume(saved);
      void slot.save(saved);
    }
    setKind('local');
    go('roll');
    setMode('menu');
    setState(null);
  };

  // ---------------------------------------------------------------- menu
  if (mode === 'menu' || !state) {
    if (!loaded) return <div aria-busy="true" />;
    const set = (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      // A new configuration stays provisional while an unfinished table owns this slot.
      if (resume) return;
      void slot.save({
        state: null,
        draft: [],
        remainingMs: 0,
        settings: next,
        names,
      });
    };
    const seg = <T extends string | number>(
      key: keyof Settings,
      values: readonly T[],
      label: (v: T) => string,
    ) => (
      <div className={shared.segmented}>
        {values.map((v) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={settings[key] === v}
            onClick={() => set({ [key]: v } as Partial<Settings>)}
            data-testid={`cl-${String(key)}-${String(v)}`}
          >
            {label(v)}
          </button>
        ))}
      </div>
    );
    const stats = services.getStats();
    return (
      <div className={shared.menu} data-testid="cl-menu">
        {confirmStart && resume?.state && (
          <Modal open onClose={cancelStart} title={t('menu.keep')} closeLabel={t('menu.cancel')}>
            <p>
              {t('menu.resumeHint', {
                round: resume.state.rounds.length,
                rounds: resume.state.settings.rounds,
                letter: currentRound(resume.state).letter,
              })}{' '}
              · {t('lang.' + resume.state.settings.lang)}
            </p>
            <p>{t('menu.practiceHint')}</p>
            <div className={shared.menuActions}>
              <button
                type="button"
                className="btn btn-primary"
                data-testid="cl-practice"
                onClick={() => start('play', 'practice')}
              >
                {t('menu.practice')}
              </button>
              <button
                type="button"
                className="btn"
                data-testid="cl-replace"
                onClick={() => start('play')}
              >
                {t('menu.replace')}
              </button>
              <button type="button" className="btn" data-testid="cl-cancel" onClick={cancelStart}>
                {t('menu.cancel')}
              </button>
            </div>
          </Modal>
        )}
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('menu.subtitle')}</p>
          {services.launchParams.table !== undefined && !table && (
            <p role="alert">
              {locale === 'es'
                ? 'El enlace de la mesa no es válido o usa una versión incompatible.'
                : 'This table link is invalid or uses an unsupported version.'}
            </p>
          )}
          {table && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                data-testid="cl-invite"
                onClick={() => start('play', 'challenge')}
              >
                <Dices size={16} /> {locale === 'es' ? 'Jugar reto' : 'Play challenge'} ·{' '}
                {table.settings.lang.toUpperCase()} · {table.settings.rounds} ×{' '}
                {table.settings.size} · {table.settings.seconds} s
              </button>
              <p className="muted">
                {t('menu.humans', { n: table.settings.humans })} ·{' '}
                {t('menu.bots', { n: table.settings.bots })} ·{' '}
                {locale === 'es'
                  ? 'Sin guardar ni puntuar en el perfil'
                  : 'No save or profile score'}
              </p>
            </>
          )}
          {resume?.state && (
            <button
              type="button"
              className={`btn ${shared.resume}`}
              data-testid="cl-resume"
              onClick={() => {
                const s = resume.state!;
                setState(s);
                setSettings(s.settings);
                setNames(resume.names);
                setMode('play');
                setResume(null);
                if (s.phase === 'review') go('review');
                else {
                  pendingFill.current = resume.remainingMs > 0 ? resume : null;
                  afterRoll(s, 'play');
                }
              }}
            >
              <RotateCcw size={16} />
              <span>
                {t('menu.resume')}
                <small>
                  {t('menu.resumeHint', {
                    round: resume.state.rounds.length,
                    rounds: resume.state.settings.rounds,
                    letter: currentRound(resume.state).letter,
                  })}
                </small>
              </span>
            </button>
          )}
          <fieldset className={shared.group}>
            <legend>{t('menu.lang')}</legend>
            {seg('lang', ['en', 'es'] as const, (v) => t(`lang.${v}`))}
          </fieldset>
          <fieldset className={shared.group}>
            <legend>{t('menu.list')}</legend>
            {seg('size', LIST_SIZES, (v) => t('menu.categories', { n: v }))}
            {seg(
              'seconds',
              TIMERS,
              (v) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`,
            )}
            {seg('rounds', ROUND_COUNTS, (v) => t('menu.rounds', { n: v }))}
          </fieldset>
          <fieldset className={shared.group}>
            <legend>{t('menu.table')}</legend>
            {seg(
              'bots',
              Array.from({ length: MAX_BOTS + 1 }, (_, i) => i),
              (v) => t('menu.bots', { n: v }),
            )}
            {seg('skill', ['easy', 'normal', 'hard'] as Skill[], (v) => t(`skill.${v}`))}
            {seg(
              'humans',
              Array.from({ length: MAX_HUMANS }, (_, i) => i + 1),
              (v) => t('menu.humans', { n: v }),
            )}
            {settings.humans > 1 && (
              <div className={styles.names}>
                {Array.from({ length: settings.humans }, (_, i) => (
                  <input
                    key={i}
                    className="input"
                    value={humanName(i)}
                    maxLength={14}
                    aria-label={t('menu.player', { n: i + 1 })}
                    onChange={(e) => {
                      const next = Array.from({ length: MAX_HUMANS }, (_, j) => names[j] ?? '');
                      next[i] = e.target.value;
                      setNames(next);
                    }}
                  />
                ))}
              </div>
            )}
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={settings.alliteration}
                onChange={(e) => set({ alliteration: e.target.checked })}
                data-testid="cl-alliteration"
              />
              {t('menu.alliteration')}
            </label>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={settings.allLetters}
                onChange={(e) => set({ allLetters: e.target.checked })}
                data-testid="cl-all-letters"
              />
              {t('menu.allLetters')}
            </label>
            {settings.allLetters && settings.bots > 0 && fixedSeed === null && (
              <p className={shared.hintText}>{t('menu.leaveChoice')}</p>
            )}
            <p className={shared.hintText}>
              {stats?.played
                ? t('menu.record', {
                    wins: stats.wins,
                    played: stats.played,
                    best: stats.bestScore ?? 0,
                  })
                : t('menu.unplayed')}
            </p>
          </fieldset>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => (resume ? setConfirmStart(true) : start('play'))}
              ref={startButton}
              data-testid="cl-start"
            >
              {settings.humans > 1 ? <Users size={16} /> : <Play size={16} />} {t('menu.start')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start('watch')}
              data-testid="cl-watch"
            >
              <Bot size={16} /> {t('menu.watch')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- game
  const s = state;
  const round = currentRound(s);
  const humans = humanIndexes(s);
  const playerName = (i: number) => s.players[i]!.name;

  const die = stage === 'roll' && !services.reducedMotion ? rolling || '?' : round.letter;
  const header = (
    <div className={styles.header}>
      <div
        className={styles.die}
        aria-label={t('play.letter', { letter: die })}
        data-testid="cl-letter"
        data-rolling={stage === 'roll'}
      >
        {die}
      </div>
      <div className={styles.headInfo}>
        {isolated && <small>{t('menu.practice')}</small>}
        <span>{t('play.round', { n: s.rounds.length, of: s.settings.rounds })}</span>
        {stage === 'fill' && (
          <span
            className={styles.clock}
            data-low={remaining < 10_000}
            data-testid="cl-clock"
            role="timer"
          >
            {Math.floor(Math.ceil(remaining / 1000) / 60)}:
            {String(Math.ceil(remaining / 1000) % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      <ol className={styles.totals} data-testid="cl-totals">
        {s.players.map((p, i) => (
          <li key={i}>
            <span>{p.bot ? `🤖 ${p.name}` : p.name}</span>
            <strong>{s.totals[i]}</strong>
          </li>
        ))}
      </ol>
    </div>
  );

  if (s.phase === 'done') {
    const w = winners(s);
    const order = s.players.map((_, i) => i).sort((a, b) => s.totals[b]! - s.totals[a]!);
    return (
      <div className={styles.wrap} data-testid="cl-done">
        <div className={styles.card}>
          <h2>{t('end.title')}</h2>
          {isolated && <p>{t('menu.practiceHint')}</p>}
          <p className={styles.big} data-testid="cl-winner">
            {w.length > 1
              ? t('end.tie', { names: w.map(playerName).join(' & ') })
              : t('end.winner', { name: playerName(w[0]!) })}
          </p>
          <ol className={styles.ranking}>
            {order.map((i) => (
              <li key={i}>
                <span>{s.players[i]!.bot ? `🤖 ${playerName(i)}` : playerName(i)}</span>
                <span className="muted">
                  {s.rounds.map((_, r) => roundPoints(s, r)[i]).join(' + ')}
                </span>
                <strong>{s.totals[i]}</strong>
              </li>
            ))}
          </ol>
          {mode === 'play' && s.dealVersion !== undefined && (
            <ShareResult
              gameId="category-letters"
              locale={locale}
              title={t('title')}
              heading={s.totals.join(' · ')}
              lines={[
                s.settings.lang.toUpperCase() +
                  ' · ' +
                  s.settings.rounds +
                  ' × ' +
                  s.settings.size +
                  ' · ' +
                  s.settings.seconds +
                  ' s',
                t('menu.humans', { n: s.settings.humans }) +
                  ' · ' +
                  t('menu.bots', { n: s.settings.bots }),
              ]}
              url={gameLink('category-letters', {
                table: encodeTable(s.seed, s.settings, s.dealVersion),
              })}
            />
          )}
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start(mode === 'watch' ? 'watch' : 'play', kind)}
              data-testid="cl-again"
            >
              <Dices size={16} /> {t('end.again')}
            </button>
            <button type="button" className="btn" onClick={toMenu} data-testid="cl-menu-btn">
              {t('controls.menu')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'roll' || stage === 'pass') {
    const who = humans[s.filler] ?? 0;
    return (
      <div className={styles.wrap}>
        {header}
        {stage === 'pass' && (
          <div className={styles.card} data-testid="cl-pass">
            <h2>{t('play.turn', { name: playerName(who) })}</h2>
            <p className="muted">{t('play.pass', { name: playerName(who) })}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => beginFill(s)}
              data-testid="cl-ready"
            >
              {t('play.ready')}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'fill') {
    const who = humans[s.filler] ?? 0;
    return (
      <div className={styles.wrap} data-testid="cl-fill">
        {header}
        <p className={styles.turn}>
          {humans.length > 1
            ? t('play.turn', { name: playerName(who) })
            : t('play.instructions', { letter: round.letter })}
        </p>
        <ol className={styles.list}>
          {round.categories.map((id, i) => {
            const value = draft[i] ?? '';
            const wrong = value.trim() !== '' && keyLetter(value) !== round.letter;
            return (
              <li key={id} className={styles.item}>
                <label htmlFor={`cl-in-${i}`}>
                  <span className={styles.num}>{i + 1}.</span>{' '}
                  {categoryById(id, s.dealVersion).name[s.settings.lang]}
                </label>
                <input
                  id={`cl-in-${i}`}
                  className={`input ${wrong ? styles.wrong : ''}`}
                  value={value}
                  maxLength={40}
                  autoComplete="off"
                  spellCheck={false}
                  readOnly={mode === 'watch'}
                  placeholder={`${round.letter}…`}
                  onChange={(e) => setDraft((d) => d.map((x, j) => (j === i ? e.target.value : x)))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      document.getElementById(`cl-in-${i + 1}`)?.focus();
                    }
                  }}
                  data-testid={`cl-input-${i}`}
                />
              </li>
            );
          })}
        </ol>
        <div className={shared.controls}>
          {mode === 'play' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handIn}
              data-testid="cl-done-btn"
            >
              {t('play.done')}
            </button>
          )}
          <button type="button" className="btn" onClick={toMenu} data-testid="cl-menu-btn">
            {t('controls.menu')}
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- review
  const scored = scoreRound(s);
  const pts = roundPoints(s);
  const examples = round.categories.map((id, c) => {
    if (!humans.some((i) => scored[i]![c]!.verdict !== 'known')) return [];
    return [
      ...new Set(
        candidates(categoryById(id, s.dealVersion), s.settings.lang, round.letter)
          .filter((k) => k.key)
          .map((k) => k.name),
      ),
    ].slice(0, 3);
  });
  const saveReview = (next: CLState) => {
    setState(next);
    persist(next, [], 0);
  };
  const chip = (v: Verdict) => t(`verdict.${v}`);
  return (
    <div className={styles.wrap} data-testid="cl-review">
      {header}
      <p className={styles.turn}>{t(humans.length >= 3 ? 'review.ballotHelp' : 'review.help')}</p>
      <ol className={styles.reviewList}>
        {round.categories.map((id, c) => (
          <li key={id} className={styles.card}>
            <h3>
              {c + 1}. {categoryById(id, s.dealVersion).name[s.settings.lang]}
            </h3>
            <ul className={styles.answers}>
              {s.players.map((p, i) => {
                const answer = round.answers[i]![c]!;
                const sc = scored[i]![c]!;
                const unknown =
                  sc.verdict === 'accepted' ||
                  sc.verdict === 'rejected' ||
                  (sc.verdict === 'duplicate' &&
                    !isKnown(categoryById(id, s.dealVersion), s.settings.lang, answer));
                const canVote = unknown && mode === 'play' && humansCanVote(s, i);
                const ruling = canVote ? ballot(s, round, i, c) : null;
                const poll = humans.length >= 3 ? ruling : null;
                return (
                  <li key={i} data-verdict={sc.verdict} data-testid={`cl-answer-${i}-${c}`}>
                    <span className={styles.who}>{p.bot ? `🤖 ${p.name}` : p.name}</span>
                    <span className={styles.answer}>{answer || '—'}</span>
                    <span className={styles.chip} data-verdict={sc.verdict}>
                      {chip(sc.verdict)}
                    </span>
                    {canVote && !poll && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          saveReview(setVote(s, i, c, !ruling?.accepted));
                        }}
                        data-testid={`cl-vote-${i}-${c}`}
                      >
                        {ruling?.accepted ? t('review.reject') : t('review.accept')}
                      </button>
                    )}
                    <strong>{sc.points}</strong>
                    {poll && (
                      <div className={styles.ballots}>
                        <span aria-live="polite" data-testid={`cl-count-${i}-${c}`}>
                          {t('review.tally', { yes: poll.yes, no: poll.no })}
                        </span>
                        {poll.voters.map((j) => (
                          <div
                            key={j}
                            className={styles.ballot}
                            role="group"
                            aria-label={playerName(j) + ' · ' + answer}
                          >
                            <span>{playerName(j)}</span>
                            {[true, false].map((value) => (
                              <button
                                type="button"
                                className="btn"
                                key={String(value)}
                                data-testid={`cl-vote-${i}-${c}-${j}-${value ? 'yes' : 'no'}`}
                                aria-pressed={round.votes[[i, c, j].join(':')] === value}
                                onClick={() => saveReview(castVote(s, i, c, j, value))}
                              >
                                {t(value ? 'review.accept' : 'review.reject')}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {examples[c]!.length > 0 && (
              <details className={styles.examples} data-testid={'cl-examples-' + c}>
                <summary>{t('review.examples', { letter: round.letter })}</summary>
                <p lang={s.settings.lang}>{examples[c]!.join(' · ')}</p>
              </details>
            )}
          </li>
        ))}
      </ol>
      <div className={styles.card}>
        <p>{s.players.map((p, i) => `${p.name} +${pts[i]}`).join(' · ')}</p>
        <div className={shared.menuActions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={finishRound}
            data-testid="cl-next-round"
          >
            {s.rounds.length >= s.settings.rounds ? t('review.finish') : t('review.next')}
          </button>
          <button type="button" className="btn" onClick={toMenu} data-testid="cl-menu-btn">
            {t('controls.menu')}
          </button>
        </div>
      </div>
    </div>
  );
}
