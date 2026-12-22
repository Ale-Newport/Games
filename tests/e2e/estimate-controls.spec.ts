import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

for (const locale of ['en', 'es'] as const) {
  test('Clue Ladder previews the cost of each decision in ' + locale, async ({ page }) => {
    await freshStart(page, '/game/clue-ladder?deal=6', locale);
    const el = (key: string) => page.getByTestId('cl-' + key);
    await el('topic-distances').click();
    await el('endless').click();
    await el('typed').fill('5000');
    await el('up').click();
    await expect(el('typed')).toHaveValue('');
    await expect(el('slider')).toHaveAttribute('aria-valuetext', /7[., ]?500/);
    for (const [index, cap] of [75, 55, 40, 25].entries()) {
      await el('typed').fill('5000');
      await el('guess').click();
      await expect(el('cost')).toContainText(String(cap));
      await expect(el('climb')).toHaveAccessibleDescription(
        new RegExp([100, 75, 55, 40][index] + '.*' + cap),
      );
      await expectNoHorizontalOverflow(page);
      await el('climb').click();
    }
    await el('guess').click();
    await expect(el('cost')).toHaveCount(0);
    await expect(el('answer')).toBeVisible();
  });

  test(
    'Closest Call submits the revised dial and clears it for the next player in ' + locale,
    async ({ page }) => {
      await freshStart(page, '/game/closest-call?deal=5', locale);
      const el = (key: string) => page.getByTestId('cc-' + key);
      for (const key of ['person-1', 'remove-2', 'start']) await el(key).click();
      await el('typed').fill('9e');
      await el('up').click();
      await expect(el('typed')).toHaveAttribute('aria-invalid', 'true');
      await el('slider').press('ArrowRight');
      await expect(el('typed')).toHaveValue('');
      const revised = await el('value').innerText();
      await expect(el('slider')).toHaveAttribute('aria-valuetext', revised);
      await el('submit').click();
      await expect(el('guess-0')).toHaveText(revised);
      await expect(el('typed')).toHaveValue('');
      await expectNoHorizontalOverflow(page);
    },
  );
}
