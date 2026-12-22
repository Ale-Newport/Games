import { expect, test } from '@playwright/test';
import { freshStart, waitForStored, expectNoHorizontalOverflow } from './helpers';

type Round = { target: string; gameNo: number | null; guesses: string[] };
type Stored = { state?: Round; paused?: Round[]; seen?: string[] };
for (const [game, id] of [
  ['country-shape', 'cs'],
  ['flag-reveal', 'fr'],
  ['globe-hot-cold', 'gl'],
] as const) {
  test(
    game + ' keeps practice and daily guesses separate and rejects a conflicting tab',
    async ({ page, context, isMobile }) => {
      await freshStart(page, '/game/' + game, isMobile ? 'es' : 'en');
      const el = (key: string) => page.getByTestId(id + '-' + key);
      await el('daily').click();
      let daily = '';
      await waitForStored(page, (v) => !!(daily = (v as Stored)?.state?.target ?? ''));
      const other = await context.newPage();
      await other.goto(page.url());
      await other.getByTestId(id + '-daily').click();
      const stale = other.getByTestId(id + '-input');
      await expect(stale).toBeVisible();
      const miss = daily === 'PE' ? 'Chile' : isMobile ? 'Perú' : 'Peru';
      await el('input').fill(miss);
      await el('input').press('Enter');
      await waitForStored(page, (v) => (v as Stored)?.state?.guesses?.length === 1);
      await stale.fill(daily === 'CA' ? 'Chile' : isMobile ? 'Canadá' : 'Canada');
      await stale.press('Enter');
      await expect(other.getByTestId('run-conflict')).toBeVisible();
      await other.close();
      await el('pause').click();
      await el('random').click();
      let practice = '';
      await waitForStored(page, (v) => {
        const s = v as Stored;
        if (s?.paused?.[0]?.target !== daily || s.state?.gameNo !== null) return false;
        practice = s.state.target;
        return s.seen?.includes(practice) === true;
      });
      expect(practice).not.toBe(daily);
      await el('input').fill(practice === 'CL' ? 'Mongolia' : 'Chile');
      await el('input').press('Enter');
      await waitForStored(
        page,
        (v) =>
          (v as Stored)?.state?.target === practice && (v as Stored).state?.guesses.length === 1,
      );
      await page.reload();
      await expect(el('resume-1')).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await el('daily').click();
      await expect(el('play')).toContainText(miss);
      await el('pause').click();
      await el('resume-1').click();
      await expect(el('play')).toContainText(practice === 'CL' ? 'Mongolia' : 'Chile');
    },
  );
}

test('Country Shape restores unfinished bonus questions without a second score', async ({
  page,
}) => {
  await freshStart(page, '/game/country-shape?deal=9');
  const el = (key: string) => page.getByTestId('cs-' + key);
  await el('random').click();
  await el('input').fill('Myanmar');
  await el('input').press('Enter');
  await el('bonus-capital').getByRole('button').first().click();
  await waitForStored(
    page,
    (v) =>
      !!(v as { state?: { capital?: string } })?.state?.capital &&
      (v as { state: { capital: string } }).state.capital !== 'pending',
  );
  await page.reload();
  await expect(el('resume')).toContainText('Bonus');
  await el('resume').click();
  await expect(el('bonus-capital').getByRole('button').first()).toBeDisabled();
  await el('bonus-flag').getByRole('button').first().click();
  await waitForStored(page, (v) => (v as Stored)?.state === null);
  await page.reload();
  await expect(el('daily')).toBeVisible();
  await expect(el('resume')).toHaveCount(0);
});
