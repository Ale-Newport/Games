import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Password Rules: type until the sponsor rule, bold a vowel', async ({ page }) => {
  await freshStart(page, '/game/password-rules?deal=4');
  const field = page.getByTestId('pw-input');
  await field.click();
  await page.keyboard.type('Zorbo1!996');
  await expect(page.getByTestId('pw-rule-month')).toBeVisible();
  await page.keyboard.type('may');
  await expect(page.getByTestId('pw-rule-roman')).toBeVisible();
  await page.keyboard.type('V');
  await expect(page.getByTestId('pw-rule-roman35')).toBeVisible();
  await expect(page.getByTestId('pw-length')).toHaveText('14');
  // Select the first "o" and make it bold.
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  expect(await field.evaluate(() => window.getSelection()?.toString())).toBe('o');
  await page.getByTestId('pw-bold').click();
  await expect(field.locator('span[data-b="1"]')).toHaveText('o');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'password-rules');
});

test('draft storage needs opt-in and can be cleared without ending the puzzle', async ({
  page,
}) => {
  test.setTimeout(90000);
  await freshStart(page, '/game/password-rules?deal=4');
  const input = page.getByTestId('pw-input');
  const save = page.getByTestId('pw-save');
  await expect(save).toBeEnabled();
  await input.fill('fictional');
  await page.reload();
  await expect(save).toBeEnabled();
  await expect(input).toHaveText('');
  await input.fill('fictional');
  await save.check();
  await expect(page.getByTestId('pw-storage')).toHaveAttribute('data-state', 'saved');
  await expect(save).toBeChecked();
  await page.reload();
  await expect(save).toBeChecked();
  await expect(input).toHaveText('fictional');
  await save.uncheck();
  await expect(page.getByTestId('pw-storage')).toHaveAttribute('data-state', 'cleared');
  await expect(input).toHaveText('fictional');
  await page.reload();
  await expect(save).toBeEnabled();
  await expect(input).toHaveText('');
});
