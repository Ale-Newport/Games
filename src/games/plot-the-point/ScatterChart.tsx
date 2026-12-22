/**
 * The scatter chart: every visible country as a dot (names on hover, the most populous labelled),
 * the mystery countries as coloured markers the player drags into place (or nudges with the
 * keyboard), and after submitting the true positions, the gap lines and the computer's
 * placements.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useInterruptedDrag } from '../shared/daily/useInterruptedDrag';
import { useLatest } from '../../core/game-engine/hooks';
import { formatValue, niceTicks } from '../shared/stats/stats';
import { indicatorOf, type Axis, type Layout } from './engine';
import styles from './PlotThePoint.module.css';

interface Props {
  l: Layout;
  xCode: string;
  yCode: string;
  names: (ent: number) => string;
  labelled: Set<number>;
  targets: number[];
  placed: ([number, number] | null)[];
  active: number;
  onActive: (i: number) => void;
  onPlace: (i: number, p: [number, number], transient?: boolean) => void;
  onCommit: (i: number) => void;
  truth: [number, number][] | null;
  computer: [number, number][] | null;
  locale: string;
  label: string;
  onSubmit: () => void;
}

/** Axis ticks in data units: nice linear ticks, or 1-2-5 × 10^k on log axes. */
function axisTicks(a: Axis): number[] {
  if (!a.log) return niceTicks(a.lo, a.hi, 5);
  const out: number[] = [];
  for (let e = Math.floor(a.lo); e <= Math.ceil(a.hi); e++)
    for (const m of [1, 2, 5]) {
      const t = Math.log10(m) + e;
      if (t >= a.lo && t <= a.hi) out.push(Math.pow(10, t));
    }
  return out.length > 7 ? out.filter((v) => Math.abs(Math.log10(v) % 1) < 1e-9) : out;
}

