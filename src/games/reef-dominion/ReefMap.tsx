/**
 * The reefs in SVG: currents between them, each reef tinted by its suit with its name, its
 * building slots (filled with each faction's buildings), a sympathy token, and a badge per
 * faction with its warriors. Reefs are buttons; highlighted ones are where the selected warriors
 * can go.
 */
import type { KeyboardEvent } from 'react';
import type { Translator } from '../../core/i18n';
import type { Reef } from './engine';
import styles from './ReefDominion.module.css';
import { ADJ, FACTIONS, REEFS } from './world';

const R = 40;
const LETTER: Record<string, string> = {
  farm: 'F',
  forge: 'W',
  nursery: 'N',
  roost: 'R',
  base: 'B',
};

export function ReefMap({
  g,
  t,
  reefName,
  selected,
  targets,
  hinted,
  onPick,
}: {
  g: Reef;
  t: Translator;
  reefName: (r: number) => string;
  selected: number | null;
  targets: Set<number>;
  hinted: number | null;
  onPick: (r: number) => void;
}) {
  const key = (r: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(r);
    }
  };
  const seatColour = (f: string) =>
    `var(--player-${g.sides.findIndex((s) => s.faction === f) + 1})`;
  return (
    <svg
      className={styles.map}
      viewBox="0 0 820 540"
      role="group"
      aria-label={t('aria.map')}
      data-testid="rd-map"
    >
      <rect className={styles.sea} x={0} y={0} width={820} height={540} rx={18} />
      {REEFS.flatMap((a, i) =>
        ADJ[i]!.filter((j) => j > i).map((j) => (
          <line
            key={`${i}-${j}`}
            className={styles.current}
            x1={a.x}
            y1={a.y}
            x2={REEFS[j]!.x}
            y2={REEFS[j]!.y}
          />
        )),
      )}
      {REEFS.map((reef, r) => {
        const spot = g.spots[r]!;
        const badges = FACTIONS.filter((f) => spot.warriors[f] > 0);
        return (
          <g
            key={r}
            className={styles.reef}
            data-suit={reef.suit}
            data-selected={selected === r}
            data-target={targets.has(r)}
            data-hint={hinted === r}
            role="button"
            tabIndex={0}
            aria-label={reefName(r)}
            onClick={() => onPick(r)}
            onKeyDown={key(r)}
            data-testid={`rd-reef-${r}`}
          >
            <title>{reefName(r)}</title>
            <circle className={styles.disc} cx={reef.x} cy={reef.y} r={R} />
            <text className={styles.reefName} x={reef.x} y={reef.y + R + 14}>
              {reef.name}
            </text>
            {Array.from({ length: reef.slots }, (_, k) => {
              const b = spot.buildings[k];
              const x = reef.x - (reef.slots * 18) / 2 + k * 18 + 1;
              return (
                <g key={k}>
                  <rect
                    className={styles.slot}
                    data-filled={!!b}
                    x={x}
                    y={reef.y - 30}
                    width={16}
                    height={16}
                    rx={3}
                    style={b ? { fill: seatColour(b.f) } : undefined}
                  />
                  {b && (
                    <text className={styles.slotText} x={x + 8} y={reef.y - 18}>
                      {LETTER[b.kind]}
                    </text>
                  )}
                </g>
              );
            })}
            {spot.sympathy && (
              <circle
                className={styles.sympathy}
                cx={reef.x + R - 6}
                cy={reef.y - R + 8}
                r={8}
                style={{ fill: seatColour('alliance') }}
              />
            )}
            {badges.map((f, k) => {
              const x = reef.x - ((badges.length - 1) * 24) / 2 + k * 24;
              return (
                <g key={f}>
                  <circle
                    className={styles.badge}
                    cx={x}
                    cy={reef.y + 10}
                    r={10}
                    style={{ fill: seatColour(f) }}
                  />
                  <text className={styles.badgeText} x={x} y={reef.y + 14}>
                    {spot.warriors[f]}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
