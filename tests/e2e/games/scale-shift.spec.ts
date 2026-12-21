import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';
import { daily, dayNumber, score } from '../../../src/games/scale-shift/engine';

test('daily estimates lock once, survive reload and share only factors', async ({ page }) => {
  test.setTimeout(90000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/library?q=fermi');
  await page.getByTestId('game-card-scale-shift').getByRole('link').first().click();
  await page.getByTestId('ss-daily').click();
  const value = page.locator('#estimate');
  await value.fill('0');
  await value.press('Enter');
  await expect(page.getByRole('alert')).toBeVisible();
  await value.clear();
  await page.getByRole('button', { name: 'Calculator' }).click();
  for (const k of ['1', '5', '0', '0', '0', '0', '×', '1', '.', '5', '='])
    await page.getByRole('button', { name: k, exact: true }).click();
  await expect(value).toHaveValue('225000');
  await expectNoHorizontalOverflow(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, 'scale-calculator');
  await value.press('Enter');
  await expect(page.getByText('Reference')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, 'scale-reveal');
  await waitForStored(page, (v) => !!(v as { days?: object })?.days);
  await page.reload();
  await page.getByTestId('ss-daily').click();
  await expect(page.getByText('2 / 3')).toBeVisible();
  for (const v of ['100', '1000']) {
    await value.fill(v);
    await value.press('Enter');
    await page.getByRole('button', { name: v === '100' ? 'Next' : 'Results', exact: true }).click();
  }
  const day = dayNumber(Date.parse('2026-12-21'));
  const result = score({ ...daily(day), guesses: [225000, 100, 1000] });
  await expect(page.getByTestId('ss-score')).toHaveText(
    result.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '×',
  );
  const image = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Image', exact: true }).click();
  expect((await image).suggestedFilename()).toBe('arcade-result.png');
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  await expect(page.getByLabel('Result', { exact: true })).toHaveValue(
    /Q1 .*×\nQ2 .*×\nQ3 .*×\nhttps?:.*#\/game\/scale-shift\?day=20$/,
  );
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'scale-result');
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByTestId('ss-daily').click();
  await expect(page.getByTestId('ss-score')).toBeVisible();
});

test('Spanish invitations, archive, unlimited and rematch', async ({ page }) => {
  test.setTimeout(60000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
  await freshStart(page, '/game/scale-shift?trio=v1-0-1-2', 'es');
  const btn = (name: string) => page.getByRole('button', { name, exact: true });
  await btn('Jugar al reto compartido').click();
  await expect(page.getByText(/Angola/)).toBeVisible();
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menú', exact: true }).click();
  await btn('Archivo').click();
  await expect(page.getByText('2026-12-20')).toBeVisible();
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menú', exact: true }).click();
  await page.getByLabel('Tema', { exact: true }).selectOption('space');
  await page.getByLabel('Dificultad', { exact: true }).selectOption('hard');
  await btn('Nuevo trío').click();
  const first = await page.getByTestId('ss-subject').textContent();
  for (let i = 0; i < 3; i++) {
    await page.locator('#estimate').fill('12,5');
    await btn('Confirmar estimación').click();
    await btn(i === 2 ? 'Resultados' : 'Siguiente').click();
  }
  await btn('Nuevo trío').click();
  await expect(page.getByTestId('ss-subject')).not.toHaveText(first!);
  await expectNoHorizontalOverflow(page);
});

test('two daily tabs cannot replace the first locked estimate or a free trio', async ({
  page,
  context,
}) => {
  const when = new Date('2026-12-21T12:00:00Z');
  await page.clock.setFixedTime(when);
  await freshStart(page, '/game/scale-shift');
  await page.getByTestId('ss-daily').click();
  const tab = await context.newPage();
  await tab.clock.setFixedTime(when);
  await tab.goto(page.url());
  await tab.getByTestId('ss-daily').click();
  const estimate = page.locator('#estimate');
  await estimate.fill('123');
  await estimate.press('Enter');
  await expect(page.getByText('Reference', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('button', { name: 'New trio' }).click();
  await waitForStored(page, (v) => !!(v as { free?: unknown })?.free);
  await tab.locator('#estimate').fill('456');
  await tab.locator('#estimate').press('Enter');
  await expect(tab.getByTestId('ss-synced')).toContainText('another tab');
  await expect(tab.getByTestId('ss-locked')).toContainText('123');
  await tab.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(tab.getByText('2 / 3')).toBeVisible();
  const day = dayNumber(when.getTime());
  await waitForStored(page, (v) => {
    const saved = v as { days?: Record<number, { guesses: number[] }>; free?: unknown };
    return saved?.days?.[day]?.guesses.join() === '123' && !!saved.free;
  });
  await expectNoHorizontalOverflow(tab);
  await tab.close();
});
