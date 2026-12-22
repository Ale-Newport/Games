import { expect, test, type Page } from '@playwright/test';
import { freshStart, waitForStored } from './helpers';

const games = {
  'graph-forecast': 'gf',
  'order-of-magnitude': 'om',
  'rough-guess': 'rg',
  'closest-call': 'cc',
  'plot-the-point': 'pp',
  'clue-ladder': 'cl',
  'one-star-landmarks': 'os',
  'fact-match': 'fm',
  'number-line': 'nl',
  'trend-draw': 'td',
  'gap-graph': 'gg',
  'equation-guess': 'eq',
} as const;
type Prefix = (typeof games)[keyof typeof games];
async function edit(page: Page, id: Prefix) {
  const el = (key: string) => page.getByTestId(id + '-' + key);
  switch (id) {
    case 'gf':
    case 'td':
      return page.getByTestId('gf-chart').press('ArrowUp');
    case 'pp':
      return el('chart').press('ArrowUp');
    case 'gg':
      return el('handle-1').press('End');
    case 'fm':
      await el('number-0').click();
      return el('slot-1').click();
    case 'nl':
      return el('play').press('End');
    case 'os':
      return el('give-up').click();
    case 'eq':
      return page.keyboard.type('1');
    case 'rg':
      return el('handle-lo').press('Home');
    case 'om':
    case 'cl':
    case 'cc':
      return el('typed').fill('192');
  }
}
for (const [game, id] of Object.entries(games)) {
  test(
    game + ' keeps the first daily edit and warns a stale tab',
    async ({ page, context, isMobile }) => {
      await freshStart(page, '/game/' + game, isMobile ? 'es' : 'en');
      const daily = id + '-daily';
      await page.getByTestId(daily).click();
      let before = '',
        after = '';
      function read(value: unknown) {
        const row = value as {
          session?: { mode?: string };
          game?: { mode?: string };
          draft?: unknown;
        };
        const run = id === 'cc' ? row?.game : row?.session;
        return run?.mode === 'daily' ? JSON.stringify([run, row.draft]) : '';
      }
      await waitForStored(page, (v) => !!(before = read(v)));
      const other = await context.newPage();
      await other.goto(page.url());
      await other.getByTestId(daily).click();
      await expect(other.getByTestId(id + '-pause')).toBeVisible();
      await edit(page, id);
      await waitForStored(page, (v) => !!(after = read(v)) && after !== before);
      await edit(other, id);
      await expect(other.getByTestId('run-conflict')).toBeVisible();
      await other.getByTestId('run-return').click();
      await expect(other.getByTestId(daily)).toBeVisible();
      await other.close();
      await waitForStored(page, (v) => read(v) === after);
    },
  );
}
