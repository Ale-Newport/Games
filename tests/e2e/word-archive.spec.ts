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

for (const [id, prefix, before, after] of [
  ['word-groups', 'wg2', 'es-10', 'es-4'],
  ['theme-strands', 'ts', 'es-5', 'es-9'],
] as const) {
  test(
    id + ' refreshes an open Spanish menu at local New Year and keeps the previous board',
    async ({ page }) => {
      const start = await page.evaluate(() => new Date(2026, 11, 31, 23, 59, 0).getTime());
      await page.clock.install({ time: new Date(start) });
      await freshStart(page, '/game/' + id, 'es');
      const el = (name: string) => page.getByTestId(prefix + '-' + name);
      await expect(el('daily')).toHaveAttribute('data-board', before);
      await el('daily').click();
      await el('menu-btn').click();
      await page.clock.fastForward(65000);
      await expect(el('daily')).toHaveAttribute('data-board', after);
      await expect(el('resume')).toContainText(new RegExp(before, 'i'));
      await el('daily').click();
      await el('menu-btn').click();
      await expect(el('resume')).toContainText(new RegExp(after, 'i'));
      await expectNoHorizontalOverflow(page);
    },
  );
}

for (const [id, prefix, result] of [
  ['word-rank', 'wr', 'list'],
  ['word-warmth', 'ww', 'table'],
] as const) {
  test(id + ' preserves a pasted Spanish combining tilde', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
    await freshStart(page, '/game/' + id + '?challengeDate=2026-04-10&wordLang=es');
    const el = (name: string) => page.getByTestId(prefix + '-' + name);
    await el('daily').click();
    await el('input').fill('SUEN\u0303O');
    await el('input').press('Enter');
    await expect(el(result)).toContainText(/sueño/i);
  });
}
