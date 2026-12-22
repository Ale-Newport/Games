import { lines, Meme } from '../CaptionGame';
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(() => cleanup());

describe('Caption Battle UI', () => {
  it('captions, rates and shows the round results', async () => {
    const { services } = createTestServices();
    render(<Game services={services} />);
    await screen.findByTestId('cb-menu');
    fireEvent.click(screen.getByTestId('cb-bots-2'));
    fireEvent.click(screen.getByTestId('cb-start'));
    fireEvent.click(screen.getByTestId('cb-ready'));
    fireEvent.change(screen.getByTestId('cb-input'), {
      target: { value: 'me when the deploy works first time' },
    });
    fireEvent.click(screen.getByTestId('cb-submit'));
    fireEvent.click(screen.getByTestId('cb-ready'));
    expect(screen.getByTestId('cb-rate')).toBeTruthy();
    fireEvent.click(screen.getByTestId('cb-star-1-5'));
    fireEvent.click(screen.getByTestId('cb-rate-submit'));
    expect(screen.getByTestId('cb-results').textContent).toContain('★');
  });
});

it('wraps long captions without losing the ending and describes the artwork', () => {
  const text = 'A'.repeat(90);
  const { bottom } = lines(text);
  expect(bottom.join('')).toBe(text);
  expect(bottom.every((row) => row.length <= 22)).toBe(true);
  expect(lines('TOP / MID / END').bottom).toEqual(['MID / END']);
  render(<Meme scene="moon-delivery" caption="Hola" label="Vista" lang="es" />);
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('astronauta');
});

it.each([2, 3, 4])(
  'lets %i people rate without bots and records only the first seat',
  async (count) => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await screen.findByTestId('cb-menu');
    const el = (id: string) => screen.getByTestId('cb-' + id);
    const click = (id: string) => fireEvent.click(el(id));
    expect(screen.queryByTestId('cb-bots-0')).toBeNull();
    click('humans-' + count);
    click('bots-0');
    click('humans-1');
    expect(el('bots-2').getAttribute('aria-pressed')).toBe('true');
    click('humans-' + count);
    click('bots-0');
    click('start');
    for (let n = 0; n < 3; n++) {
      for (let i = 0; i < count; i++) {
        click('ready');
        fireEvent.change(el('input'), { target: { value: 'Private ' + i } });
        click('submit');
      }
      for (let i = 0; i < count; i++) {
        click('ready');
        expect(screen.getAllByRole('radiogroup')).toHaveLength(count - 1);
        for (let j = 0; j < count; j++) if (i !== j) click('star-' + j + '-' + (j === 0 ? 1 : 5));
        click('rate-submit');
      }
      expect(el('results').querySelectorAll('figure')).toHaveLength(count);
      click('next');
    }
    expect(el('podium').textContent?.match(/🥇/gu)).toHaveLength(count - 1);
    expect(calls.results).toMatchObject([
      { outcome: 'loss', score: 3 * (count - 1), mode: 'local:' + count },
    ]);
    expect(calls.achievements).toEqual(['first-battle']);
  },
);
