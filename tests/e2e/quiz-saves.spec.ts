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

test('two tabs keep separate quiz drafts and best scores under one profile', async ({
  page,
  context,
}) => {
  await freshStart(page, '/game/quiz-arcade');
  await expect(page.getByTestId('qz-menu')).toBeVisible();
  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(tab.getByTestId('qz-menu')).toBeVisible();
  await page.getByTestId('qz-start-planets').click();
  await page.getByTestId('qz-input').fill('Mars');
  await page.getByTestId('qz-input').fill('jup');
  await page.getByTestId('qz-menu-btn').click();
  await waitForStored(
    page,
    (v) => (v as { attempt?: { draft?: string } })?.attempt?.draft === 'jup',
  );
  await tab.getByTestId('qz-start-elements').click();
  await tab.getByTestId('qz-input').fill('Oxygen');
  await expect(tab.getByTestId('qz-score')).toContainText('1/');
  await tab.getByTestId('qz-giveup').click();
  await waitForStored(tab, (v) => !!(v as { bests?: { elements?: number } })?.bests?.elements);
  await page.reload();
  await expect(page.getByTestId('qz-best-elements')).toBeVisible();
  await expect(page.getByTestId('qz-paused-planets')).toBeVisible();
  await page.getByTestId('qz-start-planets').click();
  await expect(page.getByTestId('qz-input')).toHaveValue('jup');
  await expect(page.getByTestId('qz-score')).toContainText('1/');
});

test('a stale menu cannot replace a newer attempt at the same quiz', async ({ page, context }) => {
  await freshStart(page, '/game/world-quiz');
  await expect(page.getByTestId('qz-menu')).toBeVisible();
  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(tab.getByTestId('qz-menu')).toBeVisible();
  await page.getByTestId('qz-start-countries-af').click();
  await page.getByTestId('qz-input').fill('Kenya');
  await page.getByTestId('qz-input').fill('Niger');
  await page.getByTestId('qz-menu-btn').click();
  await waitForStored(
    page,
    (v) => (v as { attempt?: { draft?: string } })?.attempt?.draft === 'Niger',
  );
  await tab.getByTestId('qz-start-countries-af').click();
  await expect(tab.getByTestId('qz-conflict')).toBeVisible();
  await tab.getByTestId('qz-resume').click();
  await expect(tab.getByTestId('qz-input')).toHaveValue('Niger');
  await expect(tab.getByTestId('qz-score')).toContainText('1/');
  await expectNoHorizontalOverflow(tab);
});
