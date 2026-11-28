import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Reef Dominion: play the Shoal against captains, see their turns, resume', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/reef-dominion?deal=4');
  await page.getByTestId('rd-count-3').click();
  await page.getByTestId('rd-faction-shoal').click();
  await page.getByTestId('rd-level-captain').click();
  await page.getByTestId('rd-start').click();
  await expect(page.getByTestId('rd-map')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('rd-reef-5').scrollIntoViewIfNeeded();
  await page.getByTestId('rd-reef-5').click();
  await expect(page.getByTestId('rd-reef-info')).toContainText('Middlewater');
  const move = page.locator('[data-testid="rd-at-reef"] button').first();
  await move.scrollIntoViewIfNeeded();
  await move.click();
  await expect(page.getByTestId('rd-log')).toContainText('The Shoal (you)');
  await page.getByTestId('rd-global').locator('button.btn-primary').click();
  await expect(page.getByTestId('rd-prompt')).toContainText('The Shoal (you)', {
    timeout: 60_000,
  });
  await expect(page.getByTestId('rd-round')).toContainText('Round 2 of 20');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'reef-dominion-turn');
  await waitForStored(
    page,
    (v) => (v as { state?: { round?: number } | null })?.state?.round === 2,
  );
  await page.reload();
  await page.getByTestId('rd-resume').click();
  await expect(page.getByTestId('rd-map')).toBeVisible();
  await page.getByTestId('rd-to-menu').click();
  await expect(page.getByTestId('rd-menu')).toBeVisible();
});

test('Reef Dominion: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/reef-dominion?mode=watch&deal=3');
  await expect(page.getByTestId('rd-map')).toBeVisible();
  await expect(page.getByTestId('rd-log')).toContainText('The Shoal', { timeout: 30_000 });
  await screenshot(page, 'reef-dominion-watch');
});
