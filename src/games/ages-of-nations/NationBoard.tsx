/**
 * One nation's buildings: a card per kind with its three levels, the workers in each (one pip
 * per worker), what each worker makes, and — on the player's own turn — build and upgrade
 * buttons with their ore cost. Levels not yet known are shown locked.
 */
import type { Translator } from '../../core/i18n';
import { buildCost, type Action, type Nation } from './engine';
import styles from './AgesOfNations.module.css';
import { KINDS, OUTPUT, URBAN, type Kind, type Yield } from './world';

export function NationBoard({
  n,
  t,
  yieldText,
  interactive,
  isLegalAction,
  isHint,
  onAct,
}: {
  n: Nation;
  t: Translator;
  yieldText: (y: Yield) => string;
  interactive: boolean;
  isLegalAction: (a: Action) => boolean;
  isHint: (a: Action) => boolean;
  onAct: (a: Action) => void;
}) {
  const btn = (a: Action, label: string, id: string) => (
    <button
      key={id}
      type="button"
      className="btn"
      disabled={!isLegalAction(a)}
      data-hint={isHint(a) || undefined}
      onClick={() => onAct(a)}
      data-testid={id}
    >
      {label}
    </button>
  );
  return (
    <div className={styles.board} data-testid="an-board">
      {KINDS.map((k: Kind) => {
        const total = n.workers[k].reduce((a, b) => a + b, 0);
        return (
          <div key={k} className={styles.kind} data-kind={k}>
            <div className={styles.kindHead}>
              <strong>{t(`kind.${k}`)}</strong>
              <span>
                {total}
                {URBAN.includes(k) ? ` / ${n.gov.limit}` : ''}
              </span>
            </div>
            {[1, 2, 3].map((level) => {
              const known = level <= n.known[k];
              const count = n.workers[k][level - 1]!;
              return (
                <div
                  key={level}
                  className={styles.level}
                  data-known={known}
                  data-testid={`an-cell-${k}-${level}`}
                >
                  <span className={styles.levelName}>{t('board.level', { n: level })}</span>
                  <span className={styles.pips} aria-label={String(count)}>
                    {Array.from({ length: count }, (_, i) => (
                      <i key={i} />
                    ))}
                    {count === 0 && <em>0</em>}
                  </span>
                  <small>
                    {known
                      ? t('board.each', { y: yieldText(OUTPUT[k][level - 1]!) })
                      : t('board.locked')}
                  </small>
                  {interactive && known && (
                    <span className={styles.levelActions}>
                      {btn(
                        { t: 'build', kind: k, level },
                        t('btn.build', { n: buildCost(n, k, level) }),
                        `an-build-${k}-${level}`,
                      )}
                      {[1, 2]
                        .filter((from) => from < level && n.workers[k][from - 1]! > 0)
                        .map((from) =>
                          btn(
                            { t: 'upgrade', kind: k, from, to: level },
                            t('btn.upgrade', {
                              f: from,
                              n: buildCost(n, k, level) - buildCost(n, k, from),
                            }),
                            `an-upgrade-${k}-${from}-${level}`,
                          ),
                        )}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
