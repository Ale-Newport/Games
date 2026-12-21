import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('One-Star Landmarks: a full daily with wrong guesses, hints and the map', async ({ page }) => {
  test.setTimeout(120_000);
  await freshStart(page, '/game/one-star-landmarks');
  await page.getByTestId('os-daily').click();
  await expect(page.getByTestId('os-line-0')).toBeVisible({ timeout: 15_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'one-star-start');
  // Guess from a fixed tour of famous places until each round ends (found or five misses).
  const tour = [
    'Eiffel',
    'Statue of Liberty',
    'Taj Mahal',
    'Sydney Opera',
    'Machu Picchu',
    'Great Wall',
    'Colosseum',
  ];
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByTestId('os-round')).toHaveText(`Place ${round} / 5`);
    for (const name of tour) {
      if (await page.getByTestId('os-reveal').isVisible()) break;
      const input = page.getByTestId('os-input');
      await input.fill(name);
      const option = page.getByTestId('os-option-0');
      // Already-guessed places drop out of the list; skip names with no option left.
      if (!(await option.isVisible())) continue;
      await option.click();
    }
    if (!(await page.getByTestId('os-reveal').isVisible()))
      await page.getByTestId('os-give-up').click();
    await expect(page.getByTestId('os-reveal')).toBeVisible();
    await expect(page.getByTestId('os-line-2')).toBeVisible();
    await expect(page.getByTestId('os-map')).toBeVisible();
    await expect(page.getByTestId('os-star')).toBeVisible();
    if (round === 1) {
      await expectNoHorizontalOverflow(page);
      await screenshot(page, 'one-star-reveal');
    }
    await page.getByTestId('os-next').click();
  }
  await expect(page.getByTestId('os-final')).toHaveText(/^\d+ \/ 500$/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'one-star-results');
  await page.getByTestId('os-menu-btn').click();
  await page.reload();
  await expect(page.getByTestId('os-daily-done')).toBeVisible({ timeout: 15_000 });
});

test('One-Star Landmarks: keyboard picking, hints, resume after a reload', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/one-star-landmarks?deal=21');
  await page.getByTestId('os-region-asia').click();
  await page.getByTestId('os-endless').click();
  const input = page.getByTestId('os-input');
  await input.fill('bridge');
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(page.getByTestId('os-hint-0')).toContainText('km');
  await expect(page.getByTestId('os-line-1')).toBeVisible();
  const line = await page.getByTestId('os-line-0').textContent();
  await waitForStored(page, (v) => {
    const r = (v as { session?: { rounds?: { guesses?: unknown[] }[] } })?.session?.rounds?.at(-1);
    return r?.guesses?.length === 1;
  });
  await page.reload();
  await page.getByTestId('os-resume').click();
  await expect(page.getByTestId('os-line-0')).toHaveText(line!);
  await expect(page.getByTestId('os-hint-0')).toBeVisible();
  await page.getByTestId('os-give-up').click();
  await page.getByTestId('os-end').click();
  await expect(page.getByTestId('os-final')).toHaveText('0 / 100');
});

test('shared Spanish trip keeps a daily intact and copies only a replay code and score', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/one-star-landmarks?trip=1-37-0&extra=private', 'es');
  const el = (id: string) => page.getByTestId('os-' + id);
  await el('daily').click();
  const saved = await el('line-0').textContent();
  await waitForStored(
    page,
    (v) => (v as { session?: { mode?: string } })?.session?.mode === 'daily',
  );
  await page.reload();
  await expect(el('tour')).toHaveText('Jugar el viaje compartido');
  await el('tour').click();
  await expect(el('play')).toContainText('Viaje 1 de 4');
  const first = await el('line-0').textContent();
  const answers = [];
  for (let i = 0; i < 5; i++) {
    await el('give-up').click();
    answers.push(await el('answer').textContent());
    await expectNoHorizontalOverflow(page);
    await el('next').click();
  }
  await expect(el('final')).toHaveText('0 / 500');
  await page.getByRole('button', { name: 'Copiar reto' }).click();
  const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
  expect(result).toContain('?trip=1-37-0');
  for (const spoiler of ['private', first, ...answers]) expect(result).not.toContain(spoiler);
  await expectNoHorizontalOverflow(page);
  await el('again').click();
  await expect(el('play')).toContainText('Viaje 2 de 4');
  await el('end').click();
  await el('tour').click();
  await expect(el('line-0')).toHaveText(first!);
  await el('end').click();
  await el('resume').click();
  await expect(el('line-0')).toHaveText(saved!);
});

test('switches between a daily reveal and unfinished regional guesses after reload', async ({
  page,
}) => {
  await freshStart(page, '/game/one-star-landmarks?deal=5');
  const el = (id: string) => page.getByTestId('os-' + id);
  await el('daily').click();
  await el('give-up').click();
  const answer = await el('answer').textContent();
  await el('pause').click();
  await el('region-europe').click();
  await el('endless').click();
  await el('input').fill('Taj Mahal');
  await el('option-0').click();
  await expect(el('hint-0')).toContainText('Taj Mahal');
  await el('pause').click();
  await waitForStored(page, (v) => {
    const s = v as { session?: { rounds?: { guesses: number[] }[] }; paused?: unknown[] };
    return s?.session?.rounds?.[0]?.guesses?.length === 1 && s?.paused?.length === 1;
  });
  await page.reload();
  await el('saved').locator('summary').click();
  await el('saved')
    .getByRole('button', { name: /Daily #/ })
    .click();
  await expect(el('answer')).toHaveText(answer!);
  await expect(el('round')).toHaveText('Place 1 / 5');
  await el('pause').click();
  await el('endless').click();
  await expect(el('hint-0')).toContainText('Taj Mahal');
  await expectNoHorizontalOverflow(page);
});
