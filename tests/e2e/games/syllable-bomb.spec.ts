import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Syllable Bomb: play a word containing the prompt', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/syllable-bomb');
  await expect(page.getByTestId('sb-menu')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('sb-bots-1').click();
  await page.getByTestId('sb-diff-easy').click();
  await page.getByTestId('sb-start').click();
  const input = page.getByTestId('sb-input');
  await expect(input).toBeEnabled({ timeout: 40_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'syllable-bomb');
  await input.fill('xqzv');
  await input.press('Enter');
  await expect(page.getByTestId('sb-message')).not.toHaveText('');
});

test('two local players hand off privately, pass a valid word, lose lives and rematch', async ({
  page,
}) => {
  const { loadWords } = await import('../../../src/games/syllable-bomb/dictionary');
  const words = await loadWords();
  await page.clock.install();
  await freshStart(page, '/game/syllable-bomb', 'es');
  const el = (id: string) => page.getByTestId('sb-' + id);
  await el('local').click();
  await expect(el('watch')).toHaveCount(0);
  await el('start').click();
  await expect(el('handoff')).toContainText('Turno de Jugador');
  const first = (await el('handoff').locator('h2').textContent())!;
  await page.clock.fastForward(80000);
  await expect(el('handoff').locator('h2')).toHaveText(first);
  await expect(el('prompt')).toHaveCount(0);
  await el('ready').click();
  const prompt = (await el('prompt').innerText()).toLowerCase();
  const word = words.find((w) => w.includes(prompt))!;
  await el('input').fill(word);
  await el('send').click();
  await expect(el('handoff').locator('h2')).not.toHaveText(first);
  await expect(el('input')).toHaveCount(0);
  await expect(el('prompt')).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await el('ready').click();
    await expect(el('input')).toHaveValue('');
    await el('input').fill('secret');
    await page.clock.fastForward(31000);
    if (i < 2) {
      await expect(el('handoff')).toContainText('pierde una vida');
      await expect(el('handoff')).not.toContainText('secret');
    }
  }
  await expect(el('result')).toContainText('1 palabra jugada');
  await el('again').click();
  await expect(el('handoff')).toBeVisible();
  await el('ready').click();
  await expect(page.getByTestId(/^sb-seat-/)).toHaveCount(2);
  await expectNoHorizontalOverflow(page);
});

test('eight local seats fit and show no bots on a compact phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await freshStart(page, '/game/syllable-bomb');
  const el = (id: string) => page.getByTestId('sb-' + id);
  await el('local').click();
  await el('count').selectOption('8');
  await el('start').click();
  await el('ready').click();
  const seats = page.getByTestId(/^sb-seat-/);
  await expect(seats).toHaveCount(8);
  await expect(el('play')).not.toContainText('🤖');
  await expectNoHorizontalOverflow(page);
  expect(
    await seats.evaluateAll((nodes) => {
      const boxes = nodes.map((n) => n.getBoundingClientRect());
      return boxes.every((box, i) =>
        boxes
          .slice(i + 1)
          .every(
            (b) =>
              b.left >= box.right ||
              b.right <= box.left ||
              b.top >= box.bottom ||
              b.bottom <= box.top,
          ),
      );
    }),
  ).toBe(true);
});

test('Spanish words work on an English device through passes and an explosion', async ({
  page,
}) => {
  const { vocabularies } = await import('../../../src/games/syllable-bomb/vocabulary');
  const { all, prompts } = await vocabularies.es();
  const es = new Set(prompts.hard.map(([s]) => s));
  await page.clock.install();
  await freshStart(page, '/game/syllable-bomb');
  const el = (id: string) => page.getByTestId('sb-' + id);
  await el('lang-es').click();
  await expect(el('menu')).toContainText('29,771 Spanish entries');
  await el('local').click();
  await el('diff-hard').click();
  await el('start').click();
  await el('ready').click();
  const prompt = async () => (await el('prompt').innerText()).toLowerCase();
  const p = await prompt();
  expect(es.has(p)).toBe(true);
  await expect(el('input')).toHaveAttribute('lang', 'es');
  const w = all.find((w) => w.includes(p))!;
  await el('input').fill(w.toUpperCase());
  await el('input').press('Enter');
  await el('ready').click();
  expect(es.has(await prompt())).toBe(true);
  await page.clock.fastForward(31000);
  await el('ready').click();
  expect(es.has(await prompt())).toBe(true);
  await expectNoHorizontalOverflow(page);
});

test('a private table link reproduces the opening seat and letters in another interface language', async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('test-bomb', value) },
    }),
  );
  await freshStart(page, '/game/syllable-bomb?extra=private', 'es');
  const el = (id: string) => page.getByTestId('sb-' + id);
  await el('lang-es').click();
  await el('local').click();
  await el('count').selectOption('5');
  await el('diff-medium').click();
  await page.getByTestId('arena-copy').click();
  await expect(page.getByTestId('arena-copy')).toContainText('Enlace copiado');
  const link = (await page.evaluate(() => sessionStorage.getItem('test-bomb')))!;
  expect(link).toMatch(
    /#\/game\/syllable-bomb\?arena=1&deal=\d+&opt_table=v1-local-5&opt_level=medium&opt_words=es$/,
  );
  await el('start').click();
  const seat = (await el('handoff').locator('h2').innerText()).match(/\d+/)![0]!;
  await el('ready').click();
  const prompt = await el('prompt').innerText();
  const recipient = await context.newPage();
  await freshStart(recipient, new URL(link).hash.slice(1), 'en');
  const other = (id: string) => recipient.getByTestId('sb-' + id);
  await expect(other('count')).toHaveValue('5');
  await expect(other('diff-medium')).toHaveAttribute('aria-pressed', 'true');
  await expect(other('lang-es')).toHaveAttribute('aria-pressed', 'true');
  await expectNoHorizontalOverflow(recipient);
  await other('start').click();
  await expect(other('handoff').locator('h2')).toContainText('Player ' + seat);
  await expect(other('prompt')).toHaveCount(0);
  await other('ready').click();
  await expect(other('prompt')).toHaveText(prompt);
  await recipient.close();
});
