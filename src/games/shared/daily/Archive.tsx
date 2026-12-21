import { createContext, useContext, useEffect, useMemo, useState, type ComponentType } from 'react';
import { CalendarDays } from 'lucide-react';
import type { GameProps } from '../../../core/game-engine/types';
import { href, navigate } from '../../../app/router';
import { dailyRecord, dateOf, localDay, readDate, practiceServices } from './calendar';
import { challengeParams, packFor } from './packs';
import styles from './Archive.module.css';

const Calendar = createContext<{ id: string; es: boolean; now: number; day: number | null } | null>(
  null,
);
export function useDailyNumber(today: number) {
  const c = useContext(Calendar);
  return c?.day ?? c?.now ?? today;
}
export function DatedGame({
  id,
  Game,
  services,
}: GameProps & { id: string; Game: ComponentType<GameProps> }) {
  // An in-progress run must keep the original save slot when midnight passes.
  const [opened] = useState(() => localDay());
  const [now, setNow] = useState(opened);
  const day = readDate(services.launchParams.challengeDate, opened);
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      const current = new Date();
      setNow(localDay(current));
      const midnight = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1);
      timer = window.setTimeout(refresh, Math.max(1, midnight.getTime() - current.getTime()));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const es = services.locale === 'es';
  const practice = day !== null && day < opened;
  const active = useMemo(() => {
    if (!practice) return services;
    const active = practiceServices(services);
    const lang = services.launchParams.wordLang;
    if (lang === 'es' || lang === 'en') return { ...active, launchParams: { wordLang: lang } };
    return active;
  }, [practice, services]);
  const { challengeDate, pack } = services.launchParams;
  if (
    (challengeDate !== undefined && day === null) ||
    (pack !== undefined && (day === null || pack !== packFor(id, day)))
  ) {
    return (
      <div className={styles.banner} role="alert">
        <strong>
          {es
            ? 'La fecha o la versión de este reto no está disponible.'
            : 'This challenge date or version is unavailable.'}
        </strong>
        <a href={href('/game/' + id)}>{es ? 'Volver a hoy' : 'Back to today'}</a>
      </div>
    );
  }
  return (
    <Calendar.Provider value={{ id, es, now, day }}>
      {day !== null && (
        <div className={styles.banner} data-testid="challenge-date">
          <strong>
            {practice
              ? es
                ? 'Archivo'
                : 'Archive'
              : day !== now
                ? es
                  ? 'Reto en curso'
                  : 'Open challenge'
                : es
                  ? 'Reto de hoy'
                  : 'Today’s challenge'}{' '}
            · {dateOf(day)}
          </strong>
          {day !== now && (
            <>
              {practice && (
                <span>
                  {es
                    ? 'Práctica sin guardado, récords ni rachas.'
                    : 'Practice only. No saves, records or streaks.'}
                </span>
              )}
              <a href={href('/game/' + id)}>{es ? 'Volver a hoy' : 'Back to today'}</a>
            </>
          )}
        </div>
      )}
      <Game services={active} />
    </Calendar.Provider>
  );
}

export function ArchivePicker({
  history,
  lang,
}: { history?: Record<string, number>; lang?: 'en' | 'es' } = {}) {
  const context = useContext(Calendar);
  const [chosen, setDate] = useState<string>();
  const date = chosen ?? dateOf(Math.max(0, (context?.day ?? context?.now ?? 1) - 1));
  if (!context || context.now < 1) return null;
  const { es, now, id } = context;
  const target = readDate(date, now - 1);
  const { streak, result } = dailyRecord(history ?? {}, now, lang);
  return (
    <>
      {history &&
        (context.day === null || context.day === now) &&
        (result !== undefined || streak > 0) && (
          <p role="status" data-testid="daily-record">
            {result !== undefined &&
              (result > 0
                ? (es ? 'Intentos de hoy' : 'Guesses today') + ' · ' + result + ' / '
                : (es ? 'Sin resolver hoy' : 'Unsolved today') + ' / ')}
            {es ? 'Racha' : 'Win streak'} · {streak}
          </p>
        )}
      <details className={styles.picker}>
        <summary>
          <CalendarDays size={16} /> {es ? 'Practicar un reto anterior' : 'Practice a past daily'}
        </summary>
        <p>
          {es
            ? 'Elige una fecha y pulsa el botón del reto diario. Tu partida de hoy se conserva.'
            : 'Choose a date, then start the daily. Your current save stays intact.'}
        </p>
        <div>
          <input
            type="date"
            className="input"
            min={dateOf(0)}
            max={dateOf(now - 1)}
            aria-label={es ? 'Fecha del reto' : 'Challenge date'}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button
            className="btn"
            type="button"
            disabled={target === null || target === context.day}
            onClick={() =>
              target !== null && navigate('/game/' + id, challengeParams(id, target, lang))
            }
          >
            {es ? 'Abrir archivo' : 'Open archive'}
          </button>
        </div>
      </details>
    </>
  );
}
