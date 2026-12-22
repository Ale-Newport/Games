import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Flag Reveal: a miss lifts one tile', async ({ page }) => {
  await freshStart(page, '/game/flag-reveal?deal=12');
  await page.getByTestId('fr-random').click();
  await expect(page.getByTestId('fr-flag')).toBeVisible({ timeout: 10_000 });
  await page.getByTestId('fr-input').fill('Antarctica');
  await page.getByTestId('fr-input').fill('Mongolia');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-open="true"]')).toHaveCount(1);
  await expect(page.getByTestId('fr-row-0')).toContainText(/km/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'flag-reveal');
});

test('only an open tile contributes colour names and the arrow has a spoken direction', async ({
  page,
  isMobile,
}) => {
  await freshStart(page, '/game/flag-reveal?deal=12', isMobile ? 'es' : 'en');
  const el = (key: string) => page.getByTestId('fr-' + key);
  await el('describe').check();
  await el('random').click();
  await expect(el('flag')).toBeVisible();
  await expect(el('colours')).toBeEmpty();
  await expect(page.getByTestId('last-clue')).toBeEmpty();
  await el('input').fill('Mongolia');
  await el('input').press('Enter');
  await expect(el('colours').locator('div')).toHaveCount(1);
  await expect(el('colours')).toContainText(
    isMobile ? 'arriba en el centro · rojo · amarillo' : 'top centre · red · yellow',
  );
  await expect(el('row-0').getByRole('img')).toHaveAccessibleName(
    isMobile ? /^sur · \d+°$/ : /^south · \d+°$/,
  );
  await expect(page.getByTestId('last-clue')).toContainText(
    isMobile ? '3394 km · sur' : '3,394 km · south',
  );
  await expect(page.getByTestId('last-clue')).not.toContainText(/Vietnam/i);
  await expectNoHorizontalOverflow(page);
  await el('input').fill('Chile');
  await el('input').press('Enter');
  await expect(el('colours').locator('div')).toHaveCount(2);
  await expect(page.getByTestId('last-clue')).toContainText('Chile');
});
