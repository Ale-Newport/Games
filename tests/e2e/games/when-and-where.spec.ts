import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('When & Where: look around, pin, pick a year and guess', async ({ page }) => {
  await freshStart(page, '/game/when-and-where?deal=3');
  await page.getByTestId('ww-timer-0').click();
  await page.getByTestId('ww-start').click();
  const pano = page.getByTestId('ww-pano');
  await expect(pano).toBeVisible();
  const box = (await pano.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  const map = page.getByTestId('ww-map');
  await expect(map).toBeVisible();
  const mb = (await map.boundingBox())!;
  await page.mouse.click(mb.x + mb.width * 0.52, mb.y + mb.height * 0.3);
  await expect(page.getByTestId('ww-pin')).toBeVisible();
  await page.getByTestId('ww-year-range').fill('1950');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'when-and-where');
  await page.getByTestId('ww-guess').click();
  await expect(page.getByTestId('ww-reveal')).toContainText('km');
});

test('When & Where can finish five scenes by keyboard without leaking the next pin', async ({
  page,
  isMobile,
}) => {
  const es = isMobile;
  await freshStart(page, '/game/when-and-where?deal=3', es ? 'es' : 'en');
  const el = (k: string) => page.getByTestId('ww-' + k);
  await el('timer-0').click();
  await el('start').press('Enter');
  for (let i = 0; i < 5; i++) {
    await expect(el('guess')).toBeDisabled();
    await expect(el('truth')).toHaveCount(0);
    await el('map').press('Shift+ArrowUp');
    await el('map').press('ArrowLeft');
    await expect(el('coordinates')).toHaveText(es ? '10° N · 1° O' : '10° N · 1° W');
    if (i === 0) {
      await page
        .getByRole('button', { name: es ? 'Acercar' : 'Zoom in', exact: true })
        .press('Enter');
      await el('map').press('ArrowRight');
      await expect(el('coordinates')).toHaveText(es ? '10° N · 0,9° O' : '10° N · 0.9° W');
      await expectNoHorizontalOverflow(page);
    }
    await el('year-range').press('ArrowRight');
    await el('guess').press('Enter');
    await expect(el('map')).toHaveAttribute('viewBox', '0 0 960 500');
    await expect(el('truth')).toBeVisible();
    await el('next').press('Enter');
  }
  await expect(el('summary')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