export function ScatterChart({
  l,
  xCode,
  yCode,
  names,
  labelled,
  targets,
  placed,
  active,
  onActive,
  onPlace,
  onCommit,
  truth,
  computer,
  locale,
  label,
  onSubmit,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => {
      const w = e?.contentRect.width ?? 0;
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = Math.max(300, Math.min(900, Math.round(width)));
  const H = Math.round(Math.min(520, W * (W < 520 ? 0.95 : 0.66)));
  const M = { left: W < 420 ? 50 : 62, right: 14, top: 14, bottom: 26 };
  const PW = W - M.left - M.right;
  const PH = H - M.top - M.bottom;
  const px = (n: number) => M.left + n * PW;
  const py = (n: number) => M.top + (1 - n) * PH;
  const toN = (v: number, a: Axis) => ((a.log ? Math.log10(v) : v) - a.lo) / (a.hi - a.lo);
  const xi = indicatorOf(xCode);
  const yi = indicatorOf(yCode);
  const revealed = truth !== null;
  const placedRef = useLatest(placed);
  const activeRef = useLatest(active);
  const dragging = useRef<number | null>(null);

  const pointer = (e: PointerEvent<SVGSVGElement>): [number, number] | null => {
    const ctm = svg.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [
      Math.min(1, Math.max(0, (p.x - M.left) / PW)),
      Math.min(1, Math.max(0, 1 - (p.y - M.top) / PH)),
    ];
  };
  const owner = useRef<number | null>(null);
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (owner.current !== null) return;
    if (revealed || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = pointer(e);
    if (!p) return;
    e.preventDefault();
    svg.current?.setPointerCapture?.(e.pointerId);
    owner.current = e.pointerId;
    // A new marker can share a location. Once placed, the selected marker
    // wins ties and nearby taps, then the closest of the others can be dragged.
    let which = activeRef.current;
    const distance = (q: [number, number]) => Math.hypot((q[0] - p[0]) * PW, (q[1] - p[1]) * PH);
    const selected = placedRef.current[which];
    if (selected && distance(selected) >= 16) {
      let best = 16;
      placedRef.current.forEach((q, i) => {
        if (q && distance(q) < best) {
          which = i;
          best = distance(q);
        }
      });
    }
    dragging.current = which;
    onActive(which);
    onPlace(which, p, true);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (owner.current !== e.pointerId) return;
    if (dragging.current === null || revealed) return;
    const p = pointer(e);
    if (p) onPlace(dragging.current, p, true);
  };
  const finishDrag = () => {
    owner.current = null;
    if (dragging.current === null) return;
    const last = dragging.current;
    dragging.current = null;
    // Move on to the next mystery country still to place.
    const next = placedRef.current.findIndex((q) => q === null);
    if (!revealed) onCommit(next >= 0 ? next : last);
  };
  useInterruptedDrag(svg, owner, finishDrag);
  const up = (e: PointerEvent<SVGSVGElement>) => {
    if (owner.current !== e.pointerId) return;
    finishDrag();
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (revealed) return;
    const i = activeRef.current;
    const step = e.shiftKey ? 0.1 : 0.02;
    const cur = placedRef.current[i] ?? [0.5, 0.5];
    let p: [number, number];
    if (e.key === 'ArrowLeft') p = [cur[0] - step, cur[1]];
    else if (e.key === 'ArrowRight') p = [cur[0] + step, cur[1]];
    else if (e.key === 'ArrowUp') p = [cur[0], cur[1] + step];
    else if (e.key === 'ArrowDown') p = [cur[0], cur[1] - step];
    else if (e.key === 'Tab' && !e.shiftKey && i < targets.length - 1) {
      e.preventDefault();
      onCommit(i + 1);
      return;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
      return;
    } else return;
    e.preventDefault();
    onPlace(i, [Math.min(1, Math.max(0, p[0])), Math.min(1, Math.max(0, p[1]))]);
  };

  const xt = axisTicks(l.x);
  const yt = axisTicks(l.y);
  const fmtX = (v: number) => formatValue(v, xi, locale, true);
  const fmtY = (v: number) => formatValue(v, yi, locale, true);
  const cur = placed[active];
  // Paint the selected marker last so overlapping guesses remain editable.
  const markers = placed.map((_, i) => i);
  if (!revealed) markers.push(...markers.splice(active, 1));
  const labels: { left: number; right: number; y: number }[] = [];
  const nameLabel = (ent: number, x: number, y: number, answer = false) => {
    const text = names(ent);
    const width = Math.min(PW, text.length * (answer ? 7.4 : 6.1) + 4);
    const left = Math.max(
      M.left,
      Math.min(M.left + PW - width, x + width + 9 > M.left + PW ? x - width - 8 : x + 8),
    );
    const right = left + width;
    for (const dy of [-9, 14, -24, 29, -39, 44]) {
      const baseline = y + dy;
      if (
        baseline < M.top + 10 ||
        baseline > M.top + PH - 3 ||
        labels.some((r) => Math.abs(r.y - baseline) < 15 && r.left < right && r.right > left)
      )
        continue;
      labels.push({ left, right, y: baseline });
      return (
        <g>
          {Math.abs(dy) > 15 && (
            <line
              className={styles.leader}
              x1={x}
              y1={y}
              x2={Math.min(right, Math.max(left, x))}
              y2={baseline - 4}
            />
          )}
          <text x={left} y={baseline} className={answer ? styles.truthLabel : styles.dotLabel}>
            {text}
          </text>
        </g>
      );
    }
    return null;
  };
  const answers = truth?.map((t, i) => nameLabel(targets[i]!, px(t[0]), py(t[1]), true));

  return (
    <div
      ref={box}
      className={styles.chartBox}
      tabIndex={revealed ? -1 : 0}
      onKeyDown={key}
      role="application"
      aria-label={label}
      data-testid="pp-chart"
    >
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className={styles.chart}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
        data-revealed={revealed}
      >
        <rect x={M.left} y={M.top} width={PW} height={PH} className={styles.plotBg} />
        {yt.map((v) => (
          <g key={`y${v}`}>
            <line
              x1={M.left}
              x2={M.left + PW}
              y1={py(toN(v, l.y))}
              y2={py(toN(v, l.y))}
              className={styles.grid}
            />
            <text x={M.left - 6} y={py(toN(v, l.y)) + 4} className={styles.yLabel}>
              {fmtY(v)}
            </text>
          </g>
        ))}
        {xt.map((v) => (
          <g key={`x${v}`}>
            <line
              x1={px(toN(v, l.x))}
              x2={px(toN(v, l.x))}
              y1={M.top}
              y2={M.top + PH}
              className={styles.grid}
            />
            <text x={px(toN(v, l.x))} y={M.top + PH + 16} className={styles.xLabel}>
              {fmtX(v)}
            </text>
          </g>
        ))}
        {l.points
          .filter((p) => !targets.includes(p.ent))
          .map((p) => (
            <circle
              key={p.ent}
              cx={px(toN(p.x, l.x))}
              cy={py(toN(p.y, l.y))}
              r={3.6}
              className={styles.dot}
            >
              <title>{names(p.ent)}</title>
            </circle>
          ))}
        {l.points
          .filter((p) => labelled.has(p.ent))
          .map((p) => (
            <g key={p.ent}>{nameLabel(p.ent, px(toN(p.x, l.x)), py(toN(p.y, l.y)))}</g>
          ))}
        {/* Cross-hair for the active marker (keyboard users) */}
        {!revealed && cur && (
          <g className={styles.cross}>
            <line x1={px(cur[0])} x2={px(cur[0])} y1={M.top} y2={M.top + PH} />
            <line x1={M.left} x2={M.left + PW} y1={py(cur[1])} y2={py(cur[1])} />
          </g>
        )}
        {computer &&
          computer.map((c, i) => (
            <path
              key={`c${i}`}
              d={`M${px(c[0])} ${py(c[1]) - 6}l6 6-6 6-6-6z`}
              className={`${styles.cpu} ${styles[`t${i}`]}`}
              data-testid={`pp-cpu-${i}`}
            />
          ))}
        {truth &&
          truth.map((t, i) => {
            const g = placed[i];
            return (
              <g key={`t${i}`} className={styles[`t${i}`]} data-testid={`pp-truth-${i}`}>
                {g && (
                  <line
                    x1={px(g[0])}
                    y1={py(g[1])}
                    x2={px(t[0])}
                    y2={py(t[1])}
                    className={styles.gapLine}
                  />
                )}
                <circle cx={px(t[0])} cy={py(t[1])} r={7} className={styles.truth} />
                {answers?.[i]}
              </g>
            );
          })}
        {markers.map((i) => {
          const g = placed[i];
          return g ? (
            <g
              key={`g${i}`}
              className={styles[`t${i}`]}
              data-active={i === active && !revealed}
              data-testid={`pp-marker-${i}`}
            >
              <circle
                cx={px(g[0])}
                cy={py(g[1])}
                r={9}
                className={revealed ? styles.guessDone : styles.guess}
              />
              <text x={px(g[0])} y={py(g[1]) + 4} className={styles.markerNum}>
                {i + 1}
              </text>
            </g>
          ) : null;
        })}
      </svg>
    </div>
  );
}
