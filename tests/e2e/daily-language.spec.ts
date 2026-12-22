import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart } from './helpers';

const rounds = [
  ['graph-forecast', 'gf', 'Graph', 'Gráfica'],
  ['size-sense', 'ss', 'Object', 'Objeto'],
  ['order-of-magnitude', 'om', 'Question', 'Pregunta'],
  ['rough-guess', 'rg', 'Question', 'Pregunta'],
  ['closest-call', 'cc', 'Round', 'Ronda'],
  ['plot-the-point', 'pp', 'Chart', 'Gráfica'],
  ['price-check', 'pc', 'Item', 'Artículo'],
  ['clue-ladder', 'cl', 'Question', 'Pregunta'],
  ['year-guess', 'yg', 'Event', 'Suceso'],
  ['one-star-landmarks', 'os', 'Place', 'Lugar'],
  ['fact-match', 'fm', 'Board', 'Tablero'],
  ['aerial-eye', 'ae', 'Photo', 'Foto'],
  ['number-line', 'nl', 'Line', 'Línea'],
  ['trend-draw', 'td', 'Chart', 'Gráfica'],
  ['gap-graph', 'gg', 'Chart', 'Gráfica'],
  ['equation-guess', 'eq', 'Equation', 'Ecuación'],
] as const;

// Keep the four-game groups independent so a failure in one group cannot
// silently reduce coverage for all the subsequent games.
for (const locale of ['en', 'es'] as const) {
  for (let offset = 0; offset < rounds.length; offset += 4) {
    test(
      'render archived first rounds in ' + locale + ' from #' + (231 + offset),
      async ({ page, isMobile }) => {
        test.setTimeout(150000);
        await page.clock.setFixedTime(new Date('2027-04-04T12:00Z'));
        await freshStart(page, '/library', locale);
        const date = isMobile ? '2027-01-02' : '2026-12-22';
        for (const [game, id, en, es] of rounds.slice(offset, offset + 4)) {
          await test.step(game, async () => {
            await page.goto('./#/game/' + game + '?challengeDate=' + date);
            const el = (key: string) => page.getByTestId(id + '-' + key);
            await expect(page.getByTestId('challenge-date')).toContainText(
              locale === 'es' ? 'Archivo' : 'Archive',
            );
            await el('daily').click();
            await expect(el('round')).toHaveText(
              new RegExp('^' + (locale === 'es' ? es : en) + ' 1 / [1-9]\\d*$'),
            );
            await expect(el('play')).not.toContainText(
              /\b(?:NaN|undefined|Infinity)\b|\{[a-zA-Z]+\}/,
            );
            await expectNoHorizontalOverflow(page);
            await el('pause').click();
            await expect(el('daily')).toBeVisible();
          });
        }
      },
    );
  }
}
