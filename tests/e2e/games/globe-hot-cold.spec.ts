import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Hot & Cold Globe: guesses light up the globe and the list', async ({ page }) => {
  await freshStart(page, '/game/globe-hot-cold?deal=8');
  await page.getByTestId('gl-random').click();
  await expect(page.getByTestId('gl-globe')).toHaveAttribute('data-ready', 'true', {
    timeout: 10_000,
  });
  for (const c of ['Brazil', 'Japan']) {
    await page.getByTestId('gl-input').fill(c);
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('gl-list').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('gl-closest')).toContainText('km');
  const box = await page.getByTestId('gl-globe').boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 80, box!.y + box!.height / 2);
  await page.mouse.up();
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'globe-hot-cold');
});

test('keyboard rotation, zoom limits and Home leave guesses intact', async ({ page, isMobile }) => {
  await freshStart(page, '/game/globe-hot-cold?deal=8', isMobile ? 'es' : 'en');
  await page.getByTestId('gl-random').click();
  const globe = page.getByTestId('gl-globe');
  await expect(globe).toHaveAttribute('data-ready', 'true');
  await expect(globe).toHaveAccessibleName(isMobile ? /Inicio/ : /Home/);
  const input = page.getByTestId('gl-input');
  await input.fill('Chile');
  await input.press('Enter');
  const list = page.getByTestId('gl-list').locator('li');
  await expect(list).toHaveCount(1);
  await globe.press('Home');
  await globe.press('ArrowRight');
  await globe.press('Shift+ArrowUp');
  await expect(globe).toHaveAttribute('data-rotation', '0,10');
  for (let n = 0; n < 7; n++) await globe.press('=');
  await expect(globe).toHaveAttribute('data-scale', '6');
  await globe.press('-');
  await expect(globe).not.toHaveAttribute('data-scale', '6');
  await globe.press('Home');
  await expect(globe).toHaveAttribute('data-rotation', '-10,-20');
  await expect(globe).toHaveAttribute('data-scale', '1');
  await expect(list).toHaveCount(1);
  await expectNoHorizontalOverflow(page);
});
