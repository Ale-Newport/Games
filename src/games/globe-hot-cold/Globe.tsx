/**
 * The spinning globe: Natural Earth shapes on an orthographic projection drawn to a canvas.
 * Drag (mouse or touch) to rotate, buttons or the wheel to zoom; it turns to face the latest
 * guess. Countries are filled by a colour function; the rest stay pale.
 */
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { useEffect, useRef, useState } from 'react';
import { centroidOf, loadShapes, type Shapes } from '../shared/world/world';
import styles from './Globe.module.css';

export function Globe({
  fills,
  focus,
  label,
  zoomIn,
  zoomOut,
  reducedMotion,
}: {
  fills: Record<string, string>;
  focus: string | null;
  label: string;
  zoomIn: string;
  zoomOut: string;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shapes, setShapes] = useState<Shapes | null>(null);
  const rotation = useRef<[number, number]>([-10, -20]);
  const moving = useRef(false);
  const [scale, setScale] = useState(1);
  const drag = useRef<{ pointerId: number; x: number; y: number; r: [number, number] } | null>(
    null,
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    void loadShapes().then((s) => alive && setShapes(s));
    return () => {
      alive = false;
    };
  }, []);

  // Draw only while approaching a new guess. A manual adjustment cancels
  // automatic motion, including a frame queued before the key or pointer.
  useEffect(() => {
    if (!focus || drag.current) return;
    const [lon, lat] = centroidOf(focus);
    moving.current = true;
    let frame = 0;
    function step() {
      if (!moving.current) return;
      const [x, y] = rotation.current;
      const dx = ((((-lon - x) % 360) + 540) % 360) - 180;
      const dy = -lat - y;
      if (reducedMotion || Math.max(Math.abs(dx), Math.abs(dy)) < 0.3) {
        rotation.current = [-lon, -lat];
        moving.current = false;
      } else {
        rotation.current = [x + dx * 0.12, y + dy * 0.12];
        frame = requestAnimationFrame(step);
      }
      setTick((n) => n + 1);
    }
    frame = requestAnimationFrame(step);
    return () => {
      moving.current = false;
      cancelAnimationFrame(frame);
    };
  }, [focus, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !shapes) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.dataset.rotation = rotation.current.join(',');
    const size = canvas.width;
    const projection = geoOrthographic()
      .scale((size / 2.1) * scale)
      .translate([size / 2, size / 2])
      .rotate([rotation.current[0], rotation.current[1]])
      .clipAngle(90);
    const path = geoPath(projection, ctx);
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    path({ type: 'Sphere' });
    ctx.fillStyle = '#163a6b';
    ctx.fill();
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (const f of shapes.collection.features) {
      ctx.beginPath();
      path(f);
      ctx.fillStyle = fills[String(f.id)] ?? '#dfe6ee';
      ctx.fill();
      ctx.strokeStyle = '#2b3a55';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.beginPath();
    path({ type: 'Sphere' });
    ctx.strokeStyle = '#0b1530';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [shapes, fills, tick, scale]);

  const onDown = (e: React.PointerEvent) => {
    if (drag.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      r: [...rotation.current] as [number, number],
    };
    moving.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const k = 0.35 / scale;
    rotation.current = [
      d.r[0] + (e.clientX - d.x) * k,
      Math.max(-85, Math.min(85, d.r[1] - (e.clientY - d.y) * k)),
    ];
    setTick((n) => n + 1);
  };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null;
  };
  const zoom = (factor: number) => setScale((z) => Math.max(1, Math.min(6, z * factor)));
  const onKey = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey || drag.current) return;
    let [x, y] = rotation.current;
    const delta = (e.shiftKey ? 30 : 10) / scale;
    switch (e.key) {
      case 'ArrowLeft':
        x -= delta;
        break;
      case 'ArrowRight':
        x += delta;
        break;
      case 'ArrowUp':
        y += delta;
        break;
      case 'ArrowDown':
        y -= delta;
        break;
      case 'Home':
        x = -10;
        y = -20;
        setScale(1);
        break;
      case '+':
      case '=':
        zoom(1.4);
        e.preventDefault();
        return;
      case '-':
        zoom(1 / 1.4);
        e.preventDefault();
        return;
      default:
        return;
    }
    e.preventDefault();
    moving.current = false;
    rotation.current = [x % 360, Math.max(-85, Math.min(85, y))];
    setTick((n) => n + 1);
  };

  return (
    <div className={styles.box}>
      <canvas
        ref={canvasRef}
        width={640}
        height={640}
        className={styles.canvas}
        role="img"
        tabIndex={0}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home Plus Minus"
        onKeyDown={onKey}
        onLostPointerCapture={onUp}
        data-scale={scale}
        aria-label={label}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={(e) => zoom(e.deltaY < 0 ? 1.15 : 0.87)}
        data-testid="gl-globe"
        data-ready={shapes ? 'true' : 'false'}
      />
      <div className={styles.zoom}>
        <button
          type="button"
          className="btn btn-icon"
          onClick={() => zoom(1.4)}
          aria-label={zoomIn}
        >
          +
        </button>
        <button
          type="button"
          className="btn btn-icon"
          onClick={() => zoom(1 / 1.4)}
          aria-label={zoomOut}
        >
          −
        </button>
      </div>
    </div>
  );
}
