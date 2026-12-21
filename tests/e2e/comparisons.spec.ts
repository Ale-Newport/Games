import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from './helpers';

for (const [game, prefix, key, first, second] of [
  ['year-guess', 'yg', '1110001000', 'El libro negro del comunismo', 'Tratado de Svalbard'],
  ['size-sense', 'ss', '1001001001', 'Pont Royal', 'Chongqing World Financial Center'],
] as const) {
  test(
    game + ' replays Spanish comparison sets across a reload without spoilers or save writes',
    async ({ page }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined }),
      );
      await freshStart(page, '/game/' + game + '?compare=1-37-0&extra=private', 'es');
      const el = (id: string) => page.getByTestId('compare-' + id);
      await page.getByTestId(prefix + '-daily').click();
      const field = page.getByTestId(prefix + (prefix === 'yg' ? '-typed' : '-slider'));
      await field.fill('561');
      await page.getByTestId(prefix + '-pause').click();
      await expect(el('start')).toContainText('compartidos');
      await el('start').click();
      await expect(el('0')).toContainText(first);
      await expect(el('play').getByRole('link')).toHaveCount(0);
      for (const [index, answer] of [...key].entries()) {
        const button = el(answer);
        if (index === 0) await button.press('Enter');
        else await button.click();
        await expect(el('feedback')).toContainText('¡Correcto!');
        await expect(el('0')).toBeDisabled();
        await expect(el('play').getByRole('link')).toHaveCount(2);
        if (index === 0) await screenshot(page, game + '-comparison');
        await expectNoHorizontalOverflow(page);
        await el('next').click();
      }
      await expect(el('total')).toHaveText('10 / 10');
      await page.getByRole('button', { name: 'Copiar reto' }).click();
      const result = await page.getByLabel('Resultado', { exact: true }).inputValue();
      expect(result).toContain('?compare=1-37-0');
      expect(result).not.toContain('private');
      expect(result).not.toContain(first);
      await el('again').click();
      await expect(el('0')).toContainText(second);
      await el('menu').click();
      await page.reload();
      await el('start').click();
      await expect(el('0')).toContainText(first);
      await el('menu').click();
      await page.getByTestId(prefix + '-resume').click();
      await expect(field).toHaveValue('561');
    },
  );
}
