import { test, expect } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const game of ['rare-answer-dive', 'crowd-answer-climb']) {
  test(
    game + ' protects an unfinished Spanish game until explicit replacement',
    async ({ page }) => {
      await freshStart(page, '/game/' + game + '?deal=42', 'es');
      const el = (id: string) => page.getByTestId('sv-' + id);
      await el('unlimited').click();
      const question = await el('question').innerText();
      await el('menu-btn').click();
      await el('party').click();
      await expect(page.getByRole('dialog')).toContainText('Conservar');
      await expectNoHorizontalOverflow(page);
      await el('cancel').click();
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
