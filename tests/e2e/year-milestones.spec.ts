import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const [seed, topic, en, es, year, domain] of [
  [
    111,
    'society',
    'Central Mexico earthquake',
    'Terremoto del centro de México',
    2017,
    'earthquake.usgs.gov',
  ],
  [
    66,
    'society',
    'Mexico City earthquake',
    'Terremoto de Ciudad de México',
    1985,
    'earthquake.usgs.gov',
  ],
  [
    1607,
    'society',
    'San Francisco earthquake',
    'Terremoto de San Francisco',
    1906,
    'earthquake.usgs.gov',
  ],
  [637, 'society', 'Amatrice earthquake', 'Terremoto de Amatrice', 2016, 'emergeo.ingv.it'],
  [
    558,
    'society',
    'May earthquake in Java',
    'Terremoto de mayo en Java',
    2006,
    'earthquake.usgs.gov',
  ],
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

for (const [seed, year, domain] of [
  [50, 1810, 'periodic-table.rsc.org'],
  [215, -141, 'blogs.loc.gov'],
] as const) {
  test(
    'Year Guess explains the disputed archive date on deal ' + seed,
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/year-guess?deal=' + seed, isMobile ? 'es' : 'en');
      const el = (id: string) => page.getByTestId('yg-' + id);
      await el('topic-science').click();
      await el('endless').click();
      await expect(el('question')).toContainText(isMobile ? 'ficha antigua' : 'old record');
      await expect(el('context')).toHaveCount(0);
      await expectNoHorizontalOverflow(page);
      await el('typed').fill(String(year));
      await el('lock').click();
      await expect(el('score')).toHaveText('100');
      await expect(el('answer')).toBeFocused();
      await expect(el('answer')).toHaveAccessibleDescription(/1886|China/);
      const link = el('context').getByRole('link');
      await expect(link).toBeVisible();
      expect(new URL((await link.getAttribute('href'))!).hostname).toBe(domain);
      await expectNoHorizontalOverflow(page);
      await expect(el('saving')).toHaveCount(0);
      await page.reload();
      await el('endless').click();
      await expect(el('context')).toBeVisible();
      await el('end').click();
      await expect(el('results')).toContainText(isMobile ? 'Fecha de archivo' : 'Archive date');
      await expectNoHorizontalOverflow(page);
    },
  );
}
