import { expect, test } from '@playwright/test';
import { freshStart, waitForStored } from './helpers';

for (const [game, id] of [
  ['graph-forecast', 'gf'],
  ['trend-draw', 'td'],
  ['plot-the-point', 'pp'],
] as const) {
  test(
    game + ' keeps the last point when interrupted before pointerup',
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/' + game, 'es');
      const daily = page.getByTestId(id + '-daily');
      await daily.click();
      const plot = id === 'pp';
      const svg = page
        .getByTestId(plot ? 'pp-chart' : 'gf-chart')
        .locator('svg')
        .first();
      await svg.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      const box = (await svg.boundingBox())!;
      const move = (x: number, y: number) =>
        page.mouse.move(box.x + box.width * x, box.y + box.height * y, { steps: 5 });
      await move(0.2, 0.65);
      await page.mouse.down();
      await move(0.98, 0.38);
      const mark = plot
        ? page.getByTestId('pp-marker-0').locator('circle').first()
        : page.getByTestId('gf-pred-line');
      const attr = plot ? 'cy' : 'd';
      await expect(mark).toBeVisible();
      const before = await mark.getAttribute(attr);
      expect(before).toBeTruthy();
      await page.evaluate((mobile) => {
        if (mobile) {
          Object.defineProperty(document, 'hidden', { value: true, configurable: true });
          document.dispatchEvent(new Event('visibilitychange'));
          Reflect.deleteProperty(document, 'hidden');
          document.dispatchEvent(new Event('visibilitychange'));
        } else window.dispatchEvent(new Event('pagehide'));
      }, isMobile);
      await waitForStored(page, (v) => {
        const d = (v as { draft?: unknown })?.draft;
        if (Array.isArray(d)) return typeof d.at(-1) === 'number';
        return !!(d as { placed?: unknown[] })?.placed?.[0];
      });
      await move(0.97, 0.8);
      await page.mouse.up();
      await expect(mark).toHaveAttribute(attr, before!);
      await page.reload();
      await daily.click();
      await expect(mark).toHaveAttribute(attr, before!);
    },
  );
}
