import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

for (const [game, prefix] of [
  ['price-check', 'pc'],
  ['aerial-eye', 'ae'],
] as const) {
  test(
    game + ' pack 2 archive plays the entire first daily in either language',
    async ({ page, isMobile }) => {
      await page.clock.setFixedTime(new Date('2027-01-03T12:00Z'));
      const url = '/game/' + game + '?challengeDate=2027-01-01&pack=';
      await freshStart(page, url + '1', isMobile ? 'es' : 'en');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      await expect(page.getByRole('alert')).toContainText(isMobile ? 'versión' : 'version');
      await expect(el('daily')).toHaveCount(0);
      await page.goto('./#' + url + '2');
      await el('daily').click();
      const prices = ['2000', '67500', '4800', isMobile ? '99,99' : '99.99', '19400', '2400'];
      for (const answer of prefix === 'pc' ? prices : [3, 3, 0, 0, 5]) {
        await expect(el('reveal')).toHaveCount(0);
        if (typeof answer === 'string') {
          await el('typed').fill(answer);
          await el('lock').click();
          await expect(el('price')).toBeVisible();
        } else {
          await expect(el('photo')).toHaveAttribute('data-zoom', '2.2');
          await el('option-' + answer).click();
          await expect(el('credit')).toContainText('Wikimedia Commons');
        }
        await expectNoHorizontalOverflow(page);
        await el('next').click();
      }
      await expect(el('final')).toHaveText(prefix === 'pc' ? '600 / 600' : '500 / 500');
    },
  );
}
