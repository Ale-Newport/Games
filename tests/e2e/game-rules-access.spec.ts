import { expect, test } from '@playwright/test';
import { ROADMAP } from '../../src/data/roadmap';
import { freshStart } from './helpers';

const games = ROADMAP.filter(({ number }) => (number >= 201 && number <= 246) || number === 265);
for (let offset = 0; offset < games.length; offset += 8) {
  test(
    'keyboard access to the rules from #' + games[offset]!.number,
    async ({ page, isMobile }) => {
      test.setTimeout(150000);
      await freshStart(page, '/library', isMobile ? 'es' : 'en');
      for (const game of games.slice(offset, offset + 8)) {
        await test.step(game.id, async () => {
          await page.goto('./#/game/' + game.id + '?extra=private');
          // A hash change may resolve before React has replaced the previous game's controls.
          await expect(page.getByRole('heading', { level: 1 })).toContainText('#' + game.number);
          const rules = page
            .getByRole('button', { name: isMobile ? 'Reglas' : 'Rules', exact: true })
            .first();
          await expect(rules).toBeEnabled({ timeout: 20000 });
          await rules.press('Enter');
          const dialog = page.getByRole('dialog', {
            name: isMobile ? /^Cómo jugar — / : /^How to play — /,
          });
          await expect(dialog).toBeVisible();
          const close = dialog.getByRole('button').first();
          await expect(close).toHaveAccessibleName(/\S/);
          await expect(close).toBeFocused();
          await expect(dialog).not.toContainText(/\b(?:NaN|undefined|Infinity)\b|\{[a-zA-Z]+\}/);
          const body = dialog.locator('header + div');
          expect((await body.innerText()).trim().length).toBeGreaterThan(50);
          expect(await body.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
            1,
          );
          await page.keyboard.press('Escape');
          await expect(dialog).toBeHidden();
          await expect(rules).toBeFocused();

          const label = isMobile ? 'Compartir juego' : 'Share game';
          const share = page.getByRole('button', { name: label, exact: true }).first();
          await share.press('Enter');
          const sharing = page.getByRole('dialog', { name: label, exact: true });
          await expect(sharing).toBeVisible();
          const message = sharing.getByRole('textbox', {
            name: isMobile ? 'Mensaje para compartir' : 'Message to share',
          });
          await expect(message).toHaveAttribute('readonly', '');
          const preview = await message.inputValue();
          expect(preview.split('\n').at(-1)).toBe(page.url().split('?')[0]);
          expect(preview).not.toContain('private');
          await expect(sharing.getByRole('checkbox')).toHaveCount(0);
          await expect(
            sharing.getByRole('link', {
              name: isMobile ? 'Guía y juegos relacionados' : 'Guide and related games',
            }),
          ).toHaveAttribute('href', isMobile ? /^\.\/guide\/[^/]+\/es\/$/ : /^\.\/guide\/[^/]+\/$/);
          await page.keyboard.press('Escape');
          await expect(sharing).toBeHidden();
          await expect(share).toBeFocused();
        });
      }
    },
  );
}
