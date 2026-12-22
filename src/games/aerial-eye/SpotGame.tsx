import { useState, type KeyboardEvent } from 'react';
import { Crosshair } from 'lucide-react';
import { gameLink } from '../../app/router';
import { ChallengeLaunch } from '../shared/daily/ChallengeLaunch';
import { ShareResult } from '../../components/ShareResult';
import { LoadError } from '../../components/LoadError';
import { randomSeed } from '../../core/game-engine/random';
import type { Locale, Translator } from '../../core/i18n';
import { PhotoCredit, type Credit } from '../shared/daily/PhotoCredit';
import shared from '../shared/sudoku/SudokuGame.module.css';
import styles from './AerialEye.module.css';
import {
  clampPoint,
  distance,
  flightTargets,
  fromScreen,
  points,
  RADIUS,
  SETS,
  type Flight,
  type Point,
  type Target,
} from './targets';
import { usePhoto } from './usePhoto';

const fresh = (): Flight => ({ seed: randomSeed() >>> 0, set: 0 });
type Options = { locale: Locale; t: Translator; start: (code: Flight) => void };

const spotLink = (code: Flight) =>
  gameLink('aerial-eye', { spot: '1-' + code.seed + '-' + code.set });
export function SpotStart({ invite, t, start, locale }: Options & { invite?: Flight }) {
  return (
    <section className={styles.modeCard}>
      <h3>
        <Crosshair size={18} />
        {t('spot.title')}
      </h3>
      <p className={shared.hintText}>{t('spot.hint')}</p>
      <ChallengeLaunch
        gameId="aerial-eye"
        testId="spot-start"
        locale={locale}
        key={invite ? spotLink(invite) : 'free'}
        invite={invite}
        fresh={fresh}
        link={spotLink}
        label={t('spot.start')}
        sharedLabel={t('spot.invite')}
        start={start}
      />
    </section>
  );
}

export function SpotGame({
  code,
  t,
  locale,
  start,
  exit,
  credits,
  name,
  onScore,
}: Options & {
  code: Flight;
  exit: () => void;
  credits: Record<string, Credit>;
  name: (id: string) => string;
  onScore: (score: number) => void;
}) {
  const [scores, setScores] = useState<number[]>([]);
  const targets = flightTargets(code);
  const total = scores.reduce((a, b) => a + b, 0);
  const target = targets[scores.length];
  const leave = (
    <button type="button" className="btn" onClick={exit} data-testid="spot-exit">
      {t('play.menu')}
    </button>
  );
  if (!target)
    return (
      <div className={shared.menu}>
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('spot.title')}</h2>
          <p className={styles.bigTotal} data-testid="spot-result">
            {total} / {targets.length * 100}
          </p>
          <ol className={styles.roundList}>
            {targets.map((x, i) => (
              <li key={x.id}>
                <span>{name(x.id)}</span>
                <b>{scores[i]}</b>
              </li>
            ))}
          </ol>
          <ShareResult
            gameId="aerial-eye"
            title={t('title') + ' · ' + t('spot.title')}
            heading={total + ' / ' + targets.length * 100}
            lines={[
              scores.map((s) => (s === 100 ? '🟩' : s >= 50 ? '🟨' : s ? '🟧' : '⬛')).join(''),
            ]}
            locale={locale}
            url={spotLink(code)}
          />
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              data-testid="spot-again"
              onClick={() => start(code.set + 1 < SETS ? { ...code, set: code.set + 1 } : fresh())}
            >
              {t(code.set + 1 < SETS ? 'spot.more' : 'spot.shuffle')}
            </button>
            {leave}
          </div>
        </div>
      </div>
    );
  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        <span>{t('spot.set', { n: code.set + 1 })}</span>
        <span>
          {scores.length + 1} / {targets.length}
        </span>
        <span>
          {total} / {targets.length * 100}
        </span>
        {leave}
      </div>
      <SpotRound
        key={target.id}
        target={target}
        locale={locale}
        t={t}
        name={name(target.id)}
        credit={credits[target.id]!}
        onScore={onScore}
        next={(n) => setScores([...scores, n])}
      />
    </div>
  );
}

