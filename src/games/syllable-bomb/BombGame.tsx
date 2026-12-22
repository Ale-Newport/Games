import { useIntermission } from '../shared/party/Intermission';
import { Recap } from '../shared/party/Recap';
/**
 * The Syllable Bomb table: a lobby (bots, prompt difficulty), then the players around a fizzing
 * bomb showing the prompt. On your turn type a word containing it; bots think and type theirs live.
 * Hearts show lives, your bonus alphabet shows the letters still to use, and the bomb explodes when
 * its hidden fuse runs out.
 */
import { Bot, Heart, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { readOptions, useChallenge } from '../shared/arcade/Challenge';
import { Rng } from '../../core/game-engine/random';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { LoadError } from '../../components/LoadError';
import { useAsset } from '../../core/assets/useAsset';
import { createTranslator } from '../../core/i18n';
import { fold } from '../shared/semantic/semantic';
import shared from '../shared/sudoku/SudokuGame.module.css';
import styles from './Bomb.module.css';
import { botPlan } from './bots';
import { vocabularies } from './vocabulary';
import {
  BONUS_LETTERS,
  burn,
  newGame,
  playWord,
  wordProblem,
  type BombState,
  type Difficulty,
} from './engine';
import { STRINGS } from './i18n';
import { BOMB_SOUNDS } from './sounds';

interface Settings {
  bots: number;
  difficulty: Difficulty;
}

const people = [2, 3, 4, 5, 6, 7, 8];
const botCounts = [1, 2, 3, 4, 5, 6];
const levels = ['easy', 'medium', 'hard', 'mixed'] as const;
const choices = [
  {
    id: 'table',
    initial: 'v1-bots-3',
    values: [...people.map((n) => 'v1-local-' + n), ...botCounts.map((n) => 'v1-bots-' + n)],
  },
  { id: 'level', initial: 'mixed', values: [...levels] },
  { id: 'words', initial: 'en', values: ['en', 'es'] },
];

const BOT_NAMES = ['Blaze', 'Fuse', 'Spark', 'Boomer', 'Tick', 'Wick', 'Ember'];

export function BombGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (s: BombState, unlock: (id: string) => void) => void;
}) {
  const { locale } = services;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () =>
      services.saveSlot<Settings>({
        schema: 1,
        validate: (d: unknown): d is Settings =>
          typeof d === 'object' &&
          d !== null &&
          botCounts.includes((d as Settings).bots) &&
          levels.includes((d as Settings).difficulty),
      }),
    [services],
  );
  const { seedFor, invite, fixed } = useChallenge('syllable-bomb', services, choices);
  const options = readOptions(choices, services.launchParams);
  const [localSeats, setLocalSeats] = useState(() =>
    options.table!.startsWith('v1-local-') ? Number(options.table!.slice(-1)) : 0,
  );
  const [passing, setPassing] = useState(false);
  const [watch, setWatch] = useState(services.launchParams.mode === 'watch');
  const watchRef = useLatest(watch);
  const [custom, setSettings] = useState<Settings | null>(() =>
    fixed
      ? {
          bots: options.table!.startsWith('v1-bots-') ? Number(options.table!.slice(-1)) : 3,
          difficulty: options.level as Difficulty,
        }
      : null,
  );
  const settings: Settings = custom ?? { bots: 3, difficulty: 'mixed' };
  const [language, setLanguage] = useState<'en' | 'es'>(options.words === 'es' ? 'es' : 'en');
  const words = useAsset(vocabularies[language], language);
  const { all, common, prompts, spellings } = words.value ?? {};
  const display = (word: string) => spellings?.get(word) ?? word;
  const [state, setStateRaw] = useState<BombState | null>(null);
  const [typed, setTyped] = useState('');
  const [botTyping, setBotTyping] = useState('');
  const [message, setMessage] = useState('');
  const [shake, setShake] = useState(0);
  const stateRef = useRef<BombState | null>(null);
  const dict = useMemo(() => (all ? new Set(all) : null), [all]);
  const setState = (s: BombState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  const local = localSeats > 0 && !watch;
  const { paused, control, cover } = useIntermission(
    state?.status === 'playing' && !passing,
    locale,
  );
  useEffect(() => {
    let alive = true;
    void slot.load().then((d) => alive && d && setSettings((previous) => previous ?? d));
    return () => {
      alive = false;
    };
  }, [slot]);

  const start = (spectate = watchRef.current) => {
    setWatch(spectate);
    if (!fixed) void slot.save(settings);
    const seed = seedFor();
    // Separate the bot traits from the first draw so local and bot tables use
    // the same prompt and fuse sequence at the same seat count.
    const rng = new Rng((seed ^ 0x71bc309d) >>> 0);
    const bots = Array.from(
      { length: Math.max(1, Math.min(7, settings.bots + (spectate ? 1 : 0))) },
      (_, i) => ({
        name: BOT_NAMES[i]!,
        bot: true,
        skill: {
          think: 1.2 + rng.float() * 2.2,
          cps: 4 + rng.float() * 6,
          breadth: 0.25 + rng.float() * 0.7,
        },
      }),
    );
    const players = spectate
      ? bots
      : localSeats
        ? Array.from({ length: localSeats }, (_, i) => ({
            name: t('player', { n: i + 1 }),
            bot: false,
          }))
        : [{ name: services.profileName || t('you'), bot: false }, ...bots];
    setPassing(!spectate && localSeats > 0);
    setMessage('');
    setTyped('');
    setBotTyping('');
    setState(newGame(players, settings.difficulty, seed, prompts));
  };

  useEffect(() => {
    if (watch && !state && all && common) {
      const id = window.setTimeout(() => start(true), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, all, common]);

  const apply = (next: BombState) => {
    const before = stateRef.current;
    setState(next);
    const svc = servicesRef.current;
    if (next.event && next.event !== before?.event) {
      setBotTyping('');
      setTyped('');
      setMessage('');
      if (local && next.status === 'playing') setPassing(true);
      if (next.event.kind === 'boom') svc.playSound(BOMB_SOUNDS.boom);
      else svc.playSound(next.event.life ? BOMB_SOUNDS.life : BOMB_SOUNDS.word);
    }
    if (before?.status === 'playing' && next.status === 'over') {
      svc.playSound(BOMB_SOUNDS.end);
      if (!watchRef.current && !local && !fixed) {
        svc.recordResult({
          outcome: next.winner === 0 ? 'win' : 'loss',
          score: next.used.length,
          mode: `${language === 'es' ? 'es:' : ''}${next.difficulty}:${next.players.length}`,
        });
        onFinish(next, (id) => svc.unlockAchievement(id));
      }
    }
  };

  // The fuse: burns continuously while the game runs.
  useEffect(() => {
    if (passing || paused || !state || state.status !== 'playing') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      const s = stateRef.current;
      if (s && s.status === 'playing') apply(burn(s, dt, prompts));
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passing, paused, state?.status]);

  // Bots: think, then type their word letter by letter.
  const livesKey = state?.players.map((p) => p.lives).join();
  useEffect(() => {
    const s = state;
    if (paused || !s || s.status !== 'playing' || !common || !all) return;
    const holder = s.players[s.holder]!;
    if (!holder.bot) return;
    const rng = new Rng((s.turns * 7919 + s.used.length + s.holder * 31) >>> 0);
    const plan = botPlan(s, common, all, rng);
    const timers: number[] = [];
    const typeStart =
      Math.max(0.3, plan.seconds - (plan.word?.length ?? 0) / (holder.skill?.cps ?? 6)) * 1000;
    if (plan.word) {
      const w = plan.word;
      for (let i = 1; i <= w.length; i++)
        timers.push(
          window.setTimeout(
            () => setBotTyping(display(w).slice(0, i)),
            typeStart + (i * 1000) / (holder.skill?.cps ?? 6),
          ),
        );
      timers.push(
        window.setTimeout(() => {
          const cur = stateRef.current;
          if (!cur || cur.holder !== s.holder || cur.turns !== s.turns || cur.status !== 'playing')
            return;
          setBotTyping('');
          apply(playWord(cur, w, prompts));
        }, plan.seconds * 1000),
      );
    }
    return () => timers.forEach((x) => window.clearTimeout(x));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, state?.holder, state?.turns, state?.status, livesKey, common, all]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const s = stateRef.current;
    if (passing || paused || !s || !dict || s.status !== 'playing' || s.players[s.holder]!.bot)
      return;
    const answer = language === 'es' ? fold(typed, 'es') : typed;
    const p = wordProblem(s, answer, (w) => dict.has(w));
    if (p) {
      setMessage(t(`problem.${p}`, { prompt: s.prompt.toUpperCase() }));
      setShake((n) => n + 1);
      servicesRef.current.playSound(BOMB_SOUNDS.bad);
      return;
    }
    setMessage('');
    setTyped('');
    const next = playWord(s, answer, prompts);
    if (!local && next.event?.kind === 'word' && next.event.word.length >= 12)
      servicesRef.current.unlockAchievement('long-word');
    if (!local && next.event?.kind === 'word' && next.event.life)
      servicesRef.current.unlockAchievement('bonus-life');
    apply(next);
  };

  if (!all || !common)
    return words.error ? (
      <>
        <LoadError onRetry={words.retry} />
        <button
          type="button"
          className="btn"
          onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
        >
          {language === 'en' ? 'Español' : 'English'}
        </button>
      </>
    ) : (
      <p className="muted" data-testid="sb-loading">
        {t(language === 'es' ? 'loading.es' : 'loading')}
      </p>
    );

  if (cover) return cover;
  if (!state) {
    return (
      <div className={shared.menu} data-testid="sb-menu">
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('menu.subtitle')}</p>
          <fieldset className={shared.group}>
            <legend>{t('menu.room')}</legend>
            <div className={shared.segmented}>
              <button
                type="button"
                aria-pressed={!localSeats}
                data-testid="sb-solo"
                onClick={() => setLocalSeats(0)}
              >
                {t('menu.solo')}
              </button>
              <button
                type="button"
                aria-pressed={!!localSeats}
                data-testid="sb-local"
                onClick={() => setLocalSeats(localSeats || 2)}
              >
                {t('menu.local')}
              </button>
            </div>
            {localSeats ? (
              <>
                <label className={styles.players}>
                  {t('menu.people')}
                  <select
                    className="input"
                    value={localSeats}
                    data-testid="sb-count"
                    onChange={(e) => setLocalSeats(Number(e.currentTarget.value))}
                  >
                    {people.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <p>{t('menu.handoff')}</p>
              </>
            ) : (
              <div className={shared.segmented}>
                {botCounts.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={settings.bots === n}
                    onClick={() => setSettings({ ...settings, bots: n })}
                    data-testid={`sb-bots-${n}`}
                  >
                    {t('menu.bots', { n })}
                  </button>
                ))}
              </div>
            )}
            <div className={shared.segmented}>
              {levels.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={settings.difficulty === d}
                  onClick={() => setSettings({ ...settings, difficulty: d })}
                  data-testid={`sb-diff-${d}`}
                >
                  {t(`diff.${d}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className={shared.group}>
            <legend>{t('menu.language')}</legend>
            <div className={shared.segmented}>
              {(['en', 'es'] as const).map((lang) => (
                <button
                  type="button"
                  key={lang}
                  data-testid={'sb-lang-' + lang}
                  aria-pressed={lang === language}
                  onClick={() => setLanguage(lang)}
                >
                  {lang === 'en' ? 'English' : 'Español'}
                </button>
              ))}
            </div>
            <p className={shared.hintText}>
              {language === 'en'
                ? t('menu.english')
                : t('menu.spanish', { n: all.length.toLocaleString(locale) })}
            </p>
          </fieldset>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start(false)}
              data-testid="sb-start"
            >
              <Play size={16} /> {t('menu.start')}
            </button>
            {!localSeats && (
              <button
                type="button"
                className="btn"
                onClick={() => start(true)}
                data-testid="sb-watch"
              >
                <Bot size={16} /> {t('menu.watch')}
              </button>
            )}
          </div>
          {invite({
            table: localSeats ? 'v1-local-' + localSeats : 'v1-bots-' + settings.bots,
            level: settings.difficulty,
            words: language,
          })}
          {fixed && <p className={shared.hintText}>{t('menu.challenge')}</p>}
        </div>
      </div>
    );
  }

  const s = state;
  const holder = s.players[s.holder]!;
  const myTurn = !holder.bot && s.status === 'playing';
  const me = watch ? null : local ? holder : s.players[0]!;
  if (passing) {
    return (
      <section className={shared.menu} data-testid="sb-handoff">
        <div className={shared.menuCard}>
          <h2>{t('pass.to', { name: holder.name })}</h2>
          {s.event?.kind === 'boom' && (
            <p>{t('play.boom', { name: s.players[s.event.player]!.name })}</p>
          )}
          <p>{t('pass.wait')}</p>
          <button
            type="button"
            autoFocus
            className="btn btn-primary"
            data-testid="sb-ready"
            onClick={() => setPassing(false)}
          >
            {t('pass.ready')}
          </button>
        </div>
      </section>
    );
  }
  const n = s.players.length;

  return (
    <div className={styles.wrap} data-testid="sb-play">
      {control}
      <div className={styles.table}>
        {s.players.map((p, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return (
            <div
              key={i}
              className={styles.seat}
              style={{ left: `${50 + 40 * Math.cos(a)}%`, top: `${50 + 40 * Math.sin(a)}%` }}
              data-holder={i === s.holder && s.status === 'playing'}
              data-out={p.lives <= 0}
              data-testid={`sb-seat-${i}`}
            >
              <strong>{p.bot ? `🤖 ${p.name}` : p.name}</strong>
              <span className={styles.hearts} aria-label={t('lives', { n: p.lives })}>
                {Array.from({ length: Math.max(0, p.lives) }, (_, k) => (
                  <Heart key={k} size={14} fill="currentColor" />
                ))}
              </span>
              {i === s.holder && p.bot && (
                <span className={styles.typing} data-testid="sb-bot-typing">
                  {botTyping}
                </span>
              )}
              {s.event?.kind === 'word' && s.event.player === i && (
                <span className={styles.lastWord}>{display(s.event.word)}</span>
              )}
            </div>
          );
        })}
        <div
          className={styles.bomb}
          data-exploded={s.event?.kind === 'boom'}
          key={
            s.event?.kind === 'boom'
              ? `boom-${s.turns}-${s.players.map((p) => p.lives).join()}`
              : 'bomb'
          }
        >
          <span className={styles.spark} aria-hidden="true" />
          <span className={styles.prompt} data-testid="sb-prompt">
            {s.prompt.toUpperCase()}
          </span>
        </div>
      </div>
      {s.status === 'playing' ? (
        <form onSubmit={submit} className={styles.form}>
          {local && <strong>{holder.name}</strong>}
          <input
            key={shake}
            className={`input ${styles.input} ${shake ? styles.shake : ''}`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={
              myTurn
                ? t('play.yourTurn', { prompt: s.prompt.toUpperCase() })
                : t('play.waiting', { name: holder.name })
            }
            disabled={!myTurn}
            autoFocus
            lang={language}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={t('play.input')}
            data-testid="sb-input"
          />
          {myTurn && (
            <button type="submit" className="btn btn-primary" data-testid="sb-send">
              {t('play.send')}
            </button>
          )}
        </form>
      ) : (
        <div className={styles.result} data-testid="sb-result">
          <strong>
            {s.winner !== null
              ? t('end.winner', { name: s.players[s.winner]!.name })
              : t('end.none')}
          </strong>
          <span>
            {s.used.length === 1 ? t('end.oneWord') : t('end.words', { n: s.used.length })}
          </span>
          <div className={shared.menuActions}>
            <Recap
              result={{ id: 'syllable-bomb', words: s.used.length, players: s.players.length }}
              title={t('title')}
              locale={locale}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start()}
              data-testid="sb-again"
            >
              <Play size={16} /> {t('end.again')}
            </button>
            <button type="button" className="btn" onClick={() => setState(null)}>
              {t('end.lobby')}
            </button>
          </div>
        </div>
      )}
      <p className={styles.message} aria-live="polite" data-testid="sb-message">
        {message ||
          (s.event?.kind === 'boom'
            ? t('play.boom', { name: s.players[s.event.player]!.name })
            : s.event?.kind === 'word' && s.event.life
              ? t('play.life', { name: s.players[s.event.player]!.name })
              : '')}
      </p>
      {me && s.status === 'playing' && (
        <div className={styles.alphabet} aria-label={t('play.bonus')} data-testid="sb-alphabet">
          {[...BONUS_LETTERS].map((c) => (
            <span key={c} data-used={me.letters.includes(c)}>
              {c.toUpperCase()}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
