import { expect, test } from '@playwright/test';
import {
  expectNoHorizontalOverflow,
  freshStart,
  screenshot,
  sessionAt,
  waitForStored,
} from '../helpers';

test('Price Check: a full daily challenge with the slider and typing', async ({ page }) => {
  test.setTimeout(90_000);
  await freshStart(page, '/game/price-check');
  await page.getByTestId('pc-daily').click();
  await expect(page.getByTestId('pc-name')).toBeVisible({ timeout: 15_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'price-check-start');
  for (let round = 1; round <= 6; round++) {
    await expect(page.getByTestId('pc-round')).toHaveText(`Item ${round} / 6`);
    const slider = page.getByTestId('pc-slider');
    const box = (await slider.boundingBox())!;
    await slider.click({ position: { x: box.width * (0.35 + round * 0.04), y: box.height / 2 } });
    if (round % 3 === 0) await page.getByTestId('pc-typed').fill('250');
    await page.getByTestId('pc-lock').click();
    await expect(page.getByTestId('pc-price')).toBeVisible();
    if (round === 2) await screenshot(page, 'price-check-reveal');
    await page.getByTestId('pc-next').click();
  }
  await expect(page.getByTestId('pc-final')).toHaveText(/^\d+ \/ 600$/);
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('pc-menu-btn').click();
  await page.reload();
  await expect(page.getByTestId('pc-daily-done')).toBeVisible({ timeout: 15_000 });
});

test('Price Check: keyboard guesses, pictures with credits, resume', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/price-check?deal=7');
  await page.getByTestId('pc-diff-easy').click();
  await page.getByTestId('pc-endless').click();
  await expect(page.getByTestId('pc-photo')).toBeVisible();
  await page.getByTestId('pc-answer').focus();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('pc-credit')).toContainText('Wikimedia Commons');
  await page.getByTestId('pc-next').click();
  const name = await page.getByTestId('pc-name').textContent();
  await waitForStored(page, sessionAt(1));
  await page.reload();
  await page.getByTestId('pc-resume').click();
  await expect(page.getByTestId('pc-name')).toHaveText(name!);
  await page.getByTestId('pc-end').click();
  await expect(page.getByTestId('pc-final')).toHaveText(/^\d+ \/ 100$/);
});

test('Spanish archive keeps the cassette deck clue, currency, difference and licence', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
  await freshStart(page, '/game/price-check?challengeDate=2026-01-01', 'es');
  const el = (id: string) => page.getByTestId('pc-' + id);
  await el('daily').click();
  await expect(el('name')).toHaveText('Nakamichi 700ZXL');
  await expect(page.getByText('Modelo de pletina de casete', { exact: true })).toBeVisible();
  await el('typed').fill('2.500,00 EUR');
  await el('lock').click();
  await expect(el('reveal')).toHaveCount(0);
  await el('typed').fill('2.500,00 USD');
  await el('lock').click();
  await expect(el('delta')).toContainText('500');
  await expect(el('license')).toHaveAttribute('href', /creativecommons\.org\/publicdomain\/zero/);
  await expectNoHorizontalOverflow(page);
});

test('Spanish launch challenge preserves cents and shares only the six scores and set', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/price-check?launch=1-37-0&extra=private', 'es');
  const el = (id: string) => page.getByTestId('pc-' + id);
  await el('launch').click();
  for (const amount of ['399', '399,99', '499', '79', '349', '699']) {
    await expect(el('announcement')).toHaveCount(0);
    await el('typed').fill(amount);
    await el('lock').click();
    await expect(el('price')).toContainText(amount);
    await expect(el('announcement')).toHaveAttribute('href', /^https:/);
    await el('next').click();
  }
  await expect(el('final')).toHaveText('600 / 600');
  await page.getByRole('button', { name: 'Copiar reto' }).click();
  const text = await page.getByLabel('Resultado', { exact: true }).inputValue();
  expect(text).toContain('?launch=1-37-0');
  expect(text).not.toMatch(/private|399|Google|iPad|Apple/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'price-launch');
  await el('again').click();
  await expect(el('name')).not.toHaveText('Google Pixel Watch · LTE');
});

