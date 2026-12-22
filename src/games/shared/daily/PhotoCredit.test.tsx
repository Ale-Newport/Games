// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, it, expect } from 'vitest';
import { createTranslator } from '../../../core/i18n';
import { creator, reviewedCredit } from '../../../../tools/commons-credit';
import aerial from '../../aerial-eye/credits.json';
import price from '../../price-check/credits.json';
import { STRINGS } from '../../aerial-eye/i18n';
import { PhotoCredit, type Credit } from './PhotoCredit';
afterEach(cleanup);

it('retains the names in a credit containing template styles', () => {
  expect(
    creator('<style>.mw-parser-output x{color:red}</style><b>Original</b> &amp; derivative'),
  ).toBe('Original & derivative');
});
it('every file links its own Commons page and each supplied licence has a known host', () => {
  const records: Credit[] = [...Object.values(aerial), ...Object.values(price)];
  for (const credit of records) {
    expect(
      decodeURIComponent(
        credit.page.replace('https://commons.wikimedia.org/wiki/File:', ''),
      ).replaceAll('_', ' '),
    ).toBe(credit.file);
    expect(credit.artist).not.toMatch(/mw-parser-output|[<>]|@.+\./);
    if (credit.licenseUrl) {
      const url = new URL(credit.licenseUrl);
      expect(['http:', 'https:']).toContain(url.protocol);
      expect([
        'creativecommons.org',
        'www.gnu.org',
        'artlibre.org',
        'www.etalab.gouv.fr',
        'nationalarchives.gov.uk',
        'www.kogl.or.kr',
      ]).toContain(url.hostname);
    }
  }
  expect(Object.values(aerial).filter((c) => 'attribution' in c)).toHaveLength(47);
  expect(Object.values(price).filter((c) => 'attribution' in c)).toHaveLength(10);
});
it('shows extra credit lines and links actual terms only when supplied', () => {
  const t = createTranslator(STRINGS, 'es');
  const view = render(<PhotoCredit t={t} es prefix="ae" credit={aerial.Q46033} />);
  expect(screen.getByTestId('ae-attribution').textContent).toContain('Copernicus Sentinel');
  expect(screen.queryByTestId('ae-license')).toBeNull();
  view.rerender(<PhotoCredit t={t} es prefix="ae" credit={aerial.Q193439} />);
  expect(screen.getByTestId('ae-license').getAttribute('href')).toBe(
    'https://creativecommons.org/licenses/by-sa/3.0',
  );
  expect(screen.getByTestId('ae-license').textContent).toBe('Licencia');
  view.rerender(<PhotoCredit t={t} es prefix="pc" credit={price.Q5766} />);
  expect(screen.getByTestId('pc-attribution').querySelector('a')?.href).toBe(
    'http://thelettervsixtim.es/',
  );
});

it('applies the photographer licence to Verona and preserves the ARM credit on refresh', () => {
  for (const item of [aerial.Q641556, aerial.Q697]) {
    const raw = { artist: item.artist, license: 'Public domain', licenseUrl: '', attribution: '' };
    expect(item).toMatchObject(reviewedCredit(item.file, raw));
    expect(reviewedCredit(item.file, { ...raw, artist: 'Another photographer' }).license).toBe(
      'Public domain',
    );
    expect(reviewedCredit(item.file, { ...raw, license: 'CC BY 4.0' }).license).toBe('CC BY 4.0');
  }
  const photos = Object.values(aerial).filter((c) => c.artist === 'Arne Müseler');
  expect(photos).toHaveLength(6);
  for (const photo of photos) {
    expect(photo.license).toBe('CC BY-SA 3.0 de');
    expect(photo.licenseUrl).toContain('/by-sa/3.0/de/');
    expect(photo).toMatchObject({ attribution: 'Arne Müseler / www.arne-mueseler.com' });
  }
  expect(aerial.Q697.attribution).toContain('Atmospheric Radiation Measurement');
});
