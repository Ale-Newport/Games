import { expect, test } from '@playwright/test';
import { archiveGames } from './archive-games';
import { expectNoHorizontalOverflow, freshStart } from './helpers';
import { calendarGames } from '../../src/games/shared/daily/packs';

const daily = new Map<string, string>(archiveGames.map(([game, id]) => [game, id]));
const games = [...calendarGames];
for (let start = 0; start < games.length; start += 4) {
  test(
    'invite a friend to an archived round without leaving the menu from ' + games[start],
    async ({ page, isMobile, baseURL }) => {
      test.setTimeout(150000);
      await page.clock.setFixedTime(new Date('2029-01-03T12:00Z'));
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'clipboard', { value: undefined }),
      );
      await freshStart(page, '/library', isMobile ? 'es' : 'en');
      for (const game of games.slice(start, start + 4)) {
        await test.step(game, async () => {
          const path = './#/game/' + game + '?extra=private';
          await page.goto(path);
          await expect(page.getByTestId('challenge-date')).toHaveCount(0);
          await page
            .getByText(isMobile ? 'Practicar un reto anterior' : 'Practice a past daily', {
              exact: true,
            })
            .click();
          const field = page.getByLabel(isMobile ? 'Fecha del reto' : 'Challenge date');
          await field.fill('2028-12-31');
          await page
            .getByRole('button', {
              name: isMobile ? 'Copiar enlace del reto' : 'Copy challenge link',
              exact: true,
            })
            .click();
          const box = page.getByLabel(isMobile ? 'Enlace del reto' : 'Challenge link', {
            exact: true,
          });
          const pack =
            game === 'size-sense'
              ? 3
              : [
                    'price-check',
                    'year-guess',
                    'aerial-eye',
                    'one-star-landmarks',
                    'plot-the-point',
                  ].includes(game)
                ? 2
                : 1;
          const lang = ['word-rank', 'word-warmth'].includes(game)
            ? '&wordLang=' + (isMobile ? 'es' : 'en')
            : '';
          const expected = new URL(
            './#/game/' + game + '?challengeDate=2028-12-31&pack=' + pack + lang,
            baseURL,
          ).href;
          await expect(box).toHaveValue(expected);
          await expect(page).toHaveURL(new URL(path, baseURL).href);
          await expectNoHorizontalOverflow(page);
          const link = await box.inputValue();
          await field.fill('2028-01-01');
          await expect(box).toHaveCount(0);
          await page.goto(link);
          await expect(page.getByTestId('challenge-date')).toContainText('2028-12-31');
          const prefix = daily.get(game);
          if (prefix) {
            await page.getByTestId(prefix + '-daily').click();
            const play = page.getByTestId(prefix + '-play');
            await expect(play).toBeVisible();
            await expect(play).not.toContainText(/\b(?:NaN|undefined|Infinity)\b|\{[a-zA-Z]+\}/);
            await expectNoHorizontalOverflow(page);
          }
        });
      }
    },
  );
}
