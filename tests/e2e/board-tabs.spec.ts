import { expect, test } from '@playwright/test';
import { freshStart, waitForStored } from './helpers';

for (const [game, prefix, first, other] of [
  ['word-groups', 'wg2', 'en-3', 'en-4'],
  ['theme-strands', 'ts', 'en-desserts', 'en-sky'],
] as const) {
  test(
    game + ' keeps independent boards when two tabs start from the same menu',
    async ({ page, context }) => {
      await freshStart(page, '/game/' + game);
      const a = prefix + '-pick-' + first,
        b = prefix + '-pick-' + other;
      await page.getByTestId(prefix + '-lang-en').click();
      await expect(page.getByTestId(a)).toBeVisible();
      const tab = await context.newPage();
      await tab.goto(page.url());
      await tab.getByTestId(prefix + '-lang-en').click();
      await expect(tab.getByTestId(b)).toBeVisible();
      await Promise.all([page.getByTestId(a).click(), tab.getByTestId(b).click()]);
      await waitForStored(page, (v) => {
        const d = v as { state?: { puzzleId?: string }; paused?: { puzzleId?: string }[] };
        const ids = [d?.state?.puzzleId, ...(d?.paused ?? []).map((r) => r.puzzleId)];
        return ids.includes(first) && ids.includes(other);
      });
      await tab.close();
      await page.reload();
      await page.getByTestId(prefix + '-lang-en').click();
      await expect(page.getByTestId(a)).toHaveAttribute('data-paused', 'true');
      await expect(page.getByTestId(b)).toHaveAttribute('data-paused', 'true');
    },
  );
}

test('two tabs editing the same Word Groups board cannot replace a solved group', async ({
  page,
  context,
}) => {
  await freshStart(page, '/game/word-groups');
  await page.getByTestId('wg2-pick-en-3').click();
  await waitForStored(
    page,
    (v) => (v as { state?: { puzzleId?: string } })?.state?.puzzleId === 'en-3',
  );
  const tab = await context.newPage();
  await tab.goto(page.url());
  await tab.getByTestId('wg2-pick-en-3').click();
  await expect(tab.getByTestId('wg2-tile-MARS')).toBeVisible();
  for (const w of ['JUNO', 'CUPID', 'VULCAN', 'BACCHUS'])
    await page.getByTestId('wg2-tile-' + w).click();
  await page.getByTestId('wg2-submit').click();
  await waitForStored(
    page,
    (v) => (v as { state?: { solved?: number[] } })?.state?.solved?.[0] === 2,
  );
  await tab.getByTestId('wg2-tile-MARS').click();
  await expect(tab.getByTestId('board-conflict')).toBeVisible();
  await tab.getByTestId('wg2-pick-en-3').click();
  await expect(tab.getByTestId('wg2-bar-2')).toContainText('Roman gods');
  await expect(tab.getByTestId('wg2-tile-MARS')).toHaveAttribute('aria-pressed', 'false');
});

test('a stale Theme Strands trace cannot discard another tab’s word', async ({ page, context }) => {
  await freshStart(page, '/game/theme-strands');
  await page.getByTestId('ts-pick-en-desserts').click();
  await waitForStored(
    page,
    (v) => (v as { state?: { puzzleId?: string } })?.state?.puzzleId === 'en-desserts',
  );
  const tab = await context.newPage();
  await tab.goto(page.url());
  await tab.getByTestId('ts-pick-en-desserts').click();
  await expect(tab.getByTestId('ts-grid')).toBeVisible();
  for (const i of [4, 3, 2, 7, 7]) await page.getByTestId('ts-cell-' + i).click();
  await waitForStored(
    page,
    (v) => (v as { state?: { found?: string[] } })?.state?.found?.[0] === 'TART',
  );
  for (const i of [17, 23, 28, 34, 39, 33, 33]) await tab.getByTestId('ts-cell-' + i).click();
  await expect(tab.getByTestId('board-conflict')).toBeVisible();
  await tab.getByTestId('ts-pick-en-desserts').click();
  await expect(tab.getByTestId('ts-count')).toContainText('1 of');
  for (const i of [17, 23, 28, 34, 39, 33, 33]) await tab.getByTestId('ts-cell-' + i).click();
  await expect(tab.getByTestId('ts-count')).toContainText('2 of');
});
