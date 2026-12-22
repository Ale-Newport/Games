import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow } from './helpers';

for (const game of [
  'doodle-recognizer',
  'scale-shift',
  'syllable-bomb',
  'higher-lower',
  'graph-forecast',
  'trend-draw',
  'gap-graph',
  'number-line',
  'closest-call',
  'equation-guess',
  'price-check',
  'plot-the-point',
  'rough-guess',
  'order-of-magnitude',
  'year-guess',
  'size-sense',
  'fact-match',
  'clue-ladder',
  'word-groups',
  'theme-strands',
  'country-shape',
  'flag-reveal',
]) {
  test(
    game + ' has a localized, keyboard-accessible preview and a direct play link',
    async ({ page, isMobile }) => {
      const locale = isMobile ? 'es' : 'en';
      await page.goto('./guide/' + game + '/' + (isMobile ? 'es/' : ''));
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const summary = page.locator('details summary');
      await expect(summary).toHaveText(
        isMobile ? 'Ver una ronda de práctica' : 'See a practice round',
      );
      const img = page.locator('details img');
      await expect(img).toBeHidden();
      await summary.press('Enter');
      await expect(img).toBeVisible();
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((node) => (node as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(300);
      const alt = await img.getAttribute('alt');
      await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', alt!);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        'https://ale-newport.github.io/Games/guide/' +
          game +
          '/' +
          (isMobile ? 'es/' : '') +
          'round.png',
      );
      await expectNoHorizontalOverflow(page);
      await summary.press('Enter');
      await expect(img).toBeHidden();
      await page.locator('a.play').click();
      await expect(page).toHaveURL(new RegExp('#/game/' + game + '$'));
      await expect(page.getByTestId('game-stage')).toBeVisible({ timeout: 15000 });
    },
  );
}
