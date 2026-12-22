import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const [seed, topic, en, es, year, domain] of [
  [
    1395,
    'conflict',
    'Adoption of the Paris Agreement',
    'Adopción del Acuerdo de París',
    2015,
    'treaties.un.org',
  ],
  [371, 'conflict', 'Peace of Westphalia', 'Paz de Westfalia', 1648, 'digitallibrary.un.org'],
  [265, 'science', 'seventh planet', 'séptimo planeta', 1781, 'science.nasa.gov'],
  [
    333,
    'science',
    'Construction of ENIAC',
    'Construcción del ENIAC',
    1945,
    'www.computerhistory.org',
  ],
] as const) {
  test(
    'Year Guess identifies the event on deal ' + seed + ' and conceals the source until locking',
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/year-guess?deal=' + seed, isMobile ? 'es' : 'en');
      const el = (id: string) => page.getByTestId('yg-' + id);
      await el('topic-' + topic).click();
      await el('endless').click();
      await expect(el('play')).toContainText(isMobile ? es : en);
      await expect(el('question')).toHaveText(
        isMobile ? '¿En qué año ocurrió esto?' : 'In what year did this happen?',
      );
      const source = el('milestone').locator('a');
      await expect(source).toHaveCount(0);
      await el('typed').fill(String(year));
      await el('lock').click();
      await expect(el('score')).toHaveText('100');
      await expect(source).toBeVisible();
      expect(new URL((await source.getAttribute('href'))!).hostname).toBe(domain);
      await expectNoHorizontalOverflow(page);
    },
  );
}
