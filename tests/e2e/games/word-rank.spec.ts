import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Word Rank: guess words, take a hint and give up', async ({ page }) => {
  await freshStart(page, '/game/word-rank?deal=7');
  await expect(page.getByTestId('wr-menu')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('wr-random').click();
  for (const w of ['house', 'water', 'music']) {
    await page.getByTestId('wr-input').fill(w);
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('wr-list').locator('li')).toHaveCount(3);
  await page.getByTestId('wr-hint').click();
  await expect(page.getByTestId('wr-list').locator('li')).toHaveCount(4);
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'word-rank');
  await page.getByTestId('wr-giveup').click();
  await expect(page.getByTestId('wr-result')).toBeVisible();
});

test('Spanish indirect hints skip a revealing first clue and resume after reload', async ({
  page,
}) => {
  await freshStart(page, '/game/word-rank?deal=268&wordLang=es', 'es');
  const el = (id: string) => page.getByTestId('wr-' + id);
  await el('random').click();
  await expect(el('indirect')).not.toBeChecked();
  await el('indirect').check();
  await el('hint').click();
  await expect(el('last')).toContainText('301');
  await page.reload();
  await el('resume').click();
  await expect(el('indirect')).toBeChecked();
  await expect(el('last')).toContainText('301');
  await expectNoHorizontalOverflow(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(el('count')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
