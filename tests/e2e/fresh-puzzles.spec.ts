import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

for (const [game, id, last] of [
  ['theme-strands', 'ts', 42],
  ['word-groups', 'wg2', 56],
] as const) {
  test(
    game + ' suggests the newest untouched puzzle without opening a draft',
    async ({ page, isMobile }) => {
      const lang = isMobile ? 'es' : 'en';
      await page.clock.setFixedTime(new Date('2026-12-22T12:00Z'));
      await freshStart(page, '/game/' + game, lang);
      const el = (key: string) => page.getByTestId(id + '-' + key);
      await expect(el('fresh')).toContainText(lang.toUpperCase() + '-' + last);
      await el('fresh').press('Enter');
      await expect(el('play')).toBeVisible();
      await el('menu-btn').click();
      await expect(el('fresh')).toContainText(lang.toUpperCase() + '-' + (last - 1));
      await page.reload();
      await expect(el('fresh')).toContainText(lang.toUpperCase() + '-' + (last - 1));
      await el(isMobile ? 'lang-en' : 'lang-es').click();
      await expect(el('fresh')).toContainText((isMobile ? 'EN-' : 'ES-') + last);
      await expectNoHorizontalOverflow(page);
      await el('resume').click();
      if (id === 'ts')
        await expect(el('clue')).toHaveText(isMobile ? 'Tras la pista' : 'Follow the trail');
      else await expect(el(isMobile ? 'tile-VENTURA' : 'tile-COKE')).toBeVisible();
    },
  );
}
