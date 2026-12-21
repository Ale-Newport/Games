import { expect, test } from '@playwright/test';
import { freshStart } from './helpers';

test('the five chart games share one deferred World Bank download', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => performance.setResourceTimingBufferSize(2000));
  const statsRequests = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => entry as PerformanceResourceTiming)
        .filter((entry) => /\/wdi-[\w-]+\.js$/.test(entry.name))
        .map((entry) => ({ file: entry.name.split('/').pop(), bytes: entry.decodedBodySize })),
    );
  await freshStart(page);
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  expect(await statsRequests()).toEqual([]);
  await page.goto('./#/game/price-check');
  await expect(page.getByTestId('pc-menu')).toBeVisible();
  expect(await statsRequests()).toEqual([]);
  for (const game of [
    'graph-forecast',
    'plot-the-point',
    'gap-graph',
    'trend-draw',
    'number-line',
  ]) {
    await page.goto('./#/game/' + game);
    await expect(page.locator('[data-testid$="-daily"]')).toBeVisible({ timeout: 15000 });
    const entries = await statsRequests();
    expect(entries, game).toHaveLength(1);
    expect(entries[0]!.bytes).toBeGreaterThan(100000);
  }
});
