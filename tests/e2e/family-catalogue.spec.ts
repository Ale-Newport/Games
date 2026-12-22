import { expect, test } from '@playwright/test';
import { FAMILIES } from '../../src/data/families';
import { ROADMAP } from '../../src/data/roadmap';
import { freshStart, expectNoHorizontalOverflow, waitForStoredProfile } from './helpers';

test('each family has one card and each selector offers exactly its registered variants', async ({
  page,
  isMobile,
}) => {
  test.setTimeout(180000);
  const lang = isMobile ? 'es' : 'en';
  await freshStart(page, '/library', lang);
  const grouped = page.locator('article[data-family]');
  await expect(grouped).toHaveCount(FAMILIES.length);
  const merged = new Set(FAMILIES.flatMap((f) => f.members));
  const links = page.locator('article h3 a');
  const destinations = () =>
    links.evaluateAll((items) => items.map((a) => a.getAttribute('href')).sort());
  expect(await destinations()).toEqual(
    [
      ...FAMILIES.map((f) => '#/library/' + f.id),
      ...ROADMAP.filter((g) => !merged.has(g.id)).map((g) => '#/game/' + g.id),
    ].sort(),
  );
  for (const family of FAMILIES) {
    await test.step(family.id, async () => {
      const title = page.locator('article[data-family="' + family.id + '"] h3 a');
      await expect(title).toHaveText(family.name[lang]);
      await title.click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(family.name[lang]);
      await expect(links).toHaveCount(family.members.length);
      expect(await destinations()).toEqual(family.members.map((id) => '#/game/' + id).sort());
      await expectNoHorizontalOverflow(page);
      await page.goBack();
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
    });
  }
});

test('filtering to one variant preserves the exact favourite after clearing filters and reload', async ({
  page,
}) => {
  await freshStart(page, '/library?q=chess960&sort=name&players=multi');
  const chosen = page.getByTestId('game-card-chess960');
  await chosen.getByRole('button', { name: 'Add to favorites' }).click();
  await waitForStoredProfile(page, (profile) => profile.favorites.includes('chess960'));
  await chosen.locator('h3 a').click();
  await expect(page.locator('article')).toHaveCount(6);
  await expect(page.locator('article').first()).toHaveAttribute(
    'data-testid',
    'game-card-chess960',
  );
  await page.goBack();
  await expect(chosen.locator('h3 a')).toBeFocused();
  await page.locator('#library-search').fill('');
  await expect(page.locator('article').first()).not.toHaveAttribute(
    'data-testid',
    'game-card-chess960',
  );
  await page.reload();
  await page.locator('article[data-family="chess"] h3 a').click();
  await expect(page.locator('article')).toHaveCount(6);
  await expect(chosen.getByRole('button', { name: 'Remove from favorites' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('article button[aria-pressed=true]')).toHaveCount(1);
});

test('survey selector keeps the chosen sort, bilingual search and player filters', async ({
  page,
  isMobile,
}) => {
  await freshStart(page, '/library', isMobile ? 'es' : 'en');
  const search = page.getByRole('searchbox', { name: isMobile ? 'Buscar juegos' : 'Search games' });
  const sort = page.getByRole('combobox', { name: isMobile ? 'Ordenar' : 'Sort' });
  const category = page.getByRole('button', {
    name: isMobile ? 'Virales y fiesta' : 'Viral Web & Party',
  });
  const players = page.getByRole('button', { name: isMobile ? 'Multijugador' : 'Multiplayer' });
  const title = isMobile ? 'Survey Trivia' : 'Trivia de encuestas';
  await search.fill(title);
  await category.press('Space');
  await players.press('Space');
  await sort.selectOption('name');
  const cards = page.locator('article[data-testid^="game-card-"]');
  await expect(cards).toHaveCount(1);
  const family = cards.locator('h3 a');
  await expect(cards).toHaveAttribute('data-testid', 'game-card-crowd-answer-climb');
  await expect
    .soft(page.locator('p[aria-live="polite"]'))
    .toHaveText(isMobile ? '1 juego' : '1 game');
  await family.press('Enter');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toHaveAttribute('data-testid', 'game-card-crowd-answer-climb');
  await expect(cards.last()).toHaveAttribute('data-testid', 'game-card-rare-answer-dive');
  await expectNoHorizontalOverflow(page);
  await page.goBack();
  await expect(family).toBeFocused();
  await expect(search).toHaveValue(title);
  await expect(sort).toHaveValue('name');
  for (const control of [players, category])
    await expect(control).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('group', { name: isMobile ? 'Modo de juego' : 'Play mode' }),
  ).toContainText(isMobile ? 'Multijugador' : 'Multiplayer');
  await expectNoHorizontalOverflow(page);
});

test('recent order follows a variant from the library into its selector', async ({
  page,
  isMobile,
}) => {
  await freshStart(page, '/game/crowd-answer-climb', isMobile ? 'es' : 'en');
  await expect(page.getByTestId('game-stage')).toBeVisible({ timeout: 15000 });
  await page.goto('./#/library?category=viral&sort=recent');
  const first = page.locator('article[data-testid^="game-card-"]').first();
  await expect(first).toHaveAttribute('data-family', 'survey');
  await expect(first).toHaveAttribute('data-testid', 'game-card-crowd-answer-climb');
  await first.locator('h3 a').press('Enter');
  await expect(page.getByTestId('game-card-rare-answer-dive')).toBeVisible();
  await expect(first).toHaveAttribute('data-testid', 'game-card-crowd-answer-climb');
  await page.reload();
  await expect(first).toHaveAttribute('data-testid', 'game-card-crowd-answer-climb');
});

test('multiple filter changes in one event loop keep all choices', async ({ page }) => {
  await freshStart(page, '/library?q=survey');
  const controls = page.getByRole('button', { name: /^(Viral Web & Party|Multiplayer)$/ });
  await expect(controls).toHaveCount(2);
  // Fire both before hashchange is delivered, then test a rapid double toggle.
  await controls.evaluateAll((buttons) => {
    for (const button of buttons) (button as HTMLButtonElement).click();
  });
  for (const control of await controls.all())
    await expect(control).toHaveAttribute('aria-pressed', 'true');
  await controls.last().evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await page.reload();
  await expect(controls).toHaveCount(2);
  for (const control of await controls.all())
    await expect(control).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('searchbox')).toHaveValue('survey');
});
