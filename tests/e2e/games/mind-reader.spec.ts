import { DOMAINS } from '../../../src/games/mind-reader/knowledge';
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot } from '../helpers';

test('Mind Reader: answer questions until it guesses', async ({ page }) => {
  await freshStart(page, '/game/mind-reader');
  await page.getByTestId('mr-domain-objects').click();
  await expect(page.getByTestId('mr-question')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await screenshot(page, 'mind-reader');
  for (let i = 0; i < 50 && !(await page.getByTestId('mr-guess').isVisible()); i++) {
    await page.getByTestId(i % 3 ? 'mr-a-no' : 'mr-a-yes').click();
  }
  await expect(page.getByTestId('mr-guess')).toBeVisible();
  await page.getByTestId('mr-right').click();
  await expect(page.getByTestId('mr-won')).toBeVisible();
});

test('browse in either language then start with no search on screen', async ({ page }) => {
  await freshStart(page, '/game/mind-reader');
  await page.getByTestId('mr-browse').click();
  await page.getByTestId('mr-world').selectOption('objects');
  const input = page.getByTestId('mr-lookup');
  const ideas = page.getByTestId('mr-ideas');
  await expect(ideas.getByRole('listitem')).toHaveCount(128);
  await input.fill('cronometro');
  await expect(ideas).toContainText('Digital stopwatch');
  await expect(ideas.getByRole('listitem')).toHaveCount(1);
  await input.fill('brujula');
  await expect(ideas).toContainText('Pocket compass');
  await expect(ideas.getByRole('listitem')).toHaveCount(1);
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('mr-begin').click();
  await expect(input).toHaveCount(0);
  await expect(page.getByTestId('mr-question')).toBeVisible();
  await expect(page.getByTestId('mr-play')).not.toContainText('Pocket compass');
});

test('Mind Reader can infer a new object without browsing or revealing the answer', async ({
  page,
  isMobile,
}) => {
  const locale = isMobile ? 'es' : 'en';
  const world = DOMAINS.objects;
  const target = world.entities.find((e) => e.id === 'stopwatch')!;
  await freshStart(page, '/game/mind-reader', locale);
  await page.getByTestId('mr-domain-objects').click();
  const question = page.getByTestId('mr-question');
  const guess = page.getByTestId('mr-guess');
  for (let turn = 0; turn < 40; turn++) {
    await expect(question.or(guess)).toBeVisible();
    if (await guess.isVisible()) break;
    const prompt = await question.innerText();
    expect(prompt).not.toContain(target[locale]);
    const q = world.questions.find((row) => prompt.includes(row[locale]));
    expect(q, prompt).toBeDefined();
    await page.getByTestId(target.tags.includes(q!.id) ? 'mr-a-yes' : 'mr-a-no').click();
  }
  await expect(guess).toContainText(target[locale]);
  await page.getByTestId('mr-right').click();
  await expect(page.getByTestId('mr-won')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
