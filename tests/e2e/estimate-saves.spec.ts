import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, waitForStored } from './helpers';

for (const [game, prefix] of [
  ['year-guess', 'yg'],
  ['size-sense', 'ss'],
] as const) {
  test(
    game + ' restores two dates across a clock rollback and finishing another run',
    async ({ page }) => {
      const before = await page.evaluate(() => new Date(2026, 11, 31, 23, 59).getTime());
      await page.clock.install({ time: new Date(before) });
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      const input = el(prefix === 'yg' ? 'typed' : 'slider');
      const a = prefix === 'yg' ? '44 a. C.' : '714';
      const b = prefix === 'yg' ? '1501' : '335';
      await el('daily').click();
      await input.fill(a);
      await page.clock.fastForward(65000);
      await el('pause').click();
      await el('daily').click();
      await expect(input).not.toHaveValue(a);
      await input.fill(b);
      await el('pause').click();
      await el('endless').click();
      await el('lock').click();
      await el('pause').click();
      await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
      await page.reload();
      await el('saved').locator('summary').click();
      await expect(el('saved').getByRole('button')).toHaveCount(3);
      await expectNoHorizontalOverflow(page);
      await el('resume').click();
      await expect(el('next')).toBeVisible();
      await el('end').click();
      await el('menu-btn').click();
      await el('daily').click();
      await expect(input).toHaveValue(b);
      await el('pause').click();
      await page.clock.setSystemTime(new Date(before));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await el('daily').click();
      await expect(input).toHaveValue(a);
      await el('pause').click();
      await page.clock.setSystemTime(new Date(before + 120000));
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await el('daily').click();
      await expect(input).toHaveValue(b);
    },
  );
  test(
    game + ' separates drafts across two local profiles and archive practice',
    async ({ page }) => {
      const path = '/game/' + game;
      await freshStart(page, path);
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      const input = el(prefix === 'yg' ? 'typed' : 'slider');
      const value = prefix === 'yg' ? '1926' : '646';
      await el('daily').click();
      await input.fill(value);
      await el('pause').click();
      await waitForStored(
        page,
        (v) => (v as { session?: { entry?: unknown } })?.session?.entry !== undefined,
      );
      await page.goto('./#' + path + '?challengeDate=2026-02-02');
      await el('daily').click();
      await expect(input).not.toHaveValue(value);
      await el('lock').click();
      await page.goto('./#/profile');
      const name = page.locator('#profile-name');
      const original = await name.inputValue();
      const field = page.locator('#profile-new');
      await field.fill('Player B');
      await field.locator('..').getByRole('button').click();
      await expect(name).toHaveValue('Player B');
      await page.goto('./#' + path);
      await expect(el('daily')).toBeVisible();
      await expect(el('resume')).toHaveCount(0);
      await el('daily').click();
      await el('lock').click();
      await el('pause').click();
      await page.goto('./#/profile');
      await page.locator('#profile-switch').selectOption({ label: original });
      await expect(name).toHaveValue(original);
      await page.goto('./#' + path);
      await el('resume').click();
      await expect(input).toHaveValue(value);
    },
  );
}

for (const [game, prefix] of [
  ['order-of-magnitude', 'om'],
  ['rough-guess', 'rg'],
] as const) {
  test(
    game + ' keeps the two daily estimates and an endless reveal across New Year',
    async ({ page }) => {
      const before = await page.evaluate(() => new Date(2026, 11, 31, 23, 59).getTime());
      await page.clock.install({ time: new Date(before) });
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      await el('daily').click();
      const first = await el('subject').textContent();
      if (prefix === 'om') {
        await el('e-up').click();
        await el('typed').fill('4,52e');
      } else {
        await el('handle-lo').press('Home');
        await el('handle-hi').press('End');
      }
      const value = el(prefix === 'om' ? 'e' : 'readout');
      const expected = await value.textContent();
      await page.clock.fastForward(65000);
      await el('pause').click();
      await el('daily').click();
      const second = await el('subject').textContent();
      await el('pause').click();
      await el('endless').click();
      if (prefix === 'om') {
        await el('guess').click();
        if (await el('lock').isVisible()) await el('lock').click();
      } else await el('lock').click();
      const score = await el('score').textContent();
      await el('pause').click();
      await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
      await page.reload();
      await el('saved').locator('summary').click();
      await expect(el('saved').getByRole('button')).toHaveCount(3);
      await expectNoHorizontalOverflow(page);
      await el('resume').click();
      await expect(el('score')).toHaveText(score!);
      await el('end').click();
      await el('menu-btn').click();
      await el('daily').click();
      await expect(el('subject')).toHaveText(second!);
      await el('pause').click();
      await el('saved').locator('summary').click();
      await el('saved').getByRole('button').last().click();
      await expect(el('subject')).toHaveText(first!);
      await expect(value).toHaveText(expected!);
      if (prefix === 'om') await expect(el('typed')).toHaveValue('4,52e');
      await expectNoHorizontalOverflow(page);
    },
  );
}

