import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Category Letters: roll, fill the list and review against bots', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/category-letters?deal=12');
  await page.getByTestId('cl-lang-en').click();
  await page.getByTestId('cl-size-6').click();
  await page.getByTestId('cl-rounds-1').click();
  await page.getByTestId('cl-start').click();
  await expect(page.getByTestId('cl-fill')).toBeVisible({ timeout: 5_000 });
  const letter = (await page.getByTestId('cl-letter').textContent())!.trim();
  const labels = await page.getByTestId('cl-fill').locator('label').allTextContents();
  await page.getByTestId('cl-input-0').fill(`${letter}andomish`);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'category-letters');
  await page.getByTestId('cl-done-btn').click();
  await expect(page.getByTestId('cl-review')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('cl-next-round').click();
  await expect(page.getByTestId('cl-winner')).toBeVisible();
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  const result = await page.getByLabel('Result', { exact: true }).inputValue();
  expect(result).not.toContain('andomish');
  const link = result.split('\n').at(-1)!;
  expect(link).toContain('#/game/category-letters?table=v1-12-en-6');
  await page.goto(link);
  await page.getByTestId('cl-invite').click();
  await expect(page.getByTestId('cl-fill')).toBeVisible();
  await expect(page.getByTestId('cl-letter')).toHaveText(letter);
  expect(await page.getByTestId('cl-fill').locator('label').allTextContents()).toEqual(labels);
  await expectNoHorizontalOverflow(page);
});

test('Spanish v2 challenge accepts an unaccented alternative and shares the same table', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  const table = 'v2-1-es-6-60-1-1-0-normal-0-0';
  await freshStart(page, '/game/category-letters?table=' + table, 'es');
  const el = (id: string) => page.getByTestId('cl-' + id);
  await el('invite').click();
  await expect(el('letter')).toHaveText('B');
  await expect(el('fill')).toContainText('taller');
  await el('input-3').fill('berbiqui');
  await el('done-btn').click();
  await expect(el('answer-0-3')).toHaveAttribute('data-verdict', 'known');
  await el('next-round').click();
  await page.getByRole('button', { name: 'Copiar reto' }).click();
  const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
  expect(result).toContain('?table=' + table);
  expect(result).not.toContain('berbiqui');
  await expectNoHorizontalOverflow(page);
});

test('a backgrounded Spanish table resumes the same private list, then passes to player two', async ({
  page,
}) => {
  await page.clock.install();
  await freshStart(page, '/game/category-letters?table=v2-1-es-6-60-1-2-0-normal-0-0', 'es');
  const el = (id: string) => page.getByTestId('cl-' + id);
  await el('invite').click();
  await el('ready').click();
  await el('input-3').fill('berbiqui');
  await page.clock.fastForward(11000);
  const hidden = async (value: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: h });
      document.dispatchEvent(new Event('visibilitychange'));
    }, value);
  await hidden(true);
  const before = await el('clock').innerText();
  await page.clock.fastForward(70000);
  await expect(el('clock')).toHaveText(before);
  await hidden(false);
  await expect(el('input-3')).toHaveValue('berbiqui');
  await page.clock.fastForward(50000);
  await expect(el('pass')).toBeVisible();
  await expect(el('input-3')).toHaveCount(0);
  await el('ready').click();
  await expect(el('input-3')).toHaveValue('');
  await el('done-btn').click();
  await expect(el('answer-0-3')).toHaveAttribute('data-verdict', 'known');
});

test('a saved table survives Escape, practice, changing the roster and a reload', async ({
  page,
}) => {
  await freshStart(page, '/game/category-letters', 'es');
  const el = (id: string) => page.getByTestId('cl-' + id);
  await el('start').click();
  await el('input-0').fill('respuesta privada');
  await el('menu-btn').click();
  await el('humans-3').click();
  await el('start').click();
  const dialog = page.getByRole('dialog', { name: /conservar la mesa/ });
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toContainText('respuesta privada');
  await page.keyboard.press('Escape');
  await expect(el('start')).toBeFocused();
  await el('start').click();
  await el('practice').click();
  await el('ready').click();
  await expect(el('input-0')).toHaveValue('');
  await el('input-0').fill('otra mesa');
  await el('menu-btn').click();
  await page.reload();
  await el('resume').click();
  await expect(el('input-0')).toHaveValue('respuesta privada');
  await el('menu-btn').click();
  await el('humans-3').click();
  await el('start').click();
  await el('replace').click();
  await expect(el('pass')).toBeVisible();
  await el('ready').click();
  await expect(el('input-0')).toHaveValue('');
  await expectNoHorizontalOverflow(page);
});

