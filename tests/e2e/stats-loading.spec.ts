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
        .filter((entry) => /\/wdi-[\w-]+\.(?:json|js)$/.test(entry.name))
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

test('Graph Forecast in AI Lab and its worker reference the same statistical asset', async ({
  page,
}) => {
  test.setTimeout(90000);
  const resources: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (/\/wdi-[\w-]+\.(?:json|js)$/.test(url.pathname)) resources.push(url.pathname);
  });
  await freshStart(page, '/ai-lab');
  await page.getByTestId('lab-game').selectOption('graph-forecast');
  await expect(page.getByTestId('agent-a')).toHaveValue('forecaster', { timeout: 20000 });
  await page.getByTestId('lab-games').selectOption('10');
  const worker = page.waitForEvent('worker');
  await page.getByTestId('run-evaluation').click();
  await worker;
  await expect(page.getByTestId('evaluation-report')).toBeVisible({ timeout: 30000 });
  expect([...new Set(resources)]).toHaveLength(1);
  expect(resources[0]).toMatch(/\.json$/);
});

test('a failed statistics request retries on demand and a second chart reuses it', async ({
  page,
}) => {
  let attempts = 0;
  await page.route(/\/wdi-[\w-]+\.json$/, (route) => {
    attempts++;
    return attempts === 1 ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.continue();
  });
  await freshStart(page, '/game/graph-forecast', 'es');
  await expect(page.getByTestId('load-error')).toBeVisible();
  await page.getByTestId('load-retry').click();
  await expect(page.getByTestId('gf-daily')).toBeVisible({ timeout: 15000 });
  await page.goto('./#/game/number-line');
  await expect(page.getByTestId('nl-daily')).toBeVisible();
  expect(attempts).toBe(2);
});
