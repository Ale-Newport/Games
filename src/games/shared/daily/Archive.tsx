import { createContext, useContext, useMemo, useState, type ComponentType } from 'react';
import { CalendarDays } from 'lucide-react';
import type { GameProps } from '../../../core/game-engine/types';
import { href, navigate } from '../../../app/router';
import { dateOf, localDay, readDate, practiceServices } from './calendar';
import styles from './Archive.module.css';

const Calendar = createContext<{ id: string; es: boolean; now: number; day: number | null } | null>(
  null,
);
export function useDailyNumber(today: number) {
  return useContext(Calendar)?.day ?? today;
}
export function DatedGame({
  id,
  Game,
  services,
}: GameProps & { id: string; Game: ComponentType<GameProps> }) {
  const [now] = useState(() => localDay());
  const day = readDate(services.launchParams.challengeDate, now);
  const es = services.locale === 'es';
  const practice = day !== null && day < now;
  const active = useMemo(
    () => (practice ? practiceServices(services) : services),
    [practice, services],
  );
  return (
    <Calendar.Provider value={{ id, es, now, day }}>
      {day !== null && (
        <div className={styles.banner} data-testid="challenge-date">
          <strong>
            {practice ? (es ? 'Archivo' : 'Archive') : es ? 'Reto de hoy' : 'Today’s challenge'} ·{' '}
            {dateOf(day)}
          </strong>
          {practice && (
            <>
              <span>
                {es
                  ? 'Práctica sin guardado, récords ni rachas.'
                  : 'Practice only. No saves, records or streaks.'}
              </span>
              <a href={href('/game/' + id)}>{es ? 'Volver a hoy' : 'Back to today'}</a>
            </>
          )}
        </div>
      )}
      <Game services={active} />
    </Calendar.Provider>
  );
}

export function ArchivePicker() {
  const context = useContext(Calendar);
  const [date, setDate] = useState(() =>
    dateOf(Math.max(0, (context?.day ?? context?.now ?? 1) - 1)),
  );
  if (!context || context.now < 1) return null;
  const { es, now, id } = context;
  const target = readDate(date, now - 1);
  return (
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
          onClick={() => navigate('/game/' + id, { challengeDate: date })}
        >
          {es ? 'Abrir archivo' : 'Open archive'}
        </button>
      </div>
    </details>
  );
}
