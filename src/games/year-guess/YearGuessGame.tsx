import { gameHidden, onGameVisibilityChange } from '../../core/input/game-visibility';
import { archiveDates } from './archiveDates';
import { milestones } from './milestones';
import { runs } from '../shared/daily/runs';
import { ResumeRuns } from '../shared/daily/ResumeRuns';
import { RunNotice, useRunSaves } from '../shared/daily/useRunSaves';
import { ComparisonStart, ComparisonPractice } from '../shared/daily/ComparisonPractice';
import { comparisonCode, type ComparisonCode } from '../shared/daily/comparisons';
import { launchSources } from './context';
import { yearPairs } from './comparisons';
import { ArchivePicker, useDailyNumber } from '../shared/daily/Archive';
/**
 * Year Guess screens: menu (daily, endless with difficulty, era and topic, resume, record), play
 * (the event, the timeline, nudges and a typed year), reveal (answer, error, the event's
 * tolerance, source) and results (a timeline of every guess against the truth).
 */
import { copyResult } from '../../app/copy-result';
import {
  Timer,
  BarChart3,
  CalendarDays,
  Copy,
  Infinity as InfinityIcon,
  Lock,
  Play,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LoadError } from '../../components/LoadError';
import { useAsset } from '../../core/assets/useAsset';
import { useLatest } from '../../core/game-engine/hooks';
import { randomSeed } from '../../core/game-engine/random';
import type { GameProps } from '../../core/game-engine/types';
import { createTranslator, type Translator } from '../../core/i18n';
import { CountUp, dailyStreak } from '../shared/daily/daily';
import shared from '../shared/sudoku/SudokuGame.module.css';
import {
  astro,
  awaiting,
  current,
  dayNumber,
  DIFFICULTIES,
  ERA_FILTERS,
  eraOf,
  eventAt,
  PIONEER_FLYBY,
  finish,
  fromAstro,
  guess,
  halfLife,
  isSession,
  isYear,
  MAX_YEAR,
  MIN_YEAR,
  newDaily,
  newEndless,
  next,
  parseYear,
  shareText,
  TOPICS,
  yearAt,
  yearsApart,
  type Difficulty,
  type EraFilter,
  type EventData,
  type Session,
  type Topic,
} from './engine';
import { STRINGS } from './i18n';
import { Timeline } from './Timeline';
import styles from './YearGuess.module.css';
import { SOUNDS } from './sounds';

interface Tally {
  rounds: number;
  sum: number;
  exact: number;
}
type SavedRun = Session & { entry?: { draft: number; typed: string } };
interface Saved {
  session: SavedRun | null;
  paused?: SavedRun[];
  daily: { [day: string]: number };
  seen: number[];
  difficulty: Difficulty;
  era: EraFilter;
  topic: Topic;
  record: Tally;
}
const sameSettings = (a: Session, b: Pick<Session, 'difficulty' | 'topic' | 'era'>) =>
  a.difficulty === b.difficulty && a.topic === b.topic && a.era === b.era;
const endlessRun = (saved: Saved) =>
  runs(saved).find((s) => s.mode === 'endless' && sameSettings(s, saved));
const EMPTY: Saved = {
  session: null,
  daily: {},
  seen: [],
  difficulty: 'normal',
  era: 'all',
  topic: 'all',
  record: { rounds: 0, sum: 0, exact: 0 },
};
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    (s.session === null || isSession(s.session)) &&
    typeof s.daily === 'object' &&
    Array.isArray(s.seen) &&
    DIFFICULTIES.includes(s.difficulty) &&
    ERA_FILTERS.includes(s.era) &&
    TOPICS.includes(s.topic) &&
    typeof s.record?.rounds === 'number'
  );
};
const loadData = () => import('./events.json').then((m) => m.default as unknown as EventData);
const grade = (n: number) => (n >= 90 ? 3 : n >= 60 ? 2 : n >= 30 ? 1 : 0);
const NUDGES = [-100, -10, -1, 1, 10, 100];
/** Where the marker starts: the middle of the timeline (around 1800). */
const START = yearAt(0.5);
const isTimedPractice = (s: Session) => s.mode === 'endless' && s.limit === 5;

