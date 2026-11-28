/**
 * Vellmark in SVG: every route drawn as its row of train spaces in its colour (doubles side by
 * side), claimed routes filled with their owner's colour, and the cities with their names (the
 * viewer's ticket cities ringed). Routes are buttons; the selected and hinted ones are outlined.
 */
import type { KeyboardEvent } from 'react';
import type { Translator } from '../../core/i18n';
import type { Rail } from './engine';
import styles from './RailRoutes.module.css';
import { CITIES, ROUTES } from './world';

const R = 13;
export const MAP_W = 1020;
export const MAP_H = 660;

export function RailMap({
  g,
  t,
  routeName,
  selected,
  hinted,
  ticketCities,
  onPick,
}: {
  g: Rail;
  t: Translator;
  routeName: (r: number) => string;
  selected: number | null;
  hinted: number | null;
  ticketCities: Set<number>;
  onPick: (r: number) => void;
}) {
  const key = (r: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(r);
    }
  };
  return (
    <svg
      className={styles.map}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      role="group"
      aria-label={t('aria.map')}
      data-testid="rr-map"
    >
      <rect className={styles.land} x={0} y={0} width={MAP_W} height={MAP_H} rx={18} />
      {ROUTES.map((route, r) => {
        const a = CITIES[route.a]!;
        const b = CITIES[route.b]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const ux = dx / d;
        const uy = dy / d;
        // Doubles sit side by side.
        const side = route.twin === null ? 0 : route.twin > r ? -1 : 1;
        const ox = -uy * side * 7;
        const oy = ux * side * 7;
        const usable = d - 2 * (R + 4);
        const car = usable / route.length;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const owner = g.owner[r] ?? null;
        return (
          <g
            key={r}
            className={styles.route}
            data-colour={route.colour}
            data-owned={owner !== null}
            data-selected={selected === r}
            data-hint={hinted === r}
            style={
              owner !== null ? { ['--pc' as string]: `var(--player-${owner + 1})` } : undefined
            }
            role="button"
            tabIndex={0}
            aria-label={routeName(r)}
            onClick={() => onPick(r)}
            onKeyDown={key(r)}
            data-testid={`rr-route-${r}`}
          >
            <title>{routeName(r)}</title>
            <line className={styles.hit} x1={a.x + ox} y1={a.y + oy} x2={b.x + ox} y2={b.y + oy} />
            {Array.from({ length: route.length }, (_, k) => {
              const cx = a.x + ox + ux * (R + 4 + car * (k + 0.5));
              const cy = a.y + oy + uy * (R + 4 + car * (k + 0.5));
              return (
                <rect
                  key={k}
                  className={styles.car}
                  x={cx - (car - 3) / 2}
                  y={cy - 5}
                  width={car - 3}
                  height={10}
                  rx={2}
                  transform={`rotate(${angle.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
                />
              );
            })}
          </g>
        );
      })}
      {CITIES.map((c, i) => (
        <g key={i} className={styles.cityGroup} data-ticket={ticketCities.has(i)}>
          <circle className={styles.city} cx={c.x} cy={c.y} r={R - 4} />
          <text className={styles.cityName} x={c.x} y={c.y + (c.y < 120 ? -16 : 26)}>
            {c.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
