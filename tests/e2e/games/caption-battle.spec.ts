import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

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

test('two people play without bots and share first place', async ({ page, isMobile }) => {
  await freshStart(page, '/game/caption-battle', isMobile ? 'es' : 'en');
  const el = (id: string) => page.getByTestId('cb-' + id);
  await el('humans-2').click();
  await el('bots-0').click();
  await expectNoHorizontalOverflow(page);
  await el('start').click();
  for (let n = 0; n < 3; n++) {
    for (let i = 0; i < 2; i++) {
      await el('ready').click();
      await el('input').fill('Caption ' + n + ' ' + i);
      await el('submit').click();
    }
    for (let i = 0; i < 2; i++) {
      await el('ready').click();
      await expect(el('rate').getByRole('radiogroup')).toHaveCount(1);
      const button = (k: number) => el('star-' + (1 - i) + '-' + k);
      await expect(button(3)).toHaveAttribute('aria-checked', 'true');
      await expect(el('rate').locator('[role=radio][tabindex="0"]')).toHaveCount(1);
      await button(3).press('End');
      await expect(button(5)).toBeFocused();
      await button(5).press('ArrowLeft');
      await expect(button(4)).toBeFocused();
      await expect(button(4)).toHaveAttribute('aria-checked', 'true');
      await el('rate-submit').click();
    }
    await expect(el('results').locator('figure[data-best="true"]')).toHaveCount(2);
    await el('next').click();
  }
  await expect(el('podium').locator('li')).toHaveCount(2);
  await expect(el('podium').locator('li span')).toHaveText(['🥇', '🥇']);
  await expect(el('podium').locator('li em')).toHaveText(['21 ★', '21 ★']);
  await expectNoHorizontalOverflow(page);
});

test('Caption Battle keeps all seat and bot choices inside a narrow Spanish table', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await freshStart(page, '/game/caption-battle', 'es');
  const el = (id: string) => page.getByTestId('cb-' + id);
  await el('humans-4').click();
  await el('bots-0').click();
  for (const width of [320, 390, 540]) {
    await page.setViewportSize({ width, height: 780 });
    await expectNoHorizontalOverflow(page);
    const clipped = await el('menu')
      .locator('button,input,fieldset')
      .evaluateAll((elements) =>
        elements
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.getAttribute('data-testid') || e.tagName),
      );
    expect(clipped).toEqual([]);
  }
  await expect(el('menu').getByRole('textbox')).toHaveCount(4);
});

for (const seconds of [0, 75, 120]) {
  test(
    'Caption Battle respects ' + seconds + ' seconds per private turn after pause and reload',
    async ({ page, isMobile }) => {
      await page.clock.install();
      await freshStart(page, '/game/caption-battle', isMobile ? 'es' : 'en');
      const el = (id: string) => page.getByTestId('cb-' + id);
      await expect(el('seconds-75')).toHaveAttribute('aria-pressed', 'true');
      await el('seconds-' + seconds).click();
      await el('start').click();
      await expect(el('pass')).toBeVisible();
      await waitForStored(
        page,
        (v) =>
          typeof v === 'object' &&
          v !== null &&
          'seconds' in v &&
          v.seconds === seconds &&
          'bots' in v,
      );
      await page.reload();
      await expect(el('seconds-' + seconds)).toHaveAttribute('aria-pressed', 'true');
      await el('start').click();
      await page.clock.fastForward(181000);
      await el('ready').click();
      await el('input').fill('Hidden line');
      await page.getByTestId('turn-hide').click();
      await page.clock.fastForward(181000);
      await expect(el('input')).toHaveCount(0);
      await page.getByTestId('turn-resume').click();
      await expect(el('input')).toHaveValue('Hidden line');
      if (seconds === 0) {
        await expect(el('time')).toHaveCount(0);
        await expect(el('no-clock')).toHaveText(isMobile ? 'Sin límite' : 'No limit');
        await page.clock.fastForward(181000);
        await expect(el('input')).toHaveValue('Hidden line');
        await el('submit').click();
      } else {
        await page.clock.fastForward((seconds - 8) * 1000);
        await expect(el('input')).toHaveValue('Hidden line');
        await page.clock.fastForward(10000);
      }
      await expect(el('pass')).toBeVisible();
      await expect(el('pass')).not.toContainText('Hidden line');
      await el('ready').click();
      await expect(el('rate')).toBeVisible();
    },
  );
}
