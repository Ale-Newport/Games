import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('World Quiz: type countries of Europe onto the map', async ({ page }) => {
  await freshStart(page, '/game/world-quiz');
  await page.getByTestId('qz-lang-en').click();
  await page.getByTestId('qz-start-countries-eu').click();
  await expect(page.getByTestId('qz-map')).toBeVisible({ timeout: 10_000 });
  for (const w of ['Spain', 'France', 'Germany', 'Italy'])
    await page.getByTestId('qz-input').fill(w);
  await expect(page.getByTestId('qz-score')).toContainText('4/');
  await expect(page.locator('[data-iso="ES"]').first()).toHaveAttribute('data-tone', 'found');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'world-quiz');
  await page.getByTestId('qz-giveup').click();
  await page.getByTestId('qz-practice').click();
  await expect(page.getByTestId('qz-clock')).toContainText('Untimed');
  await page.getByTestId('qz-input').fill('Portugal');
  await expect(page.getByTestId('qz-score')).toContainText('1/');
  await expectNoHorizontalOverflow(page);
});

test('World Quiz: click the named country', async ({ page }) => {
  await freshStart(page, '/game/world-quiz?quiz=click-americas');
  await expect(page.getByTestId('qz-map')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('qz-prompt')).toContainText(/Click|Haz clic/);
});

test('Spanish capital clues keep the order of the shared challenge', async ({ page }) => {
  await freshStart(page, '/game/world-quiz?challenge=from-capital-sa&language=es&order=34', 'es');
  await page.getByTestId('qz-challenge').click();
  const prompt = page.getByTestId('qz-prompt');
  const first = await prompt.innerText();
  await page.getByTestId('qz-skip').click();
  await expect(prompt).not.toHaveText(first);
  await expectNoHorizontalOverflow(page);
  await page.reload();
  await page.getByTestId('qz-challenge').click();
  await expect(prompt).toHaveText(first);
});
