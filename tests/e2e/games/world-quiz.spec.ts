import { NAMES } from '../../../src/games/shared/world/names';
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

test('Spanish type-in keeps longer answers accessible and accepts a shorter one by tap', async ({
  page,
}) => {
  await freshStart(page, '/game/world-quiz', 'es');
  const el = (id: string) => page.getByTestId('qz-' + id);
  await el('lang-es').click();
  await el('start-countries-af').click();
  const input = el('input');
  await input.pressSequentially('Niger');
  await expect(el('confirm')).toHaveText('Enviar');
  await expectNoHorizontalOverflow(page);
  await input.pressSequentially('ia');
  await expect(input).toHaveValue('');
  await expect(el('score')).toContainText('1/');
  await input.pressSequentially('Guinea');
  await el('confirm').click();
  await expect(input).toBeFocused();
  await expect(el('score')).toContainText('2/');
  await input.pressSequentially('Guinea-Bissau');
  await expect(el('score')).toContainText('3/');
  await expectNoHorizontalOverflow(page);
});

test('Spanish map supports zoom, keyboard selection and a clean return to the whole region', async ({
  page,
}) => {
  await freshStart(page, '/game/world-quiz?challenge=click-eu&language=es&order=34', 'es');
  const el = (id: string) => page.getByTestId('qz-' + id);
  await el('challenge').click();
  await expect(el('map')).toBeVisible();
  const target = await el('prompt').innerText();
  await el('locate').click();
  const slider = el('position');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('1');
  await slider.press('Home');
  await el('zoom-in').click();
  await el('zoom-in').click();
  await expect(el('zoom-in')).toBeDisabled();
  await expect(el('viewport')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const active = el('map').locator('path[data-tone="active"]');
  for (let i = 0; i < 46; i++) {
    const id = await active.getAttribute('data-iso');
    if (target.toLowerCase().includes(NAMES[id!]![1].toLowerCase())) break;
    await slider.press('ArrowRight');
  }
  await slider.press('Enter');
  await expect(el('score')).toContainText('1/');
  await expect(slider).toBeFocused();
  await expect(slider).toHaveAttribute('max', '44');
  await el('zoom-out').click();
  await el('zoom-out').click();
  await expect(el('zoom-out')).toBeDisabled();
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'world-quiz-map-controls');
});