for (const locale of ['en', 'es'] as const) {
  test(
    'Price Check preserves USD archive scores and explains regional launch dates in ' + locale,
    async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-21T12:00Z'));
      const el = (id: string) => page.getByTestId('pc-' + id);
      for (const [date, skip, year, release, price] of [
        ['2026-05-21', 0, '2013', '2020', '59.99'],
        ['2026-10-26', 1, '2004', '2005', '249.99'],
        ['2026-09-11', 2, '1983', '1985', '199.99'],
      ] as const) {
        await freshStart(page, '/game/price-check?challengeDate=' + date, locale);
        await el('daily').click();
        for (let i = 0; i < skip; i++) {
          await el('lock').click();
          await el('next').click();
        }
        await expect(el('question')).toContainText(year);
        await expect(el('question')).toContainText(locale === 'es' ? 'ficha' : 'entry');
        await el('typed').fill(locale === 'es' ? price.replace('.', ',') : price);
        await el('lock').click();
        await expect(el('score')).toHaveText('100');
        await expect(el('note')).toContainText(release);
        await expect(el('today')).toHaveCount(0);
        await expectNoHorizontalOverflow(page);
      }
    },
  );
}

for (const [id, code, prices, firstNext] of [
  [
    'vehicles',
    'v1-37-0',
    ['16130', '79200', '35810', '40990', '28400', '120100'],
    'Nissan GT-R NISMO',
  ],
  ['portable', 'p1-37-0', ['149', '249,99', '99', '199,99', '1980', '499'], 'MacBook Air'],
  [
    'gear',
    'g1-37-0',
    ['19,99', '84,99', '24,99', '549,99', '49,99', '59,99'],
    'Xbox Adaptive Joystick',
  ],
] as const) {
  test(id + ' prices keep their own share code and deal the next six items', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined }),
    );
    await freshStart(page, '/game/price-check?launch=' + code + '&extra=private', 'es');
    const el = (id: string) => page.getByTestId('pc-' + id);
    await expect(el(id)).toContainText('Jugar la serie compartida');
    await el(id).click();
    await expect(el('set')).toHaveText('Serie 1 de 2');
    for (const amount of prices) {
      await expect(el('announcement')).toHaveCount(0);
      await expect(el('delivery')).toHaveCount(0);
      if (id === 'vehicles') await expect(el('question')).toContainText('sin gastos de entrega');
      await expect(el('bundle')).toHaveCount(0);
      await el('typed').fill(amount);
      await el('lock').click();
      if (id === 'vehicles') {
        await expect(el('delivery')).toBeVisible();
        if (amount === '16130') await expect(el('delivery')).toContainText(/1115.*17[.]245/);
      }
      await expect(el('announcement')).toHaveAttribute('href', /^https:/);
      await expectNoHorizontalOverflow(page);
      await el('next').click();
    }
    await expect(el('final')).toHaveText('600 / 600');
    await page.getByRole('button', { name: 'Copiar reto' }).click();
    const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
    expect(result).toContain('?launch=' + code);
    expect(result).not.toMatch(
      /private|Galaxy|iPod|DualSense|Nintendo|Xbox|Nissan|Porsche|Toyota|16130/,
    );
    await el('again').click();
    await expect(el('set')).toHaveText('Serie 2 de 2');
    await expect(el('name')).toContainText(firstNext);
    await expectNoHorizontalOverflow(page);
  });
}

