import { expect, test, type Page } from '@playwright/test';
import { freshStart } from './helpers';

async function panel(page: Page, name: 'Share game' | 'Rules') {
  const button = page.getByRole('button', { name, exact: true }).first();
  await button.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.clock.fastForward(90000);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(button).toBeFocused();
}

test('reading both game panels preserves a timed Year Guess answer and the remaining time', async ({
  page,
}) => {
  await page.clock.install();
  await freshStart(page, '/game/year-guess');
  const el = (id: string) => page.getByTestId('yg-' + id);
  await el('timed').click();
  await el('typed').fill('1812');
  await page.clock.fastForward(8000);
  await panel(page, 'Rules');
  await panel(page, 'Share game');
  await expect(el('typed')).toHaveValue('1812');
  await expect(el('reveal')).toHaveCount(0);
  await page.clock.fastForward(13000);
  await expect(el('timeout')).toContainText('1812');
});

test('an unfinished quiz is not charged for a modal or a hidden page', async ({ page }) => {
  await page.clock.install();
  await freshStart(page, '/game/quiz-arcade');
  const el = (id: string) => page.getByTestId('qz-' + id);
  await el('start-elements').click();
  await el('input').fill('gold');
  await el('input').fill('hydro');
  await page.getByRole('button', { name: 'Share game' }).click();
  const clock = el('clock');
  const left = await clock.textContent();
  const hidden = (value: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, value);
  await hidden(true);
  await page.clock.fastForward(80000);
  await hidden(false);
  await page.clock.fastForward(30000);
  expect(await clock.textContent()).toBe(left);
  await page.keyboard.press('Escape');
  await expect(el('input')).toHaveValue('hydro');
  await page.clock.fastForward(2100);
  await expect(clock).not.toHaveText(left!);
});

test('a shared screen covers the drawing until deliberate resume', async ({ page }) => {
  await page.clock.install();
  await freshStart(page, '/game/doodle-recognizer?deal=4');
  await page.getByTestId('dr-start').click();
  await page.getByTestId('dr-go').click();
  await panel(page, 'Share game');
  await expect(page.getByTestId('dr-pad')).toHaveCount(0);
  await expect(page.getByTestId('turn-resume')).toBeVisible();
  await page.getByTestId('turn-resume').click();
  await expect(page.getByTestId('dr-pad')).toBeVisible();
  await page.clock.fastForward(21000);
  await expect(page.getByTestId('dr-skip')).toBeDisabled();
});

for (const [game, id] of [
  ['disc-soccer', 'ds'],
  ['stack-duel', 'sd'],
  ['snake-arena', 'sa'],
  ['cell-arena', 'ca'],
  ['painted-night-ride', 'nr'],
  ['blocky-arena-fps', 'fps'],
] as const) {
  test(
    game + ' lets keyboard players read rules mid-match and explicitly resume',
    async ({ page, isMobile }) => {
      await freshStart(page, '/game/' + game + '?deal=3');
      const el = (key: string) => page.getByTestId(id + '-' + key);
      await el('start').click();
      if (id === 'fps' && !isMobile) await el('engage').click();
      const rules = page.getByRole('button', { name: 'Rules', exact: true }).first();
      await rules.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(rules).toBeFocused();
      await expect(el('overlay')).toBeVisible();
      await el(id === 'nr' || id === 'fps' ? 'resume-run' : 'pause').press('Enter');
      await expect(el('overlay')).toHaveCount(0);
    },
  );
}

for (const game of ['crowd-answer-climb', 'rare-answer-dive']) {
  test(game + ' keeps the active answer while the rules are open', async ({ page }) => {
    await page.clock.install();
    await freshStart(page, '/game/' + game + '?deal=42');
    const el = (id: string) => page.getByTestId('sv-' + id);
    await el('unlimited').click();
    await page.clock.fastForward(3400);
    await el('input').fill('draft');
    await panel(page, 'Rules');
    await expect(el('input')).toHaveValue('draft');
    await page.clock.fastForward(30000);
    await expect(el('timeout')).toBeVisible();
  });
}
