import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Higher or Lower: guess until the run ends', async ({ page, isMobile }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/higher-lower?deal=2');
  await page.getByTestId('hl-mode-population').click();
  await page.getByTestId('hl-start').click();
  await expect(page.getByTestId('hl-b-name')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const flag = page.getByTestId('hl-b').locator('img');
  await expect(flag).toBeVisible();
  if (isMobile) {
    const divider = (await page.getByTestId('hl-divider').boundingBox())!;
    const flagArea = (await flag.boundingBox())!;
    expect(divider.y + divider.height).toBeLessThanOrEqual(flagArea.y);
  }
  await screenshot(page, 'higher-lower');
  // Always guessing Higher ends the run sooner or later.
  for (let i = 0; i < 40 && !(await page.getByTestId('hl-over').isVisible()); i++) {
    const higher = page.getByTestId('hl-higher');
    if (await higher.isVisible()) await higher.click();
    await page.waitForTimeout(400);
  }
  await expect(page.getByTestId('hl-over')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('hl-final')).toHaveText(/\d+/);
});

test('Spanish density link uses total area and only explains revealed cards', async ({
  page,
  browserName,
}) => {
  await freshStart(page, '/game/higher-lower?arena=1&deal=37&opt_category=density', 'es');
  await expect(page.getByTestId('hl-mode-density')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('hl-start').click();
  const calculation = page.getByTestId('hl-density');
  await expect(calculation).toContainText('14,2 hab./km²');
  await expect(calculation).not.toContainText('7,2');
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('hl-lower').click();
  await expect(calculation).toContainText('7,2 hab./km²');
  await expect(calculation).not.toContainText('660,9');
  await page.getByTestId('hl-lower').click();
  await expect(page.getByTestId('hl-final')).toHaveText('1');
  await expect(page.getByTestId('hl-over')).toBeFocused();
  await expect(page.getByTestId('hl-higher')).toHaveCount(0);
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByTestId('arena-copy')).toBeFocused();
  await expect(calculation).toContainText('660,9 hab./km²');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'higher-lower-density');
  await page.getByTestId('hl-menu-btn').click();
  await expect(page.getByTestId('hl-mode-density')).toContainText('Récord: 1');
});
