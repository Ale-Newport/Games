import { expect, test } from '@playwright/test';
import { ROADMAP } from '../../src/data/roadmap';
import { freshStart } from './helpers';

// Use a single document per batch so every hash change also tests game teardown.
for (let offset = 0; offset < ROADMAP.length; offset += 40) {
  test('catalogue module smoke from #' + (offset + 1), async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Registration smoke runs once per build');
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(page.url() + ' ' + err.message));
    await freshStart(page);
    for (const game of ROADMAP.slice(offset, offset + 40)) {
      await test.step(game.id, async () => {
        await page.goto('./#/game/' + game.id);
        await expect(page.getByRole('heading', { level: 1 })).toContainText(
          '#' + String(game.number).padStart(3, '0'),
        );
        const stage = page.getByTestId('game-stage');
        await expect(
          stage.locator(':scope > div:not([aria-busy]):not([role="alert"])').first(),
        ).toBeVisible({ timeout: 15000 });
        expect(errors).toEqual([]);
      });
    }
  });
}
