// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { money } from '../PriceGame';
import { Game } from '../Game';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Price Check UI', () => {
  it('plays the daily challenge with buttons, keys and typing, then records it', async () => {
    // Day 355 includes a price with a source note, then five ordinary entries.
    // Freeze local time so this remains a reproducible test of both question styles.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 22, 12));
    const questions = [
      'What price did Wikidata record for 2019?',
      ...[1976, 2021, 2018, 2007, 1903].map((year) => `What did it cost in ${year}?`),
    ];
    const { services, calls } = createTestServices();
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('pc-daily', {}, { timeout: 15_000 }));
    for (let round = 1; round <= 6; round++) {
      expect(screen.getByTestId('pc-round').textContent).toBe(`Item ${round} / 6`);
      expect(screen.getByTestId('pc-question').textContent).toBe(questions[round - 1]);
      const before = screen.getByTestId('pc-value').textContent;
      if (round === 1) {
        fireEvent.change(screen.getByTestId('pc-typed'), { target: { value: 'nope' } });
        fireEvent.click(screen.getByTestId('pc-lock'));
        expect(screen.getByRole('alert')).toBeTruthy();
        fireEvent.change(screen.getByTestId('pc-typed'), { target: { value: '' } });
      }
      fireEvent.click(screen.getByTestId(round % 2 ? 'pc-up' : 'pc-down'));
      expect(screen.getByTestId('pc-value').textContent).not.toBe(before);
      fireEvent.keyDown(screen.getByTestId('pc-answer'), { key: 'Enter' });
      expect(screen.getByTestId('pc-price').textContent).toMatch(/^Price: /);
      fireEvent.click(screen.getByTestId('pc-next'));
    }
    expect(screen.getByTestId('pc-final').textContent).toMatch(/^\d+ \/ 600$/);
    expect(calls.results).toEqual([expect.objectContaining({ mode: 'daily' })]);
    expect(calls.achievements).toContain('first-price');
    fireEvent.click(screen.getByTestId('pc-menu-btn'));
    expect(screen.getByTestId('pc-daily-done')).toBeTruthy();
  });

  it('plays don’t-go-over by category and resumes after a reload', async () => {
    const first = createTestServices({ launchParams: { deal: '4' } });
    const view = render(<Game services={first.services} />);
    fireEvent.click(await screen.findByTestId('pc-rule-under', {}, { timeout: 15_000 }));
    fireEvent.click(screen.getByTestId('pc-topic-consoles'));
    fireEvent.click(screen.getByTestId('pc-endless'));
    expect(screen.getByText('Don’t go over!', { exact: false })).toBeTruthy();
    fireEvent.change(screen.getByTestId('pc-typed'), { target: { value: '1' } });
    fireEvent.click(screen.getByTestId('pc-lock'));
    expect(screen.getByTestId('pc-reveal')).toBeTruthy();
    fireEvent.click(screen.getByTestId('pc-next'));
    const name = screen.getByTestId('pc-name').textContent;
    view.unmount();
    const again = createTestServices({}, first.getSaved());
    render(<Game services={again.services} />);
    fireEvent.click(await screen.findByTestId('pc-resume', {}, { timeout: 15_000 }));
    expect(screen.getByTestId('pc-name').textContent).toBe(name);
    fireEvent.click(screen.getByTestId('pc-end'));
    await waitFor(() => expect(screen.getByTestId('pc-results')).toBeTruthy());
    expect(again.calls.results[0]).toMatchObject({ mode: 'endless:under' });
  });
});

