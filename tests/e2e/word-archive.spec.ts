import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';
test('daily word and geography links select the requested challenge across languages', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
  await freshStart(page, '/library');
  for (const id of ['word-rank', 'word-warmth', 'country-shape', 'flag-reveal', 'globe-hot-cold']) {
    await page.goto('./#/game/' + id + '?challengeDate=2026-04-10&wordLang=es');
    await expect(page.getByTestId('challenge-date')).toContainText('Archive');
    const daily = page.locator('[data-testid$="-daily"]');
    await expect(daily).toContainText('#100', { timeout: 20000 });
    if (id.startsWith('word-')) await expect(page.getByText(/Palabras en español/)).toBeVisible();
    await daily.click();
    await expect(daily).toBeHidden();
    await expectNoHorizontalOverflow(page);
  }
});
