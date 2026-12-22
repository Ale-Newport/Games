import { PUZZLES } from '../../../src/games/theme-strands/puzzles';
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Theme Strands: drag a theme word through the grid', async ({ page }) => {
  await freshStart(page, '/game/theme-strands');
  await page.getByTestId('ts-lang-en').click();
  await page.getByTestId('ts-pick-en-desserts').click();
  await expect(page.getByTestId('ts-clue')).toHaveText('Sweet tooth');
  const path = [4, 3, 2, 7]; // TART in the generated grid
  // Tap each letter, waiting for it to join the trace, then tap the last one again to submit.
  for (const c of path) {
    const cell = page.getByTestId(`ts-cell-${c}`);
    await cell.click();
    await expect(cell).toHaveAttribute('data-state', 'trace');
  }
  await page.getByTestId(`ts-cell-${path.at(-1)}`).click();
  await expect(page.getByTestId('ts-count')).toContainText('1 of');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'theme-strands');
});

test('plays an invited Spanish board, copies a spoiler-free link and resumes an English save', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/theme-strands?board=es-9');
  const el = (id: string) => page.getByTestId('ts-' + id);
  await el('pick-en-desserts').click();
  await el('menu-btn').click();
  await el('invite').click();
  const puzzle = PUZZLES.find((p) => p.id === 'es-aeropuerto')!;
  await expect(el('clue')).toHaveText(puzzle.clue);
  for (const path of Object.values(puzzle.paths)) {
    for (const cell of [...path, path.at(-1)!]) await el('cell-' + cell).click();
  }
  await el('share').getByRole('button', { name: 'Copy challenge' }).click();
  const result = await page.getByLabel('Result', { exact: true }).inputValue();
  expect(result).toContain('#/game/theme-strands?board=es-9');
  expect(result.toUpperCase()).not.toContain(puzzle.spangram);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'strands-shared');
  await el('next').click();
  await el('menu-btn').click();
  await el('resume').click();
  await expect(el('clue')).toHaveText('Sweet tooth');
});

test('a found word survives a board switch and reload', async ({ page }) => {
  await freshStart(page, '/game/theme-strands');
  const el = (id: string) => page.getByTestId('ts-' + id);
  await el('pick-en-desserts').click();
  for (const c of [4, 3, 2, 7, 7]) await el('cell-' + c).click();
  await expect(el('count')).toContainText('1 of');
  await el('menu-btn').click();
  await el('pick-en-cats').click();
  await el('menu-btn').click();
  await page.reload();
  await expect(el('pick-en-desserts')).toHaveAttribute('data-paused', 'true');
  await el('pick-en-desserts').click();
  await expect(el('count')).toContainText('1 of');
});

test('three new Spanish bonus words earn a hint while repeats give no credit', async ({ page }) => {
  await freshStart(page, '/game/theme-strands', 'es');
  const el = (id: string) => page.getByTestId('ts-' + id);
  await el('pick-es-deportes').click();
  for (const path of [
    [5, 11, 17, 22],
    [12, 18, 19, 24],
    [33, 38, 31, 24],
    [16, 22, 17, 10, 15],
  ]) {
    await expect(el('hint')).toBeDisabled();
    for (const c of [...path, path.at(-1)!]) await el('cell-' + c).click();
  }
  await expect(el('feedback')).toContainText('FOSIL');
  await expect(el('hint')).toBeEnabled();
  await el('hint').click();
  await expect(el('hint')).toBeDisabled();
});

test('after a failed dictionary download theme paths still work and retry keeps progress', async ({
  page,
}) => {
  await page.route('**/words-*.txt', (route) => route.abort(), { times: 1 });
  await freshStart(page, '/game/theme-strands');
  const el = (id: string) => page.getByTestId('ts-' + id);
  await el('pick-en-desserts').click();
  await expect(el('retry')).toBeVisible();
  for (const c of [4, 3, 2, 7, 7]) await el('cell-' + c).click();
  await expect(el('count')).toContainText('1 of');
  await el('retry').click();
  await expect(el('play')).toHaveAttribute('data-ready', 'true');
  await expect(el('count')).toContainText('1 of');
});

test('hiding during a Watch trace pauses submission until visible again', async ({ page }) => {
  await page.clock.install();
  await freshStart(page, '/game/theme-strands', 'es');
  const el = (id: string) => page.getByTestId('ts-' + id);
  await el('watch').click();
  await expect(el('play')).toHaveAttribute('data-ready', 'true');
  const trace = page.locator('[data-state="trace"]');
  await expect(trace.first()).toBeVisible();
  const hide = async (value: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, value);
  await hide(true);
  await page.clock.fastForward(8000);
  await expect(trace.first()).toBeVisible();
  await expect(el('current')).toHaveAttribute('data-kind', 'none');
  await hide(false);
  await expect(el('current')).not.toHaveAttribute('data-kind', 'none');
  await el('menu-btn').click();
  await expect(el('resume')).toHaveCount(0);
});

for (const [lang, code, theme] of [
  ['es', 25, 'acuario'],
  ['en', 33, 'orchard'],
  ['es', 33, 'huerto'],
  ['en', 42, 'detective'],
  ['es', 42, 'detective'],
] as const) {
  test(
    lang + ' invitation ' + code + ' opens the expected grid and takes its spanning path',
    async ({ page }) => {
      await freshStart(page, '/game/theme-strands?board=' + lang + '-' + code, lang);
      const puzzle = PUZZLES.find((p) => p.id === lang + '-' + theme)!;
      const el = (id: string) => page.getByTestId('ts-' + id);
      await el('invite').click();
      await expect(el('clue')).toHaveText(puzzle.clue);
      const path = puzzle.paths[puzzle.spangram]!;
      for (const cell of [...path, path.at(-1)!]) await el('cell-' + cell).click();
      await expect(el('count')).toContainText(lang === 'es' ? '1 de' : '1 of');
      await expectNoHorizontalOverflow(page);
    },
  );
}
