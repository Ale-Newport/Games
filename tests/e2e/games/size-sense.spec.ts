import { expect, test, type Page } from '@playwright/test';
import {
  expectNoHorizontalOverflow,
  freshStart,
  screenshot,
  sessionAt,
  waitForStored,
} from '../helpers';

/** Drags the mystery object's handle by `dy` pixels (vertical) or `dx` (horizontal) with real pointer moves. */
async function dragHandle(page: Page, amount: number) {
  const svg = page.getByTestId('ss-stage').locator('svg').first();
  // Centre the stage (aligned to the top, the sticky site header would cover the handle) and let
  // the auto-zoom settle so the handle stops moving before it is grabbed.
  await svg.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const handleLoc = page.getByTestId('ss-stage').locator('circle').last();
  let handle = (await handleLoc.boundingBox())!;
  for (let k = 0; k < 20; k++) {
    await page.waitForTimeout(100);
    const now = (await handleLoc.boundingBox())!;
    const still = Math.abs(now.x - handle.x) < 0.5 && Math.abs(now.y - handle.y) < 0.5;
    handle = now;
    if (still) break;
  }
  const axis = await svg.getAttribute('data-axis');
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    if (axis === 'horizontal') await page.mouse.move(x - (amount * i) / 10, y);
    else await page.mouse.move(x, y + (amount * i) / 10);
  }
  await page.mouse.up();
}

test('Size Sense: a full daily challenge sized with the pointer', async ({ page }) => {
  test.setTimeout(90_000);
  await freshStart(page, '/game/size-sense');
  await page.getByTestId('ss-daily').click();
  await expect(page.getByTestId('ss-name')).toBeVisible({ timeout: 15_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'size-sense-start');
  for (let round = 1; round <= 5; round++) {
    await expect(page.getByTestId('ss-round')).toHaveText(`Object ${round} / 5`);
    const before = Number(await page.getByTestId('ss-guess-m').textContent());
    await dragHandle(page, 25);
    await expect
      .poll(async () => Number(await page.getByTestId('ss-guess-m').textContent()))
      .toBeLessThan(before);
    if (round === 2) await screenshot(page, 'size-sense-dragged');
    await page.getByTestId('ss-lock').click();
    await expect(page.getByTestId('ss-reveal')).toBeVisible();
    await expect(page.getByTestId('ss-actual-shape')).toBeVisible();
    await expect(page.getByTestId('ss-score')).toHaveText(/^\d{1,3}$/);
    if (round === 2) {
      await page.waitForTimeout(1000);
      await screenshot(page, 'size-sense-reveal');
    }
    await page.getByTestId('ss-next').click();
  }
  await expect(page.getByTestId('ss-final')).toHaveText(/^\d+ \/ 500$/);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'size-sense-results');
  await page.getByTestId('ss-menu-btn').click();
  await page.reload();
  await expect(page.getByTestId('ss-daily-done')).toBeVisible({ timeout: 15_000 });
});

test('Size Sense: endless space run with the keyboard and resume', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/size-sense?deal=4');
  await page.getByTestId('ss-topic-space').click();
  await page.getByTestId('ss-endless').click();
  const stage = page.getByTestId('ss-stage');
  await stage.focus();
  const before = Number(await page.getByTestId('ss-guess-m').textContent());
  await page.keyboard.press('Shift+ArrowUp');
  await expect
    .poll(async () => Number(await page.getByTestId('ss-guess-m').textContent()))
    .toBeCloseTo(before * 1.1, 3);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('ss-reveal')).toBeVisible();
  await page.getByTestId('ss-next').click();
  const name = await page.getByTestId('ss-name').textContent();
  // The save is asynchronous (IndexedDB): wait for it before reloading.
  await waitForStored(page, sessionAt(1));
  await page.reload();
  await page.getByTestId('ss-resume').click();
  await expect(page.getByTestId('ss-name')).toHaveText(name!);
  await page.getByTestId('ss-end').click();
  await expect(page.getByTestId('ss-final')).toHaveText(/^\d+ \/ 100$/);
});

test('archived cave targets and references explain the recorded height', async ({ page }) => {
  for (const [date, role] of [
    ['2026-08-04', 'guess'],
    ['2026-02-02', 'ref'],
  ]) {
    await freshStart(page, '/game/size-sense?challengeDate=' + date + '&pack=1', 'es');
    await page.getByTestId('ss-daily').click();
    await expect(page.getByTestId('ss-archive-note')).toContainText('Altamira');
    await expect(page.getByTestId('ss-' + role + '-shape').locator('path')).toHaveCount(1);
    if (role === 'guess') {
      await expect(page.getByTestId('ss-name')).toContainText('Altamira');
      await expect(page.getByText('¿Qué altura figura en Wikidata para este lugar?')).toBeVisible();
    }
    await page.getByTestId('ss-lock').click();
    await expect(page.getByTestId('ss-reveal')).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test('keyboard stage announces sizes and resumes a maximum estimate', async ({ page }) => {
  await freshStart(page, '/game/size-sense?deal=30', 'es');
  const el = (id: string) => page.getByTestId('ss-' + id);
  await el('endless').click();
  await expect(el('stage')).toHaveAccessibleName(/X-2.*11,5 m/);
  await el('stage').press('Home');
  await expect(el('slider')).toHaveValue('0');
  await el('stage').press('PageUp');
  await expect(el('slider')).toHaveValue('100');
  await el('stage').press('End');
  await expect(el('slider')).toHaveValue('1000');
  await el('pause').click();
  await el('resume').click();
  await expect(el('stage')).toHaveAttribute('aria-valuetext', '460 m');
  await el('stage').press('Enter');
  await expect(el('stage')).toHaveRole('img');
  await expectNoHorizontalOverflow(page);
});

test('Spanish landmark notes distinguish the recorded score and catalogue measurement', async ({
  page,
}) => {
  await freshStart(page, '/game/size-sense?challengeDate=2026-02-08&pack=1', 'es');
  await page.getByTestId('ss-daily').click();
  await expect(page.getByTestId('ss-scope').first()).toContainText('Louvre');
  await expect(page.getByTestId('ss-source-note')).toHaveCount(0);
  await page.getByTestId('ss-lock').click();
  const note = page.getByTestId('ss-source-note').first();
  await expect(note).toContainText('202 cm');
  await expect(note).toContainText('204 cm');
  await expect(note.getByRole('link')).toHaveAttribute('href', /cl010277627/);
  await expectNoHorizontalOverflow(page);
});

test('archived Kyiv reference explains the museum total only after locking', async ({ page }) => {
  await freshStart(page, '/game/size-sense?challengeDate=2026-10-27&pack=1');
  await page.getByTestId('ss-daily').click();
  await expect(page.getByTestId('ss-scope').first()).toContainText('pedestal');
  await expect(page.getByTestId('ss-source-note')).toHaveCount(0);
  await page.getByTestId('ss-lock').click();
  const note = page.getByTestId('ss-source-note').first();
  await expect(note).toContainText('108 m');
  await expect(note).toContainText('102 m');
  await expect(note.getByRole('link')).toHaveAttribute('href', /warmuseum.kyiv.ua/);
  await expectNoHorizontalOverflow(page);
});