function SpotRound({
  target,
  locale,
  t,
  name,
  credit,
  onScore,
  next,
}: {
  target: Target;
  locale: Locale;
  t: Translator;
  name: string;
  credit: Credit;
  onScore: (n: number) => void;
  next: (n: number) => void;
}) {
  const photo = usePhoto(target.id);
  const [ready, setReady] = useState(false);
  const [pin, setPin] = useState<Point | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const over = score !== null;
  const { width, height } = target;
  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 10 : 1;
    const p = pin ?? { x: width / 2, y: height / 2 };
    const moves: Record<string, Point> = {
      ArrowLeft: { x: p.x - step, y: p.y },
      ArrowRight: { x: p.x + step, y: p.y },
      ArrowDown: { x: p.x, y: p.y + step },
      ArrowUp: { x: p.x, y: p.y - step },
    };
    const point = moves[e.key];
    if (!point || over || !ready) return;
    e.preventDefault();
    setPin(clampPoint(target, point));
  };
  if (photo.failed) return <LoadError onRetry={photo.retry} />;
  const prompt = target[locale];
  return (
    <section className={styles.card}>
      <h3 className={styles.name} data-testid="spot-prompt">
        {prompt}
      </h3>
      <p className={styles.keys}>{t(over ? 'spot.legend' : 'spot.keys')}</p>
      <button
        type="button"
        className={styles.scene}
        disabled={!ready || over}
        aria-label={prompt}
        style={{ aspectRatio: width + '/' + height, maxWidth: width * 1.35 }}
        data-testid="spot-scene"
        onKeyDown={move}
        onClick={(e) => {
          if (e.detail === 0) setPin(pin ?? clampPoint(target, { x: width / 2, y: height / 2 }));
          else
            setPin(
              fromScreen(target, e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY),
            );
        }}
      >
        {photo.url && (
          <img
            src={photo.url}
            draggable={false}
            alt=""
            onLoad={() => setReady(true)}
            onError={photo.onError}
          />
        )}
        <svg viewBox={'0 0 ' + width + ' ' + height} aria-hidden="true">
          {over && pin && (
            <>
              <line
                x1={pin.x}
                y1={pin.y}
                x2={target.x}
                y2={target.y}
                stroke="white"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle
                cx={target.x}
                cy={target.y}
                r={RADIUS}
                fill="#29fabc42"
                stroke="#05271d"
                strokeWidth="5"
              />
              <circle
                cx={target.x}
                cy={target.y}
                r={RADIUS}
                fill="none"
                stroke="#53ffbf"
                strokeWidth="3"
                data-testid="spot-ring"
              />
            </>
          )}
          {pin && (
            <g transform={'translate(' + pin.x + ' ' + pin.y + ')'}>
              <circle r="6" fill="#ffb400" stroke="#16111a" strokeWidth="2" />
              <circle r="2" fill="white" />
            </g>
          )}
        </svg>
      </button>
      {over && pin ? (
        <div className={styles.actions}>
          <div role="status" data-testid="spot-score">
            <strong>
              {name} <span style={{ whiteSpace: 'nowrap' }}>{score} / 100</span>
            </strong>
            <p>{t('spot.distance', { n: Math.round(distance(target, pin)) })}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            data-testid="spot-next"
            onClick={() => next(score)}
          >
            {t('play.next')}
          </button>
        </div>
      ) : (
        <>
          <p className={styles.small} aria-live="polite" data-testid="spot-position">
            {pin ? t('spot.position', { x: pin.x, y: pin.y }) : t(ready ? 'spot.empty' : 'loading')}
          </p>
          <button
            className="btn btn-primary"
            type="button"
            disabled={!pin || !ready}
            data-testid="spot-lock"
            onClick={() => {
              if (pin && !over) {
                const n = points(target, pin);
                setScore(n);
                onScore(n);
              }
            }}
          >
            {t('spot.lock')}
          </button>
        </>
      )}
      <div className={styles.source}>
        <PhotoCredit credit={credit} prefix="ae" t={t} es={locale === 'es'} />
      </div>
    </section>
  );
}
