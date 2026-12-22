import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const [game, prefix, first, second, last] of [
  ['word-groups', 'wg2', 'en-1', 'en-2', 'en-56'],
  ['theme-strands', 'ts', 'en-desserts', 'en-sky', 'en-detective'],
] as const) {
  test(
    game + ' has one picker tab stop, follows visible rows and restores focus',
    async ({ page }) => {
      await freshStart(page, '/game/' + game);
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      await el('lang-en').click();
      const pick = (id: string) => el('pick-' + id);
      const stops = page.locator('[data-testid^="' + prefix + '-pick-"]:not([tabindex="-1"])');
      await expect(stops).toHaveCount(1);
      await pick(first).focus();
      await page.keyboard.press('ArrowRight');
      await expect(pick(second)).toBeFocused();
      const pos = await pick(second).boundingBox();
      await page.keyboard.press('ArrowDown');
      const below = await stops.boundingBox();
      expect(below!.x).toBeCloseTo(pos!.x, 0);
      expect(below!.y).toBeGreaterThan(pos!.y);
      await page.keyboard.press('ArrowUp');
      await expect(pick(second)).toBeFocused();
      await page.keyboard.press('Home');
      await expect(pick(first)).toBeFocused();
      await page.keyboard.press('End');
      await expect(pick(last)).toBeFocused();
      await page.keyboard.press('Enter');
      await el('menu-btn').click();
      await expect(pick(last)).toBeFocused();
      await expect(stops).toHaveCount(1);
      await el('lang-es').click();
      await expect(stops).toHaveCount(1);
      await expect(stops).toHaveAttribute(
        'data-testid',
        prefix + '-pick-' + (prefix === 'ts' ? 'es-postres' : 'es-1'),
      );
      await expectNoHorizontalOverflow(page);
    },
  );
}
