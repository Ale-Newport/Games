import { expect, test, type Locator } from '@playwright/test';
import { puzzleById } from '../../src/games/word-groups/engine';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

for (const lang of ['en', 'es'] as const) {
  for (let first = 45; first <= 56; first += 3) {
    test(
      'solve Word Groups ' + lang + ' boards ' + first + ' through ' + (first + 2),
      async ({ page, isMobile }) => {
        test.setTimeout(120000);
        await freshStart(page, '/library', lang);
        const activate = (button: Locator) => (isMobile ? button.tap() : button.press('Enter'));
        const el = (id: string) => page.getByTestId('wg2-' + id);
        for (let number = first; number < first + 3; number++) {
          const id = lang + '-' + number;
          const { groups } = puzzleById(id);
          await page.goto('./#/game/word-groups?board=' + id);
          await activate(el('invite'));
          // Prove the explanation belongs to the group, not the solve position.
          for (const index of [3, 0, 2, 1] as const) {
            const group = groups[index];
            const explanation = el('explanation-' + index);
            await expect(explanation).toHaveCount(0);
            for (const word of group.words) {
              const tile = el('tile-' + word);
              await activate(tile);
              await expect(tile).toHaveAttribute('aria-pressed', 'true');
            }
            await activate(el('submit'));
            const bar = el('bar-' + index);
            await expect(bar).toHaveAttribute('data-found', 'true');
            await expect(bar).toContainText(group.label);
            if (group.explanation) await expect(explanation).toHaveText(group.explanation);
          }
          await expect(el('result')).toHaveAttribute('data-status', 'won');
          await expect(el('share')).toBeVisible();
          await expectNoHorizontalOverflow(page);
        }
      },
    );
  }
}
