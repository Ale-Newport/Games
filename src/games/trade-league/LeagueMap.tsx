/**
 * Vallmont in SVG: provinces as soft areas, land roads and dashed sea lanes, cities coloured by
 * their good (the capital as a star), houses as small squares in their owners' colours above each
 * city, and colonists (discs on land, boats at sea) beside them. Cities are buttons; highlighted
 * ones are where the current step can go.
 */
import type { KeyboardEvent } from 'react';
import type { Translator } from '../../core/i18n';
import type { League } from './engine';
import styles from './TradeLeague.module.css';
import { CAPITAL, CITIES, LANES, PROVINCES, ROADS } from './world';

const K = 8;
const X = (i: number) => CITIES[i]!.x * K + 24;
const Y = (i: number) => CITIES[i]!.y * K + 30;
const CENTRES = PROVINCES.map((_, p) => {
  const cs = CITIES.map((c, i) => (c.province === p ? i : -1)).filter((i) => i >= 0);
  return [
    cs.reduce((n, i) => n + X(i), 0) / cs.length,
    cs.reduce((n, i) => n + Y(i), 0) / cs.length,
  ] as const;
});

export function LeagueMap({
  g,
  t,
  cityName,
  targets,
  selected,
  hinted,
  onPick,
}: {
  g: League;
  t: Translator;
  cityName: (i: number) => string;
  targets: Set<number>;
  selected: number | null;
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
      viewBox="0 0 848 560"
      role="group"
      aria-label={t('aria.map')}
      data-testid="tl-map"
    >
      <rect className={styles.sea} x={0} y={0} width={848} height={560} rx={14} />
      <path
        className={styles.land}
        d="M40 70 Q150 20 420 40 Q640 20 790 60 Q850 180 800 330 Q820 480 700 520 Q520 545 380 520 Q220 545 120 500 Q40 440 60 330 Q20 200 40 70Z"
      />
      {PROVINCES.map((pr, p) => (
        <g key={pr.id} pointerEvents="none">
          <circle
            className={styles.province}
            data-open={g.provinceOpen[p]}
            cx={CENTRES[p]![0]}
            cy={CENTRES[p]![1]}
            r={92}
          />
          <text className={styles.provinceName} x={CENTRES[p]![0]} y={CENTRES[p]![1] + 4}>
            {pr.name}
          </text>
        </g>
      ))}
      {LANES.map(([a, b], k) => (
        <line key={`l${k}`} className={styles.lane} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} />
      ))}
      {ROADS.map(([a, b], k) => (
        <line key={`r${k}`} className={styles.road} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} />
      ))}
      {CITIES.map((c, i) => {
        const owners = g.ps.map((x, q) => (x.houses.includes(i) ? q : -1)).filter((q) => q >= 0);
        const cols = g.ps
          .flatMap((x, q) =>
            (['land', 'sea'] as const).map((kind) => ({
              q,
              kind,
              n: x.colonists.filter((co) => co.at === i && co.kind === kind).length,
            })),
          )
          .filter((x) => x.n > 0);
        return (
          <g
            key={c.name}
            className={styles.city}
            data-good={g.cityGood[i] ?? 'capital'}
            data-target={targets.has(i)}
            data-selected={selected === i}
            data-hint={hinted === i}
            role="button"
            tabIndex={0}
            aria-label={cityName(i)}
            onClick={() => onPick(i)}
            onKeyDown={key(i)}
            data-testid={`tl-city-${i}`}
          >
            <title>{cityName(i)}</title>
            <rect
              className={styles.hit}
              x={X(i) - 32}
              y={Y(i) - 34}
              width={64}
              height={68}
              rx={10}
            />
            {i === CAPITAL ? (
              <path
                className={styles.capital}
                transform={`translate(${X(i)} ${Y(i)})`}
                d="M0 -16L4.7 -5L16 -5L7 2L10 14L0 7L-10 14L-7 2L-16 -5L-4.7 -5Z"
              />
            ) : (
              <circle className={styles.dot} cx={X(i)} cy={Y(i)} r={12} />
            )}
            <text className={styles.cityName} x={X(i)} y={Y(i) + 26}>
              {c.name}
            </text>
            {owners.map((q, k) => (
              <rect
                key={q}
                className={styles.house}
                style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                x={X(i) - 18 + k * 10}
                y={Y(i) - 28}
                width={9}
                height={9}
                pointerEvents="none"
              />
            ))}
            {cols.map((x, k) => (
              <g
                key={`${x.q}${x.kind}`}
                pointerEvents="none"
                style={{ ['--pc' as string]: `var(--player-${x.q + 1})` }}
              >
                {x.kind === 'land' ? (
                  <circle className={styles.colonist} cx={X(i) + 18 + k * 13} cy={Y(i) - 4} r={6} />
                ) : (
                  <path
                    className={styles.colonist}
                    d={`M${X(i) + 11 + k * 13} ${Y(i) - 6}h14l-3 6h-8Z`}
                  />
                )}
                {x.n > 1 && (
                  <text className={styles.count} x={X(i) + 18 + k * 13} y={Y(i) + 9}>
                    {x.n}
                  </text>
                )}
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
