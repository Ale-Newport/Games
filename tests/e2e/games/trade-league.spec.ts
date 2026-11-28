import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Trade League: play the builder, move a colonist and build by clicking the map, resume', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/trade-league?deal=4');
  await page.getByTestId('tl-count-2').click();
  await page.getByTestId('tl-level-clerk').click();
  await page.getByTestId('tl-start').click();
  await expect(page.getByTestId('tl-map')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('tl-play-s-builder').click();
  await page.getByTestId('tl-city-0').scrollIntoViewIfNeeded();
  await page.getByTestId('tl-city-0').click();
  await expect(page.getByTestId('tl-colonist-0')).toHaveAttribute('aria-pressed', 'true');
  const to = page.locator('[data-testid^="tl-city-"][data-target="true"]').first();
  await to.scrollIntoViewIfNeeded();
  await to.click();
  await expect(page.getByTestId('tl-log')).toContainText('(you) moved a land colonist');
  await page.getByTestId('tl-done').click();
  await expect(page.getByTestId('tl-prompt')).toContainText('build houses');
  const spot = page.locator('[data-testid^="tl-city-"][data-target="true"]').first();
  await spot.scrollIntoViewIfNeeded();
  await spot.click();
  await expect(page.getByTestId('tl-log')).toContainText('(you) built a house');
  await page.getByTestId('tl-done').click();
  await expect(page.getByTestId('tl-prompt')).toContainText('You: play a card', {
    timeout: 20_000,
  });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'trade-league-turn');
  await waitForStored(
    page,
    (v) =>
      ((v as { state?: { ps?: { houses?: number[] }[] } | null })?.state?.ps?.[0]?.houses ?? [])
        .length === 1,
  );
  await page.reload();
  await page.getByTestId('tl-resume').click();
  await expect(page.getByTestId('tl-map')).toBeVisible();
  await page.getByTestId('tl-to-menu').click();
  await expect(page.getByTestId('tl-menu')).toBeVisible();
});

test('Trade League: watch the AI play', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/trade-league?mode=watch&deal=3');
  await expect(page.getByTestId('tl-map')).toBeVisible();
  await expect(page.getByTestId('tl-log')).toContainText('played', { timeout: 30_000 });
  await screenshot(page, 'trade-league-watch');
});
