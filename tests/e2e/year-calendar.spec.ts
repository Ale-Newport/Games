import { expect, test } from '@playwright/test';
import { freshStart, expectNoHorizontalOverflow } from './helpers';

test('Year Guess archive replays all five pack 2 events without replacing a live estimate', async ({
  page,
  isMobile,
}) => {
  await page.clock.setFixedTime(new Date('2027-01-03T12:00Z'));
  await freshStart(page, '/game/year-guess', isMobile ? 'es' : 'en');
  const el = (id: string) => page.getByTestId('yg-' + id);
  await el('daily').click();
  await el('typed').fill('1248');
  await el('pause').click();
  const url = './#/game/year-guess?challengeDate=2027-01-01&pack=';
  await page.goto(url + '1');
  await expect(page.getByRole('alert')).toContainText(isMobile ? 'versión' : 'version');
  await expect(el('daily')).toHaveCount(0);
  await page.goto(url + '2');
  await el('daily').click();
  for (const [en, es, year] of [
    ['To Kill a Mockingbird', 'Para matar a un ruiseñor', 1962],
    ['Francium', 'Francio', 1939],
    ['Battle of Hastings', 'Batalla de Hastings', 1066],
    ['National Gallery', 'National Gallery de Londres', 1824],
    ["Shakespeare's sonnets", 'Sonetos', 1609],
  ] as const) {
    await expect(el('subject')).toHaveText(isMobile ? es : en);
    await expect(el('answer')).toHaveCount(0);
    await el('typed').fill(String(year));
    await el('lock').click();
    await expect(el('score')).toHaveText('100');
    await expectNoHorizontalOverflow(page);
    await el('next').click();
  }
  await expect(el('final')).toHaveText('500 / 500');
  await page.goto('./#/game/year-guess');
  await el('daily').click();
  await expect(el('typed')).toHaveValue('1248');
});
