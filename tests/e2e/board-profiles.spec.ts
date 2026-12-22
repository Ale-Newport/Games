import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const [game, prefix, date, puzzle, tomorrow] of [
  ['word-groups', 'wg2', 17, 'en-1', 'en-15'],
  ['theme-strands', 'ts', 13, 'en-desserts', 'en-2'],
] as const) {
  test(
    game + ' keeps the previous daily with the right player and board language at midnight',
    async ({ page }) => {
      const before = await page.evaluate((d) => new Date(2026, 0, d, 23, 58).getTime(), date);
      await page.clock.install({ time: before });
      const route = '/game/' + game;
      await freshStart(page, route, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      const english = () => el('lang-en').click();
      const board = el('pick-' + puzzle);
      async function checkProgress(saved: boolean) {
        if (game === 'word-groups') {
          await expect(el('tile-BANANA')).toHaveAttribute('aria-pressed', String(saved));
        } else {
          await expect(el('count')).toContainText(saved ? '1 de' : '0 de');
        }
      }

      await english();
      await expect(el('daily')).toHaveAttribute('data-board', 'en-1');
      await el('daily').click();
      if (game === 'word-groups') await el('tile-BANANA').click();
      else for (const i of [4, 3, 2, 7, 7]) await el('cell-' + i).click();
      await checkProgress(true);
      await page.clock.fastForward(125000);
      await checkProgress(true);
      await el('menu-btn').click();
      await expect(el('daily')).toHaveAttribute('data-board', tomorrow);
      await expect(board).toHaveAttribute('data-paused', 'true');

      await page.goto('./#/profile');
      const name = page.locator('#profile-name');
      const original = await name.inputValue();
      const field = page.locator('#profile-new');
      await field.fill('Player B');
      await field.locator('..').getByRole('button').click();
      await expect(name).toHaveValue('Player B');
      await page.goto('./#' + route);
      await english();
      await expect(el('daily')).toHaveAttribute('data-board', tomorrow);
      await expect(board).toHaveAttribute('data-paused', 'false');
      await board.click();
      await checkProgress(false);
      await el('menu-btn').click();

      await page.goto('./#/profile');
      await page.locator('#profile-switch').selectOption({ label: original });
      await expect(name).toHaveValue(original);
      await page.goto('./#' + route);
      await page.reload();
      await english();
      await expect(board).toHaveAttribute('data-paused', 'true');
      await board.click();
      await checkProgress(true);
      await expectNoHorizontalOverflow(page);
    },
  );
}
