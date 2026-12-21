import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, waitForStored } from './helpers';

for (const [game, prefix] of [
  ['year-guess', 'yg'],
  ['size-sense', 'ss'],
] as const) {
  test(
    game + ' restores two dates across a clock rollback and finishing another run',
    async ({ page }) => {
      const before = await page.evaluate(() => new Date(2026, 11, 31, 23, 59).getTime());
      await page.clock.install({ time: new Date(before) });
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      const input = el(prefix === 'yg' ? 'typed' : 'slider');
      const a = prefix === 'yg' ? '44 a. C.' : '714';
      const b = prefix === 'yg' ? '1501' : '335';
      await el('daily').click();
      await input.fill(a);
      await page.clock.fastForward(65000);
      await el('pause').click();
      await el('daily').click();
      await expect(input).not.toHaveValue(a);
      await input.fill(b);
      await el('pause').click();
      await el('endless').click();
      await el('lock').click();
      await el('pause').click();
      await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
      await page.reload();
      await el('saved').locator('summary').click();
      await expect(el('saved').getByRole('button')).toHaveCount(3);
      await expectNoHorizontalOverflow(page);
      await el('resume').click();
      await expect(el('next')).toBeVisible();
      await el('end').click();
      await el('menu-btn').click();
      await el('daily').click();
      await expect(input).toHaveValue(b);
      await el('pause').click();
      await page.clock.setSystemTime(new Date(before));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await el('daily').click();
      await expect(input).toHaveValue(a);
      await el('pause').click();
      await page.clock.setSystemTime(new Date(before + 120000));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await el('daily').click();
      await expect(input).toHaveValue(b);
    },
  );
  test(
    game + ' separates drafts across two local profiles and archive practice',
    async ({ page }) => {
      const path = '/game/' + game;
      await freshStart(page, path);
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      const input = el(prefix === 'yg' ? 'typed' : 'slider');
      const value = prefix === 'yg' ? '1926' : '646';
      await el('daily').click();
      await input.fill(value);
      await el('pause').click();
      await waitForStored(
        page,
        (v) => (v as { session?: { entry?: unknown } })?.session?.entry !== undefined,
      );
      await page.goto('./#' + path + '?challengeDate=2026-02-02');
      await el('daily').click();
      await expect(input).not.toHaveValue(value);
      await el('lock').click();
      await page.goto('./#/profile');
      const name = page.locator('#profile-name');
      const original = await name.inputValue();
      const field = page.locator('#profile-new');
      await field.fill('Player B');
      await field.locator('..').getByRole('button').click();
      await expect(name).toHaveValue('Player B');
      await page.goto('./#' + path);
      await expect(el('daily')).toBeVisible();
      await expect(el('resume')).toHaveCount(0);
      await el('daily').click();
      await el('lock').click();
      await el('pause').click();
      await page.goto('./#/profile');
      await page.locator('#profile-switch').selectOption({ label: original });
      await expect(name).toHaveValue(original);
      await page.goto('./#' + path);
      await el('resume').click();
      await expect(input).toHaveValue(value);
    },
  );
}
