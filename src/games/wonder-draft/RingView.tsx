/**
 * The cities around the table in SVG: each city in its colour with its strength and wonder
 * stages, a tick once it has chosen this pick, and arrows showing which way the hands pass this
 * age. Clicking a city shows it in detail.
 */
import type { Translator } from '../../core/i18n';
import { left, right, shields, type Draft } from './engine';
import styles from './WonderDraft.module.css';
import { PASS_LEFT } from './world';

const W = 340;
const H = 230;
const CX = W / 2;
const CY = H / 2 - 4;
const RX = 125;
const RY = 78;
const R = 25;

export function RingView({
  g,
  t,
  name,
  shown,
  onPick,
}: {
  g: Draft;
  t: Translator;
  name: (p: number) => string;
  shown: number;
  onPick: (p: number) => void;
}) {
  const pos = (p: number) => {
    const a = Math.PI / 2 + (p * 2 * Math.PI) / g.players;
    return { x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) };
  };
  const toLeft = PASS_LEFT[g.age - 1];
  return (
    <svg
      className={styles.ring}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={t('aria.ring')}
      data-testid="wd-ring"
    >
      <defs>
        <marker
          id="wd-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" className={styles.arrowHead} />
        </marker>
      </defs>
      <ellipse className={styles.tableTop} cx={CX} cy={CY} rx={RX - 34} ry={RY - 30} />
      <text className={styles.ageText} x={CX} y={CY + 5}>
        {['I', 'II', 'III'][g.age - 1]}
      </text>
      {g.cities.map((_, p) => {
        const a = pos(p);
        const b = pos(toLeft ? left(g, p) : right(g, p));
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = (R + 4) / d;
        // Bow the arrow outwards a little so the two directions never overlap.
        const mx = (a.x + b.x) / 2 + ((a.x + b.x) / 2 - CX) * 0.12;
        const my = (a.y + b.y) / 2 + ((a.y + b.y) / 2 - CY) * 0.12;
        return (
          <path
            key={`a${p}`}
            className={styles.passArrow}
            d={`M${a.x + dx * k} ${a.y + dy * k} Q${mx} ${my} ${b.x - dx * k} ${b.y - dy * k}`}
            markerEnd="url(#wd-arrow)"
          />
        );
      })}
      {g.cities.map((c, p) => {
        const { x, y } = pos(p);
        const chosen = g.phase === 'pick' && g.pending[p] !== null;
        return (
          <g
            key={p}
            className={styles.city}
            style={{ ['--pc' as string]: `var(--player-${p + 1})` }}
            data-shown={p === shown}
            data-testid={`wd-ring-${p}`}
            role="button"
            tabIndex={0}
            onClick={() => onPick(p)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onPick(p);
            }}
          >
            <title>{name(p)}</title>
            <circle className={styles.cityDisc} cx={x} cy={y} r={R} />
            <path
              className={styles.shield}
              d={`M${x - 7} ${y - 14} h14 v7 q0 8 -7 11 q-7 -3 -7 -11 z`}
            />
            <text className={styles.shieldNum} x={x} y={y - 5}>
              {shields(g, p)}
            </text>
            {[0, 1, 2].map((s) => (
              <rect
                key={s}
                className={styles.stagePip}
                data-built={s < c.stages}
                x={x - 13 + s * 9}
                y={y + 7}
                width={8}
                height={8}
                rx={1.5}
              />
            ))}
            <text className={styles.cityName} x={x} y={y + R + 13}>
              {name(p)}
            </text>
            {chosen && (
              <g className={styles.tick}>
                <circle cx={x + R - 3} cy={y - R + 3} r={8} />
                <path d={`M${x + R - 7} ${y - R + 3} l3 3 l5 -6`} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
