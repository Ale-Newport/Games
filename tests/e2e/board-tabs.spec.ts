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
