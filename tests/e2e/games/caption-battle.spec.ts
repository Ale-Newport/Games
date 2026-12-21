import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Caption Battle: caption a scene, rate the bots and see the gallery', async ({ page }) => {
  await freshStart(page, '/game/caption-battle');
  await page.getByTestId('cb-bots-3').click();
  await page.getByTestId('cb-start').click();
  await page.getByTestId('cb-ready').click();
  await page.getByTestId('cb-input').fill('when the meeting could have been an email');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'caption-battle');
  await page.getByTestId('cb-submit').click();
  await page.getByTestId('cb-ready').click();
  await page.getByTestId('cb-star-1-4').click();
  await page.getByTestId('cb-rate-submit').click();
  await expect(page.getByTestId('cb-results')).toContainText('★');
});

test('two people can finish three private rounds in Spanish and copy only aggregate scores', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.clip = text;
        },
      },
    }),
  );
  await freshStart(page, '/game/caption-battle', 'es');
  const el = (id: string) => page.getByTestId('cb-' + id);
  await el('humans-2').click();
  await el('bots-6').click();
  await el('rounds-3').click();
  const names = el('menu').locator('input');
  await names.first().fill('PruebaUno');
  await names.nth(1).fill('PruebaDos');
  await el('start').click();
  for (let n = 0; n < 3; n++) {
    for (const seat of [0, 1]) {
      await expect(el('pass')).toContainText(seat ? 'PruebaDos' : 'PruebaUno');
      await expect(el('input')).toHaveCount(0);
      await el('ready').click();
      await expect(el('input')).toHaveValue('');
      const caption = 'Borrador ' + n + ' ' + seat;
      await el('input').fill(caption);
      if (seat === 0) {
        await page.getByTestId('turn-hide').click();
        await expect(page.getByTestId('turn-private')).toBeVisible();
        await expect(el('input')).toHaveCount(0);
        await page.getByTestId('turn-resume').click();
        await expect(el('input')).toHaveValue(caption);
      }
      await el('submit').click();
    }
    for (const seat of [0, 1]) {
      await el('ready').click();
      await expect(el('star-' + seat + '-5')).toHaveCount(0);
      await el('star-' + (1 - seat) + '-4').click();
      await el('rate-submit').click();
    }
    await expect(el('results')).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await el('next').click();
  }
  await expect(el('podium')).toContainText('PruebaUno');
  await page.getByTestId('party-copy').click();
  const copied = await page.locator('body').getAttribute('data-clip');
  expect(copied).toContain('Marcador');
  expect(copied).not.toMatch(/Prueba|Borrador/);
  await el('again').click();
  await expect(el('pass')).toContainText('PruebaUno');
});
