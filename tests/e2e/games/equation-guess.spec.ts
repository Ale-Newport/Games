import { expect, test } from '@playwright/test';
import { data, rowMarks, solve } from '../equation-player';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Equation Guess: the daily solved from the colours, keypad and keyboard', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/equation-guess');
  await page.getByTestId('eq-daily').click();
  await expect(page.getByTestId('eq-board')).toBeVisible({ timeout: 20_000 });
  await expectNoHorizontalOverflow(page);
  // An invalid guess is refused with a reason.
  await page.keyboard.type('1+2=4');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('eq-error')).toHaveText('Fill all 6 characters.');
  for (let k = 0; k < 5; k++) await page.keyboard.press('Backspace');
  const lengths = [6, 8, 8] as const;
  for (let i = 0; i < 3; i++) {
    await expect(page.getByTestId('eq-round')).toHaveText(`Equation ${i + 1} / 3`);
    const tries = await solve(page, lengths[i]!, i === 0);
    await expect(page.getByTestId('eq-reveal')).toBeVisible();
    await expect(page.getByTestId('eq-score')).toHaveText(/^\d{1,3}$/);
    if (tries) await expect(page.getByTestId('eq-reveal')).toContainText(`Solved in ${tries}!`);
    if (i === 1) {
      await expectNoHorizontalOverflow(page);
      await screenshot(page, 'equation-guess-solved');
    }
    await page.getByTestId('eq-next').click();
  }
  await expect(page.getByTestId('eq-final')).toHaveText(/^\d+ \/ 300$/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'equation-guess-results');
  await page.getByTestId('eq-menu-btn').click();
  await page.reload();
  await expect(page.getByTestId('eq-daily-done')).toBeVisible({ timeout: 20_000 });
});

test('Equation Guess: an endless Hard puzzle resumes after a reload', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/equation-guess?deal=12');
  await page.getByTestId('eq-size-hard').click();
  await page.getByTestId('eq-endless').click();
  await expect(page.getByTestId('eq-size')).toContainText('Hard: 8 characters, 5 tries');
  const guess = data.eight[100]!;
  await page.keyboard.type(guess);
  await page.keyboard.press('Enter');
  await waitForStored(page, (v) => {
    const p = (v as { session?: { puzzles?: { guesses?: string[] }[] } })?.session?.puzzles?.at(-1);
    return p?.guesses?.length === 1;
  });
  const marks = await rowMarks(page, 0);
  await screenshot(page, 'equation-guess-hard');
  await page.reload();
  await page.getByTestId('eq-resume').click();
  expect(await rowMarks(page, 0)).toEqual(marks);
  await expect(page.getByTestId('eq-row-0')).toHaveText(
    guess.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'),
  );
  await page.getByTestId('eq-end').click();
  await expect(page.getByTestId('eq-menu')).toBeVisible();
});

test('Seven counts compatible answers in Spanish and survives reload', async ({ page }) => {
  await freshStart(page, '/game/equation-guess?deal=8', 'es');
  await page.getByTestId('eq-size-seven').click();
  await page.getByTestId('eq-endless').click();
  const count = page.getByTestId('eq-candidates');
  await expect(count).toHaveText('Respuestas posibles · 5525');
  for (const ch of '12+3=15') await page.getByTestId('eq-key-' + ch).click();
  await page.getByTestId('eq-key-enter').click();
  await expect(count).not.toHaveText('Respuestas posibles · 5525');
  const remaining = await count.innerText();
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'equation-seven');
  await waitForStored(
    page,
    (v) =>
      !!(v as { session?: { puzzles: { guesses: string[] }[] } })?.session?.puzzles[0]?.guesses
        .length,
  );
  await page.reload();
  await page.getByTestId('eq-resume').click();
  await expect(count).toHaveText(remaining);
  await expect(page.getByTestId('eq-row-0').getByRole('gridcell')).toHaveCount(7);
});
