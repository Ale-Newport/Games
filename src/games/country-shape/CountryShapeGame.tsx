import { LastClue, bearingLabel } from '../shared/world/LastClue';
import { useWorldRuns, WorldResume } from '../shared/world/useWorldRuns';
import { practiceTarget } from '../shared/world/practice';
import { RunNotice } from '../shared/daily/useRunSaves';
import { ArchivePicker, useDailyNumber } from '../shared/daily/Archive';
/**
 * The Country Shape table: a menu (today's shape, practice, watch the AI, km/mi), the silhouette,
 * the country box with suggestions, guess rows (name, distance, arrow, proximity), and after the
 * round the capital and flag bonus questions plus the share line.
 */
import { ShareResult } from '../../components/ShareResult';
import { gameLink } from '../../app/router';
import { copyResult } from '../../app/copy-result';
import { Bot, CalendarDays, Copy, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng, randomSeed } from '../../core/game-engine/random';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator } from '../../core/i18n';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { CountryInput } from '../shared/world/CountryInput';
import { Silhouette } from '../shared/world/Silhouette';
import { country, flagUrl } from '../shared/world/world';
import { triangulatorMove } from './ai';
import styles from './CountryShape.module.css';
import {
  MAX_GUESSES,
  answerBonus,
  clue,
  dailyTarget,
  gameNumber,
  guess,
  isValidState,
  newGame,
  randomGame,
  readSpin,
  rotatedPractice,
  rotation,
  TARGETS,
  share,
  type ShapeState,
} from './engine';
import { STRINGS } from './i18n';
import { SHAPE_SOUNDS } from './sounds';

function Flag({ iso2 }: { iso2: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let alive = true;
    void flagUrl(iso2).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [iso2]);
  return url ? <img src={url} alt="" className={styles.flag} /> : <span className={styles.flag} />;
}

