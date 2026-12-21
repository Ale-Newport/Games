import { test, expect } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';
test('shared starts restore the chosen options and copy a clean link', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.clip = text;
        },
      },
    }),
  );
  await freshStart(page, '/library');
  for (const [id, opt, value, button] of [
    ['disc-soccer', 'size', '3', 'ds-size-3'],
    ['stack-duel', 'mode', 'sprint', 'sd-mode-sprint'],
    ['snake-arena', 'bots', '30', 'sa-bots-30'],
    ['cell-arena', 'bots', '25', 'ca-bots-25'],
    ['blocky-arena-fps', 'map', 'docks', 'fps-map-docks'],
    ['painted-night-ride', 'ride', 'free', 'nr-mode-free'],
  ] as const) {
    await page.goto(
      './#/game/' + id + '?arena=1&deal=482&opt_' + opt + '=' + value + '&unrelated=private',
    );
    await expect(page.getByTestId(button)).toHaveAttribute('aria-pressed', 'true', {
      timeout: 15000,
    });
    await page.getByTestId('arena-copy').click();
    await expect(page.getByTestId('arena-copy')).toHaveText(/copied/i);
    const link = await page.locator('body').getAttribute('data-clip');
    expect(link).toContain('opt_' + opt + '=' + value);
    expect(link).toContain('deal=482');
    expect(link).not.toContain('private');
    await expectNoHorizontalOverflow(page);
  }
});
