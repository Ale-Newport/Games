import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Country Shape: see the outline and get distance clues', async ({ page }) => {
  await freshStart(page, '/game/country-shape?deal=9');
  await page.getByTestId('cs-random').click();
  await expect(page.getByTestId('silhouette')).toHaveAttribute('data-ready', 'true', {
    timeout: 10_000,
  });
  await page.getByTestId('cs-input').fill('Japan');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cs-row-0')).toContainText(/km/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'country-shape');
});

test('rotated practice fits the silhouette, survives reload and shares only the challenge', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/country-shape?deal=9&private=skip', isMobile ? 'es' : 'en');
  const el = (id: string) => page.getByTestId('cs-' + id);
  await el('random').click();
  const outline = page.getByTestId('silhouette');
  await expect(outline).toHaveAttribute('data-ready', 'true');
  const original = await outline.locator('path').getAttribute('d');
  await el('pause').click();
  await el('spin').click();
  await expect(outline).toHaveAttribute('data-angle', '180');
  await expect(outline).toHaveAttribute('data-ready', 'true');
  const rotated = await outline.locator('path').getAttribute('d');
  expect(rotated).not.toBe(original);
  await el('input').fill('Chile');
  await el('input').press('Enter');
  await expect(el('row-0')).toContainText('Chile');
  await el('pause').click();
  await expect(el('resume-1')).toBeVisible();
  await page.reload();
  await el('resume').click();
  await expect(outline.locator('path')).toHaveAttribute('d', rotated!);
  await expect(el('row-0')).toContainText('Chile');
  await el('input').fill('Myanmar');
  await el('input').press('Enter');
  await expect(outline.locator('path')).toHaveAttribute('d', original!);
  await expect(el('orientation')).toContainText('180°');
  await page.getByRole('button', { name: isMobile ? 'Copiar reto' : 'Copy challenge' }).click();
  const result = await page
    .getByLabel(isMobile ? 'Resultado' : 'Result', { exact: true })
    .inputValue();
  expect(result).not.toMatch(/Myanmar|Chile|Birmania|private|deal=/i);
  const url = result.split('\n').at(-1)!;
  expect(url).toMatch(/#\/game\/country-shape\?spin=1-13$/);
  await expectNoHorizontalOverflow(page);
  await page.goto(url);
  await el('invite').click();
  await expect(outline.locator('path')).toHaveAttribute('d', rotated!);
  await expect(el('row-0')).toHaveCount(0);
  await el('input').fill('Peru');
  await el('input').press('Enter');
  await expect(el('row-0')).toBeVisible();
  await el('pause').click();
  await el('resume').click();
  await expect(el('bonus-flag')).toBeVisible();
  await el('menu-btn').click();
  await el('resume-1').click();
  await expect(outline).toHaveAttribute('data-angle', '0');
});

test('a failed outline can be retried without losing the country or typed guess', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let requests = 0;
  await page.route(/world-50m[^/]*\.json/, (route) => {
    requests++;
    return requests === 1 ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.continue();
  });
  await freshStart(page, '/game/country-shape?deal=9', isMobile ? 'es' : 'en');
  await page.getByTestId('cs-random').click();
  const retry = page.getByTestId('map-retry');
  await expect(retry).toHaveText(isMobile ? 'Reintentar' : 'Try again');
  const input = page.getByTestId('cs-input');
  await input.fill('Jap');
  await retry.click();
  await expect(page.getByTestId('silhouette')).toHaveAttribute('data-ready', 'true', {
    timeout: 15000,
  });
  await expect(input).toHaveValue('Jap');
  await expect(retry).toHaveCount(0);
  expect(requests).toBe(2);
  expect(errors).toEqual([]);
});
