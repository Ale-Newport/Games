import { expect, test, type Locator } from '@playwright/test';
import { freshStart, waitForStored } from './helpers';

for (const [game, id] of [
  ['year-guess', 'yg'],
  ['size-sense', 'ss'],
  ['price-check', 'pc'],
  ['aerial-eye', 'ae'],
] as const) {
  async function answer(el: (key: string) => Locator) {
    if (id !== 'ae') return el('lock').click();
    for (let i = 0; i < 3; i++) {
      await el('option-' + i).click();
      if (await el('reveal').isVisible()) break;
    }
    await expect(el('next')).toBeVisible();
  }
  test(
    game + ' rejects a stale draft after another tab locks the daily',
    async ({ page, context, isMobile }) => {
      await freshStart(page, '/game/' + game, isMobile ? 'es' : 'en');
      const el = (key: string) => page.getByTestId(id + '-' + key);
      await el('daily').click();
      await waitForStored(
        page,
        (v) => (v as { session?: { mode: string } })?.session?.mode === 'daily',
      );
      const other = await context.newPage();
      await other.goto(page.url());
      const tab = (key: string) => other.getByTestId(id + '-' + key);
      await tab('daily').click();
      await expect(tab(id === 'ae' ? 'option-0' : 'lock')).toBeVisible();
      await answer(el);
      await waitForStored(
        page,
        (v) => (v as { record?: { rounds: number } })?.record?.rounds === 1,
      );
      if (id === 'ae') await tab('option-1').click();
      else {
        await tab(id === 'ss' ? 'slider' : 'typed').fill(id === 'ss' ? '333' : '1918');
        await tab('pause').click();
      }
      await expect(other.getByTestId('run-conflict')).toBeVisible({ timeout: 5000 });
      await other.getByTestId('run-return').click();
      await tab('daily').click();
      await expect(tab('next')).toBeVisible();
      await other.close();
      await page.reload();
      await el('daily').click();
      await expect(el('next')).toBeVisible();
    },
  );
  test(
    game + ' combines scores and retains two runs opened from independent menus',
    async ({ page, context }) => {
      await freshStart(page, '/game/' + game);
      const el = (key: string) => page.getByTestId(id + '-' + key);
      await expect(el('daily')).toBeVisible();
      const other = await context.newPage();
      await other.goto(page.url());
      const tab = (key: string) => other.getByTestId(id + '-' + key);
      await expect(tab('endless')).toBeVisible();
      await el('daily').click();
      await tab('endless').click();
      await answer(el);
      await waitForStored(
        page,
        (v) => (v as { record?: { rounds: number } })?.record?.rounds === 1,
      );
      await answer(tab);
      await waitForStored(
        page,
        (v) => (v as { record?: { rounds: number } })?.record?.rounds === 2,
      );
      await other.close();
      await page.reload();
      await el('daily').click();
      await expect(el('next')).toBeVisible();
      await el('pause').click();
      await el('endless').click();
      await expect(el('next')).toBeVisible();
    },
  );
}
