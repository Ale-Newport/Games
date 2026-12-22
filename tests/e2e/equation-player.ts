import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { mark, pattern, type Mark } from '../../src/games/equation-guess/engine';
export const data = JSON.parse(
  readFileSync(new URL('../../src/games/equation-guess/equations.json', import.meta.url), 'utf8'),
) as { six: string[]; eight: string[] };

/** Reads the marks of a played row from its tiles. */
export async function rowMarks(page: Page, r: number): Promise<Mark[]> {
  const tiles = page.getByTestId(`eq-row-${r}`).locator('[role=gridcell]');
  return (await tiles.evaluateAll((els) =>
    els.map((el) => el.getAttribute('data-mark')),
  )) as Mark[];
}

/**
 * Solves the puzzle on screen like a player: every guess is a true equation that fits all the
 * colours seen so far, read back from the board.
 */
export async function solve(page: Page, length: 6 | 8, useKeypad: boolean): Promise<number> {
  let cand = length === 6 ? data.six : data.eight;
  for (let r = 0; r < 6; r++) {
    const guess = cand[Math.floor(cand.length / 2)]!;
    if (useKeypad) {
      for (const ch of guess) await page.getByTestId(`eq-key-${ch}`).click();
      await page.getByTestId('eq-key-enter').click();
    } else {
      await page.keyboard.type(guess.replace(/\*/g, 'x'));
      await page.keyboard.press('Enter');
    }
    await expect(page.getByTestId(`eq-row-${r}`).locator('[data-mark=typed]')).toHaveCount(0);
    const seen = pattern(await rowMarks(page, r));
    if (seen === 'g'.repeat(length)) return r + 1;
    if (await page.getByTestId('eq-reveal').isVisible()) return 0;
    cand = cand.filter((a) => a !== guess && pattern(mark(guess, a)) === seen);
    expect(cand.length).toBeGreaterThan(0);
  }
  return 0;
}
