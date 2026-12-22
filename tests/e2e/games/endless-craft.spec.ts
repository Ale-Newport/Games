import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Endless Craft: drag water onto fire to make steam', async ({ page }) => {
  await freshStart(page, '/game/endless-craft');
  await expect(page.getByTestId('ec-count')).toContainText(/\b4 \/ \d+/);
  const water = page.getByTestId('ec-chip-water');
  const fire = page.getByTestId('ec-chip-fire');
  const from = (await water.boundingBox())!;
  const to = (await fire.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + 10, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByTestId('ec-toast')).toContainText('Steam');
  await expect(page.getByTestId('ec-count')).toContainText(/\b5 \/ \d+/);
  // Drag a new element out of the list onto the space.
  const item = page.getByTestId('ec-item-earth');
  // On shorter screens the new item starts below the fold. Measure both
  // endpoints only once the source has scrolled into the viewport.
  await item.scrollIntoViewIfNeeded();
  await expect(item).toBeInViewport();
  const space = (await page.getByTestId('ec-space').boundingBox())!;
  const ib = (await item.boundingBox())!;
  await page.mouse.move(ib.x + ib.width / 2, ib.y + ib.height / 2);
  await page.mouse.down();
  await page.mouse.move(space.x + space.width * 0.3, space.y + space.height * 0.25, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByTestId('ec-chip-earth')).toHaveCount(2);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'endless-craft');
});

test('saved goals reveal an ingredient, then a pair, and survive a reload', async ({ page }) => {
  await freshStart(page, '/game/endless-craft');
  const goal = page.getByTestId('ec-goal');
  const guide = page.getByTestId('ec-guide');
  const hint = page.getByTestId('ec-hint');
  await goal.selectOption('steam');
  await hint.click();
  await expect(guide).toContainText('Water');
  await expect(guide).not.toContainText('Fire');
  await hint.click();
  await expect(guide).toContainText('Fire');
  await page.reload();
  await expect(goal).toHaveValue('steam');
  await page.getByTestId('ec-chip-water').press('Enter');
  await page.getByTestId('ec-chip-fire').press('Enter');
  await expect(guide).toContainText('Goal reached');
  await goal.selectOption('flying_carpet');
  await hint.click();
  await hint.click();
  await expect(guide).toContainText(' + ');
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'endless-craft-goal');
  await goal.selectOption('');
  await expect(page.getByTestId('ec-item-steam')).toBeVisible();
});

test('Spanish collection search accepts either language and places one chip per action', async ({
  page,
}) => {
  await freshStart(page, '/game/endless-craft', 'es');
  const el = (key: string) => page.getByTestId('ec-' + key);
  const search = el('search');
  await search.fill('fuego');
  await expect(el('matches')).toContainText('Intro');
  await search.press('Enter');
  await expect(el('chip-fire')).toHaveCount(2);
  await search.fill('water');
  await expect(el('matches')).toContainText('Agua');
  const water = el('list').getByRole('button', { name: /Agua/ });
  await water.press('Enter');
  await expect(el('chip-water')).toHaveCount(2);
  await water.click();
  await expect(el('chip-water')).toHaveCount(3);
  await search.fill('nada de nada');
  await search.press('Enter');
  await expect(el('matches')).toContainText('Sin resultados');
  await expect(el('count')).toContainText(/4 \/ \d+/);
  await expectNoHorizontalOverflow(page);
});
