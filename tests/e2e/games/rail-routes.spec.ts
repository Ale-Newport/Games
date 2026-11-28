import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Rail Routes: keep tickets, draw cards, see the computer play, resume', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/rail-routes?deal=4');
  await page.getByTestId('rr-count-2').click();
  await page.getByTestId('rr-level-planner').click();
  await page.getByTestId('rr-start').click();
  await expect(page.getByTestId('rr-map')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('rr-offer-0').check();
  await page.getByTestId('rr-offer-1').check();
  await page.getByTestId('rr-keep').click();
  await expect(page.getByTestId('rr-log')).toContainText('(you) kept 2 of 3 tickets');
  await expect(page.getByTestId('rr-deck')).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId('rr-deck').click();
  await page.getByTestId('rr-deck').click();
  await expect(page.getByTestId('rr-log')).toContainText('(you) drew from the deck');
  await expect(page.getByTestId('rr-deck')).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId('rr-route-0').scrollIntoViewIfNeeded();
  await page.getByTestId('rr-route-0').click({ force: true });
  await expect(page.getByTestId('rr-route-info')).toContainText('Frostholm');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'rail-routes-turn');
  await waitForStored(
    page,
    (v) => ((v as { state?: { log?: unknown[] } | null })?.state?.log?.length ?? 0) >= 5,
  );
  await page.reload();
  await page.getByTestId('rr-resume').click();
  await expect(page.getByTestId('rr-map')).toBeVisible();
  await page.getByTestId('rr-to-menu').click();
  await expect(page.getByTestId('rr-menu')).toBeVisible();
});

test('Rail Routes: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/rail-routes?mode=watch&deal=3');
  await expect(page.getByTestId('rr-map')).toBeVisible();
  await expect(page.getByTestId('rr-log')).toContainText('kept', { timeout: 30_000 });
  await screenshot(page, 'rail-routes-watch');
});
