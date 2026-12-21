// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { Game } from '../Game';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('World Quiz UI', () => {
  it('fills the map as countries are typed and reveals the rest on giving up', async () => {
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    await act(async () => {});
    fireEvent.click(screen.getByTestId('qz-lang-en'));
    fireEvent.click(screen.getByTestId('qz-start-countries-sa'));
    const input = screen.getByTestId('qz-input');
    for (const w of ['Brazil', 'Perú', 'chile']) fireEvent.change(input, { target: { value: w } });
    expect(screen.getByTestId('qz-score').textContent).toBe('3/12');
    await screen.findByTestId('qz-map', undefined, { timeout: 5000 });
    expect(document.querySelector('[data-iso="BR"]')!.getAttribute('data-tone')).toBe('found');
    fireEvent.click(screen.getByTestId('qz-giveup'));
    expect(document.querySelector('[data-iso="AR"]')!.getAttribute('data-tone')).toBe('missed');
    expect(screen.getByTestId('qz-missed').textContent).toContain('Argentina');
    expect(calls.results[0]).toMatchObject({ score: 25, mode: 'countries-sa' });
  });
});

it('allows typing Nigeria before Niger and explicitly choosing shorter country names', async () => {
  const { services } = createTestServices();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('qz-start-countries-af'));
  const box = screen.getByTestId('qz-input') as HTMLInputElement;
  const enter = (word: string) => {
    for (const ch of word) fireEvent.change(box, { target: { value: box.value + ch } });
  };
  enter('Níger');
  expect(box.value).toBe('Níger');
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^0\//);
  enter('ia');
  expect(box.value).toBe('');
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^1\//);
  enter('Niger');
  expect(box.value).toBe('');
  enter('Guinea');
  fireEvent.keyDown(box, { key: 'Enter' });
  expect(box.value).toBe('');
  enter('Guinea-Bissau');
  expect(screen.getByTestId('qz-score').textContent).toMatch(/^4\//);
});

it('keeps a legacy map through direct launch and recovers its draft without revealing it on the menu', async () => {
  const first = createTestServices();
  const view = render(<Game services={first.services} />);
  fireEvent.click(await screen.findByTestId('qz-start-countries-sa'));
  fireEvent.change(screen.getByTestId('qz-input'), { target: { value: 'Chile' } });
  view.unmount();
  const legacy = JSON.parse(JSON.stringify(first.getSaved()));
  delete legacy.paused;
  const other = createTestServices({ launchParams: { quiz: 'countries-af' } }, legacy);
  render(<Game services={other.services} />);
  const input = await screen.findByTestId('qz-input');
  fireEvent.change(input, { target: { value: 'Niger' } });
  fireEvent.click(screen.getByTestId('qz-menu-btn'));
  expect(screen.getByTestId('qz-menu').textContent).not.toContain('Niger');
  fireEvent.click(screen.getByTestId('qz-start-countries-sa'));
  expect(screen.getByTestId('qz-score').textContent).toBe('1/12');
  fireEvent.click(screen.getByTestId('qz-giveup'));
  fireEvent.click(screen.getByTestId('qz-menu-btn'));
  fireEvent.click(screen.getByTestId('qz-resume'));
  expect((screen.getByTestId('qz-input') as HTMLInputElement).value).toBe('Niger');
  expect(screen.getByTestId('qz-confirm')).toBeTruthy();
});
