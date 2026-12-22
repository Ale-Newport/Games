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
