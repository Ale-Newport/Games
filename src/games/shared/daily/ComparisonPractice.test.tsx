// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game as Year } from '../../year-guess/Game';
import { Game as Size } from '../../size-sense/Game';
afterEach(cleanup);

it.each([Year, Size])(
  'reviews missed comparisons and never submits a practice score',
  async (Game) => {
    const { services, calls } = createTestServices({ launchParams: { compare: '1-37-0' } });
    render(<Game services={services} />);
    const el = (id: string) => screen.getByTestId('compare-' + id);
    fireEvent.click(await screen.findByTestId('compare-start', {}, { timeout: 15000 }));
    for (let i = 0; i < 10; i++) {
      const first = el('0');
      fireEvent.click(first);
      if (!i) expect(el('feedback').textContent).toContain('Correct answer · B');
      fireEvent.click(el('1'));
      fireEvent.click(el('next'));
    }
    expect(el('total').textContent).not.toBe('10 / 10');
    expect(screen.getByText(/Review mistakes/)).toBeTruthy();
    fireEvent.click(el('again'));
    fireEvent.click(el('menu'));
    expect(calls.results).toEqual([]);
    expect(calls.achievements).toEqual([]);
    expect(calls.saves).toEqual([]);
    expect(calls.sounds).toBe(10);
  },
);
