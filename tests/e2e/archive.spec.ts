import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow, waitForStored } from './helpers';

test('archive opens the same dated clues on reload without disturbing a live run', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
  await freshStart(page, '/game/clue-ladder');
  const el = (id: string) => page.getByTestId('cl-' + id);
  await el('endless').click();
  const saved = await el('subject').textContent();
  await waitForStored(page, (v) => !!(v as { session?: object })?.session);
  await page.reload();
  await page.getByText('Practice a past daily').click();
  await page.getByLabel('Challenge date').fill('2026-01-03');
  await page.getByRole('button', { name: 'Open archive' }).click();
  await expect(page.getByTestId('challenge-date')).toContainText('2026-01-03');
  await expect(el('resume')).toHaveCount(0);
  await el('daily').click();
  const prompt = await el('subject').textContent();
  await el('guess').click();
  await page.reload();
  await el('daily').click();
  await expect(el('subject')).toHaveText(prompt!);
  await expect(el('guess')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByText('Back to today').click();
  await el('resume').click();
  await expect(el('subject')).toHaveText(saved!);
});

test('all sixteen calendar menus expose the chosen day in Spanish', async ({ page }) => {
  test.setTimeout(150000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
  await freshStart(page, '/library', 'es');
  for (const game of [
    'graph-forecast',
    'size-sense',
    'order-of-magnitude',
    'rough-guess',
    'closest-call',
    'plot-the-point',
    'price-check',
    'clue-ladder',
    'year-guess',
    'one-star-landmarks',
    'fact-match',
    'aerial-eye',
    'number-line',
    'trend-draw',
    'gap-graph',
    'equation-guess',
  ]) {
    await test.step(game, async () => {
      await page.goto('./#/game/' + game + '?challengeDate=2026-04-10');
      await expect(page.getByTestId('challenge-date')).toContainText('Archivo');
      await expect(page.locator('[data-testid$="-daily"]')).toBeVisible({ timeout: 15000 });
      await expect(page.getByRole('heading', { name: /100$/ })).toBeVisible();
      await expect(page.getByText('Practicar un reto anterior')).toBeVisible();
      await expectNoHorizontalOverflow(page);
    });
  }
});

test('the open menu switches to a new daily at local midnight', async ({ page }) => {
  const start = await page.evaluate(() => new Date(2026, 0, 31, 23, 58).getTime());
  await page.clock.install({ time: start });
  await freshStart(page, '/game/year-guess');
  await expect(page.getByRole('heading', { name: /#31$/ })).toBeVisible({ timeout: 15000 });
  await page.clock.fastForward(125000);
  await expect(page.getByRole('heading', { name: /#32$/ })).toBeVisible();
  await page.getByText('Practice a past daily').click();
  await expect(page.getByLabel('Challenge date')).toHaveValue('2026-01-31');
});

test('a mismatched pack never mounts play and the correct pack restores the new review', async ({
  page,
}) => {
  const start = await page.evaluate(() => new Date(2027, 0, 2, 12).getTime());
  await page.clock.setFixedTime(start);
  const route = '/game/one-star-landmarks?challengeDate=2027-01-01';
  await freshStart(page, route + '&pack=1');
  const error = page.getByText('This challenge date or version is unavailable.');
  await expect(error).toBeVisible();
  const daily = page.getByTestId('os-daily');
  await expect(daily).toHaveCount(0);
  await page.getByText('Back to today').click();
  await expect(daily).toBeVisible();
  await page.goto('./#' + route + '&pack=2');
  await expect(page.getByTestId('challenge-date')).toContainText('Archive');
  await daily.click();
  await page.getByTestId('os-input').fill('Statue of Liberty');
  await page.getByTestId('os-option-0').click();
  await page.getByTestId('os-next').click();
  await expect(page.getByTestId('os-line-0')).toHaveText('My ears popped before lunch.');
  await page.goto('./#/game/one-star-landmarks?challengeDate=2027-02-01&pack=2');
  await expect(error).toBeVisible();
  await expect(daily).toHaveCount(0);
});