it('preserves retail cents and historical half-pennies in both locales', () => {
  expect(money(399.99, 'USD', 'en')).toBe('$399.99');
  expect(money(399.99, 'USD', 'es')).toContain('399,99');
  expect(money(0.075, 'GBP', 'en')).toBe('£0.075');
  expect(money(450313000, 'USD', 'en')).toContain('450,313,000');
});
it('locks the last visible adjustment even after a manual entry', async () => {
  const { services } = createTestServices({ launchParams: { deal: '4' } });
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('pc-topic-consoles'));
  fireEvent.click(screen.getByTestId('pc-endless'));
  const typed = screen.getByTestId('pc-typed') as HTMLInputElement;
  fireEvent.change(typed, { target: { value: '100' } });
  expect(screen.getByTestId('pc-value').textContent).toContain('100');
  fireEvent.click(screen.getByTestId('pc-up'));
  expect(typed.value).toBe('');
  expect(screen.getByTestId('pc-slider').getAttribute('aria-valuetext')).toContain('150');
  fireEvent.change(typed, { target: { value: 'invalid' } });
  fireEvent.click(screen.getByTestId('pc-lock'));
  fireEvent.change(screen.getByTestId('pc-slider'), { target: { value: '610' } });
  expect(screen.queryByRole('alert')).toBeNull();
  expect(typed.value).toBe('');
  fireEvent.click(screen.getByTestId('pc-lock'));
  expect(screen.getByTestId('pc-reveal')).toBeTruthy();
});

it('plays an invited set and another set without overwriting a live daily', async () => {
  const live = createTestServices();
  const view = render(<Game services={live.services} />);
  fireEvent.click(await screen.findByTestId('pc-daily'));
  const original = screen.getByTestId('pc-name').textContent;
  view.unmount();
  const again = createTestServices({ launchParams: { launch: '1-37-0' } }, live.getSaved());
  render(<Game services={again.services} />);
  fireEvent.click(await screen.findByTestId('pc-launch'));
  const names = [];
  for (const price of [399, 399.99, 499, 79, 349, 699]) {
    expect(screen.queryByTestId('pc-announcement')).toBeNull();
    names.push(screen.getByTestId('pc-name').textContent);
    fireEvent.change(screen.getByTestId('pc-typed'), { target: { value: String(price) } });
    fireEvent.click(screen.getByTestId('pc-lock'));
    expect(screen.getByTestId('pc-announcement').getAttribute('href')).toMatch(/^https:/);
    fireEvent.click(screen.getByTestId('pc-next'));
  }
  expect(screen.getByTestId('pc-final').textContent).toBe('600 / 600');
  fireEvent.click(screen.getByTestId('pc-again'));
  expect(names).not.toContain(screen.getByTestId('pc-name').textContent);
  fireEvent.click(screen.getByTestId('pc-end'));
  expect(again.calls.results).toHaveLength(0);
  expect(again.calls.achievements).toHaveLength(0);
  expect(again.getSaved()).toEqual(live.getSaved());
  fireEvent.click(screen.getByTestId('pc-resume'));
  expect(screen.getByTestId('pc-name').textContent).toBe(original);
});

it.each([
  ['21', 'consoles', '189.99', '190', 'assets.analogue.co'],
  ['20', 'consoles', '249.99', '279.99', 'nintendoworldreport.com'],
  ['10', 'tech', '399.99', '399', 'blog.playstation.com'],
])(
  'distinguishes the dated record from advertised prices on deal %s',
  async (deal, topic, msrp, record, host) => {
    const { services } = createTestServices({ launchParams: { deal } });
    render(<Game services={services} />);
    fireEvent.click(await screen.findByTestId('pc-topic-' + topic));
    fireEvent.click(screen.getByTestId('pc-endless'));
    expect(screen.getByTestId('pc-question').textContent).toContain('Wikidata');
    expect(screen.queryByTestId('pc-note')).toBeNull();
    fireEvent.click(screen.getByTestId('pc-lock'));
    expect(screen.getByTestId('pc-price').textContent).toContain(record);
    const note = screen.getByTestId('pc-note');
    expect(note.textContent).toContain(msrp);
    expect(note.querySelector('a')?.href).toContain(host);
  },
);

it('flags an unsupported invitation before offering a fresh set', async () => {
  const { services, calls } = createTestServices({
    locale: 'es',
    launchParams: { launch: '2-37-0' },
  });
  render(<Game services={services} />);
  expect((await screen.findByRole('alert')).textContent).toContain('versión incompatible');
  expect(screen.getByTestId('pc-launch').textContent).toContain('Empezar serie');
  expect(calls.saves).toHaveLength(0);
});

