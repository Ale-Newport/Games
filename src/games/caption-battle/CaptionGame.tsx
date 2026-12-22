import { useIntermission } from '../shared/party/Intermission';
import { Recap } from '../shared/party/Recap';
/**
 * The Caption Battle table: a lobby (language, people on this device and their names, bots,
 * rounds), then per round: each person captions the picture behind a hand-over screen (with a live
 * preview and a clock) while bots pick lines; each person rates every other meme with 1–5 stars
 * while bots rate by their taste; a gallery of the round's memes with their stars and the podium.
 */
import { Play, Send, Star } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { randomSeed } from '../../core/game-engine/random';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator } from '../../core/i18n';
import shared from '../shared/sudoku/SudokuGame.module.css';
import styles from './CaptionBattle.module.css';
import {
  ROUND_OPTIONS,
  ballot,
  botRating,
  newGame,
  nextRound,
  round,
  roundScores,
  sceneOf,
  setCaption,
  setRating,
  totals,
  type BattleState,
} from './engine';
import { seatBots, type LineQueues } from './partyLines';
import { STRINGS } from './i18n';
import { CAPTION_SOUNDS } from './sounds';

interface Settings {
  lang: 'en' | 'es';
  humans: number;
  bots: number;
  rounds: number;
  names: string[];
  seconds?: number;
}

const CAPTION_SECONDS = [75, 120, 0] as const;

