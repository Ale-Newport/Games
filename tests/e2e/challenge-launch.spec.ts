import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

for (const [id, button, prompt, pattern] of [
  ['aerial-eye', 'spot-start', 'spot-prompt', /^\?spot=1-\d+-0$/],
  ['fact-match', 'fm-challenge', 'fm-facts', /^\?match=1-\d+$/],
] as const) {
  test(
    id + ' reserves the same opening challenge for sender and recipient',
    async ({ page, context }) => {
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined }),
      );
      await freshStart(page, '/game/' + id + '?extra=private', 'es');
      await page.getByTestId('invite-copy').click();
      const url = await page.getByTestId('invite-link').inputValue();
      const parsed = new URL(url);
      expect(parsed.origin).toBe(new URL(page.url()).origin);
      expect(parsed.search).toBe('');
      expect(parsed.hash.split('?')[0]).toBe('#/game/' + id);
      expect(parsed.hash.slice(parsed.hash.indexOf('?'))).toMatch(pattern);
      await expectNoHorizontalOverflow(page);
      await page.getByTestId(button).click();
      const sender = page.getByTestId(prompt);
      await expect(sender).toBeVisible();
      const other = await context.newPage();
      await other.goto(url);
      await other.getByTestId(button).click();
      await expect(other.getByTestId(prompt)).toHaveText((await sender.textContent())!);
      await other.close();
    },
  );
}
