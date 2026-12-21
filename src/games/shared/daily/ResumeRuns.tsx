import { RotateCcw } from 'lucide-react';
import type { Translator } from '../../../core/i18n';
import shared from '../sudoku/SudokuGame.module.css';
import { runs, type TimedRun } from './runs';

export function ResumeRuns<T extends TimedRun & { count: number }>({
  prefix,
  saved,
  today,
  t,
  onResume,
  describe,
  awaiting,
}: {
  prefix: string;
  saved: { session: T | null; paused?: T[] };
  today: number;
  t: Translator;
  onResume: (run: T) => void;
  describe: (run: T) => string;
  awaiting: (run: T) => boolean;
}) {
  const active = runs(saved).filter(
    (s) => s.mode === 'endless' || s.day === today || s.day === today - 1,
  );
  const first = active[0];
  if (!first) return null;
  const label = (run: T) =>
    t('menu.resumeHint', { mode: describe(run), n: run.count + Number(awaiting(run)) });
  return (
    <>
      <button
        type="button"
        className={`btn ${shared.resume}`}
        onClick={() => onResume(first)}
        data-testid={prefix + '-resume'}
      >
        <RotateCcw size={16} />
        <span>
          {t('menu.resume')}
          <small>{label(first)}</small>
        </span>
      </button>
      {active.length > 1 && (
        <details data-testid={prefix + '-saved'}>
          <summary>{t('menu.saved', { n: active.length })}</summary>
          <div className={shared.menuActions}>
            {active.map((run) => (
              <button
                type="button"
                className="btn"
                key={describe(run)}
                onClick={() => onResume(run)}
              >
                {label(run)}
              </button>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
