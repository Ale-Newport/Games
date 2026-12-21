import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, waitForStored } from './helpers';

for (const [game, quiz, other, first, prefix] of [
  ['world-quiz', 'countries-af', 'countries-sa', 'Kenya', 'Niger'],
  ['quiz-arcade', 'planets', 'elements', 'Mars', 'Saturn'],
] as const) {
  test(
    game + ' restores two languages and partial text after finishing a different quiz',
    async ({ page }) => {
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId('qz-' + id);
      await el('lang-en').click();
      await el('start-' + quiz).click();
      await el('input').fill(first);
      await expect(el('score')).toContainText('1/');
      await el('input').fill('tr');
      await el('menu-btn').click();
      await expect(el('paused-' + quiz)).toContainText('EN');
      await el('lang-es').click();
      await expect(el('paused-' + quiz)).toHaveCount(0);
      await el('start-' + quiz).click();
      await el('input').fill(prefix);
      await expect(el('confirm')).toBeVisible();
      await waitForStored(
        page,
        (v) => (v as { attempt?: { draft?: string } })?.attempt?.draft === prefix,
      );
      await page.reload();
      await el('resume').click();
      await expect(el('input')).toHaveValue(prefix);
      await el('confirm').click();
      await expect(el('score')).toContainText('1/');
      await el('menu-btn').click();
      await el('start-' + other).click();
      await el('giveup').click();
      await el('menu-btn').click();
      await expectNoHorizontalOverflow(page);
      await el('lang-en').click();
      await el('start-' + quiz).click();
      await expect(el('score')).toContainText('1/');
      await expect(el('input')).toHaveValue('tr');
      await expectNoHorizontalOverflow(page);
    },
  );
}
