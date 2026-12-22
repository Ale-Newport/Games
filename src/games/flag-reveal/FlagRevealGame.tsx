import { describeTiles } from './palette';
import { LastClue, bearingLabel } from '../shared/world/LastClue';
import { useWorldRuns, WorldResume } from '../shared/world/useWorldRuns';
import { practiceTarget } from '../shared/world/practice';
import { RunNotice } from '../shared/daily/useRunSaves';
import { ArchivePicker, useDailyNumber } from '../shared/daily/Archive';
/**
 * The Flag Reveal table: a menu (today's flag, practice, watch the AI, km/mi), the flag behind its
 * six tiles, the country box with suggestions, clue rows (name, distance, arrow, proximity) and the
 * end screen with the whole flag and a share line.
 */
import { copyResult } from '../../app/copy-result';
import { Bot, CalendarDays, Copy, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng, randomSeed } from '../../core/game-engine/random';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator } from '../../core/i18n';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { CountryInput } from '../shared/world/CountryInput';
import { country, flagUrl } from '../shared/world/world';
import { triangulatorMove } from './ai-adapter';
import {
  MAX_GUESSES,
  TILES,
  clue,
  dailyTarget,
  gameNumber,
  guess,
  isValidState,
  newGame,
  randomGame,
  TARGETS,
  revealed,
  share,
  type FlagState,
} from './engine';
import styles from './FlagReveal.module.css';
import { STRINGS } from './i18n';
import { FLAG_SOUNDS } from './sounds';

