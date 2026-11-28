/**
 * The land in SVG: hex spaces tinted by terrain, each named; cities in their people's colour with
 * their size (a gold ring when happy, a red dashed ring when angry, a star for a wonder); and for
 * every people on a space its armies (a triangle with a count) and settlers (a circle with a
 * count). Spaces are buttons; highlighted ones are where the selected units can go.
 */
import type { KeyboardEvent } from 'react';
import type { Translator } from '../../core/i18n';
import { size, type Rise } from './engine';
import styles from './RiseOfCultures.module.css';
import { hexXY, PLACE, POS } from './world';

const S = 36;
const corners = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
const CENTRES = POS.map((_, i) => {
  const [x, y] = hexXY(i);
  return [x * S, y * S] as [number, number];
});
const minX = Math.min(...CENTRES.map((c) => c[0])) - S;
const maxX = Math.max(...CENTRES.map((c) => c[0])) + S;
const minY = Math.min(...CENTRES.map((c) => c[1])) - S * 1.1;
const maxY = Math.max(...CENTRES.map((c) => c[1])) + S * 1.1;

export function RiseMap({
  g,
  t,
  spaceName,
  targets,
  selected,
  hinted,
  onPick,
}: {
  g: Rise;
  t: Translator;
  spaceName: (s: number) => string;
  targets: Set<number>;
  selected: number | null;
  hinted: number | null;
  onPick: (s: number) => void;
}) {
  const key = (s: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(s);
    }
  };
  return (
    <svg
      className={styles.map}
      viewBox={`${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`}
      role="group"
      aria-label={t('aria.map')}
      data-testid="rc-map"
    >
      {POS.map((_, s) => {
        const [cx, cy] = CENTRES[s]!;
        const owner = g.ps.findIndex((pl) => pl.cities.some((c) => c.at === s));
        const city = owner >= 0 ? g.ps[owner]!.cities.find((c) => c.at === s)! : null;
        const stacks = g.ps
          .map((pl, p) => ({
            p,
            a: pl.units.filter((u) => u.at === s && u.kind === 'army').length,
            st: pl.units.filter((u) => u.at === s && u.kind === 'settler').length,
          }))
          .filter((x) => x.a + x.st > 0);
        return (
          <g
            key={s}
            className={styles.space}
            data-terrain={g.terrain[s]}
            data-target={targets.has(s)}
            data-selected={selected === s}
            data-hint={hinted === s}
            role="button"
            tabIndex={0}
            aria-label={spaceName(s)}
            onClick={() => onPick(s)}
            onKeyDown={key(s)}
            data-testid={`rc-space-${s}`}
          >
            <title>{spaceName(s)}</title>
            <polygon className={styles.hex} points={corners(cx, cy, S - 1.5)} />
            {!city && (
              <text className={styles.place} x={cx} y={cy + S * 0.62}>
                {PLACE[s]}
              </text>
            )}
            {city && (
              <g style={{ ['--pc' as string]: `var(--player-${owner + 1})` }}>
                <circle className={styles.city} data-mood={city.mood} cx={cx} cy={cy - 3} r={13} />
                <text className={styles.citySize} x={cx} y={cy + 1.5}>
                  {size(city)}
                </text>
                {city.wonders.length > 0 && (
                  <text className={styles.wonderStar} x={cx + 13} y={cy - 12}>
                    ★
                  </text>
                )}
                <text className={styles.place} x={cx} y={cy + S * 0.62}>
                  {PLACE[s]}
                </text>
              </g>
            )}
            {stacks.map((x, k) => {
              const ux = cx - 14 + k * 15;
              const uy = cy + (city ? 14 : -4);
              return (
                <g key={x.p} style={{ ['--pc' as string]: `var(--player-${x.p + 1})` }}>
                  {x.a > 0 && (
                    <>
                      <polygon
                        className={styles.army}
                        points={`${ux},${uy - 8} ${ux + 7},${uy + 4} ${ux - 7},${uy + 4}`}
                      />
                      <text className={styles.count} x={ux} y={uy + 2.5}>
                        {x.a}
                      </text>
                    </>
                  )}
                  {x.st > 0 && (
                    <>
                      <circle className={styles.settler} cx={ux + 8} cy={uy - 6} r={5.5} />
                      <text className={styles.count} x={ux + 8} y={uy - 3.5}>
                        {x.st}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
