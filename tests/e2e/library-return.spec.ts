import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

test('Back restores the selected variant then the family link with the same search', async ({
  page,
}) => {
  await freshStart(page, '/library?sort=name&q=chess960');
  const family = page.locator('article[data-family="chess"] h3 a');
  await family.press('Enter');
  await expect(page.locator('article')).toHaveCount(6);
  const variant = page.getByTestId('game-card-chess960').locator('h3 a');
  await variant.press('Enter');
  await expect(page).toHaveURL(/#\/game\/chess960$/);
  await page.goBack();
  await expect(variant).toBeFocused();
  await expect(variant).toBeInViewport();
  await page.goBack();
  await expect(family).toBeFocused();
  await expect(family).toBeInViewport();
  await expect(page.locator('#library-search')).toHaveValue('chess960');
  await expect(page.locator('#library-sort')).toHaveValue('name');
  await expectNoHorizontalOverflow(page);
});

test('returning to a game far down the library restores a visible keyboard target', async ({
  page,
}) => {
  await freshStart(page, '/library');
  const item = page.getByTestId('game-card-fact-match').locator('h3 a');
  await item.click();
  await expect(page).toHaveURL(/#\/game\/fact-match$/);
  await page.goBack();
  await expect(item).toBeFocused();
  await expect(item).toBeInViewport();
});

test('a fresh Library navigation clears the displayed search as well as the URL filter', async ({
  page,
}) => {
  await freshStart(page, '/library');
  const input = page.locator('#library-search');
  await input.fill('zzzzzz');
  await expect(page.getByText('No games match these filters.')).toBeVisible();
  await page.locator('nav a[href="#/library"]:visible').first().click();
  await expect(page.getByTestId('game-card-fact-match')).toBeAttached();
  await expect(input).toHaveValue('');
});
