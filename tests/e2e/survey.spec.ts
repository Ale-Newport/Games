import { test, expect } from '@playwright/test';
import { ALL_SHEETS } from '../../src/games/shared/survey/engine';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const game of ['rare-answer-dive', 'crowd-answer-climb']) {
  test(game + ' shared party, private summary and rematch', async ({ page }, info) => {
    test.setTimeout(120000);
    await page.clock.install();
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined }),
    );
    const code = 'v1-es-2-0-1-2-3-4-5-6';
    await freshStart(page, '/game/' + game + '?set=' + code, 'es');
    const el = (id: string) => page.getByTestId('sv-' + id);
    await el('invite').click();
    for (const sheet of ALL_SHEETS.slice(0, 7)) {
      for (const band of ['a', 'f']) {
        await el('ready').click();
        await expect(el('question')).toHaveText(sheet.q.es);
        await page.clock.fastForward(3400);
        await el('input').fill(sheet.entries.find((e) => e.band === band)!.name.es);
        await el('input').press('Enter');
        await el('next').click();
      }
    }
    await expect(el('winner')).toBeVisible();
    // Let the achievement notices clear so the two scores are visible.
    await page.clock.fastForward(5000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: 'test-results/screenshots/' + game + '-party-' + info.project.name + '.png',
    });
    await el('share').getByRole('button', { name: 'Copiar reto' }).click();
    const text = await page.getByLabel('Resultado', { exact: true }).inputValue();
    expect(text).toContain('700/700');
    expect(text).toContain('?set=' + code);
    expect(text).not.toContain('águila');
    await expectNoHorizontalOverflow(page);
    await el('again').click();
    await el('ready').click();
    expect(ALL_SHEETS.slice(0, 7).map((s) => s.q.es)).not.toContain(
      await el('question').textContent(),
    );
  });
}
