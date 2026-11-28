import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Wonder Draft: pick cards against the computer, see the reveal, resume', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/wonder-draft?deal=4');
  await page.getByTestId('wd-count-3').click();
  await page.getByTestId('wd-level-apprentice').click();
  await page.getByTestId('wd-start').click();
  await expect(page.getByTestId('wd-ring')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const build = page.locator('[data-testid^="wd-build-"]:enabled').first();
  await build.scrollIntoViewIfNeeded();
  await build.click();
  await expect(page.getByTestId('wd-last')).toContainText('(you) built', { timeout: 20_000 });
  await expect(page.getByTestId('wd-round')).toContainText('pick 2 of 6');
  await page.getByTestId('wd-sell-0').scrollIntoViewIfNeeded();
  await page.getByTestId('wd-sell-0').click();
  await expect(page.getByTestId('wd-round')).toContainText('pick 3 of 6', { timeout: 20_000 });
  await expect(page.getByTestId('wd-last')).toContainText('(you) sold a card');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'wonder-draft-pick');
  await waitForStored(page, (v) => (v as { state?: { pick?: number } | null })?.state?.pick === 3);
  await page.reload();
  await page.getByTestId('wd-resume').click();
  await expect(page.getByTestId('wd-ring')).toBeVisible();
  await page.getByTestId('wd-to-menu').click();
  await expect(page.getByTestId('wd-menu')).toBeVisible();
});

test('Wonder Draft: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/wonder-draft?mode=watch&deal=3');
  await expect(page.getByTestId('wd-ring')).toBeVisible();
  await expect(page.getByTestId('wd-last')).toBeVisible({ timeout: 30_000 });
  await screenshot(page, 'wonder-draft-watch');
});
