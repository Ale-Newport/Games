import { SCENARIOS } from '../../../src/games/quiz-arcade/scenarios';
import { forSeed, newAttempt } from '../../../src/games/shared/quiz/engine';
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Quiz Arcade: type elements, give up and see the missed answers', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/quiz-arcade');
  await page.getByTestId('qz-lang-en').click();
  await page.getByTestId('qz-start-elements').click();
  for (const w of ['hydrogen', 'helium', 'oxygen', 'gold'])
    await page.getByTestId('qz-input').fill(w);
  await expect(page.getByTestId('qz-score')).toHaveText('4/118');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'quiz-arcade');
  await page.getByTestId('qz-giveup').click();
  await expect(page.getByTestId('qz-result')).toContainText('4/118');
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  const link = (await page.getByLabel('Result', { exact: true }).inputValue()).split('\n').at(-1)!;
  expect(link).toContain('challenge=elements');
  await page.getByTestId('qz-practice').click();
  await page.getByTestId('qz-input').fill('Neon');
  await expect(page.getByTestId('qz-score')).toHaveText('1/114');
  await expectNoHorizontalOverflow(page);
  await page.goto(link);
  await page.getByTestId('qz-challenge').click();
  await expect(page.getByTestId('qz-score')).toHaveText('0/118');
});

test('Quiz Arcade: name a polygon in the slideshow', async ({ page }) => {
  await freshStart(page, '/game/quiz-arcade?quiz=polygons');
  await expect(page.getByTestId('qz-input')).toBeVisible();
  await page.getByTestId('qz-skip').click();
  await expect(page.getByTestId('qz-score')).toHaveText('0/10');
});

for (const [index, lang] of [
  [0, 'es'],
  [1, 'en'],
] as const) {
  const deck = SCENARIOS[index]!;
  test(
    deck.id + ' seeded figures survive practice and replay without sharing solutions',
    async ({ page }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined }),
      );
      const seed = 239;
      const q = forSeed(deck, seed);
      const attempt = newAttempt(q, lang, seed);
      const slides = attempt.order.map((i) => q.items[i]!);
      const route = '/game/quiz-arcade?challenge=' + q.id + '&language=' + lang + '&order=' + seed;
      await freshStart(page, route, lang);
      const el = (id: string) => page.getByTestId('qz-' + id);
      await el('challenge').click();
      await expect(el('input')).toHaveAttribute('inputmode', 'numeric');
      await expect(el('prompt')).toHaveText(slides[0]!.hint![lang]);
      await expect(el('working')).toHaveCount(0);
      await el('input').fill(slides[0]!.display[lang]);
      await expect(el('score')).toContainText('1/8');
      await el('giveup').click();
      await expect(el('working')).toHaveCount(8);
      await expectNoHorizontalOverflow(page);
      await page
        .getByRole('button', { name: lang === 'es' ? 'Copiar reto' : 'Copy challenge' })
        .click();
      const link = await page
        .getByLabel(lang === 'es' ? 'Resultado' : 'Result', { exact: true })
        .inputValue();
      expect(link).toContain('challenge=' + q.id);
      expect(link).toContain('order=' + seed);
      expect(link).not.toContain(slides[0]!.hint![lang]);
      await el('practice').click();
      await expect(el('score')).toHaveText('0/7');
      expect(slides.slice(1).map((it) => it.hint![lang])).toContain(
        await el('prompt').textContent(),
      );
      await page.reload();
      await el('challenge').click();
      for (const slide of slides) {
        await expect(el('prompt')).toHaveText(slide.hint![lang]);
        await el('input').fill(slide.display[lang]);
      }
      await expect(el('result')).toHaveAttribute('data-status', 'won');
      await expectNoHorizontalOverflow(page);
    },
  );
}
