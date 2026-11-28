import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Ages of Nations: build, take a card, end the turn, see the computer play, resume', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/ages-of-nations?deal=4');
  await page.getByTestId('an-count-2').click();
  await page.getByTestId('an-level-chieftain').click();
  await page.getByTestId('an-start').click();
  await expect(page.getByTestId('an-track')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('an-build-farm-1').scrollIntoViewIfNeeded();
  await page.getByTestId('an-build-farm-1').click();
  await expect(page.getByTestId('an-log')).toContainText('(you) built a farm (level 1)');
  const take = page.locator('[data-testid^="an-take-"]:enabled').first();
  await take.scrollIntoViewIfNeeded();
  await take.click();
  await expect(page.getByTestId('an-log')).toContainText('(you) took');
  await page.getByTestId('an-end').scrollIntoViewIfNeeded();
  await page.getByTestId('an-end').click();
  await expect(page.getByTestId('an-log')).toContainText('Nation 2 made', { timeout: 30_000 });
  await expect(page.getByTestId('an-prompt')).toContainText('You: take cards', {
    timeout: 30_000,
  });
  await expect(page.getByTestId('an-round')).toContainText('round 2 of 15');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'ages-of-nations-turn');
  await waitForStored(
    page,
    (v) => (v as { state?: { round?: number } | null })?.state?.round === 2,
  );
  await page.reload();
  await page.getByTestId('an-resume').click();
  await expect(page.getByTestId('an-track')).toBeVisible();
  await page.getByTestId('an-to-menu').click();
  await expect(page.getByTestId('an-menu')).toBeVisible();
});

test('Ages of Nations: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/ages-of-nations?mode=watch&deal=3');
  await expect(page.getByTestId('an-track')).toBeVisible();
  await expect(page.getByTestId('an-log')).toContainText('Nation 1 made', { timeout: 30_000 });
  await screenshot(page, 'ages-of-nations-watch');
});
