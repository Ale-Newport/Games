import { expect, test } from '@playwright/test';

import { freshStart } from './helpers';

for (const [game, id, control] of [
  ['year-guess', 'yg', 'slider'],
  ['size-sense', 'ss', 'stage'],
  ['gap-graph', 'gg', 'handle-0'],
  ['number-line', 'nl', 'pin-0'],
  ['rough-guess', 'rg', 'handle-lo'],
] as const) {
  test(game + ' ignores an interrupted drag until a new press', async ({ page }) => {
    await freshStart(page, '/game/' + game);
    const el = (name: string) => page.getByTestId(id + '-' + name);
    await el('daily').click();
    const slider = el(control);
    const surface =
      id === 'nl'
        ? el('line')
        : id === 'ss'
          ? slider.locator('svg').first()
          : id === 'yg'
            ? slider.locator('..').locator('svg').first()
            : slider;
    await surface.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    // Wait for ResizeObserver to settle before aiming at the mobile SVG.
    await surface.hover();
    const rect = (await surface.boundingBox())!;
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    await page.mouse.down();
    await page.mouse.move(x - 15, y - 15);
    await expect(slider).toHaveAttribute('aria-valuenow', /\d/);
    const value = await slider.getAttribute('aria-valuenow');
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await page.mouse.move(x + 30, y + 30, { steps: 5 });
    await page.mouse.up();
    await expect(slider).toHaveAttribute('aria-valuenow', value!);
    await surface.hover();
    const current = (await surface.boundingBox())!;
    const a = current.x + current.width / 2,
      b = current.y + current.height / 2;
    await page.mouse.down();
    await page.mouse.move(a + 30, b + 30, { steps: 5 });
    await page.mouse.up();
    await expect(slider).not.toHaveAttribute('aria-valuenow', value!);
  });
}

test('Rough Guess ignores movement and cancellation from a second pointer', async ({ page }) => {
  await freshStart(page, '/game/rough-guess');
  await page.getByTestId('rg-daily').click();
  const handle = page.getByTestId('rg-handle-lo');
  await handle.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const rect = (await handle.boundingBox())!;
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  const value = await handle.getAttribute('aria-valuenow');
  for (const type of ['pointermove', 'pointercancel'])
    await handle.dispatchEvent(type, {
      pointerType: 'touch',
      pointerId: 482,
      clientX: x + 40,
      clientY: y,
      bubbles: true,
    });
  await expect(handle).toHaveAttribute('aria-valuenow', value!);
  await page.mouse.move(x - 15, y);
  await page.mouse.up();
  await expect(handle).not.toHaveAttribute('aria-valuenow', value!);
});
