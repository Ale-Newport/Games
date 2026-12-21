import { test, expect } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

test('consent, direct share with no launch parameters, guide and deletion', async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/profile');
  const counts = () => page.evaluate(() => localStorage.getItem('aal.activity.v1'));
  expect(await counts()).toBeNull();
  await page.getByText('Optional local activity').click();
  await page.getByLabel('Enable counters').check();
  await page.goto('./#/game/chess960?deal=12345');
  await page.getByRole('button', { name: 'Share game' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Copy', exact: true }).click();
  await expect(dialog.getByLabel('Result')).toHaveValue(/#\/game\/chess960$/);
  expect(await counts()).toContain('shareClick');
  expect(await counts()).not.toContain('12345');
  await dialog.getByRole('link', { name: 'Guide and related games' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chess');
  await expect(page.locator('article')).toHaveCount(6);
  await page.getByText('Español').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expectNoHorizontalOverflow(page);
  await page.locator('a[href$="/game/chess960"]').click();
  await expect(page).toHaveURL(/#\/game\/chess960$/);
  // A static guide starts a new document and cold-loads the game bundle.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chess960', {
    timeout: 15000,
  });
  await expect(
    page
      .getByTestId('game-stage')
      .locator(':scope > div:not([aria-busy]):not([role="alert"])')
      .first(),
  ).toBeVisible({ timeout: 15000 });
  await page.goto('./#/profile');
  await page.getByText('Optional local activity').click();
  await page.getByLabel('Enable counters').uncheck();
  expect(await counts()).toBeNull();
});
