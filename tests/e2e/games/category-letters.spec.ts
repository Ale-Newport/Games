import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Category Letters: roll, fill the list and review against bots', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/category-letters?deal=12');
  await page.getByTestId('cl-lang-en').click();
  await page.getByTestId('cl-size-6').click();
  await page.getByTestId('cl-rounds-1').click();
  await page.getByTestId('cl-start').click();
  await expect(page.getByTestId('cl-fill')).toBeVisible({ timeout: 5_000 });
  const letter = (await page.getByTestId('cl-letter').textContent())!.trim();
  const labels = await page.getByTestId('cl-fill').locator('label').allTextContents();
  await page.getByTestId('cl-input-0').fill(`${letter}andomish`);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'category-letters');
  await page.getByTestId('cl-done-btn').click();
  await expect(page.getByTestId('cl-review')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('cl-next-round').click();
  await expect(page.getByTestId('cl-winner')).toBeVisible();
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  const result = await page.getByLabel('Result', { exact: true }).inputValue();
  expect(result).not.toContain('andomish');
  const link = result.split('\n').at(-1)!;
  expect(link).toContain('#/game/category-letters?table=v1-12-en-6');
  await page.goto(link);
  await page.getByTestId('cl-invite').click();
  await expect(page.getByTestId('cl-fill')).toBeVisible();
  await expect(page.getByTestId('cl-letter')).toHaveText(letter);
  expect(await page.getByTestId('cl-fill').locator('label').allTextContents()).toEqual(labels);
  await expectNoHorizontalOverflow(page);
});

test('Spanish v2 challenge accepts an unaccented alternative and shares the same table', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  const table = 'v2-1-es-6-60-1-1-0-normal-0-0';
  await freshStart(page, '/game/category-letters?table=' + table, 'es');
  const el = (id: string) => page.getByTestId('cl-' + id);
  await el('invite').click();
  await expect(el('letter')).toHaveText('B');
  await expect(el('fill')).toContainText('taller');
  await el('input-3').fill('berbiqui');
  await el('done-btn').click();
  await expect(el('answer-0-3')).toHaveAttribute('data-verdict', 'known');
  await el('next-round').click();
  await page.getByRole('button', { name: 'Copiar reto' }).click();
  const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
  expect(result).toContain('?table=' + table);
  expect(result).not.toContain('berbiqui');
  await expectNoHorizontalOverflow(page);
});