export function FlagRevealGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (s: FlagState, unlock: (id: string) => void, daily: Record<string, number>) => void;
}) {
  const { locale } = services;
  const lang = locale === 'es' ? 'es' : 'en';
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const today = useDailyNumber(gameNumber());
  const [mode, setMode] = useState<'menu' | 'play' | 'watch'>(
    services.launchParams.mode === 'watch' ? 'watch' : 'menu',
  );
  const { saved, active, daily, seen, save, loaded, issue, resume, pick } = useWorldRuns(
    services,
    today,
    isValidState,
    TARGETS,
  );
  const [state, setStateRaw] = useState<FlagState | null>(null);
  const [url, setUrl] = useState('');
  const [describe, setDescribe] = useState(false);
  const [ready, setReady] = useState(false);
  const flag = useRef<HTMLImageElement>(null);
  const [tiles, setTiles] = useState<string[]>([]);
  useEffect(() => {
    const img = flag.current;
    if (!state || !ready || !img || state.status !== 'playing' || !state.guesses.length) return;
    const update = () => {
      try {
        setTiles(describeTiles(img, revealed(state), lang));
      } catch {
        setTiles([]);
      }
    };
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(img);
    return () => observer?.disconnect();
  }, [state, ready, lang]);
  const [copied, setCopied] = useState(false);
  const stateRef = useRef<FlagState | null>(null);

  const setState = (s: FlagState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  useEffect(() => {
    if (!state) return;
    let alive = true;
    void flagUrl(state.target).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [state?.target]); // eslint-disable-line react-hooks/exhaustive-deps

  const asked = Number(services.launchParams.deal);
  const seedFor = () => (Number.isInteger(asked) && asked > 0 ? asked : randomSeed() >>> 0);

  const fresh = (seed: number) =>
    newGame(practiceTarget(TARGETS, seen, dailyTarget(today), seed), null, seed);
  const practice = () =>
    Number.isInteger(asked) && asked > 0 ? randomGame(asked) : fresh(seedFor());
  const start = (s: FlagState, m: 'play' | 'watch') => {
    setUrl('');
    setReady(false);
    setTiles([]);
    setState(s);
    setMode(m);
    setCopied(false);
    if (m === 'play') save(s);
  };

  useEffect(() => {
    if (mode === 'watch' && !state) {
      const id = window.setTimeout(() => start(randomGame(seedFor()), 'watch'), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const onGuess = (iso2: string) => {
    const s = stateRef.current;
    if (!s) return;
    const next = guess(s, iso2);
    if (next === s) return;
    setState(next);
    const svc = servicesRef.current;
    if (next.status === 'playing') {
      svc.playSound(FLAG_SOUNDS.tile);
      if (mode === 'play') save(next);
      return;
    }
    svc.playSound(next.status === 'won' ? FLAG_SOUNDS.win : FLAG_SOUNDS.lose);
    if (mode !== 'play') return;
    save(next, (daily) => {
      svc.recordResult({
        outcome: next.status === 'won' ? 'win' : 'loss',
        score: next.guesses.length,
        mode: next.gameNo !== null ? 'daily' : 'practice',
      });
      onFinish(next, (id) => svc.unlockAchievement(id), daily);
    });
  };

  useEffect(() => {
    if (mode !== 'watch' || !state || state.status !== 'playing') return;
    const id = window.setTimeout(
      () => onGuess(triangulatorMove(state, new Rng(state.guesses.length + 29))),
      1300,
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, state?.guesses.length, state?.status]);

  const units = (km: number) =>
    saved.miles
      ? `${Math.round(km * 0.621371).toLocaleString(lang)} mi`
      : `${km.toLocaleString(lang)} km`;

  if (issue)
    return (
      <RunNotice
        locale={locale}
        issue={issue}
        resume={resume}
        leave={() => {
          setState(null);
          setMode('menu');
        }}
      />
    );
  if (!loaded && mode !== 'watch')
    return <p role="status">{lang === 'es' ? 'Cargando…' : 'Loading…'}</p>;
  if (mode === 'menu' || !state) {
    const stats = services.getStats();

    return (
      <div className={shared.menu} data-testid="fr-menu">
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <ArchivePicker history={saved.daily} />
          <p className="muted">{t('menu.subtitle')}</p>
          <WorldResume
            active={active}
            prefix="fr"
            es={lang === 'es'}
            onResume={(r) => start(r, 'play')}
          />

          <fieldset className={shared.group}>
            <legend>{t('menu.units')}</legend>
            <div className={shared.segmented}>
              <button
                type="button"
                aria-pressed={!saved.miles}
                onClick={() => pick({ miles: false })}
              >
                km
              </button>
              <button
                type="button"
                aria-pressed={saved.miles}
                onClick={() => pick({ miles: true })}
              >
                mi
              </button>
            </div>
          </fieldset>
          <p className={shared.hintText}>
            {stats?.played
              ? t('menu.record', { wins: stats.wins, played: stats.played, streak: stats.streak })
              : t('menu.unplayed')}
          </p>
          <label className={shared.hintText}>
            <input
              type="checkbox"
              checked={describe}
              onChange={(event) => setDescribe(event.target.checked)}
              data-testid="fr-describe"
            />{' '}
            {lang === 'es'
              ? 'Mostrar colores aproximados de las casillas abiertas'
              : 'Show approximate colours of open tiles'}
          </label>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start(daily ?? newGame(dailyTarget(today), today, today + 7), 'play')}
              disabled={saved.daily[today] !== undefined}
              data-testid="fr-daily"
            >
              <CalendarDays size={16} /> {t('menu.daily', { n: today + 1 })}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(practice(), 'play')}
              data-testid="fr-random"
            >
              <Shuffle size={16} /> {t('menu.random')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(randomGame(seedFor()), 'watch')}
              data-testid="fr-watch"
            >
              <Bot size={16} /> {t('menu.watch')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const s = state;
  const over = s.status !== 'playing';
  const open = revealed(s);
  const name = country(s.target).name[lang];

  return (
    <div className={styles.wrap} data-testid="fr-play">
      <div className={styles.flagBox} aria-label={t('play.flag')} role="img">
        {url && (
          <img
            ref={flag}
            onLoad={() => setReady(true)}
            src={url}
            alt=""
            className={styles.flag}
            data-testid="fr-flag"
          />
        )}
        <div className={styles.tiles}>
          {Array.from({ length: TILES }, (_, i) => (
            <span
              key={i}
              className={styles.tile}
              data-open={open.has(i)}
              data-testid={`fr-tile-${i}`}
            />
          ))}
        </div>
      </div>
      {!over && (
        <>
          <CountryInput
            lang={lang}
            onPick={onGuess}
            exclude={s.guesses}
            placeholder={t('play.placeholder')}
            buttonLabel={t('play.guess')}
            disabled={mode === 'watch'}
            testId="fr"
          />
          <p className={styles.left}>
            {mode === 'watch'
              ? t('watch.thinking')
              : t('play.left', { n: MAX_GUESSES - s.guesses.length })}
          </p>
        </>
      )}
      {!over && (
        <div
          aria-live="polite"
          aria-atomic="true"
          data-testid="fr-colours"
          className={describe ? styles.left : 'visually-hidden'}
        >
          {tiles.length > 0 && (
            <strong>{lang === 'es' ? 'Colores aproximados' : 'Approximate colours'}</strong>
          )}
          {tiles.map((text) => (
            <div key={text}>{text}</div>
          ))}
        </div>
      )}
      <LastClue guess={s.guesses.at(-1)} target={s.target} lang={lang} units={units} />
      <ol className={styles.rows} data-testid="fr-rows">
        {s.guesses.map((g, i) => {
          const c = clue(g, s.target);
          return (
            <li
              key={g}
              className={styles.row}
              data-correct={g === s.target}
              data-testid={`fr-row-${i}`}
            >
              <span className={styles.name}>{country(g).name[lang]}</span>
              <span>{units(c.km)}</span>
              <span
                className={styles.arrow}
                role="img"
                aria-label={
                  g === s.target
                    ? lang === 'es'
                      ? 'Acierto'
                      : 'Correct'
                    : bearingLabel(c.bearing, lang)
                }
                style={{ transform: g === s.target ? undefined : `rotate(${c.bearing}deg)` }}
              >
                {g === s.target ? '🎉' : '⬆'}
              </span>
              <span>{c.proximity}%</span>
            </li>
          );
        })}
      </ol>
      {!over && mode === 'play' && (
        <button
          type="button"
          className="btn"
          data-testid="fr-pause"
          onClick={() => {
            setState(null);
            setMode('menu');
          }}
        >
          {t('end.menu')}
        </button>
      )}
      {over && (
        <div className={styles.result} data-testid="fr-result" data-status={s.status}>
          <strong>{s.status === 'won' ? t('end.won', { name }) : t('end.lost', { name })}</strong>
          <label className={shared.hintText}>
            <input
              type="checkbox"
              checked={describe}
              onChange={(event) => setDescribe(event.target.checked)}
              data-testid="fr-describe"
            />{' '}
            {lang === 'es'
              ? 'Mostrar colores aproximados de las casillas abiertas'
              : 'Show approximate colours of open tiles'}
          </label>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn"
              onClick={() =>
                void copyResult('flag-reveal', share(s, t('title')), s.gameNo ?? undefined).then(
                  () => setCopied(true),
                  () => setCopied(false),
                )
              }
              data-testid="fr-share"
            >
              <Copy size={16} /> {copied ? t('end.copied') : t('end.share')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                mode === 'watch'
                  ? start(randomGame(randomSeed() >>> 0), 'watch')
                  : start(fresh(randomSeed() >>> 0), 'play')
              }
              data-testid="fr-again"
            >
              <Shuffle size={16} /> {t('end.again')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setState(null);
                setMode('menu');
              }}
            >
              {t('end.menu')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