// Mounted once per unanswered practice round. Use elapsed foreground time
// so throttled timers neither extend a visible round nor charge a hidden tab.
function RoundClock({ expire, label }: { expire: () => void; label: string }) {
  const onExpire = useLatest(expire);
  const [seconds, setSeconds] = useState(20);
  useEffect(() => {
    let remaining = 20000;
    let last = gameHidden() ? null : performance.now();
    const tick = () => {
      if (remaining <= 0) return;
      const now = performance.now();
      if (last !== null) remaining -= now - last;
      last = gameHidden() ? null : now;
      if (remaining <= 0) onExpire.current();
      else setSeconds(Math.ceil(remaining / 1000));
    };
    const timer = window.setInterval(tick, 100);
    const unsubscribeVisibility = onGameVisibilityChange(tick);
    return () => {
      window.clearInterval(timer);
      unsubscribeVisibility();
    };
  }, [onExpire]);
  return (
    <div className={styles.clock} data-low={seconds <= 5}>
      <progress max={20} value={seconds} aria-label={label} />
      <span role="timer" data-testid="yg-clock">
        {seconds} s
      </span>
    </div>
  );
}

export function YearGuessGame({ services }: GameProps) {
  const { locale } = services;
  const lang = locale === 'es' ? 'es' : 'en';
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const asset = useAsset(loadData);
  const data = asset.value;
  const slot = useMemo(
    () => services.saveSlot<Saved>({ schema: 1, validate: isSaved }),
    [services],
  );
  const [view, setView] = useState<'menu' | 'play' | 'results'>('menu');
  const [session, setSession] = useState<Session | null>(null);
  const [draft, setDraft] = useState(START);
  const [typed, setTyped] = useState('');
  const [expired, setExpired] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [comparison, setComparison] = useState<ComparisonCode | null>(null);
  const [copied, setCopied] = useState(false);

  const draftRef = useLatest(draft);
  const today = useDailyNumber(dayNumber());
  const subjectRef = useRef<HTMLHeadingElement>(null);
  const answerRef = useRef<HTMLParagraphElement>(null);
  const finalRef = useRef<HTMLParagraphElement>(null);
  const typedRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Previous controls unmount on lock, next and finish.
    if (view === 'results') finalRef.current?.focus();
    else if (view === 'play') (answerRef.current ?? subjectRef.current)?.focus();
  }, [view, session]);

  const { saved, savedRef, loaded, writing, pick, saveRun, checkpoint, issue, resume } =
    useRunSaves<SavedRun, Saved>(slot, EMPTY, today, isSession, sameSettings);
  if (issue)
    return (
      <RunNotice
        locale={locale}
        issue={issue}
        resume={resume}
        leave={() => {
          setComparison(null);
          setView('menu');
        }}
      />
    );
  if (asset.error) return <LoadError onRetry={asset.retry} />;
  if (!data || !loaded)
    return (
      <p className={styles.loading} data-testid="yg-loading">
        {t('loading')}
      </p>
    );

  const fmtYear = (y: number) =>
    y < 0 ? t('year.bc', { y: -y }) : y < 1000 ? t('year.ad', { y }) : String(y);
  const begin = (run: SavedRun) => {
    checkpoint.cancel();
    const { entry, ...s } = run;
    setSession(s);
    const r = current(s);
    const y = r.guess ?? (entry && isYear(entry.draft) ? entry.draft : START);
    setDraft(y);
    draftRef.current = y;
    setTyped(r.guess === null && typeof entry?.typed === 'string' ? entry.typed : '');
    setInvalid(false);
    setCopied(false);
    setExpired(false);
    setView('play');
    if (!isTimedPractice(s)) saveRun(run);
  };
  const seedFor = () =>
    (services.launchParams.deal ? Number(services.launchParams.deal) : randomSeed()) >>> 0;
  const startDaily = () => {
    const r = runs(saved).find((s) => s.mode === 'daily' && s.day === today);
    begin(r ?? newDaily(data, today));
  };
  const startEndless = () => {
    const { difficulty, era, topic, seen } = savedRef.current;
    begin(
      endlessRun(savedRef.current) ??
        newEndless(data, seedFor(), difficulty, era, topic, new Set(seen)),
    );
  };
  const startTimed = () => {
    const { difficulty, era, topic, seen } = savedRef.current;
    begin(newEndless(data, seedFor(), difficulty, era, topic, new Set(seen), 5));
  };
  const copy = (text: string) =>
    void copyResult(
      'year-guess',
      text,
      view === 'menu' ? today : session?.mode === 'daily' ? session.day : undefined,
    ).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  if (comparison)
    return (
      <ComparisonPractice
        key={comparisonCode(comparison)}
        data={data}
        deal={yearPairs}
        id="year-guess"
        title={t('title')}
        locale={locale}
        code={comparison}
        start={setComparison}
        exit={() => setComparison(null)}
        question={(group) => t('compare.' + group)}
        format={fmtYear}
        gap={(pair) => t('compare.gap', { n: yearsApart(pair.left.value, pair.right.value) })}
        onAnswer={(ok) => services.playSound(ok ? SOUNDS.good! : SOUNDS.poor!)}
      />
    );
  if (view === 'menu' || !session)
    return (
      <Menu
        t={t}
        saved={saved}
        today={today}
        copied={copied}
        comparisons={
          <ComparisonStart
            locale={locale}
            raw={services.launchParams.compare}
            start={setComparison}
          />
        }
        onDaily={startDaily}
        onEndless={startEndless}
        onTimed={startTimed}
        onResume={begin}
        onPick={pick}
        onShare={copy}
      />
    );

  const timed = isTimedPractice(session);
  if (view === 'results') {
    const hasArchive = session.rounds.some(
      (round) => round.guess !== null && archiveDates[eventAt(data, round.event).qid],
    );
    return (
      <div className={shared.menu}>
        <div className={shared.menuCard} data-testid="yg-results">
          {writing && (
            <p role="status" data-testid="yg-saving">
              {t('play.saving')}
            </p>
          )}
          <h2 className={shared.menuTitle}>
            {session.mode === 'daily'
              ? t('results.daily', { n: session.day + 1 })
              : t(timed ? 'timed.title' : 'results.endless')}
          </h2>
          <p className={styles.bigTotal} ref={finalRef} tabIndex={-1} data-testid="yg-final">
            {t('results.total', {
              total: session.total,
              max: (session.limit || session.count) * 100,
            })}
          </p>
          <p className={shared.hintText}>
            {t('results.avg', { n: session.count ? Math.round(session.total / session.count) : 0 })}
          </p>
          <section className={styles.recap}>
            <h3>{t('results.timeline')}</h3>
            <Timeline
              value={START}
              answer={null}
              disabled
              label={t('results.timeline')}
              format={fmtYear}
              markers={session.rounds
                .filter((r) => r.guess !== null)
                .map((r, i) => ({
                  guess: r.guess!,
                  answer: eventAt(data, r.event).year,
                  label: String(i + 1),
                }))}
            />
            <p className={styles.legend}>
              <span>
                <b className={styles.dotKey}>●</b> {t('results.guess')}
              </span>
              <span>
                <b className={styles.starKey}>★</b>{' '}
                {t(hasArchive ? 'archive.legend' : 'results.actual')}
              </span>
            </p>
          </section>
          <ol className={styles.roundList}>
            {session.rounds
              .filter((r) => r.guess !== null)
              .map((r, i) => {
                const e = eventAt(data, r.event);
                return (
                  <li key={i} data-grade={grade(r.score ?? 0)}>
                    <span>
                      <strong>
                        {i + 1}. {e.name[lang]}
                      </strong>
                      <small>
                        {t(archiveDates[e.qid] ? 'k.archive' : `k.${e.kind}`)} · {fmtYear(e.year)} ·{' '}
                        {fmtYear(r.guess!)}
                      </small>
                    </span>
                    <b>{r.score}</b>
                  </li>
                );
              })}
          </ol>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn"
              onClick={() =>
                copy(shareText(session, timed ? t('title') + ' · ' + t('timed.title') : t('title')))
              }
              data-testid="yg-share"
            >
              <Copy size={16} /> {copied ? t('menu.copied') : t('menu.share')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={timed ? startTimed : startEndless}
              data-testid="yg-again"
            >
              {timed ? <Timer size={16} /> : <InfinityIcon size={16} />}{' '}
              {t(timed ? 'timed.again' : 'results.again')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setView('menu');
              }}
              data-testid="yg-menu-btn"
            >
              {t('play.menu')}
            </button>
          </div>
        </div>
      </div>
    );
  }
  const r = current(session);
  const e = eventAt(data, r.event);
  const over = r.guess !== null;
  const shown = r.guess ?? draft;
  const archive = archiveDates[e.qid];
  const century = Math.floor((Math.abs(e.year) - 1) / 100) * 100;
  const description = archive
    ? t('archive.range', {
        lo: fmtYear(e.year < 0 ? -century - 100 : century + 1),
        hi: fmtYear(e.year < 0 ? -century - 1 : century + 100),
      })
    : e.description[lang];
  const milestone = milestones[e.qid];

  const setYear = (y: number) => {
    if (!timed) checkpoint.queue({ ...session, entry: { draft: y, typed: '' } });
    draftRef.current = y;
    setDraft(y);
    setTyped('');
    setInvalid(false);
  };
  const showError = () => {
    setInvalid(true);
    typedRef.current?.focus();
  };
  const nudge = (n: number) => {
    const base = typed.trim() ? parseYear(typed) : draftRef.current;
    if (base === null) return showError();
    const a = Math.min(astro(MAX_YEAR), Math.max(astro(MIN_YEAR), astro(base) + n));
    setYear(fromAstro(a));
  };
  const lockIn = (timeout = false) => {
    if (!awaiting(session)) return;
    let y = draftRef.current;
    if (typed.trim()) {
      const p = parseYear(typed);
      if (p === null && !timeout) {
        return showError();
      }
      if (p !== null) {
        y = p;
        setYear(p);
      }
    }
    const s = guess(session, data, y);
    const nr = current(s);
    const svc = servicesRef.current;
    setSession(s);
    svc.playSound(nr.score! >= 90 ? SOUNDS.great! : nr.score! >= 50 ? SOUNDS.good! : SOUNDS.poor!);
    if (timed) {
      setExpired(timeout);
      return;
    }
    const exact = nr.guess === e.year;
    checkpoint.cancel();
    saveRun(
      s,
      (latest) => {
        const rec = latest.record;
        const record: Tally = {
          rounds: rec.rounds + 1,
          sum: rec.sum + nr.score!,
          exact: rec.exact + (exact ? 1 : 0),
        };
        const seen = [...latest.seen.filter((k) => k !== e.index), e.index];
        const daily = latest.daily;
        return {
          record,
          seen,
          daily: s.status === 'done' && s.mode === 'daily' ? { ...daily, [s.day]: s.total } : daily,
        };
      },
      ({ daily }) => {
        svc.unlockAchievement('first-year');
        if (exact) svc.unlockAchievement('exact');
        if (eraOf(e.year) === 'ancient' && nr.score! >= 80) svc.unlockAchievement('antiquarian');
        if (s.status === 'done') {
          svc.recordResult({
            outcome: 'complete',
            score: s.total,
            mode: s.mode === 'daily' ? 'daily' : `endless:${s.difficulty}`,
          });
          if (s.mode === 'daily') {
            if (s.rounds.every((x) => (x.score ?? 0) >= 60)) svc.unlockAchievement('historian');
            if (dailyStreak(daily, today) >= 7) svc.unlockAchievement('week');
          }
        }
      },
    );
  };
  const onNext = () => {
    if (session.status === 'done') return setView('results');
    begin(next(session, data, new Set(savedRef.current.seen)));
  };
  const onEnd = () => {
    if (timed) return setView('menu');
    checkpoint.cancel();
    const s = finish(session);
    const svc = servicesRef.current;
    saveRun(s, undefined, () => {
      if (s.count > 0)
        svc.recordResult({
          outcome: 'complete',
          score: s.total,
          mode: `endless:${s.difficulty}`,
        });
    });
    setSession(s);
    setView(s.count > 0 ? 'results' : 'menu');
  };
  const onBoxKey = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (ev.key === 'Enter' && (ev.target as HTMLElement).tagName !== 'BUTTON') {
      ev.preventDefault();
      lockIn();
    }
  };
  const off = over ? yearsApart(r.guess!, e.year) : 0;

  return (
    <div className={styles.wrap} data-testid="yg-play">
      <div className={styles.bar}>
        <span>
          {timed
            ? t('timed.title')
            : session.mode === 'daily'
              ? t('play.daily', { n: session.day + 1 })
              : t('play.endless', {
                  difficulty: t(`diff.${session.difficulty}`),
                  era: t(`era.${session.era}`),
                  topic: t(`topic.${session.topic}`),
                })}
        </span>
        <span data-testid="yg-round">
          {session.limit
            ? t('play.round', { n: session.count + (over ? 0 : 1), of: session.limit })
            : t('play.roundN', { n: session.count + (over ? 0 : 1) })}
        </span>
        <span data-testid="yg-total">{t('play.total', { n: session.total })}</span>
      </div>
      {timed && !over && (
        <RoundClock key={session.count} expire={() => lockIn(true)} label={t('timed.remaining')} />
      )}
      {expired && (
        <p role="status" className={shared.hintText} data-testid="yg-timeout">
          {t('timed.expired', { year: fmtYear(shown) })}
        </p>
      )}
      <div className={styles.card}>
        <div>
          <span className={styles.kind}>
            {t(archiveDates[e.qid] ? 'k.archive' : `k.${e.kind}`)}
          </span>
          <h3
            className={styles.name}
            ref={subjectRef}
            tabIndex={-1}
            aria-describedby={description ? 'yg-description yg-prompt' : 'yg-prompt'}
            data-testid="yg-subject"
          >
            {e.name[lang]}
          </h3>
          {description && (
            <p className={styles.desc} id="yg-description">
              {description}
            </p>
          )}
        </div>
        <p className={styles.question} id="yg-prompt" data-testid="yg-question">
          {t(
            archive
              ? 'q.archive'
              : milestone
                ? 'q.milestone'
                : e.qid === PIONEER_FLYBY
                  ? 'q.flyby'
                  : `q.${e.kind}`,
          )}
        </p>
        <div onKeyDown={onBoxKey}>
          <Timeline
            value={shown}
            onChange={setYear}
            answer={over ? e.year : null}
            disabled={over}
            label={t('play.timeline')}
            format={fmtYear}
          />
        </div>

        {over ? (
          <div className={styles.reveal} data-testid="yg-reveal">
            {writing && (
              <p role="status" data-testid="yg-saving">
                {t('play.saving')}
              </p>
            )}
            <div className={styles.scoreRow}>
              <div className={styles.score} data-grade={grade(r.score!)}>
                <small>{t('reveal.points')}</small>
                <strong data-testid="yg-score">
                  <CountUp to={r.score!} instant={services.reducedMotion} />
                </strong>
              </div>
              <div className={styles.facts}>
                <p
                  ref={answerRef}
                  tabIndex={-1}
                  aria-describedby={archive ? 'yg-difference yg-context' : 'yg-difference'}
                  data-testid="yg-answer"
                >
                  <b>
                    {t(archive ? 'archive.answer' : 'reveal.answer', { year: fmtYear(e.year) })}
                  </b>
                </p>
                <p id="yg-difference" data-testid="yg-off">
                  {off === 0
                    ? t('reveal.exact')
                    : off === 1
                      ? t('reveal.offOne')
                      : t('reveal.off', { n: off })}
                </p>
                <p className={styles.unit}>
                  {t('reveal.half', { h: Math.round(halfLife(e.year)) })}
                </p>
              </div>
            </div>
            {archive && (
              <p id="yg-context" data-testid="yg-context">
                {archive[lang]}{' '}
                <a className={styles.source} href={archive.url} target="_blank" rel="noreferrer">
                  {archive.source}
                </a>
              </p>
            )}
            {milestone ? (
              <p data-testid="yg-milestone">
                {milestone.detail?.[lang]}{' '}
                <a className={styles.source} href={milestone.url} target="_blank" rel="noreferrer">
                  {milestone.source}
                </a>
              </p>
            ) : e.qid === PIONEER_FLYBY ? (
              <p data-testid="yg-flyby">
                {t('reveal.flyby')}{' '}
                <a
                  className={styles.source}
                  target="_blank"
                  rel="noreferrer"
                  href="https://science.nasa.gov/mission/pioneer-10/"
                >
                  NASA Science
                </a>
              </p>
            ) : (
              <a
                className={styles.source}
                href={`https://www.wikidata.org/wiki/${e.qid}`}
                target="_blank"
                rel="noreferrer"
              >
                {t('reveal.source', { id: e.qid })}
              </a>
            )}
            {launchSources[e.qid] && (
              <a
                className={styles.source}
                data-testid="yg-launch-source"
                href={launchSources[e.qid]}
                target="_blank"
                rel="noreferrer"
              >
                {launchSources[e.qid]?.startsWith('https://www.esa.int/') ? 'ESA' : 'NASA'}
              </a>
            )}
            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-primary"
                autoFocus
                onClick={onNext}
                data-testid="yg-next"
              >
                {session.status === 'done' ? t('play.results') : t('play.next')}
              </button>
              {!timed && session.status === 'playing' && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    checkpoint.flush();
                    setView('menu');
                  }}
                  data-testid="yg-pause"
                >
                  {t('play.pause')}
                </button>
              )}
              {session.mode === 'endless' && (!timed || session.status !== 'done') && (
                <button type="button" className="btn" onClick={onEnd} data-testid="yg-end">
                  {t(timed ? 'timed.leave' : 'play.end')}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.answerBox} onKeyDown={onBoxKey} data-testid="yg-answer-box">
            <div className={styles.nudge}>
              {NUDGES.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="btn"
                  onClick={() => nudge(n)}
                  aria-label={
                    Math.abs(n) === 1
                      ? t(n < 0 ? 'play.earlierOne' : 'play.laterOne')
                      : t(n < 0 ? 'play.earlier' : 'play.later', { n: Math.abs(n) })
                  }
                  data-testid={`yg-nudge-${n}`}
                >
                  {n > 0 ? `+${n}` : `−${-n}`}
                </button>
              ))}
            </div>
            <label className={styles.typed}>
              <span>{t('play.type')}</span>
              <input
                type="text"
                inputMode="text"
                placeholder={t('play.typeHint')}
                value={typed}
                onChange={(ev) => {
                  if (!timed)
                    checkpoint.queue({
                      ...session,
                      entry: { typed: ev.target.value, draft: draftRef.current },
                    });
                  setTyped(ev.target.value);
                  setInvalid(false);
                }}
                ref={typedRef}
                aria-invalid={invalid}
                aria-describedby={invalid ? 'yg-warning' : undefined}
                data-testid="yg-typed"
              />
            </label>
            {invalid && (
              <p className={styles.warn} id="yg-warning" role="alert">
                {t('play.invalid')}
              </p>
            )}
            <p className={styles.keys}>{t('play.keys')}</p>
            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => lockIn()}
                data-testid="yg-lock"
              >
                <Lock size={16} /> {t('play.submit')} ·{' '}
                {fmtYear(typed.trim() ? (parseYear(typed) ?? draft) : draft)}
              </button>
              {!timed && session.status === 'playing' && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    checkpoint.flush();
                    setView('menu');
                  }}
                  data-testid="yg-pause"
                >
                  {t('play.pause')}
                </button>
              )}
              {session.mode === 'endless' && (!timed || session.status !== 'done') && (
                <button type="button" className="btn" onClick={onEnd} data-testid="yg-end">
                  {t(timed ? 'timed.leave' : 'play.end')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Menu({
  t,
  saved,
  today,
  copied,
  onDaily,
  onEndless,
  onTimed,
  onResume,
  comparisons,
  onPick,
  onShare,
}: {
  t: Translator;
  saved: Saved;
  today: number;
  copied: boolean;
  onDaily: () => void;
  onEndless: () => void;
  onTimed: () => void;
  onResume: (run: SavedRun) => void;
  comparisons: React.ReactNode;
  onPick: (p: Partial<Saved>) => void;
  onShare: (text: string) => void;
}) {
  const r = saved.record;
  const done = saved.daily[today];
  return (
    <div className={shared.menu}>
      <div className={shared.menuCard} data-testid="yg-menu">
        <div>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <ArchivePicker />
          <p className={shared.hintText}>{t('subtitle')}</p>
        </div>
        {comparisons}
        <ResumeRuns<SavedRun>
          t={t}
          prefix="yg"
          saved={saved}
          today={today}
          onResume={onResume}
          awaiting={awaiting}
          describe={(run) =>
            run.mode === 'daily'
              ? t('play.daily', { n: run.day + 1 })
              : t('play.endless', {
                  difficulty: t('diff.' + run.difficulty),
                  era: t('era.' + run.era),
                  topic: t('topic.' + run.topic),
                })
          }
        />
        <section className={styles.modeCard}>
          <h3>
            <CalendarDays size={18} /> {t('menu.daily', { n: today + 1 })}
          </h3>
          <p className={shared.hintText}>{t('menu.dailyHint')}</p>
          {done !== undefined ? (
            <div className={shared.menuActions}>
              <strong data-testid="yg-daily-done">{t('menu.dailyDone', { score: done })}</strong>
              <button
                type="button"
                className="btn"
                onClick={() => onShare(`${t('title')} #${today + 1} — ${done}/500`)}
              >
                <Copy size={16} /> {copied ? t('menu.copied') : t('menu.share')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onDaily}
              data-testid="yg-daily"
            >
              <Play size={16} /> {t('menu.start')}
            </button>
          )}
        </section>
        <section className={styles.modeCard}>
          <h3>
            <InfinityIcon size={18} /> {t('menu.endless')}
          </h3>
          <p className={shared.hintText}>{t('menu.endlessHint')}</p>
          <fieldset className={shared.group}>
            <legend>{t('menu.difficulty')}</legend>
            <div className={shared.segmented}>
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={saved.difficulty === d}
                  onClick={() => onPick({ difficulty: d })}
                  data-testid={`yg-diff-${d}`}
                >
                  {t(`diff.${d}`)}
                </button>
              ))}
            </div>
            <p className={shared.hintText}>{t(`diff.${saved.difficulty}.hint`)}</p>
          </fieldset>
          <fieldset className={shared.group}>
            <legend>{t('menu.era')}</legend>
            <div className={styles.chips}>
              {ERA_FILTERS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="chip"
                  aria-pressed={saved.era === k}
                  onClick={() => onPick({ era: k })}
                  data-testid={`yg-era-${k}`}
                >
                  {t(`era.${k}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className={shared.group}>
            <legend>{t('menu.topic')}</legend>
            <div className={styles.chips}>
              {TOPICS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="chip"
                  aria-pressed={saved.topic === k}
                  onClick={() => onPick({ topic: k })}
                  data-testid={`yg-topic-${k}`}
                >
                  {t(`topic.${k}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onEndless}
            data-testid="yg-endless"
          >
            <Play size={16} /> {t(endlessRun(saved) ? 'menu.resume' : 'menu.start')}
          </button>
        </section>
        <section className={styles.modeCard}>
          <h3>
            <Timer size={18} />
            {t('timed.title')}
          </h3>
          <p className={shared.hintText}>{t('timed.hint')}</p>
          <button type="button" className="btn" onClick={onTimed} data-testid="yg-timed">
            <Play size={16} />
            {t('timed.start')}
          </button>
        </section>
        <section className={styles.modeCard} data-testid="yg-record">
          <h3>
            <BarChart3 size={18} /> {t('menu.stats')}
          </h3>
          <dl className={styles.stats}>
            <div>
              <dt>{t('stats.rounds')}</dt>
              <dd>{r.rounds}</dd>
            </div>
            <div>
              <dt>{t('stats.average')}</dt>
              <dd>{r.rounds ? Math.round(r.sum / r.rounds) : '—'}</dd>
            </div>
            <div>
              <dt>{t('stats.exact')}</dt>
              <dd>{r.exact}</dd>
            </div>
            <div>
              <dt>{t('stats.streak')}</dt>
              <dd>{dailyStreak(saved.daily, today)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