for (const table of [
  'v3-31-es-12-120-1-1-0-normal-0-1',
  'v4-31-es-12-120-1-1-3-hard-0-1',
  'v5-31-es-12-120-1-1-3-hard-0-1',
]) {
  test(
    'plays and shares a full Spanish Ñ table without exposing answers ' + table,
    async ({ page }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined }),
      );

      await freshStart(page, '/game/category-letters?table=' + table, 'es');
      const el = (id: string) => page.getByTestId('cl-' + id);
      await el('invite').click();
      await expect(el('letter')).toHaveText('Ñ');
      const words = table.startsWith('v5')
        ? [
            'ñoña',
            'ñaña',
            'ñandú',
            'Ñiquén',
            'ñandutí',
            'Ñuble',
            'ñu',
            'ñoquis',
            'ñangapirí',
            'ñire',
            'ñora',
            'ñangapirí',
          ]
        : [
            'ñandutí',
            'Ñuble',
            'ñu',
            'ñoquis',
            'ñoño',
            'ñire',
            'ñora',
            table.startsWith('v4') ? 'ñaña' : 'ñaño',
            'ñandú',
            'Ñuñoa',
            'ñame',
            'ñapa',
          ];
      for (const [i, w] of words.entries()) await el('input-' + i).fill(w.normalize('NFD'));
      await el('done-btn').click();
      for (let i = 0; i < 12; i++)
        await expect(el('answer-0-' + i)).toHaveAttribute('data-verdict', 'known');
      await expectNoHorizontalOverflow(page);
      await el('next-round').click();
      await page.getByRole('button', { name: 'Copiar reto' }).click();
      const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
      expect(result).toContain('?table=' + table);
      expect(result.normalize('NFC')).not.toMatch(/ñandutí|ñoquis|Ñiquén|ñangapirí/i);
    },
  );
}

test('three people can revise their own votes after reloading the review', async ({ page }) => {
  await freshStart(page, '/game/category-letters?deal=31');
  const el = (id: string) => page.getByTestId('cl-' + id);
  for (const id of ['size-6', 'rounds-1', 'humans-3', 'bots-0', 'start']) await el(id).click();
  for (let i = 0; i < 3; i++) {
    await el('ready').click();
    if (!i) await el('input-0').fill((await el('letter').innerText()) + 'wozzle');
    await el('done-btn').click();
  }
  await expect(el('vote-0-0-0-yes')).toHaveCount(0);
  await el('vote-0-0-1-no').click();
  await expect(el('answer-0-0')).toHaveAttribute('data-verdict', 'rejected');
  await el('vote-0-0-2-yes').click();
  await expect(el('answer-0-0')).toHaveAttribute('data-verdict', 'accepted');
  await expectNoHorizontalOverflow(page);
  await el('menu-btn').click();
  await expect(el('resume')).toBeVisible();
  await page.reload();
  await el('resume').click();
  await expect(el('count-0-0')).toHaveText('Accept 1 · Reject 1');
  await el('vote-0-0-2-yes').click();
  await expect(el('answer-0-0')).toHaveAttribute('data-verdict', 'rejected');
  await el('vote-0-0-1-yes').click();
  await expect(el('count-0-0')).toHaveText('Accept 1 · Reject 0');
  await el('examples-1').locator('summary').click();
  await expect(el('examples-1').locator('p')).toBeVisible();
  await screenshot(page, 'category-letters-review');
  await el('next-round').click();
  await expect(el('winner')).toBeVisible();
});
