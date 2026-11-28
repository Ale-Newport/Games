/**
 * The fifteen rounds of the three ages in SVG: the current round outlined, and under each round
 * already played the event that struck after it, coloured by whom it touched (everyone, the
 * leaders, the laggards).
 */
import type { Translator } from '../../core/i18n';
import type { Ages } from './engine';
import styles from './AgesOfNations.module.css';
import { ROUNDS_PER_AGE, type EventId } from './world';

const PUNISH: EventId[] = ['raid', 'drought', 'invasion', 'famine', 'war', 'unrest'];
const ALL: EventId[] = ['harvest-fair', 'market', 'celebration', 'boomtime', 'golden'];
export const eventTone = (id: EventId) =>
  PUNISH.includes(id) ? 'punish' : ALL.includes(id) ? 'all' : 'reward';

const CELL = 38;
const AGE_W = ROUNDS_PER_AGE * CELL + 16;
const NUMERALS = ['I', 'II', 'III'];

export function AgesTrack({ g, t }: { g: Ages; t: Translator }) {
  const past = g.log.flatMap((e) => (e.k === 'event' ? [e.id] : []));
  return (
    <svg
      className={styles.track}
      viewBox={`0 0 ${10 + AGE_W * 3} 92`}
      role="img"
      aria-label={t('aria.ages')}
      data-testid="an-track"
    >
      {[0, 1, 2].map((a) => (
        <g key={a} data-current={g.age === a + 1}>
          <text className={styles.ageName} x={10 + a * AGE_W + (ROUNDS_PER_AGE * CELL) / 2} y={16}>
            {NUMERALS[a]}
          </text>
          {Array.from({ length: ROUNDS_PER_AGE }, (_, r) => {
            const round = a * ROUNDS_PER_AGE + r + 1;
            const x = 10 + a * AGE_W + r * CELL;
            const ev = past[round - 1];
            const state =
              round < g.round || g.phase === 'over' ? 'past' : round === g.round ? 'now' : 'next';
            return (
              <g key={r} data-testid={`an-round-${round}`} data-state={state}>
                <rect
                  className={styles.roundCell}
                  x={x}
                  y={24}
                  width={CELL - 4}
                  height={34}
                  rx={5}
                />
                <text className={styles.roundNum} x={x + (CELL - 4) / 2} y={46}>
                  {round}
                </text>
                {ev && (
                  <g>
                    <title>{`${t(`event.${ev}`)}: ${t(`event.${ev}.text`)}`}</title>
                    <rect
                      className={styles.eventMark}
                      data-tone={eventTone(ev)}
                      x={x}
                      y={64}
                      width={CELL - 4}
                      height={20}
                      rx={4}
                    />
                    <text className={styles.eventText} x={x + (CELL - 4) / 2} y={78}>
                      {t(`event.${ev}`).slice(0, 4)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
