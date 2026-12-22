import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';
import { archiveGames } from './archive-games';
import { solve } from './equation-player';

type Prefix = (typeof archiveGames)[number][1];
async function play(page: Page, id: Prefix, round: number) {
  const el = (key: string) => page.getByTestId(id + '-' + key);
  switch (id) {
    case 'gf':
    case 'td': {
      const chart = page.getByTestId('gf-chart');
      await chart.press('ArrowUp');
      await chart.press('End');
      await chart.press('ArrowUp');
      await expect(chart).toHaveAttribute('data-complete', 'true');
      return el('submit').click();
    }
    case 'om':
      await el('guess').click();
      if (await el('reveal').isHidden()) await el('lock').click();
      return;
    case 'cc':
      await el('slider').click();
      return el('submit').click();
    case 'pp':
      for (const chip of await page.getByTestId(/^pp-chip-\d+$/).all()) {
        await chip.click();
        await el('chart').press('ArrowUp');
      }
      return el('submit').click();
    case 'cl':
      await el('guess').click();
      if (await el('reveal').isHidden()) await el('keep').click();
      return;
    case 'os':
      return el('give-up').click();
    case 'fm':
      for (let turn = 0; turn < 3 && (await el('reveal').isHidden()); turn++) {
        const slot = el('play').locator('[data-testid^="fm-slot-"]:enabled').first();
        const number = el('play')
          .locator('[data-testid^="fm-number-"]:enabled')
          .filter({ hasNotText: '→' })
          .first();
        await number.click();
        await slot.click();
        await el('check').click();
      }
      return;
    case 'ae':
      for (let i = 0; i < 3 && (await el('reveal').isHidden()); i++)
        await el('option-' + i).click();
      return;
    case 'nl':
      for (let i = 0; i < 3; i++) {
        await el('target-' + i).click();
        await el('play').press('ArrowRight');
      }
      return el('lock').click();
    case 'gg':
      for (let i = 0; i < 3; i++) {
        const handle = el('handle-' + i);
        await handle.focus();
        await expect(handle).toBeFocused();
        await page.keyboard.press('ArrowUp');
        await expect(handle).toHaveAttribute('data-set', 'true');
      }
      return el('lock').click();
    case 'eq':
      await solve(page, round === 1 ? 6 : 8, false);
      return;
    default:
      return el('lock').click();
  }
}

// Swap locales for leap day so every layout also sees the other language.
for (const date of ['2027-01-02', '2028-02-29']) {
  for (const [game, id, en, es] of archiveGames) {
    test(
      game + ' completes every archived round and leaves today untouched on ' + date,
      async ({ page, isMobile }) => {
        test.setTimeout(120000);
        const spanish = date === '2027-01-02' ? isMobile : !isMobile;
        await page.clock.setFixedTime(new Date('2028-03-02T12:00Z'));
        await freshStart(page, '/game/' + game + '?challengeDate=' + date, spanish ? 'es' : 'en');
        await expect(page.getByTestId('challenge-date')).toContainText(date);
        const el = (key: string) => page.getByTestId(id + '-' + key);
        await el('daily').click();
        const total =
          id === 'rg' ? 10 : id === 'cc' ? 8 : id === 'pc' ? 6 : id === 'fm' || id === 'eq' ? 3 : 5;
        for (let round = 1; round <= total; round++) {
          await test.step('round ' + round, async () => {
            await expect(el('round')).toHaveText((spanish ? es : en) + ' ' + round + ' / ' + total);
            await expect(el('reveal')).toHaveCount(0);
            await play(page, id, round);
            await expect(el('reveal')).toBeVisible({ timeout: 15000 });
            await expect(el('play')).not.toContainText(
              /\b(?:NaN|undefined|Infinity)\b|\{[a-zA-Z]+\}/,
            );
            await expectNoHorizontalOverflow(page);
            if (id !== 'cc' || round < total) await el('next').click();
          });
        }
        await expect(el('final')).toBeVisible();
        await expectNoHorizontalOverflow(page);
        await page.goto('./#/game/' + game);
        await expect(el('daily')).toBeEnabled();
        await expect(el('resume')).toHaveCount(0);
      },
    );
  }
}
