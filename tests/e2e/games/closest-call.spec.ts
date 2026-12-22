import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';

test('Closest Call: a full daily game against three computer contestants', async ({ page }) => {
  test.setTimeout(150_000);
  await freshStart(page, '/game/closest-call');
  const el = (id: string) => page.getByTestId('cc-' + id);
  await el('person-1').click();
  await el('remove-2').click();
  await el('start').click();
  await el('typed').fill('3e');
  await el('pause').press('Enter');
  await el('daily').click();
  await expect(page.getByTestId('cc-subject')).toBeVisible({ timeout: 15_000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'closest-call-start');
  for (let round = 1; round <= 8; round++) {
    await expect(page.getByTestId('cc-round')).toHaveText(`Round ${round} / 8`);
    await expect(page.getByTestId('cc-answer-box')).toBeVisible({ timeout: 15_000 });
    // Drag the slider a little and type a refinement on odd rounds.
    const slider = page.getByTestId('cc-slider');
    const box = (await slider.boundingBox())!;
    await slider.click({ position: { x: box.width * (0.3 + round * 0.05), y: box.height / 2 } });
    if (round % 2) {
      // Retype the shown answer; compact figures (“US$46.34B”) don't survive that, and the game
      // rightly rejects the result — then clear the field and lock in the dial's value.
      const shown = (await page.getByTestId('cc-value').textContent())!;
      await page.getByTestId('cc-typed').fill(shown.replace(/[^\d.,]/g, '').replace(/,/g, ''));
    }
    await page.getByTestId('cc-submit').click();
    if (await page.getByRole('alert').isVisible()) {
      await page.getByTestId('cc-typed').fill('');
      await page.getByTestId('cc-submit').click();
    }
    await expect(page.getByTestId('cc-reveal')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('cc-arrow-0')).toBeVisible();
    if (round === 2) await screenshot(page, 'closest-call-reveal');
    if (round < 8) await page.getByTestId('cc-next').click();
  }
  await expect(page.getByTestId('cc-final')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'closest-call-final');
  await el('again').click();
  await expect(el('replace')).toBeVisible();
  await el('cancel').click();
  await el('menu').click();
  await page.reload();
  await expect(page.getByTestId('cc-daily-done')).toBeVisible({ timeout: 15_000 });
  await el('resume').click();
  await expect(el('typed')).toHaveValue('3e');
});

test('Closest Call: two people take turns on one device', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/closest-call?deal=3');
  await page.getByTestId('cc-person-1').click();
  await page.getByTestId('cc-remove-2').click();
  await page.getByTestId('cc-name-1').fill('Rosa');
  await page.getByTestId('cc-start').click();
  await expect(page.getByTestId('cc-turn')).not.toContainText('Rosa');
  await page.getByTestId('cc-answer-box').focus();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cc-turn')).toContainText('Rosa');
  await page.getByTestId('cc-down').click();
  await page.getByTestId('cc-submit').click();
  await expect(page.getByTestId('cc-reveal')).toBeVisible();
  await expect(page.getByTestId('cc-arrow-1')).toBeVisible();
});

test('Spanish custom answers survive a daily switch and require a deliberate replacement', async ({
  page,
}) => {
  await freshStart(page, '/game/closest-call?deal=3', 'es');
  const el = (id: string) => page.getByTestId('cc-' + id);
  await el('person-1').click();
  await el('remove-2').click();
  await el('name-1').fill('Rosa');
  await el('start').click();
  await el('submit').click();
  await el('slider').fill('371');
  await el('typed').fill('2,4e');
  await el('pause').click();
  await el('daily').click();
  await el('pause').click();
  await waitForStored(page, (v) => (v as { paused?: unknown[] })?.paused?.length === 1);
  await page.reload();
  await el('resume-custom').click();
  await expect(el('turn')).toContainText('Rosa');
  await expect(el('slider')).toHaveValue('371');
  await expect(el('typed')).toHaveValue('2,4e');
  await el('pause').click();
  await el('start').click();
  await expect(el('cancel')).toHaveText('Conservar partida');
  await expectNoHorizontalOverflow(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(el('resume')).toBeVisible();
  const label = el('resume').locator('span').first();
  await expect
    .poll(() => label.evaluate((node) => node.scrollWidth - node.clientWidth))
    .toBeLessThanOrEqual(1);
  await expectNoHorizontalOverflow(page);
  await el('replace').click();
  await expect(el('typed')).toHaveValue('');
  await expect(el('turn')).not.toContainText('Rosa');
  await el('pause').click();
  await expect(el('resume-daily')).toBeVisible();
});
