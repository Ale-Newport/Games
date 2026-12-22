import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Blocky Arena: start a match, move and fire', async ({ page, isMobile }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/blocky-arena-fps?deal=3');
  await page.getByTestId('fps-bots-3').click();
  await page.getByTestId('fps-level-easy').click();
  await page.getByTestId('fps-start').click();
  await expect(page.getByTestId('fps-canvas')).toBeVisible();
  if (isMobile) {
    const fire = page.getByTestId('fps-fire');
    await fire.dispatchEvent('pointerdown');
    await page.waitForTimeout(400);
    await fire.dispatchEvent('pointerup');
  } else {
    await page.getByTestId('fps-engage').click();
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyW');
    const box = (await page.getByTestId('fps-canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(400);
    await page.mouse.up();
  }
  await expect
    .poll(async () => Number(await page.getByTestId('fps-ammo').textContent()))
    .toBeLessThan(30);
  await expect(page.getByTestId('fps-play')).not.toContainText('WebGL');
  await page.waitForTimeout(300);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'blocky-arena-fps');
});

test('Blocky Arena: watch the AI play', async ({ page }) => {
  await freshStart(page, '/game/blocky-arena-fps?mode=watch&deal=5');
  await expect(page.getByTestId('fps-canvas')).toBeVisible();
  const time = page.getByTestId('fps-time');
  const first = await time.textContent();
  await expect.poll(() => time.textContent(), { timeout: 10_000 }).not.toBe(first);
});

test('Tab reaches match controls and the scoreboard works without pointer lock', async ({
  page,
  isMobile,
  browserName,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', { value: undefined }),
  );
  await freshStart(page, '/game/blocky-arena-fps?deal=3', 'es');
  const el = (id: string) => page.getByTestId('fps-' + id);
  await el('start').click();
  if (!isMobile) await el('engage').click();
  await page.keyboard.down('v');
  await expect(el('scores')).toBeVisible();
  await page.keyboard.up('v');
  await expect(el('scores')).toHaveCount(0);
  await el('pause').focus();
  // WebKit uses Option+Tab for full keyboard access to buttons.
  const tabKey = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tabKey);
  const toggle = el('score-toggle');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName('Marcador');
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(el('scores')).toBeVisible();
  await toggle.click();
  await expect(el('scores')).toHaveCount(0);
  await toggle.focus();
  await page.keyboard.press('Shift+' + tabKey);
  await expect(el('pause')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(el('resume-run')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
