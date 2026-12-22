import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GameServices, SaveSlot } from '../../../core/game-engine/types';
import { runs, type TimedRun } from '../daily/runs';
import { useRunSaves } from '../daily/useRunSaves';
import shared from '../sudoku/SudokuGame.module.css';
import { dateOf } from '../daily/calendar';

interface Round {
  gameNo: number | null;
  target: string;
  guesses: string[];
  status: string;
  spin?: number;
  capital?: string;
  flag?: string;
}
type RecordBook = { daily: Record<string, number>; miles?: boolean; seen?: string[] };
type Stored<T> = RecordBook & { state: T | null; paused?: T[] };
type Run<T> = TimedRun & { round: T };
type Book<T> = RecordBook & { session: Run<T> | null; paused?: Run<T>[] };

function wrap<T extends Round>(round: T): Run<T> {
  const pending =
    round.status === 'playing' || round.capital === 'pending' || round.flag === 'pending';
  return {
    round,
    day: round.gameNo ?? 0,
    mode: round.gameNo === null ? 'endless' : 'daily',
    status: pending ? 'playing' : 'done',
  };
}

// Translate only at the storage boundary. Schema 1 readers still see a single
// round in state and the original country codes, tile order and bonus fields.
function worldSlot<T extends Round>(
  services: GameServices,
  valid: (v: unknown) => v is T,
  targets: readonly string[],
): SaveSlot<Book<T>> {
  const round = (value: unknown): value is T =>
    valid(value) && (value.gameNo === null || Number.isInteger(value.gameNo));
  const slot = services.saveSlot<Stored<T>>({
    schema: 1,
    validate: (v): v is Stored<T> => {
      const data = v as Stored<T>;
      return (
        !!data &&
        !!data.daily &&
        typeof data.daily === 'object' &&
        (data.state === null || round(data.state))
      );
    },
  });
  function open(data: Stored<T> | null): Book<T> | null {
    if (!data) return null;
    const { state, paused, seen, ...rest } = data;
    return {
      ...rest,
      miles: rest.miles === true,
      session: state ? wrap(state) : null,
      paused: Array.isArray(paused) ? paused.filter(round).map(wrap) : [],
      seen: Array.isArray(seen) ? [...new Set(seen.filter((id) => targets.includes(id)))] : [],
    };
  }
  function store({ session, paused, ...rest }: Book<T>): Stored<T> {
    return { ...rest, state: session?.round ?? null, paused: paused?.map((r) => r.round) };
  }
  const update = slot.update?.bind(slot);
  return {
    load: async () => open(await slot.load()),
    save: (book) => slot.save(store(book)),
    clear: () => slot.clear(),
    update: update
      ? async (change) => open(await update((data) => store(change(open(data)))))!
      : undefined,
  };
}

export function useWorldRuns<T extends Round>(
  services: GameServices,
  today: number,
  valid: (v: unknown) => v is T,
  targets: readonly string[],
) {
  const slot = useMemo(() => worldSlot(services, valid, targets), [services, valid, targets]);
  const [empty] = useState<Book<T>>({ session: null, daily: {}, seen: [], miles: false });
  const state = useRunSaves<Run<T>, Book<T>>(
    slot,
    empty,
    today,
    isWrapped,
    (a, b) => (a.round.spin === undefined) === (b.round.spin === undefined),
  );
  const { saved, saveRun } = state;
  const active = runs<Run<T>>(saved)
    .filter((s) => s.mode === 'endless' || s.day === today || s.day === today - 1)
    .map((s) => s.round);
  const daily = active.find((r) => r.gameNo === today);
  const seen = saved.seen ?? [];
  function save(round: T, onCommit?: (daily: RecordBook['daily']) => void) {
    saveRun(
      wrap(round),
      (current) => {
        if (round.gameNo !== null) {
          if (round.status === 'playing') return {};
          return {
            daily: {
              ...current.daily,
              [round.gameNo]: round.status === 'won' ? round.guesses.length : 0,
            },
          };
        }
        const previous = current.seen ?? [];
        return {
          seen: [...previous.filter((id) => id !== round.target), round.target].slice(
            -targets.length,
          ),
        };
      },
      (book) => onCommit?.(book.daily),
    );
  }
  return { ...state, active, daily, seen, save };
}
// worldSlot has already validated each raw round, including parked saves.
const isWrapped = (value: unknown) => !!value;

export function WorldResume<T extends Round>({
  active,
  prefix,
  es,
  onResume,
}: {
  active: T[];
  prefix: string;
  es: boolean;
  onResume: (s: T) => void;
}) {
  return (
    <>
      {active.map((s, i) => (
        <button
          type="button"
          className={`btn ${shared.resume}`}
          key={s.gameNo ?? (s.spin === undefined ? 'practice' : 'spin')}
          onClick={() => onResume(s)}
          data-testid={prefix + '-resume' + (i ? '-' + i : '')}
        >
          <RotateCcw size={16} />
          <span>
            {es ? 'Continuar' : 'Resume'} ·{' '}
            {s.spin !== undefined
              ? es
                ? 'Girada'
                : 'Rotated'
              : s.gameNo === null
                ? es
                  ? 'Práctica'
                  : 'Practice'
                : dateOf(s.gameNo)}
            <small>
              {s.status !== 'playing'
                ? es
                  ? 'Preguntas extra'
                  : 'Bonus questions'
                : (es ? 'Intentos' : 'Guesses') + ' · ' + s.guesses.length}
            </small>
          </span>
        </button>
      ))}
    </>
  );
}
