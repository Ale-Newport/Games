/**
 * The galaxy in SVG: hex sectors (face down until explored), each with its name, production and
 * points, a ring in its owner's colour, ancient warships and the core's guardian in red, and a
 * badge per empire with its ships by class. Sectors are buttons; highlighted ones are where the
 * current player can act.
 */
import type { KeyboardEvent } from 'react';
import type { Translator } from '../../core/i18n';
import { sectorOf, type Stellar } from './engine';
import styles from './StellarExpanse.module.css';
import { hexXY, POS } from './world';

const S = 52;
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
const LETTER = { interceptor: 'I', cruiser: 'C', dreadnought: 'D' } as const;

export function StellarMap({
  g,
  t,
  locale,
  hexName,
  selected,
  targets,
  hinted,
  onPick,
}: {
  g: Stellar;
  t: Translator;
  locale: 'en' | 'es';
  hexName: (i: number) => string;
  selected: number | null;
  targets: Set<number>;
  hinted: number | null;
  onPick: (i: number) => void;
}) {
  const key = (i: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(i);
    }
  };
  return (
    <svg
      className={styles.map}
      viewBox={`${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`}
      role="group"
      aria-label={t('aria.map')}
      data-testid="st-map"
    >
      {POS.map((_, i) => {
        const [cx, cy] = CENTRES[i]!;
        const h = g.hexes[i]!;
        const sec = sectorOf(h);
        const fleets = g.es
          .map((_, p) => ({ p, ships: g.ships.filter((s) => s.owner === p && s.at === i) }))
          .filter((f) => f.ships.length);
        return (
          <g
            key={i}
            className={styles.hex}
            data-explored={h.explored}
            data-kind={h.tile === -1 ? 'core' : h.tile === -2 ? 'home' : 'sector'}
            data-selected={selected === i}
            data-target={targets.has(i)}
            data-hint={hinted === i}
            role="button"
            tabIndex={0}
            aria-label={hexName(i)}
            onClick={() => onPick(i)}
            onKeyDown={key(i)}
            data-testid={`st-hex-${i}`}
          >
            <title>{hexName(i)}</title>
            <polygon className={styles.tile} points={corners(cx, cy, S - 2)} />
            {h.owner !== null && (
              <polygon
                className={styles.owner}
                points={corners(cx, cy, S - 7)}
                style={{ stroke: `var(--player-${h.owner + 1})` }}
              />
            )}
            {!h.explored && (
              <text className={styles.unknown} x={cx} y={cy + 8}>
                ?
              </text>
            )}
            {sec && (
              <>
                <text className={styles.name} x={cx} y={cy - S * 0.5}>
                  {sec.name[locale]}
                </text>
                <text className={styles.prod} x={cx} y={cy - S * 0.22}>
                  {`${sec.production.money}·${sec.production.science}·${sec.production.materials}  ★${sec.vp}`}
                </text>
              </>
            )}
            {(h.ancients > 0 || h.guardian) && (
              <g>
                <polygon
                  className={styles.npc}
                  points={`${cx},${cy - 2} ${cx + 11},${cy + 16} ${cx - 11},${cy + 16}`}
                />
                <text className={styles.count} x={cx} y={cy + 13}>
                  {h.guardian ? 'G' : h.ancients}
                </text>
              </g>
            )}
            {fleets.map((f, k) => {
              const x = cx - ((fleets.length - 1) * 30) / 2 + k * 30;
              const y = cy + S * 0.45;
              const label = (['interceptor', 'cruiser', 'dreadnought'] as const)
                .map((c) => {
                  const n = f.ships.filter((s) => s.cls === c).length;
                  return n ? `${n}${LETTER[c]}` : '';
                })
                .join('');
              return (
                <g key={f.p}>
                  <rect
                    className={styles.fleet}
                    x={x - 14}
                    y={y - 9}
                    width={28}
                    height={16}
                    rx={4}
                    style={{ fill: `var(--player-${f.p + 1})` }}
                  />
                  <text className={styles.count} x={x} y={y + 3}>
                    {label}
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
