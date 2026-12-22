// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';
import { archiveDates } from '../archiveDates';
import { excludedDiscoveries } from '../calendar';

afterEach(cleanup);

it('covers every reserved discovery without changing the frozen calendar exclusion list', () => {
  expect(new Set(Object.keys(archiveDates))).toEqual(excludedDiscoveries);
  expect(excludedDiscoveries.size).toBe(10);
});

const cases = [
  [50, 'Q650', 1810, '1886'],
  [215, 'Q11472', -141, 'China'],
  [322, 'Q618', 1892, '1808'],
  [469, 'Q36359', 1853, '1904'],
  [578, 'Q1386', 1841, '1885'],
  [1029, 'Q12757', 1924, '1876'],
  [42, 'Q228036', -320, 'culturas'],
  [71, 'Q191667', 304, '1937'],
  [764, 'Q172587', 1872, '1913'],
  [813, 'Q83152', 1875, '1785'],
] as const;
for (const locale of ['en', 'es'] as const) {
  for (const [index, [seed, id, year, detail]] of cases.entries()) {
    it(
      'labels the recorded target only and explains ' + id + ' after locking in ' + locale,
      async () => {
        const { services } = createTestServices({ locale, launchParams: { deal: String(seed) } });
        const el = (key: string) => screen.getByTestId('yg-' + key);
        render(<Game services={services} />);
        await screen.findByTestId('yg-endless', {}, { timeout: 20000 });
        if (index >= 6) fireEvent.click(el('diff-hard'));
        fireEvent.click(el('topic-science'));
        fireEvent.click(el('endless'));
        expect(el('question').textContent).toContain(
          locale === 'es' ? 'ficha antigua' : 'old record',
        );
        expect(screen.queryByTestId('yg-context')).toBeNull();
        const bounds = document
          .getElementById('yg-description')!
          .textContent!.match(/\d+/g)!
          .map(Number);
        expect(bounds).toHaveLength(2);
        expect(Math.min(...bounds)).toBeLessThan(Math.abs(year));
        expect(Math.max(...bounds)).toBeGreaterThan(Math.abs(year));
        if (year < 0) expect(bounds[0]).toBeGreaterThan(bounds[1]!);
        fireEvent.change(el('typed'), { target: { value: String(year) } });
        fireEvent.click(el('lock'));
        expect(el('score').textContent).toBe('100');
        expect(el('answer').textContent).toContain(String(Math.abs(year)));
        expect(el('answer').getAttribute('aria-describedby')).toContain('yg-context');
        expect(el('context').textContent).toContain(
          id === 'Q228036' && locale === 'en' ? 'cultures' : detail,
        );
        expect(el('context').querySelector('a')?.href).toBe(archiveDates[id]!.url);
        fireEvent.click(el('end'));
        expect(el('results').textContent).toContain(
          locale === 'es' ? 'Fecha de archivo' : 'Archive date',
        );
      },
    );
  }
}
