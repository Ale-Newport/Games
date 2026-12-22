/**
 * A world map to drop a pin on (any point, not just countries). Zoom with the buttons or the wheel
 * and drag to pan when zoomed; a click (not a drag) places the pin. After a guess it also shows the
 * true place and a great-circle line between the two.
 */
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadShapes, type Shapes } from '../shared/world/world';
import styles from './WhenWhere.module.css';

const W = 960;
const H = 500;

export function PinMap({
  pin,
  truth,
  onPin,
  label,
  zoomIn,
  zoomOut,
  locale,
  instruction,
}: {
  pin: [number, number] | null;
  truth: [number, number] | null;
  onPin?: (lat: number, lon: number) => void;
  label: string;
  zoomIn: string;
  zoomOut: string;
  locale: string;
  instruction: string;
}) {
  const [shapes, setShapes] = useState<Shapes | null>(null);
  const [view, setView] = useState({ k: 1, x: W / 2, y: H / 2 });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{
    pointerId: number;
    x: number;
    y: number;
    moved: boolean;
    vx: number;
    vy: number;
  } | null>(null);
  useEffect(() => {
    let alive = true;
    void loadShapes().then((s) => alive && setShapes(s));
    return () => {
      alive = false;
    };
  }, []);
  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [
          [4, 4],
          [W - 4, H - 4],
        ],
        { type: 'Sphere' },
      ),
    [],
  );
  const path = useMemo(() => geoPath(projection), [projection]);
  const countries = useMemo(
    () =>
      shapes ? shapes.collection.features.map((f) => ({ id: String(f.id), d: path(f) ?? '' })) : [],
    [shapes, path],
  );
  const vw = W / view.k;
  const vh = H / view.k;
  const vx = Math.max(0, Math.min(W - vw, view.x - vw / 2));
  const vy = Math.max(0, Math.min(H - vh, view.y - vh / 2));

  const toSvg = (cx: number, cy: number): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return [vx + ((cx - r.left) / r.width) * vw, vy + ((cy - r.top) / r.height) * vh];
  };
  const zoom = (f: number) =>
    setView((v) => ({
      x: p?.[0] ?? vx + vw / 2,
      y: p?.[1] ?? vy + vh / 2,
      k: Math.max(1, Math.min(8, v.k * f)),
    }));
  const at = (ll: [number, number] | null) => (ll ? projection([ll[1], ll[0]]) : null);
  const p = at(pin);
  const t = at(truth);
  const line =
    pin && truth
      ? path({
          type: 'LineString',
          coordinates: [
            [pin[1], pin[0]],
            [truth[1], truth[0]],
          ],
        })
      : null;
  const r = 7 / Math.sqrt(view.k);

  const coordinates = (ll: [number, number]) => {
    const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const [lat, lon] = ll;
    return (
      fmt.format(Math.abs(lat)) +
      '° ' +
      (lat < 0 ? 'S' : 'N') +
      ' · ' +
      fmt.format(Math.abs(lon)) +
      '° ' +
      (lon < 0 ? (locale === 'es' ? 'O' : 'W') : 'E')
    );
  };

  return (
    <>
      <div className={styles.mapBox}>
        <svg
          ref={svgRef}
          className={styles.map}
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          role={onPin ? 'application' : 'img'}
          tabIndex={onPin ? 0 : undefined}
          aria-describedby={onPin ? 'ww-map-help' : undefined}
          onKeyDown={(e) => {
            if (!onPin || e.altKey || e.ctrlKey || e.metaKey) return;
            const step = e.shiftKey ? 10 : view.k > 1 ? 0.1 : 1;
            let [lat, lon] = pin ?? [0, 0];
            switch (e.key) {
              case 'ArrowUp':
                lat += step;
                break;
              case 'ArrowDown':
                lat -= step;
                break;
              case 'ArrowLeft':
                lon -= step;
                break;
              case 'ArrowRight':
                lon += step;
                break;
              case 'Home':
                lat = 0;
                lon = 0;
                break;
              case 'Enter':
              case ' ':
                break;
              default:
                return;
            }
            e.preventDefault();
            lat = Math.max(-90, Math.min(90, lat));
            if (lon > 180) lon -= 360;
            if (lon < -180) lon += 360;
            lat = Math.round(lat * 1e6) / 1e6;
            lon = Math.round(lon * 1e6) / 1e6;
            onPin(lat, lon);
            const center = at([lat, lon])!;
            setView((v) => ({ ...v, x: center[0], y: center[1] }));
          }}
          aria-label={label}
          data-testid="ww-map"
          onWheel={(e) => zoom(e.deltaY < 0 ? 1.25 : 0.8)}
          onPointerDown={(e) => {
            if (drag.current || e.button !== 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drag.current = {
              pointerId: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              moved: false,
              vx: vx + vw / 2,
              vy: vy + vh / 2,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.pointerId !== e.pointerId || !e.buttons) return;
            const dx = e.clientX - d.x;
            const dy = e.clientY - d.y;
            if (Math.hypot(dx, dy) > 5) d.moved = true;
            if (d.moved && view.k > 1) {
              const rect = e.currentTarget.getBoundingClientRect();
              setView((v) => ({
                ...v,
                x: d.vx - (dx / rect.width) * vw,
                y: d.vy - (dy / rect.height) * vh,
              }));
            }
          }}
          onPointerCancel={(e) => {
            if (drag.current?.pointerId === e.pointerId) drag.current = null;
          }}
          onLostPointerCapture={(e) => {
            if (drag.current?.pointerId === e.pointerId) drag.current = null;
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            if (!d || d.pointerId !== e.pointerId) return;
            drag.current = null;
            if (d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5 || !onPin) return;
            const s = toSvg(e.clientX, e.clientY);
            const ll = s ? projection.invert?.(s) : null;
            // Curved map edges leave empty corners. An inverse may wrap
            // those clicks to the other side of the Earth.
            const check = ll ? projection(ll) : null;
            if (
              s &&
              ll &&
              check &&
              Math.abs(ll[0]) <= 180 &&
              Math.abs(ll[1]) <= 90 &&
              Math.hypot(check[0] - s[0], check[1] - s[1]) < 0.01
            )
              onPin(ll[1], ll[0]);
          }}
        >
          <path d={path({ type: 'Sphere' }) ?? ''} className={styles.sea} />
          {countries.map((c) => (
            <path key={c.id} d={c.d} className={styles.land} />
          ))}
          {line && <path d={line} className={styles.line} strokeWidth={2 / view.k} />}
          {t && (
            <circle cx={t[0]} cy={t[1]} r={r} className={styles.truth} data-testid="ww-truth" />
          )}
          {p && (
            <g data-testid="ww-pin">
              <circle cx={p[0]} cy={p[1]} r={r} className={styles.pin} />
            </g>
          )}
        </svg>
        <div className={styles.zoom}>
          <button
            type="button"
            className="btn btn-small"
            onClick={() => zoom(1.6)}
            aria-label={zoomIn}
          >
            +
          </button>
          <button
            type="button"
            className="btn btn-small"
            onClick={() => zoom(1 / 1.6)}
            aria-label={zoomOut}
          >
            −
          </button>
        </div>
      </div>
      {onPin && (
        <small id="ww-map-help" className="muted">
          {instruction}
        </small>
      )}
      {pin && <output data-testid="ww-coordinates">{coordinates(pin)}</output>}
    </>
  );
}