test('two daily drafts and an endless reveal stay independent across local midnight and reload', async ({
  page,
}) => {
  const start = await page.evaluate(() => new Date(2026, 11, 31, 23, 59).getTime());
  await page.clock.install({ time: new Date(start) });
  await freshStart(page, '/game/price-check', 'es');
  const el = (id: string) => page.getByTestId('pc-' + id);
  await el('daily').click();
  const first = await el('name').textContent();
  await el('typed').fill('123,45');
  await page.clock.fastForward(65000);
  await el('pause').click();
  await el('daily').click();
  await expect(el('typed')).toHaveValue('');
  await el('typed').fill('67,89');
  await el('pause').click();
  await el('endless').click();
  await el('lock').click();
  await el('pause').click();
  await page.reload();
  await el('list').locator('summary').click();
  await expect(el('list').getByRole('button')).toHaveCount(3);
  await el('list').getByRole('button', { name: /365/ }).click();
  await expect(el('typed')).toHaveValue('123,45');
  await expect(el('name')).toHaveText(first!);
  await el('pause').click();
  await el('daily').click();
  await expect(el('typed')).toHaveValue('67,89');
  await el('pause').click();
  await el('endless').click();
  await expect(el('reveal')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

for (const [deal, topic, name, amount, offer, url] of [
  [
    '1',
    'consoles',
    'Mega Sg',
    '190',
    /189/,
    'https://assets.analogue.co/press/6-Mega%20Sg/%2AIntroducing%20Mega%20Sg.pdf#page=17',
  ],
  [
    '12',
    'tech',
    'Super Nintendo',
    '199',
    /199,95/,
    'https://tfpl.sfo2.digitaloceanspaces.com/Newspapers/Times-News_TN499/PDF/1991_06_06.pdf#page=23',
  ],
  [
    '91',
    'tech',
    'Astro City Mini V',
    '180',
    /159,99.*199,99/,
    'https://segabits.com/blog/2022/10/19/limited-run-games-announces-astro-city-mini-v-western-release-super-zaxxon-bonus-game-added/',
  ],
  ['112', 'tech', 'Evercade VS', '99', /99,99/, 'https://www.youtube.com/watch?v=GTvp_vgdmFg'],
] as const) {
  test(
    name + ' scores the recorded USD amount and shows the source after locking',
    async ({ page }) => {
      await freshStart(page, '/game/price-check?deal=' + deal, 'es');
      const el = (id: string) => page.getByTestId('pc-' + id);
      await el('topic-' + topic).click();
      await el('diff-hard').click();
      await el('endless').click();
      await expect(el('name')).toContainText(name);
      await expect(el('question')).toContainText('Wikidata');
      await expect(el('note')).toHaveCount(0);
      await expect(el('bundle')).toHaveCount(0);
      await el('typed').fill(amount);
      await el('lock').click();
      await expect(el('score')).toHaveText('100');
      await expect(el('note')).toContainText(offer);
      if (deal === '12' || deal === '112') {
        const link = el('bundle').getByRole('link');
        await expect(link).toBeHidden();
        await el('bundle').locator('summary').press('Enter');
        await expect(link).toHaveText(deal === '12' ? 'TIME' : 'Nintendo Life');
        await expect(link).toBeVisible();
        await expect(el('bundle')).toContainText(deal === '12' ? 'dos mandos' : 'un mando');
      }
      await expect(el('note').getByRole('link')).toHaveAttribute('href', url);
      await expect(el('today')).toBeVisible();
      await expectNoHorizontalOverflow(page);
    },
  );
}

test('a broken photo keeps the category illustration and the item playable', async ({ page }) => {
  await page.route('**/*.jpg', (route) =>
    route.fulfill({ contentType: 'image/jpeg', body: 'invalid' }),
  );
  await freshStart(page, '/game/price-check?deal=7');
  const el = (id: string) => page.getByTestId('pc-' + id);
  await el('diff-easy').click();
  const image = page.waitForResponse((r) => r.url().endsWith('.jpg'));
  await el('endless').click();
  await image;
  await expect(el('photo')).toHaveCount(0);
  await expect(page.locator('svg[role="img"][viewBox="0 0 120 120"]')).toBeVisible();
  await el('lock').click();
  await expect(el('price')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('cameras revisit six bodies in lens kits without disclosing prices in invitations', async ({
  page,
  isMobile,
}) => {
  test.setTimeout(120000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  const es = isMobile;
  await freshStart(page, '/game/price-check?launch=c1-37-0&other=private', es ? 'es' : 'en');
  const el = (id: string) => page.getByTestId('pc-' + id);
  await el('cameras').click();
  const cases = [
    ['Fujifilm X-E5', 1699.95, 1899.95, 'XF 23'],
    ['Nikon Z50II', 909.95, 1049.95, '16–50'],
    ['Nikon Z5II', 1699.95, 1999.95, '24–50'],
    ['Fujifilm X-M5', 799.95, 899.95, '15–45'],
    ['Nikon Z 30', 709.95, 849.95, '16–50'],
    ['Fujifilm X-T50', 1399.95, 1499.95, '15–45'],
  ] as const;
  const amount = (n: number) => n.toFixed(2).replace('.', es ? ',' : '.');
  for (const set of [0, 1]) {
    for (const [model, body, kit, lens] of cases) {
      await expect(el('name')).toContainText(model);
      if (set) await expect(el('name')).toContainText(lens);
      else await expect(el('name')).toHaveText(model);
      await expect(el('kit')).toHaveCount(0);
      await expect(el('announcement')).toHaveCount(0);
      await el('typed').fill(amount(set ? kit : body));
      await el('lock').click();
      await expect(el('score')).toHaveText('100');
      if (set) {
        await expect(el('kit')).toContainText(amount(kit - body));
        await expect(el('kit')).toContainText(
          body.toLocaleString(es ? 'es-ES' : 'en-US', { minimumFractionDigits: 2 }),
        );
      } else await expect(el('kit')).toHaveCount(0);
      await expect(el('announcement')).toHaveAttribute(
        'href',
        model.startsWith('Nikon') ? /nikonusa\.com/ : /fujifilm\.com/,
      );
      await expectNoHorizontalOverflow(page);
      await el('next').click();
    }
    await expect(el('final')).toHaveText('600 / 600');
    const rows = el('results').locator('ol li');
    await expect(rows).toHaveCount(6);
    await expect(el('again')).toBeInViewport();
    expect(
      await el('results').evaluate((panel) => {
        const button = panel.querySelector('[data-testid="pc-again"]')!;
        return (
          button.getBoundingClientRect().bottom <=
          panel.querySelector('ol')!.getBoundingClientRect().top
        );
      }),
    ).toBe(true);
    await expectNoHorizontalOverflow(page);
    if (!set) await el('again').click();
  }
  await page.getByRole('button', { name: es ? 'Copiar reto' : 'Copy challenge' }).click();
  const shared = await page.getByLabel(es ? 'Resultado' : 'Result', { exact: true }).inputValue();
  expect(shared).toContain('?launch=c1-37-1');
  expect(shared).not.toMatch(/Nikon|Fujifilm|private|1899|1,899/);
  await page.goto('./#/game/price-check?launch=c1-37-1');
  await el('cameras').click();
  await expect(el('name')).toContainText('XF 23');
  await expect(el('kit')).toHaveCount(0);
  await expect(el('typed')).toHaveValue('');
});

for (const [seed, price, match] of [
  ['237', '779.99', '2023'],
  ['81', '799', 'Verizon'],
] as const) {
  test(
    'Price Check explains the historical price only on reveal for deal ' + seed,
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/price-check?deal=' + seed, isMobile ? 'es' : 'en');
      const el = (key: string) => page.getByTestId('pc-' + key);
      await el('diff-hard').click();
      await el('topic-gadgets').click();
      await el('endless').click();
      await expect(el('note')).toHaveCount(0);
      await el('typed').fill(isMobile ? price.replace('.', ',') : price);
      await el('lock').click();
      await expect(el('score')).toHaveText('100');
      await expect(el('note')).toContainText(match);
      if (seed === '237') await expect(el('today')).toHaveCount(0);
      await expectNoHorizontalOverflow(page);
    },
  );
}
