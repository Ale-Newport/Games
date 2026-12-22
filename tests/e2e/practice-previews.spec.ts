import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

// Reproducible, answer-free practice cards. Use a new browser context per
// example so recent subjects, profile names and old guesses never enter a card.
for (const [game, id, params, actions, ready] of [
  ['higher-lower', 'hl', 'deal=2', ['mode-population', 'start'], 'higher'],
  [
    'syllable-bomb',
    'sb',
    'arena=1&deal=31&opt_table=v1-local-3&opt_level=easy&opt_words=en',
    ['start', 'ready'],
    'prompt',
  ],
  [
    'doodle-recognizer',
    'dr',
    'arena=1&deal=51&opt_deck=animals-1&opt_pace=practice',
    ['start', 'go'],
    'pad',
  ],
  ['scale-shift', 'scale', 'trio=v2-896-3385-4803', [], 'resources'],
  ['graph-forecast', 'gf', 'deal=84', ['endless'], 'submit'],
  ['trend-draw', 'td', 'deal=53', ['endless'], 'submit'],
  ['number-line', 'nl', 'deal=12', ['endless'], 'lock'],
  ['gap-graph', 'gg', 'deal=71', ['endless'], 'lock'],
  ['equation-guess', 'eq', 'deal=34', ['endless'], 'keypad'],
  ['closest-call', 'cc', 'deal=31', ['start'], 'slider'],
  ['price-check', 'pc', 'launch=c1-37-0', ['cameras'], 'lock'],
  ['plot-the-point', 'pp', 'deal=84', ['diff-easy', 'endless'], 'chart'],
  ['order-of-magnitude', 'om', 'deal=74', ['diff-easy', 'endless'], 'guess'],
  ['rough-guess', 'rg', 'deal=625', ['diff-easy', 'endless'], 'lock'],
  ['word-groups', 'wg2', 'board=en-17', ['invite'], 'submit'],
  ['theme-strands', 'ts', 'board=en-9', ['invite'], 'count'],
  ['country-shape', 'cs', 'deal=9', ['random'], 'input'],
  ['flag-reveal', 'fr', 'deal=12', ['random'], 'flag'],
  ['year-guess', 'yg', 'deal=786', ['topic-science', 'endless'], 'lock'],
  ['size-sense', 'ss', 'deal=563', ['diff-hard', 'topic-structures', 'endless'], 'lock'],
  ['fact-match', 'fm', 'match=1-37', ['challenge'], 'number-0'],
  ['clue-ladder', 'cl', 'deal=6', ['topic-distances', 'endless'], 'guess'],
] as const) {
  test(game + ' opens a clean practice card without a reveal', async ({ page, isMobile }, info) => {
    const language = isMobile ? 'es' : 'en';
    const query =
      isMobile && id === 'wg2'
        ? 'board=es-37'
        : params
            .replace('board=en-', 'board=' + language + '-')
            .replace('opt_words=en', 'opt_words=' + language);
    await freshStart(page, '/game/' + game + '?' + query, language);
    const el = (k: string) => page.getByTestId((id === 'scale' ? 'ss' : id) + '-' + k);
    if (id === 'scale')
      await page
        .getByRole('button', {
          name: isMobile ? 'Jugar al reto compartido' : 'Play shared challenge',
          exact: true,
        })
        .click();

    if (id === 'cc') await el('name-0').fill('Sol');
    for (const action of actions) await el(action).click();
    await expect(el(ready)).toBeVisible();
    if (id === 'ts') await expect(el('play')).toHaveAttribute('data-ready', 'true');
    if (id === 'cs')
      await expect(page.getByTestId('silhouette')).toHaveAttribute('data-ready', 'true');
    if (id === 'fr') {
      await el('flag').evaluate((node: HTMLImageElement) => node.decode());
      await el('input').fill('Mongolia');
      await el('input').press('Enter');
      await expect(el('row-0')).toContainText(isMobile ? '3394 km' : '3,394 km');
      await expect(page.locator('[data-open="true"]')).toHaveCount(1);
    }
    if (id === 'ts')
      await expect(el('play')).toContainText(isMobile ? 'Tema del tablero' : 'Board theme');
    await expect(el('reveal')).toHaveCount(0);
    // For PC and OM, 'answer' is the player's input panel.
    const solution = id === 'pc' ? 'price' : id === 'om' ? 'answer-value' : 'answer';
    await expect(el(solution)).toHaveCount(0);
    if (id === 'pc') {
      await expect(el('name')).toContainText('X-E5');
      await expect(el('play')).not.toContainText(/1[., ]?699/);
    }
    if (id === 'hl')
      await el('play')
        .locator('img')
        .evaluateAll(async (images) =>
          Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
        );
    if (id === 'sb') {
      await expect(el('input')).toHaveAttribute('lang', language);
      await expect(el('input')).toHaveValue('');
    }
    if (id === 'dr') await expect(el('pad')).toHaveAttribute('data-strokes', '0');
    if (id === 'scale') await expect(page.locator('#estimate')).toHaveValue('');
    const card = id === 'scale' ? el('subject').locator('..') : el('play');
    await expect(card).not.toContainText(/\b(?:NaN|undefined|Infinity)\b/);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await expectNoHorizontalOverflow(page);
    // Grow only the capture height, preserving the tested layout width.
    // A tall stage can otherwise scroll under the sticky site navigation.
    const height = await card.evaluate((e) => e.scrollHeight);
    await page.setViewportSize({ width: page.viewportSize()!.width, height: height + 420 });
    await card.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect
      .poll(() =>
        card.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 10));
        }),
      )
      .toBe(true);
    if (id === 'dr') {
      // Begin the duck's outline on the real pad, leaving the beak unfinished.
      const box = (await el('pad').boundingBox())!;
      const outline = [
        [28, 44],
        [25, 41],
        [23, 36],
        [23, 30],
        [25, 25],
        [30, 22],
        [36, 21],
        [42, 23],
        [46, 27],
        [47, 32],
        [46, 38],
        [43, 43],
        [49, 45],
        [57, 46],
        [67, 46],
        [76, 43],
        [83, 39],
        [81, 49],
        [78, 57],
        [73, 64],
        [65, 69],
        [55, 72],
        [45, 72],
        [36, 70],
        [28, 66],
        [23, 61],
        [21, 56],
        [22, 51],
        [25, 48],
        [28, 46],
      ] as const;
      for (const [index, [x, y]] of outline.entries()) {
        await page.mouse.move(box.x + (box.width * x) / 100, box.y + (box.height * y) / 100);
        if (!index) await page.mouse.down();
      }
      await page.mouse.up();
      await expect(el('pad')).toHaveAttribute('data-strokes', '1');
      await expect(el('speech')).not.toHaveText('…');
      await expect(el('undo')).toBeEnabled();
    }
    await card.screenshot({
      path: info.outputPath(game + '-' + language + '.png'),
      animations: 'disabled',
      scale: 'css',
    });
  });
}

test('Spanish timeline labels clear the marker and each other on a narrow phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await freshStart(page, '/game/year-guess?deal=786', 'es');
  await page.getByTestId('yg-endless').click();
  const slider = page.getByTestId('yg-slider');
  const chart = slider.locator('..').locator('svg').first();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const check = async () => {
    await expect
      .poll(() =>
        chart.evaluate((svg) => {
          const rect = svg.getBoundingClientRect();
          const labels = Array.from(svg.querySelectorAll('text'), (node) =>
            node.getBoundingClientRect(),
          );
          const stem = svg.querySelector('g:has(circle) line')!.getBoundingClientRect();
          return labels.every(
            (a, i) =>
              a.left >= rect.left &&
              a.right <= rect.right &&
              [...labels.slice(i + 1), stem].every(
                (b) =>
                  a.right + 4 <= b.left ||
                  b.right + 4 <= a.left ||
                  a.bottom + 3 <= b.top ||
                  b.bottom + 3 <= a.top,
              ),
          );
        }),
      )
      .toBe(true);
  };
  await check();
  await slider.press('Home');
  await check();
  await slider.press('End');
  await check();
  await expectNoHorizontalOverflow(page);
});
