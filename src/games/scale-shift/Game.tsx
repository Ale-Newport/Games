import { count } from '../../app/activity';
import { useEffect, useRef, useState } from 'react';
import { Calculator, ArrowRight } from 'lucide-react';
import type { GameProps } from '../../core/game-engine/types';
import type { Locale } from '../../core/i18n';
import { randomSeed } from '../../core/game-engine/random';
import { ShareResult } from '../../components/ShareResult';
import { gameLink } from '../../app/router';
import { dailyStreak } from '../shared/daily/daily';
import { DIFFICULTIES, TOPICS, type Difficulty, type Topic } from '../order-of-magnitude/engine';
import { compareMeasurement } from './measurements';
import { bank, describeQuestion } from './questions';
import {
  calculate,
  daily,
  dayNumber,
  deal,
  empty,
  factors,
  invitation,
  isSaved,
  iso,
  score,
  submit,
  type Pack,
  packOf,
  trioCode,
  type Run,
  type Saved,
} from './engine';
import { advance } from './progress';
import styles from './game.module.css';

export function Rules({ locale }: { locale: Locale }) {
  return (
    <p>
      {locale === 'es'
        ? 'Un intento por pregunta. Puedes usar paréntesis y operaciones. Comparamos tu estimación con el valor del modelo dividiendo el mayor entre el menor. Tanto el doble como la mitad dan 2×. Gana la media más baja. El reto cambia a las 00:00 UTC. El archivo no modifica tu racha.'
        : 'One estimate per question. Use parentheses and arithmetic if you like. Divide the larger of your guess and the model answer by the smaller. Double and half both give 2×. Aim for the lowest average. A new daily trio arrives at 00:00 UTC. Archive play never changes your streak.'}
    </p>
  );
}
type Mode = 'daily' | 'free' | 'archive' | 'friend';
interface Match {
  mode: Mode;
  day: number;
  run: Run;
}
export function Game({ services }: GameProps) {
  const { locale, launchParams } = services;
  const es = locale === 'es';
  const t = (en: string, sp: string) => (es ? sp : en);
  const [today, setToday] = useState(() => Math.max(0, dayNumber()));
  const [slot] = useState(() => services.saveSlot<Saved>({ schema: 1, validate: isSaved }));
  const [saved, setSaved] = useState<Saved | null>(null);
  const [saving, setSaving] = useState(false);
  const [synced, setSynced] = useState(false);
  const [failed, setFailed] = useState(false);
  const challenge = !!invitation(launchParams.trio);
  const [match, setMatch] = useState<Match | null>(null);
  useEffect(() => {
    if (!challenge) return;
    const timer = setTimeout(() => count('challengeOpen', 'scale-shift'), 0);
    return () => clearTimeout(timer);
  }, [challenge]);
  const [level, setLevel] = useState<Difficulty>('normal');
  const [pack, setPack] = useState<Pack>('v1');
  const [topic, setTopic] = useState<Topic>('all');
  const [date, setDate] = useState(() => iso(today - 1));
  const [reveal, setReveal] = useState(false);
  const [guess, setGuess] = useState('');
  const [calc, setCalc] = useState(false);
  const [error, setError] = useState(false);
  const busy = useRef(false);
  const focus = useRef<HTMLHeadingElement>(null);
  const friend = invitation(launchParams.trio);
  const requested = Number(launchParams.day);
  const fmt = (n: number) => n.toLocaleString(locale, { maximumSignificantDigits: 6 });
  const mult = (n: number) =>
    n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '×';
  useEffect(() => {
    let alive = true;
    void slot
      .load()
      .then((data) => {
        if (alive) setSaved(data ?? empty);
      })
      .catch(() => {
        if (alive) {
          setFailed(true);
          setSaved(empty);
        }
      });
    const timer = window.setInterval(() => setToday(Math.max(0, dayNumber())), 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [slot]);
  useEffect(() => {
    if (match) {
      focus.current?.focus({ preventScroll: true });
      focus.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [match, reveal]);
  if (!saved) return <p role="status">…</p>;
  // The slot binds a single profile. Only the transaction that appends the
  // estimate may report a completed run to the platform.
  const update = async (change: (current: Saved) => Saved): Promise<Saved> => {
    setSaving(true);
    try {
      if (failed) return change(saved);
      if (slot.update) return await slot.update((data) => change(data ?? empty));
      const data = change(saved);
      await slot.save(data);
      return data;
    } catch {
      setFailed(true);
      return change(saved);
    } finally {
      setSaving(false);
    }
  };
  const start = async (
    mode: Mode,
    day = today,
    run = mode === 'free'
      ? deal(randomSeed(), topic, level, saved.history, pack)
      : (saved.days[day] ?? daily(day)),
  ) => {
    if (saving) return;
    setSynced(false);
    if (mode === 'free' && run !== saved.free) {
      setSaved(await update((current) => ({ ...current, free: run })));
    }
    if (mode === 'friend') count('challengeStart', 'scale-shift');
    if (mode === 'free' || mode === 'friend') setPack(packOf(run));
    setMatch({ mode, day, run });
    setGuess('');
    setCalc(false);
    setError(false);
    setReveal(false);
    busy.current = false;
  };
  const archiveDay = dayNumber(Date.parse(date));
  const title = t('Scale Shift', 'Cambio de escala');
  const top = (
    <div className={styles.top}>
      <span>{title}</span>
      {match ? (
        <button
          className="btn btn-ghost"
          disabled={saving}
          onClick={() => {
            setSynced(false);
            setMatch(null);
          }}
        >
          {t('Menu', 'Menú')}
        </button>
      ) : (
        <span>
          {t('Streak', 'Racha')} · {dailyStreak(saved.dailyScores, today)}
        </span>
      )}
    </div>
  );
  const notice = synced ? (
    <p role="status" data-testid="ss-synced">
      {t(
        'Progress changed in another tab. Your new estimate was not applied.',
        'El progreso cambió en otra pestaña. Tu nueva estimación no se aplicó.',
      )}
    </p>
  ) : (
    failed && (
      <p role="alert">
        {t(
          'Storage unavailable. Progress may be lost.',
          'No se puede guardar. Podrías perder tu progreso.',
        )}
      </p>
    )
  );
  const sharedDay =
    Number.isInteger(requested) &&
    requested >= 0 &&
    requested <= today &&
    launchParams.day !== undefined;
  if (!match)
    return (
      <div className={styles.shell} aria-busy={saving}>
        {top}
        {notice}
        {(friend || sharedDay) && (
          <button
            className="btn btn-primary"
            onClick={() =>
              friend
                ? start('friend', today, friend)
                : start(requested === today ? 'daily' : 'archive', requested)
            }
          >
            {t('Play shared challenge', 'Jugar al reto compartido')} {sharedDay && iso(requested)}
          </button>
        )}
        <section className={styles.hero}>
          <span className={styles.kicker}>{iso(today)} · 00:00 UTC</span>
          <h2>{t('How close to 1×?', '¿Te acercas a 1×?')}</h2>
          <p>
            {t(
              'Three estimates. One shot each. Half or double gives 2×. Lowest average wins.',
              'Tres estimaciones. Un intento por pregunta. El doble o la mitad dan 2×. Gana la media más baja.',
            )}
          </p>
          <button className="btn btn-primary" data-testid="ss-daily" onClick={() => start('daily')}>
            {saved.dailyScores[today] !== undefined
              ? mult(saved.dailyScores[today]!)
              : saved.days[today]
                ? t('Resume daily', 'Continuar reto')
                : t('Play daily', 'Reto diario')}{' '}
            <ArrowRight size={18} />
          </button>
        </section>
        <div className={styles.top}>
          <strong>{t('Unlimited', 'Sin límite')}</strong>
          <span>
            {t('Best', 'Récord')} · {saved.best ? mult(saved.best) : '—'}
          </span>
        </div>
        <div className={styles.row}>
          <select
            className="select"
            aria-label={t('Scenarios', 'Escenarios')}
            value={pack}
            onChange={(e) => setPack(e.target.value as Pack)}
          >
            <option value="v1">{t('Classic', 'Clásicos')}</option>
            <option value="v2">{t('Resource planning', 'Planificación de recursos')}</option>
          </select>
          <select
            className="select"
            aria-label={t('Topic', 'Tema')}
            value={topic}
            onChange={(e) => setTopic(e.target.value as Topic)}
          >
            {TOPICS.map((k, i) => (
              <option key={k} value={k}>
                {
                  (es
                    ? ['Todo', 'Población', 'Economía', 'Geografía', 'Ingeniería', 'Espacio']
                    : ['All topics', 'People', 'Economy', 'Geography', 'Engineering', 'Space'])[i]
                }
              </option>
            ))}
          </select>
          <select
            className="select"
            aria-label={t('Difficulty', 'Dificultad')}
            value={level}
            onChange={(e) => setLevel(e.target.value as Difficulty)}
          >
            {DIFFICULTIES.map((k, i) => (
              <option key={k} value={k}>
                {(es ? ['Fácil', 'Normal', 'Difícil'] : ['Easy', 'Normal', 'Hard'])[i]}
              </option>
            ))}
          </select>
          <button className="btn" onClick={() => start('free')}>
            {t('New trio', 'Nuevo trío')}
          </button>
          {saved.free && (
            <button className="btn" onClick={() => start('free', today, saved.free!)}>
              {t('Resume', 'Continuar')}
            </button>
          )}
        </div>
        {today > 0 && (
          <div className={styles.row}>
            <input
              type="date"
              aria-label={t('Archive date', 'Fecha del archivo')}
              className="input"
              min={iso(0)}
              max={iso(today - 1)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <button
              className="btn"
              disabled={!(archiveDay >= 0 && archiveDay < today)}
              onClick={() => start('archive', archiveDay)}
            >
              {t('Archive', 'Archivo')}
            </button>
          </div>
        )}
      </div>
    );
  const { mode, run, day } = match;
  const dated = mode === 'daily' || mode === 'archive';
  const label = dated
    ? iso(day)
    : mode === 'friend'
      ? t('Friend challenge', 'Reto compartido')
      : t('Unlimited', 'Sin límite');
  const n = run.guesses.length;
  if (n === 3 && !reveal) {
    const link = gameLink('scale-shift', dated ? { day: String(day) } : { trio: trioCode(run) });
    const scores = factors(run);
    return (
      <div className={styles.shell} aria-busy={saving}>
        {top}
        {notice}
        <section className={styles.hero}>
          <span className={styles.kicker}>
            {label} · {t('Mean factor', 'Factor medio')}
          </span>
          <h2 ref={focus} tabIndex={-1} data-testid="ss-score">
            {mult(score(run))}
          </h2>
          <p>
            {t('Lower is better', 'Cuanto menos, mejor')} · {t('Best', 'Récord')}{' '}
            {saved.best ? mult(saved.best) : '—'}
          </p>
        </section>
        {scores.map((v, i) => (
          <div className={styles.top} key={i}>
            <span>
              {i + 1} · {bank[run.ids[i]!]!.subject[locale]}
            </span>
            <strong>{mult(v)}</strong>
          </div>
        ))}
        <ShareResult
          gameId="scale-shift"
          locale={locale}
          title={title + ' · ' + label}
          heading={mult(score(run))}
          lines={scores.map((v, i) => 'Q' + (i + 1) + '   ' + mult(v))}
          url={link}
        />
        <button className="btn btn-primary" onClick={() => start('free')}>
          {t('New trio', 'Nuevo trío')}
        </button>
      </div>
    );
  }
  const i = reveal ? n - 1 : n;
  const q = bank[run.ids[i]!]!;
  const { prompt, unit, title: subject, method } = describeQuestion(q, locale);
  const comparison = reveal ? compareMeasurement(q) : undefined;
  const value = calculate(guess);
  const locked = run.guesses[i]!;
  const lock = async () => {
    if (value === null) {
      setError(true);
      return;
    }
    if (busy.current || saving) return;
    busy.current = true;
    const next = submit(run, i, value);
    if (mode === 'friend') {
      if (next.guesses.length === 3) count('challengeFinish', 'scale-shift');
    } else {
      const submittedDay = dayNumber();
      let accepted = false;
      const data = await update((current) => {
        const result = advance(current, mode, day, run, value, submittedDay);
        accepted = result !== current;
        return result;
      });
      setSaved(data);
      if (!accepted) {
        const latest = dated ? data.days[day] : data.free;
        setMatch(latest ? { ...match, run: latest } : null);
        setSynced(true);
        setReveal(!!latest?.guesses.length);
        setGuess('');
        setError(false);
        setCalc(false);
        busy.current = false;
        return;
      }
      if (
        next.guesses.length === 3 &&
        (mode === 'free' || (mode === 'daily' && day === submittedDay))
      ) {
        services.recordResult({ outcome: 'complete', score: Number(score(next).toFixed(4)), mode });
        if (factors(next).every((v) => v <= 2)) services.unlockAchievement('close');
      }
    }
    setMatch({ ...match, run: next });
    setReveal(true);
  };
  return (
    <div className={styles.shell} aria-busy={saving}>
      {top}
      {notice}
      <div className={styles.top}>
        <span>{label}</span>
        <strong>{i + 1} / 3</strong>
      </div>
      <div className={styles.steps}>
        {run.ids.map((id, j) => (
          <span key={id} data-active={j <= i} />
        ))}
      </div>
      <div data-testid="ss-subject" className={styles.kicker}>
        {subject}
      </div>
      <h2 ref={focus} tabIndex={-1}>
        {prompt}
      </h2>
      {packOf(run) === 'v2' && (
        <small data-testid="ss-resources">
          {t(
            'Resource planning · Use fractional units. Round only at the end.',
            'Planificación de recursos · Admite fracciones. Redondea solo al final.',
          )}
        </small>
      )}
      {reveal ? (
        <section className={styles.answer} aria-live="polite">
          <div className={styles.top}>
            <span>{t('Your estimate', 'Tu estimación')}</span>
            <strong data-testid="ss-locked">
              {fmt(locked)} {unit}
            </strong>
          </div>
          <div className={styles.top}>
            <span>{t('Reference', 'Referencia')}</span>
            <strong>
              {fmt(q.answer)} {unit}
            </strong>
          </div>
          <h3>
            {mult(factors(run)[i]!)} ·{' '}
            {locked === q.answer
              ? t('Exact', 'Exacto')
              : locked > q.answer
                ? t('Too high', 'Por encima')
                : t('Too low', 'Por debajo')}
          </h3>
          <p>
            {method} ≈ {fmt(q.answer)} {unit}
          </p>
          <a href={q.url} target="_blank" rel="noreferrer">
            {q.source} ↗
          </a>
          {comparison && (
            <details className={styles.comparison} data-testid="ss-comparison">
              <summary>
                {t('How does the measurement compare?', '¿Cómo se compara la medida?')}
              </summary>
              <p>{t(comparison.en, comparison.es)}</p>
              <a href={comparison.url} target="_blank" rel="noreferrer">
                {comparison.source}
                {comparison.value !== null &&
                  ' · ' + comparison.value.toLocaleString(locale) + ' ' + comparison.unit}{' '}
                ↗
              </a>
              {comparison.alternative !== null && (
                <p data-testid="ss-alternative">
                  {t('Using that value, the model gives ', 'Con ese valor, el modelo da ')}
                  <strong>
                    {fmt(comparison.alternative)} {unit}
                  </strong>
                  .
                  {t(
                    ' Your score uses the original reference.',
                    ' Tu puntuación usa la referencia original.',
                  )}
                </p>
              )}
            </details>
          )}
          <button
            className="btn btn-primary"
            onClick={() => {
              setSynced(false);
              busy.current = false;
              setReveal(false);
              setGuess('');
              setError(false);
              setCalc(false);
            }}
          >
            {n === 3 ? t('Results', 'Resultados') : t('Next', 'Siguiente')} <ArrowRight size={16} />
          </button>
        </section>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void lock();
          }}
        >
          <label htmlFor="estimate">
            {t('Your estimate', 'Tu estimación')} · {unit}
          </label>
          <div className={styles.row}>
            <input
              readOnly={saving}
              id="estimate"
              autoComplete="off"
              className="input"
              inputMode="decimal"
              maxLength={100}
              value={guess}
              onChange={(e) => {
                setGuess(e.target.value);
                setError(false);
              }}
            />
            <button
              type="button"
              className="btn"
              aria-expanded={calc}
              aria-label={t('Calculator', 'Calculadora')}
              onClick={() => setCalc(!calc)}
            >
              <Calculator size={19} />
            </button>
          </div>
          {calc && (
            <div className={styles.keys}>
              {[
                '7',
                '8',
                '9',
                '÷',
                '4',
                '5',
                '6',
                '×',
                '1',
                '2',
                '3',
                '-',
                '0',
                es ? ',' : '.',
                '⌫',
                '+',
                '(',
                ')',
                'C',
                '=',
              ].map((k) => (
                <button
                  type="button"
                  className="btn"
                  key={k}
                  onClick={() => {
                    setError(k === '=' && value === null);
                    setGuess(
                      k === 'C'
                        ? ''
                        : k === '⌫'
                          ? guess.slice(0, -1)
                          : k === '='
                            ? value === null
                              ? guess
                              : String(value)
                            : (guess + k).slice(0, 100),
                    );
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
          )}
          {error ? (
            <p role="alert">
              {t(
                'Enter a positive value from 10⁻⁹ to 10¹⁸ without thousands separators.',
                'Introduce un valor positivo entre 10⁻⁹ y 10¹⁸ sin separadores de miles.',
              )}
            </p>
          ) : (
            <output>{value === null ? '—' : fmt(value) + ' ' + unit}</output>
          )}
          <button type="submit" disabled={saving} className="btn btn-primary">
            {t('Lock estimate', 'Confirmar estimación')}
          </button>
        </form>
      )}
    </div>
  );
}