it.each(['en', 'es'] as const)(
  'keeps the original USD score and explains market dates in %s',
  async (locale) => {
    for (const [deal, year, release, amount, host] of [
      ['45', '2004', '2005', '249.99', 'sony.mediaroom.com'],
      ['245', '1983', '1985', '199.99', 'press.nintendo.com'],
    ] as const) {
      const { services } = createTestServices({ locale, launchParams: { deal } });
      const view = render(<Game services={services} />);
      fireEvent.click(await screen.findByTestId('pc-topic-tech'));
      fireEvent.click(screen.getByTestId('pc-endless'));
      const question = screen.getByTestId('pc-question').textContent;
      expect(question).toContain(year);
      expect(question).toContain(locale === 'es' ? 'ficha' : 'entry');
      expect(screen.queryByTestId('pc-note')).toBeNull();
      fireEvent.change(screen.getByTestId('pc-typed'), {
        target: { value: locale === 'es' ? amount.replace('.', ',') : amount },
      });
      fireEvent.click(screen.getByTestId('pc-lock'));
      expect(screen.getByTestId('pc-score').textContent).toBe('100');
      const note = screen.getByTestId('pc-note');
      expect(note.textContent).toContain(release);
      expect(note.querySelector('a')?.host).toBe(host);
      expect(screen.queryByTestId('pc-today')).toBeNull();
      view.unmount();
    }
  },
);

it.each(['en', 'es'] as const)(
  'explains the Duo preorder without changing the saved hard deal in %s',
  async (locale) => {
    const { services } = createTestServices({ locale, launchParams: { deal: '5' } });
    render(<Game services={services} />);
    const id = (name: string) => screen.getByTestId('pc-' + name);
    fireEvent.click(await screen.findByTestId('pc-topic-consoles'));
    fireEvent.click(id('diff-hard'));
    fireEvent.click(id('endless'));
    expect(id('name').textContent).toContain('Analogue Duo');
    expect(id('question').textContent).toContain(locale === 'es' ? 'ficha' : 'entry');
    fireEvent.change(id('typed'), { target: { value: '199' } });
    fireEvent.click(id('lock'));
    expect(id('score').textContent).toBe('100');
    expect(id('note').textContent).toMatch(/2023.*249/);
    expect(screen.queryByTestId('pc-today')).toBeNull();
  },
);

it('resumes independent daily and endless estimates without scoring a lock twice', async () => {
  const { services, calls } = createTestServices({ locale: 'es', launchParams: { deal: '4' } });
  const view = render(<Game services={services} />);
  const id = (key: string) => screen.getByTestId('pc-' + key);
  const click = (key: string) => fireEvent.click(id(key));
  fireEvent.click(await screen.findByTestId('pc-daily'));
  const daily = id('name').textContent;
  fireEvent.change(id('typed'), { target: { value: '19,99' } });
  click('pause');
  click('topic-consoles');
  click('endless');
  const first = id('name').textContent;
  click('lock');
  click('pause');
  click('rule-under');
  click('endless');
  fireEvent.change(id('slider'), { target: { value: '610' } });
  const value = id('value').textContent;
  fireEvent(window, new Event('pagehide'));
  view.unmount();
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('pc-daily'));
  expect(id('name').textContent).toBe(daily);
  expect(id('typed')).toHaveProperty('value', '19,99');
  click('pause');
  click('endless');
  expect(id('value').textContent).toBe(value);
  click('end');
  click('rule-closest');
  click('endless');
  expect(id('name').textContent).toBe(first);
  expect(id('reveal')).toBeTruthy();
  click('end');
  expect(calls.results).toHaveLength(1);
  click('menu-btn');
  click('resume');
  expect(id('typed')).toHaveProperty('value', '19,99');
});