for (const [game, prefix] of [
  ['clue-ladder', 'cl'],
  ['number-line', 'nl'],
] as const) {
  test(
    game + ' restores Spanish daily edits and a different endless difficulty',
    async ({ page }) => {
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      await el('daily').click();
      if (prefix === 'cl') {
        await el('slider').fill('355');
        await el('typed').fill('9e');
      } else await el('play').press('End');
      await el('pause').click();
      await el('endless').click();
      const question = el(prefix === 'cl' ? 'subject' : 'title');
      const before = await question.textContent();
      if (prefix === 'cl') await el('guess').click();
      else await el('play').press('Home');
      await el('pause').click();
      await el('diff-hard').click();
      await el('endless').click();
      await el('pause').click();
      await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
      await page.reload();
      await el('saved').locator('summary').click();
      await expect(el('saved').getByRole('button')).toHaveCount(3);
      await el('diff-normal').click();
      await el('endless').click();
      await expect(question).toHaveText(before!);
      if (prefix === 'cl') await expect(el('decide').or(el('reveal'))).toBeVisible();
      else await expect(el('pin-0')).toHaveAttribute('aria-valuenow', '0');
      await el('pause').click();
      await el('daily').click();
      if (prefix === 'cl') {
        await expect(el('typed')).toHaveValue('9e');
        await expect(el('slider')).toHaveValue('355');
      } else await expect(el('pin-0')).toHaveAttribute('aria-valuenow', '100');
      await expectNoHorizontalOverflow(page);
    },
  );
}

test('Equation Guess keeps separate incomplete rows for two sizes and a daily', async ({
  page,
}) => {
  await freshStart(page, '/game/equation-guess', 'es');
  const el = (id: string) => page.getByTestId('eq-' + id);
  await el('daily').click();
  await page.keyboard.type('12+');
  await el('pause').click();
  for (const [size, text] of [
    ['mini', '4+'],
    ['hard', '15+'],
  ] as const) {
    await el('size-' + size).click();
    await el('endless').click();
    await page.keyboard.type(text);
    await el('pause').click();
  }
  await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
  await page.reload();
  await el('resume').click();
  await expect(el('row-0')).toHaveText('15+');
  await el('end').click();
  await el('size-mini').click();
  await el('endless').click();
  await expect(el('row-0')).toHaveText('4+');
  await el('pause').click();
  await el('daily').click();
  await expect(el('row-0')).toHaveText('12+');
  await expectNoHorizontalOverflow(page);
});

test('Aerial Eye keeps a daily photo and its first pick across difficulty changes', async ({
  page,
}) => {
  await freshStart(page, '/game/aerial-eye', 'es');
  const el = (id: string) => page.getByTestId('ae-' + id);
  await el('daily').click();
  await expect(el('photo')).toBeVisible();
  await el('option-0').click();
  const correct = await el('reveal').isVisible();
  const option = await el('option-0').textContent();
  await el('pause').click();
  for (const difficulty of ['easy', 'hard']) {
    await el('diff-' + difficulty).click();
    await el('endless').click();
    await el('pause').click();
  }
  await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
  await page.reload();
  await el('saved').locator('summary').click();
  await expect(el('saved').getByRole('button')).toHaveCount(3);
  await el('daily').click();
  await expect(el('option-0')).toHaveText(option!);
  await expect(el(correct ? 'reveal' : 'wrong')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

for (const [game, prefix] of [
  ['graph-forecast', 'gf'],
  ['plot-the-point', 'pp'],
  ['trend-draw', 'td'],
  ['gap-graph', 'gg'],
  ['fact-match', 'fm'],
] as const) {
  test(
    game + ' restores a Spanish daily edit after two difficulty changes and a reload',
    async ({ page }) => {
      await freshStart(page, '/game/' + game, 'es');
      const el = (id: string) => page.getByTestId(prefix + '-' + id);
      await el('daily').click();
      if (prefix === 'gg') await el('handle-1').press('End');
      else if (prefix === 'fm') {
        await el('number-0').click();
        await el('slot-1').click();
      } else if (prefix === 'pp') await el('chart').press('ArrowUp');
      else {
        const chart = page.getByTestId('gf-chart');
        await chart.press('ArrowUp');
        await chart.press('End');
        await chart.press('ArrowUp');
        await expect(page.getByTestId('gf-chart')).toHaveAttribute('data-complete', 'true');
      }
      await el('pause').click();
      for (const level of ['easy', 'hard']) {
        await el('diff-' + level).click();
        await el('endless').click();
        await el('pause').click();
      }
      await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 2);
      await page.reload();
      await el('saved').locator('summary').click();
      const saved = el('saved').getByRole('button');
      await expect(saved).toHaveCount(3);
      await expectNoHorizontalOverflow(page);
      await saved.last().click();
      if (prefix === 'gg') await expect(el('handle-1')).toHaveAttribute('aria-valuenow', '100');
      else if (prefix === 'fm') await expect(el('number-0')).toContainText('→ B');
      else if (prefix === 'pp') await expect(el('marker-0')).toBeVisible();
      else await expect(page.getByTestId('gf-chart')).toHaveAttribute('data-complete', 'true');
      await expectNoHorizontalOverflow(page);
    },
  );
}
