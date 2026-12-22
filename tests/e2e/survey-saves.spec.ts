import { test, expect } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow, waitForStored } from './helpers';

for (const game of ['rare-answer-dive', 'crowd-answer-climb']) {
  test(
    game + ' protects an unfinished Spanish game until explicit replacement',
    async ({ page }) => {
      await freshStart(page, '/game/' + game + '?deal=42', 'es');
      const el = (id: string) => page.getByTestId('sv-' + id);
      await el('unlimited').click();
      const question = await el('question').innerText();
      await el('menu-btn').click();
      await el('party').press('Enter');
      const dialog = page.getByRole('dialog', { name: '¿Conservar la partida pendiente?' });
      await expect(dialog).toBeVisible();
      const label = await dialog.getAttribute('aria-labelledby');
      expect(await page.locator('[id="' + label + '"]').count()).toBe(1);
      await expect(dialog.getByRole('button').first()).toBeFocused();
      await expectNoHorizontalOverflow(page);
      await page.keyboard.press('Escape');
      await expect(el('party')).toBeFocused();
      await el('party').press('Enter');
      await el('cancel').click();
      await expect(el('party')).toBeFocused();
      await el('party').click();
      await el('practice').click();
      await expect(el('pass')).toBeVisible();
      await page.reload();
      await el('resume').click();
      await expect(el('question')).toHaveText(question, { useInnerText: true });
      await el('menu-btn').click();
      await el('party').click();
      await el('replace').click();
      await expect(el('pass')).toBeVisible();
      await page.reload();
      await el('resume').click();
      await expect(el('pass')).toBeVisible();
    },
  );
}

for (const game of ['rare-answer-dive', 'crowd-answer-climb']) {
  test(
    game + ' restores a live Spanish draft and the remaining answer time after a reload',
    async ({ page }) => {
      await page.clock.install();
      await freshStart(page, '/game/' + game + '?deal=42', 'es');
      const el = (id: string) => page.getByTestId('sv-' + id);
      await el('unlimited').click();
      const question = await el('question').innerText();
      await page.clock.fastForward(3400);
      await expect(el('input')).toBeEnabled();
      await page.clock.fastForward(9500);
      await el('input').fill('árbol');
      await waitForStored(
        page,
        (v) => !!v && typeof v === 'object' && 'draft' in v && v.draft === 'árbol',
      );
      await page.reload();
      await el('resume').click();
      await expect(el('question')).toHaveText(question, { useInnerText: true });
      await expect(el('input')).toHaveValue('árbol');
      await expect(el('input')).toBeEnabled();
      await page.clock.fastForward(16500);
      await expect(el('timeout')).toBeVisible();
      await el('next').click();
      await expect(el('input')).toHaveValue('');
    },
  );
}

for (const game of ['rare-answer-dive', 'crowd-answer-climb']) {
  test(
    game + ' keeps the newer party if another tab confirms an old replacement dialog',
    async ({ page, context }) => {
      await freshStart(page, '/game/' + game + '?deal=42', 'es');
      const el = (id: string) => page.getByTestId('sv-' + id);
      await el('unlimited').click();
      await el('menu-btn').click();
      await el('daily').click();
      await expect(el('replace')).toBeVisible();
      await waitForStored(
        page,
        (v) => !!v && typeof v === 'object' && 'kind' in v && v.kind === 'unlimited',
      );
      const tab = await context.newPage();
      await tab.goto(page.url());
      await tab.getByTestId('sv-party').click();
      await tab.getByTestId('sv-replace').click();
      await expect(tab.getByTestId('sv-pass')).toBeVisible();
      await tab.close();
      await el('replace').click();
      await expect(el('changed')).toContainText('ha cambiado');
      await el('resume').click();
      await expect(el('pass')).toBeVisible();
    },
  );
}
