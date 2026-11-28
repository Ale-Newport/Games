import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Guild Ascendancy: send an agent, reveal, see the computer play, resume', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/guild-ascendancy?deal=4');
  await page.getByTestId('ga-count-2').click();
  await page.getByTestId('ga-level-envoy').click();
  await page.getByTestId('ga-start').click();
  await expect(page.getByTestId('ga-board')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const pick = page.locator('[data-testid^="ga-card-"]:enabled').first();
  await pick.scrollIntoViewIfNeeded();
  await pick.click();
  const send = page.locator('[data-testid^="ga-send-"][data-testid$="-0"]').first();
  await send.scrollIntoViewIfNeeded();
  await send.click();
  await expect(page.getByTestId('ga-log')).toContainText('(you) sent an agent');
  await expect(page.getByTestId('ga-reveal')).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId('ga-reveal').scrollIntoViewIfNeeded();
  await page.getByTestId('ga-reveal').click();
  await expect(page.getByTestId('ga-log')).toContainText('(you) revealed');
  const done = page.getByTestId('ga-done');
  if (await done.isVisible()) await done.click();
  await expect(page.getByTestId('ga-round')).toContainText('Round 2 of 10', { timeout: 30_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'guild-ascendancy-turn');
  await waitForStored(
    page,
    (v) => (v as { state?: { round?: number } | null })?.state?.round === 2,
  );
  await page.reload();
  await page.getByTestId('ga-resume').click();
  await expect(page.getByTestId('ga-board')).toBeVisible();
  await page.getByTestId('ga-to-menu').click();
  await expect(page.getByTestId('ga-menu')).toBeVisible();
});

test('Guild Ascendancy: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/guild-ascendancy?mode=watch&deal=3');
  await expect(page.getByTestId('ga-board')).toBeVisible();
  await expect(page.getByTestId('ga-log')).toContainText('sent an agent', { timeout: 30_000 });
  await screenshot(page, 'guild-ascendancy-watch');
});