export function CountryShapeGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (s: ShapeState, unlock: (id: string) => void, daily: Record<string, number>) => void;
}) {
  const { locale } = services;
  const lang = locale === 'es' ? 'es' : 'en';
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const today = useDailyNumber(gameNumber());
  const [mode, setMode] = useState<'menu' | 'play' | 'watch' | 'invite'>(
    services.launchParams.mode === 'watch' ? 'watch' : 'menu',
  );
  const { saved, active, daily, seen, save, loaded, issue, resume, pick } = useWorldRuns(
    services,
    today,
    isValidState,
    TARGETS,
  );
  const [state, setStateRaw] = useState<ShapeState | null>(null);
  const [copied, setCopied] = useState(false);
  const stateRef = useRef<ShapeState | null>(null);

  const setState = (s: ShapeState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  const asked = Number(services.launchParams.deal);
  const seedFor = () => (Number.isInteger(asked) && asked > 0 ? asked : randomSeed() >>> 0);

  const fresh = (seed: number) =>
    newGame(practiceTarget(TARGETS, seen, dailyTarget(today), seed), null, seed);
  const practice = () =>
    Number.isInteger(asked) && asked > 0 ? randomGame(asked) : fresh(seedFor());
  const invitation = readSpin(services.launchParams.spin);
  const rotateTitle = lang === 'es' ? 'Silueta girada' : 'Rotated outline';
  const spinRound = (seed: number) =>
    rotatedPractice(
      (Number.isInteger(asked) && asked > 0 ? randomGame(seed) : fresh(seed)).target,
      seed,
    );
  const start = (s: ShapeState, m: 'play' | 'watch' | 'invite') => {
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

  const apply = (next: ShapeState) => {
    const before = stateRef.current;
    setState(next);
    const svc = servicesRef.current;
    if (before?.status === 'playing' && next.status !== 'playing') {
      svc.playSound(next.status === 'won' ? SHAPE_SOUNDS.win : SHAPE_SOUNDS.lose);
      if (mode === 'play') {
        save(next, (daily) => {
          svc.recordResult({
            outcome: next.status === 'won' ? 'win' : 'loss',
            score: next.guesses.length,
            mode: next.gameNo !== null ? 'daily' : next.spin !== undefined ? 'rotated' : 'practice',
          });
          onFinish(next, (id) => svc.unlockAchievement(id), daily);
        });
      }
      return;
    }
    if (mode === 'play') {
      save(next, (daily) => {
        if (next.status !== 'playing') onFinish(next, (id) => svc.unlockAchievement(id), daily);
      });
    }
  };

  const onGuess = (iso2: string) => {
    const s = stateRef.current;
    if (!s) return;
    const next = guess(s, iso2);
    if (next !== s && next.status === 'playing') servicesRef.current.playSound(SHAPE_SOUNDS.guess);
    apply(next);
  };

  useEffect(() => {
    if (mode !== 'watch' || !state || state.status !== 'playing') return;
    const id = window.setTimeout(
      () => onGuess(triangulatorMove(state, new Rng(state.guesses.length + 17))),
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
      <div className={shared.menu} data-testid="cs-menu">
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <ArchivePicker history={saved.daily} />
          <p className="muted">{t('menu.subtitle')}</p>
          {invitation ? (
            <button
              type="button"
              className="btn btn-primary"
              data-testid="cs-invite"
              onClick={() => start(invitation, 'invite')}
            >
              {lang === 'es' ? 'Jugar silueta girada compartida' : 'Play shared rotated outline'}
            </button>
          ) : (
            services.launchParams.spin !== undefined && (
              <p role="alert">
                {lang === 'es' ? 'Reto girado no disponible.' : 'Rotated challenge unavailable.'}
              </p>
            )
          )}
          <WorldResume
            active={active}
            prefix="cs"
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
                data-testid="cs-km"
              >
                km
              </button>
              <button
                type="button"
                aria-pressed={saved.miles}
                onClick={() => pick({ miles: true })}
                data-testid="cs-mi"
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
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start(daily ?? newGame(dailyTarget(today), today, today + 1), 'play')}
              disabled={saved.daily[today] !== undefined}
              data-testid="cs-daily"
            >
              <CalendarDays size={16} /> {t('menu.daily', { n: today + 1 })}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(practice(), 'play')}
              data-testid="cs-random"
            >
              <Shuffle size={16} /> {t('menu.random')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(spinRound(seedFor()), 'play')}
              data-testid="cs-spin"
            >
              {rotateTitle}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(randomGame(seedFor()), 'watch')}
              data-testid="cs-watch"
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
  const target = country(s.target);
  const name = target.name[lang];
  const degrees = s.spin === undefined ? 0 : rotation(s.spin);
  const [heading, ...lines] = share(s, '').trim().split('\n');
  const onShare = () => {
    void copyResult('country-shape', share(s, t('title')), s.gameNo ?? undefined).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };

  return (
    <div className={styles.wrap} data-testid="cs-play">
      {degrees > 0 && (
        <p className={styles.left} data-testid="cs-orientation">
          {over
            ? lang === 'es'
              ? `Giro inicial de ${degrees}° en sentido horario. Ahora el norte está arriba.`
              : `Originally rotated ${degrees}° clockwise. North is now up.`
            : lang === 'es'
              ? 'Silueta girada. Las flechas mantienen el norte arriba.'
              : 'Rotated outline. Arrows still use north at the top.'}
          {mode === 'invite' && (lang === 'es' ? ' Reto sin guardado.' : ' Unsaved challenge.')}
        </p>
      )}
      <div className={styles.shapeBox} data-status={s.status}>
        <Silhouette
          clockwise={over ? 0 : degrees}
          iso2={s.target}
          className={styles.shape}
          label={t('play.shape')}
        />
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
            testId="cs"
          />
          <p className={styles.left}>
            {mode === 'watch'
              ? t('watch.thinking')
              : t('play.left', { n: MAX_GUESSES - s.guesses.length })}
          </p>
        </>
      )}
      <LastClue guess={s.guesses.at(-1)} target={s.target} lang={lang} units={units} />
      <ol className={styles.rows} data-testid="cs-rows">
        {Array.from({ length: MAX_GUESSES }, (_, i) => {
          const g = s.guesses[i];
          if (!g) return <li key={i} className={styles.row} data-empty="true" />;
          const c = clue(g, s.target);
          return (
            <li
              key={i}
              className={styles.row}
              data-correct={g === s.target}
              data-testid={`cs-row-${i}`}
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
              <span className={styles.pct}>{c.proximity}%</span>
            </li>
          );
        })}
      </ol>
      {!over && mode !== 'watch' && (
        <button
          type="button"
          className="btn"
          data-testid="cs-pause"
          onClick={() => {
            setState(null);
            setMode('menu');
          }}
        >
          {t('end.menu')}
        </button>
      )}
      {over && (
        <div className={styles.result} data-testid="cs-result" data-status={s.status}>
          <strong>{s.status === 'won' ? t('end.won', { name }) : t('end.lost', { name })}</strong>
          <div className={styles.bonus} data-testid="cs-bonus-capital">
            <p>{t('bonus.capital', { name })}</p>
            <div className={styles.options}>
              {s.capitalOptions.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="btn"
                  data-mark={s.capital !== 'pending' && o === s.target ? 'right' : 'none'}
                  disabled={s.capital !== 'pending' || mode === 'watch'}
                  onClick={() => apply(answerBonus(s, 'capital', o))}
                  data-testid={`cs-capital-${o}`}
                >
                  {country(o).capital[lang]}
                </button>
              ))}
            </div>
            {s.capital !== 'pending' && (
              <p>
                {s.capital === 'right'
                  ? t('bonus.right')
                  : t('bonus.wrong', { answer: target.capital[lang] })}
              </p>
            )}
          </div>
          <div className={styles.bonus} data-testid="cs-bonus-flag">
            <p>{t('bonus.flag', { name })}</p>
            <div className={styles.options}>
              {s.flagOptions.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={styles.flagButton}
                  data-mark={s.flag !== 'pending' && o === s.target ? 'right' : 'none'}
                  disabled={s.flag !== 'pending' || mode === 'watch'}
                  onClick={() => apply(answerBonus(s, 'flag', o))}
                  aria-label={s.flag !== 'pending' ? country(o).name[lang] : `${o}`}
                  data-testid={`cs-flag-${o}`}
                >
                  <Flag iso2={o} />
                </button>
              ))}
            </div>
            {s.flag !== 'pending' && (
              <p>{s.flag === 'right' ? t('bonus.right') : t('bonus.wrong', { answer: name })}</p>
            )}
          </div>
          <div className={shared.menuActions}>
            {s.spin !== undefined ? (
              <ShareResult
                gameId="country-shape"
                title={t('title') + ' · ' + rotateTitle}
                heading={heading!}
                lines={lines}
                locale={locale}
                url={gameLink('country-shape', { spin: '1-' + s.spin })}
              />
            ) : (
              <button type="button" className="btn" onClick={onShare} data-testid="cs-share">
                <Copy size={16} /> {copied ? t('end.copied') : t('end.share')}
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                mode === 'watch'
                  ? start(randomGame(randomSeed() >>> 0), 'watch')
                  : s.spin !== undefined
                    ? start(spinRound(randomSeed() >>> 0), mode === 'invite' ? 'invite' : 'play')
                    : start(fresh(randomSeed() >>> 0), 'play')
              }
              data-testid="cs-again"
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
              data-testid="cs-menu-btn"
            >
              {t('end.menu')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
