import { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Crosshair } from 'lucide-react';
import type { Locale, Translator } from '../../../core/i18n';
import { centroidOf } from '../world/world';
import { WorldMap, type CountryTone } from '../world/WorldMap';
import type { Quiz } from './engine';
import styles from './QuizGame.module.css';

// Sort by position, never by the hidden country name or the deal order.
export function positions(quiz: Quiz) {
  return quiz.items
    .map(({ iso2 }) => {
      const id = iso2!;
      const [lon, lat] = centroidOf(id);
      return { id, lon, lat };
    })
    .sort((a, b) => a.lon - b.lon || b.lat - a.lat);
}

function coordinates({ lon, lat }: ReturnType<typeof positions>[number], locale: Locale) {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const west = locale === 'es' ? 'O' : 'W';
  return (
    number.format(Math.abs(lat)) +
    '° ' +
    (lat < 0 ? 'S' : 'N') +
    ' · ' +
    number.format(Math.abs(lon)) +
    '° ' +
    (lon < 0 ? west : 'E')
  );
}

export function QuizMap({
  quiz,
  tones,
  onPick,
  label,
  locale,
  t,
}: {
  quiz: Quiz;
  tones: Record<string, CountryTone>;
  onPick?: (iso2: string) => void;
  label: string;
  locale: Locale;
  t: Translator;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [picking, setPicking] = useState(false);
  const [index, setIndex] = useState(0);
  const points = useMemo(() => positions(quiz), [quiz]);
  const candidates = points.filter((p) => tones[p.id] !== 'found');
  const i = Math.min(index, candidates.length - 1);
  const point = onPick && picking ? candidates[i] : undefined;
  const id = point?.id;
  const location = point ? coordinates(point, locale) : '';
  const previous = useRef(1);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const marker = id
      ? el.querySelector('[data-iso="' + id + '"][data-tone]')?.getBoundingClientRect()
      : null;
    const scale = zoom / previous.current;
    previous.current = zoom;
    if (marker) {
      el.scrollLeft += marker.left + marker.width / 2 - box.left - box.width / 2;
      el.scrollTop += marker.top + marker.height / 2 - box.top - box.height / 2;
    } else if (scale !== 1) {
      el.scrollLeft = (el.scrollLeft + box.width / 2) * scale - box.width / 2;
      el.scrollTop = (el.scrollTop + box.height / 2) * scale - box.height / 2;
    }
  }, [zoom, id]);
  return (
    <div className={styles.atlas}>
      <div className={styles.mapTools}>
        <button
          className="btn"
          type="button"
          aria-label={t('map.out')}
          data-testid="qz-zoom-out"
          disabled={zoom === 1}
          onClick={() => setZoom(zoom / 2)}
        >
          <Minus size={16} />
        </button>
        <span aria-live="polite">{zoom}×</span>
        <button
          className="btn"
          type="button"
          aria-label={t('map.in')}
          data-testid="qz-zoom-in"
          disabled={zoom === 4}
          onClick={() => setZoom(zoom * 2)}
        >
          <Plus size={16} />
        </button>
        {onPick && (
          <button
            type="button"
            className="btn"
            aria-expanded={picking}
            data-testid="qz-locate"
            onClick={() => setPicking(!picking)}
          >
            <Crosshair size={16} />
            {t('map.locate')}
          </button>
        )}
      </div>
      <div ref={frame} data-testid="qz-viewport" className={styles.viewport}>
        <div style={{ width: zoom * 100 + '%' }}>
          <WorldMap
            region={quiz.region}
            tones={id && !tones[id] ? { ...tones, [id]: 'active' } : tones}
            onPick={onPick}
            label={label}
            testId="qz-map"
          />
        </div>
      </div>
      <span className="visually-hidden" role="status">
        {Object.values(tones).includes('wrong') ? t('map.retry') : ''}
      </span>
      {point && onPick && (
        <div className={styles.mapChooser}>
          <label>
            <small>{t('map.browse')}</small>
            <span>
              {t('map.position', { n: i + 1, total: candidates.length })} · {location}
            </span>
            <input
              type="range"
              min={0}
              max={candidates.length - 1}
              value={i}
              data-testid="qz-position"
              aria-label={t('map.browse')}
              aria-valuetext={location}
              onChange={(e) => setIndex(e.currentTarget.valueAsNumber)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (!e.repeat) onPick(point.id);
                }
              }}
            />
          </label>
          <button
            type="button"
            className="btn btn-primary"
            data-testid="qz-place"
            onClick={() => onPick(point.id)}
          >
            {t('map.select')}
          </button>
        </div>
      )}
    </div>
  );
}
