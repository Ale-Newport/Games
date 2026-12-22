import { expect, test } from '@playwright/test';
import { COLS, ROWS, puzzlesFor } from '../../src/games/theme-strands/engine';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

// Exercise the exact published paths through the UI. No save or secret is
// injected into a session. A new friend link starts each independent board.
for (const lang of ['en', 'es'] as const) {
  for (let first = 33; first <= 42; first += 2) {
    test(
      'complete Theme Strands ' + lang + ' boards ' + first + ' and ' + (first + 1),
      async ({ page, isMobile }) => {
        test.setTimeout(120000);
        await freshStart(page, '/library', lang);
        for (const number of [first, first + 1]) {
          const id = lang + '-' + number;
          const puzzle = puzzlesFor(lang)[number - 1]!;
          await page.goto('./#/game/theme-strands?board=' + id);
          const el = (key: string) => page.getByTestId('ts-' + key);
          await el('invite').press('Enter');
          await expect(el('clue')).toHaveText(puzzle.clue);
          const grid = el('grid');
          await expect(grid.getByRole('row')).toHaveCount(ROWS);
          await expect(grid.getByRole('gridcell')).toHaveCount(COLS * ROWS);
          if (!isMobile) {
            await grid.focus();
            await expect(grid).toBeFocused();
          }
          let cursor = 0;
          for (const path of Object.values(puzzle.paths)) {
            if (isMobile) {
              for (const index of [...path, path.at(-1)!]) await el('cell-' + index).tap();
            } else {
              for (const cell of path) {
                const dx = (cell % COLS) - (cursor % COLS);
                const dy = Math.floor(cell / COLS) - Math.floor(cursor / COLS);
                for (let i = 0; i < Math.abs(dx); i++)
                  await page.keyboard.press(dx < 0 ? 'ArrowLeft' : 'ArrowRight');
                for (let i = 0; i < Math.abs(dy); i++)
                  await page.keyboard.press(dy < 0 ? 'ArrowUp' : 'ArrowDown');
                await page.keyboard.press('Space');
                cursor = cell;
              }
              await expect(grid).toHaveAttribute('aria-activedescendant', 'ts-position-' + cursor);
              await page.keyboard.press('Enter');
            }
            await expect(el('cell-' + path[0])).toHaveAttribute('data-state', /^(theme|span)$/);
          }
          await expect(el('share')).toBeVisible();
          await expectNoHorizontalOverflow(page);
        }
      },
    );
  }
}
