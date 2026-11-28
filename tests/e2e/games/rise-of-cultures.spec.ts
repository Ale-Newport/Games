import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Rise of Cultures: collect, learn, move an army, see the computer play, resume', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/rise-of-cultures?deal=4');
  await page.getByTestId('rc-count-2').click();
  await page.getByTestId('rc-level-chief').click();
  await page.getByTestId('rc-start').click();
  await expect(page.getByTestId('rc-map')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const city = page
    .locator('[data-testid^="rc-space-"]')
    .filter({ has: page.locator('circle') })
    .first();
  await city.scrollIntoViewIfNeeded();
  await city.click();
  await page.getByTestId('rc-collect-food').click();
  await expect(page.getByTestId('rc-log')).toContainText('(you) collected');
  await page.getByTestId('rc-adv-farming').scrollIntoViewIfNeeded();
  await page.getByTestId('rc-adv-farming').click();
  await expect(page.getByTestId('rc-log')).toContainText('(you) learned Farming');
  await page.getByTestId('rc-move').scrollIntoViewIfNeeded();
  await page.getByTestId('rc-move').click();
  await page.locator('[data-testid^="rc-units-"]').first().click();
  await page.getByTestId('rc-kind-army').click();
  const to = page.locator('[data-testid^="rc-space-"][data-target="true"]').first();
  await to.scrollIntoViewIfNeeded();
  await to.click();
  await expect(page.getByTestId('rc-log')).toContainText('(you) moved 1 army');
  await page.getByTestId('rc-done').scrollIntoViewIfNeeded();
  await page.getByTestId('rc-done').click();
  await expect(page.getByTestId('rc-prompt')).toContainText('You: take an action', {
    timeout: 30_000,
  });
  await expect(page.getByTestId('rc-round')).toContainText('Round 2 of 10');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'rise-of-cultures-turn');
  await waitForStored(
    page,
    (v) => (v as { state?: { round?: number } | null })?.state?.round === 2,
  );
  await page.reload();
  await page.getByTestId('rc-resume').click();
  await expect(page.getByTestId('rc-map')).toBeVisible();
  await page.getByTestId('rc-to-menu').click();
  await expect(page.getByTestId('rc-menu')).toBeVisible();
});

test('Rise of Cultures: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/rise-of-cultures?mode=watch&deal=3');
  await expect(page.getByTestId('rc-map')).toBeVisible();
  await expect(page.getByTestId('rc-log')).toContainText('People 1', { timeout: 30_000 });
  await screenshot(page, 'rise-of-cultures-watch');
});
