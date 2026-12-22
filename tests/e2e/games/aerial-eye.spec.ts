import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Aerial Eye: a full daily, zooming out on misses, with the photo credit and map', async ({
  page,
}) => {
  test.setTimeout(120_000);
  // The River Dee panorama (380 × 106) starts this daily. The first two options miss.
  await page.clock.setFixedTime(new Date(2027, 1, 3, 12));
  await freshStart(page, '/game/aerial-eye');
  await page.getByTestId('ae-daily').click();
  await expect(page.getByTestId('ae-photo')).toBeVisible({ timeout: 15_000 });
  await expectNoHorizontalOverflow(page);
  const photo = page.getByTestId('ae-photo');
  await expect(photo).toHaveCSS('object-fit', 'cover');
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]))
    .toEqual([380, 106]);
  await screenshot(page, 'aerial-eye-start');
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByTestId('ae-round')).toHaveText(`Photo ${round} / 5`);
    await expect(page.getByTestId('ae-photo')).toHaveAttribute('data-zoom', '2.2');
    // Pick options in order until the round ends (at most three picks).
    for (let i = 0; i < 6; i++) {
      if (await page.getByTestId('ae-reveal').isVisible()) break;
      const option = page.getByTestId(`ae-option-${i}`);
      if (await option.isDisabled()) continue;
      await option.click();
      if (i === 1 && round === 1) {
        await expect(page.getByTestId('ae-reveal')).toHaveCount(0);
        await expect(photo).toHaveAttribute('data-zoom', '1');
        await expect(photo).toHaveCSS('object-fit', 'contain');
      }
      if (i === 0 && round === 1) {
        await expect(photo).toHaveCSS('object-fit', 'cover');
        await expect(page.getByTestId('ae-photo')).toHaveAttribute('data-zoom', '1.5');
        await expect(page.getByTestId('ae-wrong')).toBeVisible();
      }
    }
    await expect(page.getByTestId('ae-reveal')).toBeVisible();
    await expect(photo).toHaveAttribute('data-zoom', '1');
    await expect(photo).toHaveCSS('object-fit', 'contain');
    await expect(page.getByTestId('ae-credit')).toContainText('Wikimedia Commons');
    await expect(page.getByTestId('os-map')).toBeVisible();
    if (round === 1) {
      await expectNoHorizontalOverflow(page);
      await screenshot(page, 'aerial-eye-reveal');
    }
    await page.getByTestId('ae-next').click();
  }
  await expect(page.getByTestId('ae-final')).toHaveText(/^\d+ \/ 500$/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'aerial-eye-results');
  await page.getByTestId('ae-menu-btn').click();
  await page.reload();
  await expect(page.getByTestId('ae-daily-done')).toBeVisible({ timeout: 15_000 });
});

test('Aerial Eye: keyboard picks keep working after a miss, and resume after a reload', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/aerial-eye?deal=33');
  await page.getByTestId('ae-cat-castle').click();
  await page.getByTestId('ae-endless').click();
  await expect(page.getByTestId('ae-photo')).toBeVisible({ timeout: 15_000 });
  await page.keyboard.press('1');
  await expect(page.getByTestId('ae-option-0')).toBeDisabled();
  if (!(await page.getByTestId('ae-reveal').isVisible())) {
    // Focus stayed on the board: the next key still picks.
    await page.keyboard.press('2');
    await expect(page.getByTestId('ae-option-1')).toBeDisabled();
  }
  const names = await page.getByTestId(/^ae-option-/).allTextContents();
  await waitForStored(page, (v) => {
    const r = (v as { session?: { rounds?: { picks?: unknown[] }[] } })?.session?.rounds?.at(-1);
    return (r?.picks?.length ?? 0) >= 1;
  });
  await page.reload();
  await page.getByTestId('ae-resume').click();
  await expect(page.getByTestId(/^ae-option-/)).toHaveText(names);
  await page.getByTestId('ae-end').click();
});

test('Spanish detail sets keep all 15 photos uncropped, score taps and share one set', async ({
  page,
}) => {
  test.setTimeout(120000);
  const { flightTargets } = await import('../../../src/games/aerial-eye/targets');
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/aerial-eye?spot=1-37-0&extra=private', 'es');
  const el = (id: string) => page.getByTestId('spot-' + id);
  await expect(el('start')).toContainText('compartida');
  await el('start').click();
  for (let set = 0; set < 3; set++) {
    for (const [i, t] of flightTargets({ seed: 37, set }).entries()) {
      const scene = el('scene');
      await expect(el('prompt')).toHaveText(t.es);
      await expect(scene).toBeEnabled();
      await expect(el('lock')).toBeDisabled();
      await expect(el('ring')).toHaveCount(0);
      const dimensions = await scene
        .locator('img')
        .evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
      expect(dimensions).toEqual([t.width, t.height]);
      const box = (await scene.boundingBox())!;
      expect(box.width / box.height).toBeCloseTo(t.width / t.height, 2);
      const position = { x: (t.x / t.width) * box.width, y: (t.y / t.height) * box.height };
      if (test.info().project.name === 'mobile') await scene.tap({ position });
      else await scene.click({ position });
      await el('lock').click();
      await expect(el('ring')).toBeVisible();
      await expect(el('score')).toContainText('100 / 100');
      await expect(page.getByTestId('ae-credit')).toContainText('Wikimedia Commons');
      await expectNoHorizontalOverflow(page);
      if (!set && !i) await screenshot(page, 'aerial-eye-detail');
      await el('next').click();
    }
    await expect(el('result')).toHaveText('500 / 500');
    await page.getByRole('button', { name: 'Copiar reto' }).click();
    const text = await page.getByLabel('Resultado', { exact: true }).inputValue();
    expect(text).toContain('?spot=1-37-' + set);
    expect(text).not.toContain('private');
    expect(text).not.toContain('Q116601');
    if (set < 2) await el('again').click();
  }
  await el('exit').click();
  await expect(page.getByTestId('ae-resume')).toHaveCount(0);
});

test('retry a missing photo and position the pin with keys before submitting', async ({ page }) => {
  await page.route(/Q116601.*\.jpg/, (route) => route.abort(), { times: 1 });
  await freshStart(page, '/game/aerial-eye?spot=1-37-0');
  const el = (id: string) => page.getByTestId('spot-' + id);
  await el('start').click();
  await page.getByTestId('load-retry').click();
  await expect(el('scene')).toBeEnabled();
  await el('scene').press('Shift+ArrowLeft');
  await el('scene').press('ArrowUp');
  await expect(el('position')).toContainText('180 across, 156 down');
  await el('lock').click();
  await expect(el('score')).toContainText('73 / 100');
  await el('next').click();
  await expect(el('lock')).toBeDisabled();
});
