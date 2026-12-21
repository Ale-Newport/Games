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

test('expanded Spanish invitations resolve the new IDs without overwriting an active run', async ({
  page,
}) => {
  await freshStart(page, '/game/rare-answer-dive?deal=42', 'es');
  const el = (id: string) => page.getByTestId('sv-' + id);
  await el('unlimited').click();
  const saved = await el('question').innerText();
  await el('menu-btn').click();
  await expect(el('resume')).toBeVisible();
  await page.goto('./#/game/rare-answer-dive?set=v2-es-1-50-41-42-43-44-45-46');
  await el('invite').click();
  await expect(el('question')).toHaveText('Nombra algo que se use para jugar a un juego de mesa');
  await el('menu-btn').click();
  await el('resume').click();
  await expect(el('question')).toHaveText(saved, { useInnerText: true });
});

test('multiple achievements leave the score and phone controls clear', async ({ page }, info) => {
  await page.clock.install();
  await freshStart(page, '/game/rare-answer-dive?deal=42');
  const el = (id: string) => page.getByTestId('sv-' + id);
  await el('unlimited').click();
  for (let i = 0; i < 7; i++) {
    await page.clock.fastForward(3400);
    const name = await el('question').textContent();
    const sheet = ALL_SHEETS.find((s) => s.q.en === name)!;
    await el('input').fill(sheet.entries.find((e) => e.band === 'f')!.name.en);
    await el('input').press('Enter');
    await el('next').click();
  }
  const toast = page.getByTestId('notice');
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText('+4');
  await expect(el('total')).toBeVisible();
  if (info.project.name === 'mobile') {
    const header = await page.getByRole('banner').boundingBox();
    const box = await toast.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(header!.y + header!.height);
  }
  await toast.click();
  await expect(toast).toContainText('+3');
  await expectNoHorizontalOverflow(page);
});