/** Wrap the full caption, even if a single word is longer than a line. */
export function lines(text: string) {
  const wrap = (value: string) => {
    const rows: string[] = [];
    let remaining = Array.from(value.trim());
    while (remaining.length > 22) {
      const space = remaining.slice(0, 23).lastIndexOf(' ');
      const end = space >= 12 ? space : 22;
      rows.push(remaining.slice(0, end).join('').trim());
      remaining = remaining.slice(end);
      if (remaining[0] === ' ') remaining.shift();
    }
    if (remaining.length) rows.push(remaining.join(''));
    return rows;
  };
  const split = text.indexOf(' / ');
  return split < 0
    ? { top: [], bottom: wrap(text) }
    : { top: wrap(text.slice(0, split)), bottom: wrap(text.slice(split + 3)) };
}
export function Meme({
  scene,
  caption,
  label,
  lang,
}: {
  scene: string;
  caption: string;
  label: string;
  lang: 'en' | 'es';
}) {
  const { top, bottom } = lines(caption.toUpperCase());
  return (
    <svg
      viewBox="0 0 400 300"
      className={styles.meme}
      role="img"
      aria-label={[label, sceneOf(scene).description[lang], caption].filter(Boolean).join(' · ')}
    >
      {sceneOf(scene).art}
      {top.map((l, i) => (
        <text
          key={`t${i}`}
          x="200"
          y={34 + i * 30}
          className={styles.memeText}
          textLength={Array.from(l).length > 18 ? 370 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {l}
        </text>
      ))}
      {bottom.map((l, i) => (
        <text
          key={`b${i}`}
          x="200"
          y={286 - (bottom.length - 1 - i) * 30}
          className={styles.memeText}
          textLength={Array.from(l).length > 18 ? 370 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

export function CaptionGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (s: BattleState, unlock: (id: string) => void) => void;
}) {
  const { locale } = services;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () =>
      services.saveSlot<Settings>({
        schema: 1,
        validate: (d: unknown): d is Settings =>
          typeof d === 'object' && d !== null && typeof (d as Settings).bots === 'number',
      }),
    [services],
  );
  const watch = services.launchParams.mode === 'watch';
  const [settings, setSettings] = useState<Settings>({
    lang: locale === 'es' ? 'es' : 'en',
    humans: 1,
    bots: 4,
    rounds: 3,
    names: [],
    seconds: 75,
  });
  const [state, setStateRaw] = useState<BattleState | null>(null);
  const [seat, setSeat] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState('');
  const [stars, setStars] = useState<Record<number, number>>({});
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const rotation = useRef<readonly string[]>([]);
  const lineQueues = useRef<LineQueues>(new Map());
  const stateRef = useRef<BattleState | null>(null);
  const draftRef = useLatest(draft);
  const setState = (s: BattleState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  const { paused, control, cover } = useIntermission(
    ready && (state?.phase === 'caption' || state?.phase === 'rate'),
    locale,
    (ms) => setDeadline((d) => d + ms),
  );
  useEffect(() => {
    let alive = true;
    void slot.load().then((d) => {
      if (alive && d)
        setSettings({ ...d, seconds: CAPTION_SECONDS.find((v) => v === d.seconds) ?? 75 });
    });
    return () => {
      alive = false;
    };
  }, [slot]);

  const humanName = (i: number) =>
    settings.names[i] ||
    (i === 0 && services.profileName ? services.profileName : t('menu.player', { n: i + 1 }));
  const humansOf = (s: BattleState) => s.players.flatMap((p, i) => (p.bot ? [] : [i]));

  /** Lets bots act for the current phase, then finds the next person who still has to act. */
  const settle = (s: BattleState) => {
    let n = seatBots(s, lineQueues.current);
    if (n.phase === 'rate')
      n.players.forEach((p, i) => {
        if (!p.bot) return;
        n.players.forEach((_, a) => {
          if (a !== i && round(n).ratings[i]![a] === null)
            n = setRating(n, i, a, botRating(n, i, a));
        });
      });
    rotation.current = n.seen ?? [];
    setState(n);
    setReady(false);
    setDraft('');
    setStars({});
    const rr = round(n);
    const todo = humansOf(n).find((i) =>
      n.phase === 'caption'
        ? rr.captions[i] === null
        : n.phase === 'rate'
          ? rr.ratings[i]!.some((v, a) => a !== i && v === null)
          : false,
    );
    setSeat(todo ?? null);
    if (n.phase === 'results') servicesRef.current.playSound(CAPTION_SOUNDS.results);
    if (n.phase === 'over') {
      servicesRef.current.playSound(CAPTION_SOUNDS.podium);
      if (!watch) {
        const sc = totals(n);
        const best = Math.max(...sc);
        servicesRef.current.recordResult({
          outcome: (
            n.players.some((p) => p.bot) ? humansOf(n).some((i) => sc[i] === best) : sc[0] === best
          )
            ? 'win'
            : 'loss',
          score: sc[0],
          mode: n.players.some((p) => p.bot)
            ? `players:${n.players.length}`
            : `local:${n.players.length}`,
        });
        onFinish(n, (id) => servicesRef.current.unlockAchievement(id));
      }
    }
  };

  const start = () => {
    void slot.save(settings);
    const humans = watch ? [] : Array.from({ length: settings.humans }, (_, i) => humanName(i));
    const bots =
      humans.length >= 2 && settings.bots === 0
        ? 0
        : Math.max(watch ? 3 : 2, Math.min(6, settings.bots));
    settle(
      newGame(settings.lang, humans, bots, settings.rounds, randomSeed() >>> 0, rotation.current),
    );
  };

  useEffect(() => {
    if (watch && !state) {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch]);

  const submitCaption = () => {
    const s = stateRef.current;
    if (!s || seat === null) return;
    servicesRef.current.playSound(CAPTION_SOUNDS.send);
    settle(setCaption(s, seat, draftRef.current));
  };

  const submitRatings = () => {
    const s = stateRef.current;
    if (!s || seat === null) return;
    let n = s;
    s.players.forEach((_, a) => {
      if (a !== seat) n = setRating(n, seat, a, stars[a] ?? 3);
    });
    servicesRef.current.playSound(CAPTION_SOUNDS.send);
    settle(n);
  };

  const seconds = settings.seconds ?? 75;
  const beginSeat = () => {
    setDeadline(Date.now() + seconds * 1000);
    setNow(Date.now());
    setReady(true);
  };

  useEffect(() => {
    if (seconds === 0 || paused || !ready || state?.phase !== 'caption') return;
    const id = window.setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= deadline) {
        window.clearInterval(id);
        submitCaption();
      }
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, ready, seconds, deadline, state?.phase]);

  // Give local parties as much time as they need to read the gallery.
  useEffect(() => {
    if (!watch || !state || state.phase !== 'results') return;
    const id = window.setTimeout(() => settle(nextRound(stateRef.current!)), 3500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, state?.phase, state?.history.length]);

  // ---------------------------------------------------------------- lobby
  if (cover) return cover;
  if (!state) {
    const seg = <K extends 'humans' | 'bots' | 'rounds' | 'seconds'>(
      key: K,
      values: readonly number[],
      label: (v: number) => string,
    ) => (
      <div
        className={`${shared.segmented} ${styles.options} ${key === 'humans' ? styles.seats : key === 'bots' ? styles.bots : ''}`}
      >
        {values.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={settings[key] === v}
            onClick={() =>
              setSettings({
                ...settings,
                [key]: v,
                ...(key === 'humans' && v === 1 && settings.bots === 0 ? { bots: 2 } : {}),
              })
            }
            data-testid={`cb-${key}-${v}`}
          >
            {label(v)}
          </button>
        ))}
      </div>
    );
    return (
      <div className={shared.menu} data-testid="cb-menu">
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('menu.subtitle')}</p>
          <fieldset className={shared.group}>
            <legend>{t('menu.lang')}</legend>
            <div className={shared.segmented}>
              {(['en', 'es'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={settings.lang === l}
                  onClick={() => setSettings({ ...settings, lang: l })}
                  data-testid={`cb-lang-${l}`}
                >
                  {l === 'en' ? 'English' : 'Español'}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className={`${shared.group} ${styles.table}`}>
            <legend>{t('menu.table')}</legend>
            {seg('humans', [1, 2, 3, 4], (v) => t('menu.humans', { n: v }))}
            {seg('bots', settings.humans > 1 ? [0, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6], (v) =>
              v === 0 ? t('menu.local') : t('menu.bots', { n: v }),
            )}
            {settings.bots === 0 && <p className="muted">{t('menu.record')}</p>}
            {seg('rounds', ROUND_OPTIONS, (v) => t('menu.rounds', { n: v }))}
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
                      const names = Array.from({ length: 4 }, (_, j) => settings.names[j] ?? '');
                      names[i] = e.target.value;
                      setSettings({ ...settings, names });
                    }}
                  />
                ))}
              </div>
            )}
          </fieldset>
          <fieldset className={`${shared.group} ${styles.table}`}>
            <legend>{t('menu.clock')}</legend>
            {seg('seconds', CAPTION_SECONDS, (v) => (v === 0 ? t('menu.untimed') : v + ' s'))}
          </fieldset>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={start}
              data-testid="cb-start"
            >
              <Play size={16} /> {t('menu.start')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const s = state;
  const r = round(s);
  const sc = totals(s);

  // ---------------------------------------------------------------- podium
  if (s.phase === 'over') {
    const order = s.players.map((_, i) => i).sort((a, b) => sc[b]! - sc[a]!);
    const medal = (i: number) => {
      const rank = order.findIndex((j) => sc[j] === sc[i]);
      return ['🥇', '🥈', '🥉'][rank] ?? `${rank + 1}.`;
    };
    return (
      <div className={styles.podium} data-testid="cb-podium">
        <h2>{t('end.title')}</h2>
        <ol>
          {order.map((i) => (
            <li key={i}>
              <span>{medal(i)}</span>
              <strong>{s.players[i]!.name}</strong>
              <em>{sc[i]} ★</em>
            </li>
          ))}
        </ol>
        <div className={shared.menuActions}>
          <Recap result={{ id: 'caption-battle', scores: sc }} title={t('title')} locale={locale} />
          <button type="button" className="btn btn-primary" onClick={start} data-testid="cb-again">
            <Play size={16} /> {t('end.again')}
          </button>
          <button type="button" className="btn" onClick={() => setState(null)}>
            {t('end.lobby')}
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- results
  if (s.phase === 'results') {
    const rs = roundScores(r);
    const best = Math.max(...rs);
    return (
      <div className={styles.results} data-testid="cb-results">
        <h2>{t('results.title', { n: s.history.length, of: s.rounds })}</h2>
        <div className={styles.gallery}>
          {r.captions.map((c, i) => (
            <figure key={i} className={styles.card} data-best={rs[i] === best}>
              <Meme
                lang={locale === 'es' ? 'es' : 'en'}
                scene={r.scene}
                caption={c ?? ''}
                label={s.players[i]!.name}
              />
              <figcaption>
                <strong>{s.players[i]!.name}</strong> · {rs[i]} ★{rs[i] === best ? ` 🏆` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => settle(nextRound(s))}
          data-testid="cb-next"
        >
          {t('results.next')}
        </button>
      </div>
    );
  }

  if (seat === null) return <p className="muted">{t('play.bots')}</p>;
  const name = s.players[seat]!.name;

  if (!ready)
    return (
      <div className={shared.menu} data-testid="cb-pass">
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('play.turn', { name })}</h2>
          <p className="muted">
            {t(s.phase === 'caption' ? 'play.passCaption' : 'play.passRate', { name })}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={beginSeat}
            data-testid="cb-ready"
          >
            {t('play.ready')}
          </button>
        </div>
      </div>
    );

  if (s.phase === 'caption') {
    const left = Math.max(0, Math.ceil((deadline - now) / 1000));
    return (
      <div className={styles.step} data-testid="cb-caption">
        {control}
        <div className={styles.head}>
          <span>{t('results.title', { n: s.history.length, of: s.rounds })}</span>
          {seconds ? (
            <span data-testid="cb-time" role="timer" data-low={left <= 10}>
              ⏱ {left}
            </span>
          ) : (
            <span data-testid="cb-no-clock">{t('menu.untimed')}</span>
          )}
        </div>
        <Meme
          lang={locale === 'es' ? 'es' : 'en'}
          scene={r.scene}
          caption={draft}
          label={t('play.preview')}
        />
        <input
          className={`input ${styles.captionIn}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={90}
          placeholder={t('play.placeholder')}
          data-testid="cb-input"
          autoFocus
        />
        <p className={shared.hintText}>{t('play.slash')}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={submitCaption}
          data-testid="cb-submit"
        >
          <Send size={16} /> {t('play.submit')}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.results} data-testid="cb-rate">
      {control}
      <h2>{t('play.rateTitle', { name })}</h2>
      <p className="muted">{t('play.initial')}</p>
      <div className={styles.gallery}>
        {ballot(s, seat).map((i, index) => (
          <figure key={i} className={styles.card}>
            <Meme
              lang={locale === 'es' ? 'es' : 'en'}
              scene={r.scene}
              caption={r.captions[i] ?? ''}
              label={t('play.meme')}
            />
            <div
              className={styles.stars}
              role="radiogroup"
              aria-label={t('play.rate', { n: index + 1 })}
            >
              {[1, 2, 3, 4, 5].map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={(stars[i] ?? 3) === k}
                  tabIndex={(stars[i] ?? 3) === k ? 0 : -1}
                  onKeyDown={(e) => {
                    const move: Record<string, number> = {
                      ArrowLeft: k === 1 ? 5 : k - 1,
                      ArrowRight: k === 5 ? 1 : k + 1,
                      ArrowUp: k === 1 ? 5 : k - 1,
                      ArrowDown: k === 5 ? 1 : k + 1,
                      Home: 1,
                      End: 5,
                    };
                    const next = move[e.key];
                    if (!next || e.altKey || e.ctrlKey || e.metaKey) return;
                    e.preventDefault();
                    setStars({ ...stars, [i]: next });
                    e.currentTarget.parentElement?.querySelectorAll('button')[next - 1]?.focus();
                  }}
                  aria-label={`${k}`}
                  className={styles.star}
                  data-on={(stars[i] ?? 3) >= k}
                  onClick={() => setStars({ ...stars, [i]: k })}
                  data-testid={`cb-star-${i}-${k}`}
                >
                  <Star size={22} />
                </button>
              ))}
            </div>
          </figure>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary"
        onClick={submitRatings}
        data-testid="cb-rate-submit"
      >
        <Send size={16} /> {t('play.submitRatings')}
      </button>
    </div>
  );
}
