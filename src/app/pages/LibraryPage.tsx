import { rememberCard } from '../libraryFocus';
import { useMemo, useEffect, useRef } from 'react';
import { GameCard, GameGrid } from '../../components/GameCard';
import gridStyles from '../../components/GameCard.module.css';
import { pickText } from '../../core/i18n';
import type { GameManifest } from '../../core/game-engine/types';
import { FAMILIES, familyOf, type GameFamily } from '../../data/families';
import type { CategoryId } from '../../data/roadmap';
import { MANIFESTS } from '../../games/registry';
import { useLocale, useProfile, useT } from '../platform';
import { href, navigate, parseHash, type Route } from '../router';
import styles from './pages.module.css';

const CATEGORIES: CategoryId[] = [
  'board',
  'strategy',
  'cards',
  'puzzle',
  'dice',
  'arcade',
  'viral',
  'estimation',
  'tabletop',
];
type Sort = 'number' | 'name' | 'recent';
type PlayerFilter = 'solo' | 'multi' | 'ai';

export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

type LibraryItem =
  | { kind: 'game'; manifest: GameManifest }
  | { kind: 'family'; family: GameFamily; games: GameManifest[] };

/**
 * Collapses the (already sorted and filtered) list so that every family appears once, at the
 * position of its first visible member, with all its visible members together. A single match still leads to the family, with the match first.
 */
export function groupByFamily(list: readonly GameManifest[]): LibraryItem[] {
  const byFamily = new Map<string, GameManifest[]>();
  for (const m of list) {
    const f = familyOf(m.id);
    if (!f) continue;
    const arr = byFamily.get(f.id) ?? [];
    arr.push(m);
    byFamily.set(f.id, arr);
  }
  const emitted = new Set<string>();
  const items: LibraryItem[] = [];
  for (const m of list) {
    const f = familyOf(m.id);
    const games = f ? byFamily.get(f.id) : undefined;
    if (!f || !games) {
      items.push({ kind: 'game', manifest: m });
      continue;
    }
    if (emitted.has(f.id)) continue;
    emitted.add(f.id);
    items.push({ kind: 'family', family: f, games });
  }
  return items;
}

