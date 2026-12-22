import { test, expect } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

test('consent, direct share with no launch parameters, guide and deletion', async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/profile');
  const counts = () => page.evaluate(() => localStorage.getItem('aal.activity.v1'));
  expect(await counts()).toBeNull();
  await page.getByText('Optional local activity').click();
  await page.getByLabel('Enable counters').check();
  await page.goto('./#/game/chess960?deal=12345');
  await page.getByRole('button', { name: 'Share game' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Copy', exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText('Select and copy the message.');
  await expect(dialog.getByLabel('Message to share')).toHaveValue(/#\/game\/chess960$/);
  expect(await counts()).toContain('shareClick');
  expect(await counts()).not.toContain('12345');
  await dialog.getByRole('link', { name: 'Guide and related games' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chess');
  await expect(page.locator('article')).toHaveCount(6);
  await page.getByText('Español').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expectNoHorizontalOverflow(page);
  await page.locator('a[href$="/game/chess960"]').click();
  await expect(page).toHaveURL(/#\/game\/chess960$/);
  // A static guide starts a new document and cold-loads the game bundle.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chess960', {
    timeout: 15000,
  });
  await expect(
    page
      .getByTestId('game-stage')
      .locator(':scope > div:not([aria-busy]):not([role="alert"])')
      .first(),
  ).toBeVisible({ timeout: 15000 });
  await page.goto('./#/profile');
  await page.getByText('Optional local activity').click();
  await page.getByLabel('Enable counters').uncheck();
  expect(await counts()).toBeNull();
});

test('shared text matches the preview and the score is opt-in each time', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('test-copy', value) },
    });
  });
  await freshStart(
    page,
    '/game/higher-lower?arena=1&deal=37&opt_category=density&private=yes',
    isMobile ? 'es' : 'en',
  );
  const el = (id: string) => page.getByTestId('hl-' + id);
  await el('start').click();
  await el('lower').click();
  await el('lower').click();
  await expect(el('final')).toHaveText('1');
  const open = page.getByRole('button', {
    name: isMobile ? 'Compartir juego' : 'Share game',
    exact: true,
  });
  await open.click();
  const dialog = page.getByRole('dialog');
  const message = dialog.getByRole('textbox');
  const toggle = dialog.getByRole('checkbox');
  const copy = dialog.getByRole('button', { name: isMobile ? 'Copiar' : 'Copy', exact: true });
  const plain = await message.inputValue();
  const score = isMobile ? 'Racha · 1' : 'Streak · 1';
  await expect(toggle).not.toBeChecked();
  expect(plain).not.toContain(score);
  expect(plain).not.toContain('private');
  expect(plain).toMatch(/#\/game\/higher-lower$/);
  for (const on of [true, false]) {
    await toggle.setChecked(on);
    const text = await message.inputValue();
    expect(text.includes(score)).toBe(on);
    expect(text.includes('opt_category')).toBe(false);
    await copy.click();
    await expect(dialog.getByRole('status')).toHaveText(
      isMobile ? 'Mensaje copiado' : 'Message copied',
    );
    expect(await page.evaluate(() => sessionStorage.getItem('test-copy'))).toBe(text);
  }
  await toggle.check();
  await page.keyboard.press('Escape');
  await open.click();
  await expect(toggle).not.toBeChecked();
  await expect(message).toHaveValue(plain);
  await expectNoHorizontalOverflow(page);
});
