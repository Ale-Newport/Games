import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Stellar Expanse: explore from the map, see the computer play, resume', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/stellar-expanse?deal=4');
  await page.getByTestId('st-count-2').click();
  await page.getByTestId('st-level-governor').click();
  await page.getByTestId('st-start').click();
  await expect(page.getByTestId('st-map')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const target = page.locator('[data-testid^="st-hex-"][data-target="true"]').first();
  await target.scrollIntoViewIfNeeded();
  await target.click();
  const explore = page.locator('[data-testid="st-at-hex"] button').first();
  await explore.scrollIntoViewIfNeeded();
  await explore.click();
  await expect(page.getByTestId('st-log')).toContainText('(you) explored');
  await expect(page.getByTestId('st-pass')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('st-pass').scrollIntoViewIfNeeded();
  await page.getByTestId('st-pass').click();
  await expect(page.getByTestId('st-round')).toContainText('Round 2 of 8', { timeout: 60_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'stellar-expanse-turn');
  await waitForStored(
    page,
    (v) => (v as { state?: { round?: number } | null })?.state?.round === 2,
  );
  await page.reload();
  await page.getByTestId('st-resume').click();
  await expect(page.getByTestId('st-map')).toBeVisible();
  await page.getByTestId('st-to-menu').click();
  await expect(page.getByTestId('st-menu')).toBeVisible();
});

test('Stellar Expanse: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/stellar-expanse?mode=watch&deal=3');
  await expect(page.getByTestId('st-map')).toBeVisible();
  await expect(page.getByTestId('st-log')).toContainText('Empire', { timeout: 30_000 });
  await screenshot(page, 'stellar-expanse-watch');
});