it.each(['en', 'es'] as const)(
  'keeps recorded hardware amounts and shows dated offers in %s',
  async (locale) => {
    for (const [topic, deal, model, amount, offer, url] of [
      ['consoles', '1', 'Mega Sg', '190', /189/, 'assets.analogue.co'],
      ['tech', '12', 'Super Nintendo', '199', /199[.,]95/, 'tfpl.sfo2.digitaloceanspaces.com'],
      ['tech', '91', 'Astro City Mini V', '180', /159[.,]99.*199[.,]99/, 'segabits.com'],
      ['tech', '112', 'Evercade VS', '99', /99[.,]99/, 'www.youtube.com'],
    ] as const) {
      const { services } = createTestServices({ locale, launchParams: { deal } });
      const view = render(<Game services={services} />);
      const id = (key: string) => screen.getByTestId('pc-' + key);
      fireEvent.click(await screen.findByTestId('pc-topic-' + topic));
      fireEvent.click(id('diff-hard'));
      fireEvent.click(id('endless'));
      expect(id('name').textContent).toContain(model);
      expect(id('question').textContent).toContain('Wikidata');
      expect(screen.queryByTestId('pc-note')).toBeNull();
      fireEvent.change(id('typed'), { target: { value: amount } });
      fireEvent.click(id('lock'));
      expect(id('score').textContent).toBe('100');
      expect(id('note').textContent).toMatch(offer);
      if (deal === '12' || deal === '112') {
        const report = id('bundle');
        expect(report.textContent).toContain(
          deal === '12' ? (locale === 'es' ? 'dos mandos' : 'two controllers') : 'Starter Pack',
        );
        expect(new URL(report.querySelector('a')!.href).host).toBe(
          deal === '12' ? 'time.com' : 'www.nintendolife.com',
        );
      } else expect(screen.queryByTestId('pc-bundle')).toBeNull();
      expect(new URL(id('note').querySelector('a')!.href).host).toBe(url);
      if (deal === '12' || deal === '91')
        expect(id('note').querySelector('a')!.textContent).toBe(
          locale === 'es' ? 'Prensa de la época' : 'Contemporary coverage',
        );
      expect(id('today')).toBeTruthy();
      view.unmount();
    }
  },
);

it('keeps the illustration until the photo loads and restores it on failure', async () => {
  const { services } = createTestServices({ launchParams: { deal: '7' } });
  render(<Game services={services} />);
  fireEvent.click(await screen.findByTestId('pc-diff-easy'));
  fireEvent.click(screen.getByTestId('pc-endless'));
  const img = await screen.findByTestId('pc-photo');
  const card = img.parentElement!;
  expect(card.querySelector('svg[role="img"]')).toBeTruthy();
  expect(img.hidden).toBe(true);
  fireEvent.load(img);
  expect(card.querySelector('svg')).toBeNull();
  expect(img.hidden).toBe(false);
  fireEvent.error(img);
  expect(card.querySelector('svg[role="img"]')).toBeTruthy();
  expect(screen.queryByTestId('pc-photo')).toBeNull();
});

for (const locale of ['en', 'es'] as const) {
  it.each([
    ['81', 'gadgets', '799', '2020', 'Verizon', 'www.apple.com'],
    ['237', 'gadgets', '779.99', '2025', '2023', 'www.usa.canon.com'],
    ['21', 'gadgets', '7499', '2023', '95', 'newsroom-us.fujifilm.com'],
    ['28', 'consoles', '359.99', '2023', 'Nintendo', 'www.nintendo.com'],
    ['4', 'consoles', '69.99', '2020', 'DualSense', 'blog.playstation.com'],
    ['123', 'tech', '499', '2020', '1 TB', 'news.xbox.com'],
    ['11', 'tech', '299', '2020', '512 GB', 'news.xbox.com'],
    ['49', 'tech', '199.99', '2019', '2021', 'www.nintendo.com'],
  ] as const)(
    'keeps the recorded price and explains the US configuration in ' + locale + ' on deal %s',
    async (deal, topic, amount, year, token, host) => {
      const { services } = createTestServices({ locale, launchParams: { deal } });
      render(<Game services={services} />);
      const el = (key: string) => screen.getByTestId('pc-' + key);
      fireEvent.click(await screen.findByTestId('pc-diff-hard'));
      fireEvent.click(el('topic-' + topic));
      fireEvent.click(el('endless'));
      expect(el('question').textContent).toContain(year);
      expect(screen.queryByTestId('pc-note')).toBeNull();
      fireEvent.change(el('typed'), {
        target: { value: locale === 'es' ? amount.replace('.', ',') : amount },
      });
      fireEvent.click(el('lock'));
      expect(el('score').textContent).toBe('100');
      expect(el('note').textContent).toContain(token);
      expect(el('note').querySelector('a')?.host).toBe(host);
      if (year === '2025') expect(screen.queryByTestId('pc-today')).toBeNull();
    },
  );
}