export function LibraryPage({ route }: { route: Route }) {
  const t = useT();
  const locale = useLocale();
  const profile = useProfile();
  const q = route.query.get('q') ?? '';
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // A navigation can clear the query without remounting this page.
    if (search.current && search.current.value !== q) search.current.value = q;
  }, [q]);
  const category = (route.query.get('category') as CategoryId | null) ?? null;
  const sort = (route.query.get('sort') as Sort | null) ?? 'number';
  const filter = (route.query.get('players') as PlayerFilter | null) ?? null;
  const selected = FAMILIES.find((f) => f.id === route.segments[1]);

  const update = (key: 'q' | 'category' | 'sort' | 'players', value?: string) => {
    // Hash changes can arrive after the next key press. Merge against the
    // current URL so rapidly changing controls cannot undo a prior filter.
    const { query } = parseHash(window.location.hash);
    const toggle = key === 'category' || key === 'players';
    const clear =
      !value || (toggle && query.get(key) === value) || (key === 'sort' && value === 'number');
    navigate(
      '/library',
      {
        q: query.get('q') || undefined,
        category: query.get('category') || undefined,
        sort: query.get('sort') || undefined,
        players: query.get('players') || undefined,
        [key]: clear ? undefined : value,
      },
      true,
    );
  };

  const results = useMemo(() => {
    const needle = normalizeSearch(q.trim());
    const list = MANIFESTS.filter((m) => {
      if (category && m.category !== category) return false;
      if (filter === 'solo' && m.players.min > 1) return false;
      if (filter === 'multi' && m.players.max < 2) return false;
      if (filter === 'ai' && !m.vsComputer) return false;
      if (!needle) return true;
      const haystack = normalizeSearch(
        [
          m.id,
          familyOf(m.id)?.name.en,
          familyOf(m.id)?.name.es,
          m.title.en,
          m.title.es,
          m.tagline.en,
          m.tagline.es,
          m.genre.en,
          m.genre.es,
          ...(m.tags ?? []),
        ].join(' '),
      );
      return haystack.includes(needle);
    });
    const recentRank = new Map(profile.recent.map((r, i) => [r.gameId, i]));
    return list.sort((a, b) => {
      if (sort === 'name')
        return pickText(a.title, locale).localeCompare(pickText(b.title, locale), locale);
      if (sort === 'recent')
        return (recentRank.get(a.id) ?? 1e9) - (recentRank.get(b.id) ?? 1e9) || a.number - b.number;
      return a.number - b.number;
    });
  }, [q, category, filter, sort, locale, profile.recent]);

  const items = useMemo(() => groupByFamily(results), [results]);
  const query = Object.fromEntries(route.query);
  if (selected) {
    const variants = selected.members.map((id) => MANIFESTS.find((m) => m.id === id)!);
    // Match the visible card, including name and recent ordering. Variants
    // outside the filter stay available in their family's original order.
    const rank = new Map(results.map((m, i) => [m.id, i]));
    variants.sort(
      (a, b) => (rank.get(a.id) ?? results.length) - (rank.get(b.id) ?? results.length),
    );
    return (
      <div className="page" onClick={rememberCard}>
        <a className="btn btn-ghost" href={href('/library', query)}>
          ← {t('game.back')}
        </a>
        <h1 className="page-title">{pickText(selected.name, locale)}</h1>
        <GameGrid manifests={variants} showVariants />
      </div>
    );
  }
  return (
    <div className="page" onClick={rememberCard}>
      <h1 className="page-title">{t('library.title')}</h1>
      <div className={styles.toolbar}>
        <label htmlFor="library-search" className="visually-hidden">
          {t('search.label')}
        </label>
        <input
          ref={search}
          id="library-search"
          className={`input ${styles.searchInput}`}
          style={{ maxWidth: 360 }}
          type="search"
          placeholder={t('search.placeholder')}
          defaultValue={q}
          onChange={(e) => update('q', e.target.value)}
        />
        <label htmlFor="library-sort" className="visually-hidden">
          {t('library.sort')}
        </label>
        <select
          id="library-sort"
          className="select"
          value={sort}
          onChange={(e) => update('sort', e.target.value)}
        >
          <option value="number">{t('library.sort.number')}</option>
          <option value="name">{t('library.sort.name')}</option>
          <option value="recent">{t('library.sort.recent')}</option>
        </select>
      </div>
      <div className={styles.chips} role="group" aria-label={t('home.categories')}>
        <button
          type="button"
          className="chip"
          aria-pressed={category === null}
          onClick={() => update('category')}
        >
          {t('library.all')}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="chip"
            aria-pressed={category === c}
            onClick={() => update('category', c)}
          >
            {t(`category.${c}`)}
          </button>
        ))}
      </div>
      <div className={styles.chips} role="group" aria-label={t('library.filter.mode')}>
        {(['solo', 'multi', 'ai'] as const).map((f) => (
          <button
            key={f}
            type="button"
            className="chip"
            aria-pressed={filter === f}
            onClick={() => update('players', f)}
          >
            {t(`library.filter.${f}`)}
          </button>
        ))}
      </div>
      <p className="muted" style={{ marginBottom: 'var(--space-4)' }} aria-live="polite">
        {items.length === 1 ? t('library.result') : t('library.results', { count: items.length })}
      </p>
      {results.length > 0 ? (
        <div className={gridStyles.grid}>
          {items.map((item) =>
            item.kind === 'game' ? (
              <GameCard key={item.manifest.id} manifest={item.manifest} />
            ) : (
              <GameCard
                key={item.family.id}
                family={item.family}
                manifest={item.games[0]!}
                query={query}
              />
            ),
          )}
        </div>
      ) : (
        <div className={styles.empty}>{t('library.empty')}</div>
      )}
    </div>
  );
}
