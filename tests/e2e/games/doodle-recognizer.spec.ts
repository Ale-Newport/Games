import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Doodle Recognizer: draw on the pad and see the guesses', async ({ page }) => {
  test.setTimeout(60_000);
  await freshStart(page, '/game/doodle-recognizer?deal=4');
  await expect(page.getByTestId('dr-start')).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId('dr-start').click();
  await page.getByTestId('dr-go').click();
  const pad = page.getByTestId('dr-pad');
  const box = (await pad.boundingBox())!;
  // A circle with two ears.
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
  await page.mouse.down();
  for (let a = 0; a <= 360; a += 20) {
    const r = (a * Math.PI) / 180;
    await page.mouse.move(
      box.x + box.width * (0.5 + 0.2 * Math.cos(r + Math.PI)),
      box.y + box.height * (0.5 + 0.2 * Math.sin(r + Math.PI)),
    );
  }
  await page.mouse.up();
  await expect(page.getByTestId('dr-speech')).toContainText(/I see|I know/, { timeout: 5000 });
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'doodle-recognizer');
  await page.getByTestId('dr-skip').click();
  await expect(page.getByTestId('dr-card')).toBeVisible({ timeout: 5000 });
});

test('undo removes just the latest mark and a cancelled stroke never enters the drawing', async ({
  page,
}) => {
  await page.clock.install();
  await freshStart(page, '/game/doodle-recognizer?deal=4', 'es');
  const el = (id: string) => page.getByTestId('dr-' + id);
  await el('start').click();
  await el('go').click();
  const pad = el('pad');
  const undo = el('undo');
  await expect(undo).toHaveAccessibleName('Deshacer');
  await expect(undo).toBeDisabled();
  await pad.click({ position: { x: 50, y: 50 } });
  await pad.click({ position: { x: 70, y: 50 } });
  await expect(pad).toHaveAttribute('data-strokes', '2');
  await undo.press('Enter');
  await expect(pad).toHaveAttribute('data-strokes', '1');
  const image = () => pad.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await image();
  await pad.hover({ position: { x: 101, y: 102 } });
  await pad.evaluate((canvas: HTMLCanvasElement) =>
    canvas.addEventListener('pointerdown', (e) => (canvas.dataset.pointer = String(e.pointerId)), {
      once: true,
    }),
  );
  await page.mouse.down();
  await pad.evaluate((canvas: HTMLCanvasElement) => {
    const id = Number(canvas.dataset.pointer);
    if (!canvas.hasPointerCapture(id)) throw new Error('missing pointer capture');
    canvas.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: id }));
  });
  await page.mouse.up();
  await expect(pad).toHaveAttribute('data-strokes', '1');
  expect(await image()).toBe(before);
  await undo.click();
  await expect(undo).toBeDisabled();
  await expectNoHorizontalOverflow(page);
});
