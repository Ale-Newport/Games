import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

for (const locale of ['en', 'es'] as const) {
  const es = locale === 'es';
  for (const [deal, clue, answer, source] of [
    ['294', es ? 'junto a Júpiter' : 'fly past Jupiter', '1973', 'pioneer-10'],
    ['786', es ? 'Guayana Francesa' : 'French Guiana', '2021', 'webb'],
  ] as const) {
    test(
      'Year Guess reveals a mission source after guessing ' + deal + ' in ' + locale,
      async ({ page }) => {
        await freshStart(page, '/game/year-guess?deal=' + deal, locale);
        await page.getByTestId('yg-topic-science').click();
        await page.getByTestId('yg-endless').click();
        await expect(page.getByTestId('yg-play')).toContainText(clue);
        const link = page.locator('a[href="https://science.nasa.gov/mission/' + source + '/"]');
        await expect(link).toHaveCount(0);
        await page.getByTestId('yg-lock').click();
        await expect(page.getByTestId('yg-answer')).toContainText(answer);
        await expect(link).toBeVisible();
        await expectNoHorizontalOverflow(page);
      },
    );
  }
  for (const [deal, clue, answer, domain] of [
    ['3405', es ? 'escalonada' : 'stepped', '421 m', 'som.com'],
    ['268', 'trapezoidal', '492 m', 'kpf.com'],
    ['8502', 'Hong Kong', '484 m', 'kpf.com'],
    ['927', es ? 'Berlín' : 'Berlin', '26 m', 'visitberlin.de'],
    ['1073', es ? 'Cantón' : 'Guangzhou', '600 m', 'gov.cn'],
    ['1019', 'Chicago', es ? '441,96 m' : '441.96 m', 'som.com'],
    ['2615', es ? 'Shanghái' : 'Shanghai', '632 m', 'gensler.com'],
    ['4626', 'Osaka', '300 m', 'abenoharukas-300.jp'],
    ['6594', es ? 'antena' : 'antenna', es ? '457,2 m' : '457.2 m', 'esbnyc.com'],
    ['480', es ? 'Londres' : 'London', es ? '309,6 m' : '309.6 m', 'the-shard.com'],
    ['2398', es ? 'baliza' : 'beacon', es ? '184,4 m' : '184.4 m', 'spaceneedle.com'],
    ['563', es ? 'obelisco' : 'obelisk', es ? '67,49 m' : '67.49 m', 'nps.gov'],
    ['797', es ? 'estrella' : 'star', es ? '172,92 m' : '172.92 m', 'sanjacinto-museum.org'],
  ] as const) {
    test(
      'Size Sense explains the measured endpoints for ' + deal + ' in ' + locale,
      async ({ page }) => {
        await freshStart(page, '/game/size-sense?deal=' + deal, locale);
        for (const key of ['diff-hard', 'topic-structures', 'endless'])
          await page.getByTestId('ss-' + key).click();
        const scope = page.getByTestId('ss-scope').filter({ hasText: clue });
        await expect(scope).toBeVisible();
        await expect(scope).not.toContainText(/\d/);
        const notes = page.getByTestId('ss-source-note');
        await expect(notes).toHaveCount(0);
        await page.getByTestId('ss-lock').click();
        const link = notes.filter({ hasText: answer }).locator('a');
        await expect(link).toBeVisible();
        expect(
          new URL((await link.getAttribute('href'))!).hostname.split('.').slice(-2).join('.'),
        ).toBe(domain);
        await expectNoHorizontalOverflow(page);
      },
    );
  }
}

for (const [deal, topic, en, es] of [
  ['10067', 'structures', 'Rainbow Bridge (Tokyo)', 'Puente Rainbow (Tokio)'],
  ['2533', 'structures', 'Rainbow Bridge (Niagara Falls)', 'Puente Rainbow (Niágara)'],
  ['5320', 'transport', 'Citroën Saxo', 'Citroën Saxo'],
  ['2463', 'transport', 'Peugeot 106', 'Peugeot 106'],
] as const) {
  test(
    'Size Sense identifies the subject on deal ' + deal + ' before locking',
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/size-sense?deal=' + deal, isMobile ? 'es' : 'en');
      for (const key of ['diff-hard', 'topic-' + topic, 'endless'])
        await page.getByTestId('ss-' + key).click();
      const expected = isMobile ? es : en;
      await expect(page.getByTestId('ss-name')).toHaveText(expected);
      await expect(page.getByTestId('ss-stage')).toHaveAccessibleName(
        new RegExp(expected.replace(/[()]/g, '\\$&')),
      );
      await expectNoHorizontalOverflow(page);
    },
  );
}
