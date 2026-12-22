import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Word Groups: find a group and see one away', async ({ page }) => {
  await freshStart(page, '/game/word-groups');
  await page.getByTestId('wg2-lang-en').click();
  await page.getByTestId('wg2-pick-en-3').click();
  for (const w of ['JUNO', 'CUPID', 'VULCAN', 'BACCHUS'])
    await page.getByTestId(`wg2-tile-${w}`).click();
  await page.getByTestId('wg2-submit').click();
  await expect(page.getByTestId('wg2-bar-2')).toContainText('Roman gods');
  for (const w of ['MARS', 'VENUS', 'SATURN', 'IRON'])
    await page.getByTestId(`wg2-tile-${w}`).click();
  await page.getByTestId('wg2-submit').click();
  await expect(page.getByTestId('wg2-toast')).toContainText('One away');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'word-groups');
});

test('Word Groups: shared board, perfect solve and fresh puzzle', async ({ page }) => {
  await freshStart(page, '/game/word-groups?board=en-17');
  await page.getByTestId('wg2-invite').click();
  for (const group of [
    'SADDLE PEDAL CHAIN SPOKE',
    'MILK DARK WHITE RUBY',
    'CODE JOKE EGG SAFE',
    'MOON TRAFFIC FLASH SPOT',
  ]) {
    for (const w of group.split(' ')) await page.getByTestId('wg2-tile-' + w).click();
    await page.getByTestId('wg2-submit').click();
  }
  await expect(page.getByTestId('wg2-result')).toHaveAttribute('data-status', 'won');
  await expect(page.getByTestId('wg2-share')).toBeVisible();
  await page.getByTestId('wg2-next').click();
  await expect(page.getByTestId('wg2-tile-BANANA')).toBeVisible();
});

for (const [id, words, explanation] of [
  ['en-56', ['COKE', 'CARE', 'CASE', 'CAVE'], 'one letter in CAKE'],
  ['es-56', ['MAR', 'LADO', 'MORAL', 'VENTURA'], 'AMAR, ALADO, AMORAL y AVENTURA'],
  ['en-37', ['BRAT', 'BOWL', 'SCAT', 'FEEL'], 'RAT, OWL, CAT and EEL'],
  ['es-37', ['ZAPATO', 'REGATO', 'REPOLLO', 'FAMOSO'], 'PATO, GATO, POLLO y OSO'],
  ['en-36', ['SOAK', 'SPINE', 'CASH', 'HELM'], 'OAK, PINE, ASH and ELM'],
  ['es-32', ['TRIBUNO', 'DEDOS', 'ESTRÉS', 'BIZCOCHO'], 'UNO, DOS, TRES y OCHO'],
] as const) {
  test('the tricky link in ' + id + ' is explained only after solving it', async ({ page }) => {
    await freshStart(page, '/game/word-groups?board=' + id, id.startsWith('es') ? 'es' : 'en');
    await page.getByTestId('wg2-invite').click();
    await expect(page.getByText(explanation, { exact: false })).toHaveCount(0);
    for (const word of words) await page.getByTestId('wg2-tile-' + word).click();
    await page.getByTestId('wg2-submit').click();
    await expect(page.getByTestId('wg2-explanation-3')).toContainText(explanation);
    await expectNoHorizontalOverflow(page);
    await screenshot(page, 'word-groups-' + id);
  });
}

test('both language drafts survive a reload and opening a third puzzle', async ({ page }) => {
  await freshStart(page, '/game/word-groups');
  const el = (id: string) => page.getByTestId('wg2-' + id);
  await el('pick-en-1').click();
  await el('tile-BANANA').click();
  await el('menu-btn').click();
  await el('lang-es').click();
  await el('pick-es-32').click();
  await el('tile-DEDOS').click();
  await el('menu-btn').click();
  await expect(el('pick-es-32')).toHaveAttribute('data-paused', 'true');
  await page.reload();
  await el('pick-en-10').click();
  await el('menu-btn').click();
  await el('pick-en-1').click();
  await expect(el('tile-BANANA')).toHaveAttribute('aria-pressed', 'true');
  await el('menu-btn').click();
  await el('lang-es').click();
  await el('pick-es-32').click();
  await expect(el('tile-DEDOS')).toHaveAttribute('aria-pressed', 'true');
  await expectNoHorizontalOverflow(page);
});

test('keyboard focus moves with the cursor and activates the chosen control', async ({ page }) => {
  await freshStart(page, '/game/word-groups');
  const el = (id: string) => page.getByTestId('wg2-' + id);
  await el('pick-en-1').click();
  const tiles = el('grid').getByRole('button');
  await tiles.nth(5).focus();
  await page.keyboard.press('ArrowDown');
  await expect(tiles.nth(9)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tiles.nth(9)).toHaveAttribute('aria-pressed', 'true');
  await el('deselect').press('Space');
  await expect(tiles.nth(9)).toHaveAttribute('aria-pressed', 'false');
  await el('menu-btn').press('Enter');
  await expect(el('resume')).toBeVisible();
});

test('Watch pauses the selected tiles when the page is hidden', async ({ page }) => {
  await page.clock.install();
  await freshStart(page, '/game/word-groups');
  const el = (id: string) => page.getByTestId('wg2-' + id);
  await el('watch').click();
  const selected = el('grid').locator('[aria-pressed=true]');
  await expect(selected.first()).toBeVisible({ timeout: 20000 });
  const hide = async (value: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, value);
  await hide(true);
  const count = await selected.count();
  await page.clock.runFor(4500);
  await expect(selected).toHaveCount(count);
  await hide(false);
  await expect.poll(() => selected.count()).not.toBe(count);
  await el('menu-btn').click();
  await expect(el('resume')).toHaveCount(0);
});
