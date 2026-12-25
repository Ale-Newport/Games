import { expect, test, type Page } from '@playwright/test';
import { ROUTES } from '../../../src/games/trapdoor-theatre/routes';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

/** The keys behind each letter of a route. */
const KEYS: Record<string, string[]> = {
  '.': [],
  l: ['ArrowLeft'],
  r: ['ArrowRight'],
  J: ['ArrowUp'],
  L: ['ArrowLeft', 'ArrowUp'],
  R: ['ArrowRight', 'ArrowUp'],
};

const breaks = (page: Page) => page.getByTestId('td-hud-breaks');

test('Trapdoor Theatre: the first scene breaks a careless owl, then rings', async ({ page }) => {
  await page.clock.install();
  await freshStart(page, '/game/trapdoor-theatre');
  await expect(page.getByTestId('td-scene-108')).toBeDisabled();
  await page.getByTestId('td-start').click();
  await page.getByTestId('td-act-go').click();
  await page.keyboard.down('ArrowRight');
  await expect(breaks(page)).toHaveText('1', { timeout: 10_000 });
  await page.keyboard.up('ArrowRight');
  await page.getByTestId('td-hint').click();
  await expect(page.getByTestId('td-hint-text')).toContainText('Jump early');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'trapdoor-theatre');

  // Now follow the proven route. The page's clock is stepped, so a slow machine drops no key.
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  await page.getByTestId('td-retry').click();
  let held: string[] = [];
  for (const code of `${ROUTES[0]!}..........`) {
    const want = KEYS[code]!;
    for (const key of held) if (!want.includes(key)) await page.keyboard.up(key);
    for (const key of want) if (!held.includes(key)) await page.keyboard.down(key);
    held = want;
    await page.clock.runFor(100);
  }
  await expect(page.getByTestId('td-hud-scene')).toHaveText('2/108');
  await page.clock.resume();
  await page.getByTestId('td-to-menu').click();
  await expect(page.getByTestId('td-scene-2')).toBeEnabled();
  await expect(page.getByTestId('td-totals')).toContainText('1 of 108');

  // What was cleared is still there after a reload.
  await page.reload();
  await expect(page.getByTestId('td-totals')).toContainText('1 of 108');
  await expect(page.getByTestId('td-scene-2')).toBeEnabled();
});

test('Trapdoor Theatre: a link opens a scene, and the programme fits in Spanish', async ({
  page,
}) => {
  await freshStart(page, '/game/trapdoor-theatre?scene=1', 'es');
  await page.getByTestId('td-act-go').click();
  await expect(page.getByTestId('td-name')).toHaveText('Noche de estreno');
  // The status line keeps clear of the frame.
  const stage = (await page.getByTestId('td-canvas').boundingBox())!;
  for (const value of await page.getByTestId('td-hud').locator('> span').all()) {
    const box = (await value.boundingBox())!;
    expect(box.x - stage.x).toBeGreaterThanOrEqual(8);
    expect(stage.x + stage.width - box.x - box.width).toBeGreaterThanOrEqual(8);
  }
  await page.getByTestId('td-to-menu').click();
  await expect(page.getByTestId('td-menu')).toContainText('El teatro de las trampillas');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'trapdoor-theatre-programme');
});

test('Trapdoor Theatre: watch the AI read the script', async ({ page }) => {
  await freshStart(page, '/game/trapdoor-theatre?mode=watch');
  await expect(page.getByTestId('td-hud-scene')).toHaveText('4/108', { timeout: 40_000 });
  await expect(breaks(page)).toHaveText('0');
});
