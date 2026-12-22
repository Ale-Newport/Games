import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, freshStart, screenshot, waitForStored } from '../helpers';
import { daily, dayNumber, score } from '../../../src/games/scale-shift/engine';

test('daily estimates lock once, survive reload and share only factors', async ({ page }) => {
  test.setTimeout(90000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    // Exercise both delivery paths without opening a native share sheet.
    Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true });
  });
  await freshStart(page, '/library?q=fermi');
  await page.getByTestId('game-card-scale-shift').getByRole('link').first().click();
  await page.getByTestId('ss-daily').click();
  const value = page.locator('#estimate');
  await value.fill('0');
  await value.press('Enter');
  await expect(page.getByRole('alert')).toBeVisible();
  await value.clear();
  await page.getByRole('button', { name: 'Calculator' }).click();
  for (const k of ['1', '5', '0', '0', '0', '0', '×', '1', '.', '5', '='])
    await page.getByRole('button', { name: k, exact: true }).click();
  await expect(value).toHaveValue('225000');
  await expectNoHorizontalOverflow(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, 'scale-calculator');
  await value.press('Enter');
  await expect(page.getByText('Reference')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, 'scale-reveal');
  await waitForStored(page, (v) => !!(v as { days?: object })?.days);
  await page.reload();
  await page.getByTestId('ss-daily').click();
  await expect(page.getByText('2 / 3')).toBeVisible();
  for (const v of ['100', '1000']) {
    await value.fill(v);
    await value.press('Enter');
    await page.getByRole('button', { name: v === '100' ? 'Next' : 'Results', exact: true }).click();
  }
  const day = dayNumber(Date.parse('2026-12-21'));
  const result = score({ ...daily(day), guesses: [225000, 100, 1000] });
  await expect(page.getByTestId('ss-score')).toHaveText(
    result.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '×',
  );
  const image = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Image', exact: true }).click();
  const download = await image;
  expect(download.suggestedFilename()).toBe('arcade-result.png');
  expect(await download.failure()).toBeNull();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', {
      value: (data: ShareData) => data.files?.[0]?.type === 'image/png',
    });
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        const file = data.files?.[0];
        if (!file) return;
        const decoded = new Image();
        const url = URL.createObjectURL(file);
        try {
          decoded.src = url;
          await decoded.decode();
          document.body.dataset.sharedImage = [
            file.name,
            decoded.naturalWidth,
            decoded.naturalHeight,
          ].join('/');
          document.body.dataset.sharedText = data.text;
        } finally {
          URL.revokeObjectURL(url);
        }
      },
    });
  });
  await page.getByRole('button', { name: 'Image', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-shared-image',
    'arcade-result.png/1080/1080',
  );
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  await expect(page.getByLabel('Result', { exact: true })).toHaveValue(
    /Q1 .*×\nQ2 .*×\nQ3 .*×\nhttps?:.*#\/game\/scale-shift\?day=20$/,
  );
  await expectNoHorizontalOverflow(page);
  const copied = await page.getByLabel('Result', { exact: true }).inputValue();
  expect(await page.locator('body').getAttribute('data-shared-text')).toBe(copied);
  expect(copied).not.toContain('225000');
  await screenshot(page, 'scale-result');
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByTestId('ss-daily').click();
  await expect(page.getByTestId('ss-score')).toBeVisible();
});

test('Spanish invitations, archive, unlimited and rematch', async ({ page }) => {
  test.setTimeout(60000);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
  await freshStart(page, '/game/scale-shift?trio=v1-0-1-2', 'es');
  const btn = (name: string) => page.getByRole('button', { name, exact: true });
  await btn('Jugar al reto compartido').click();
  await expect(page.getByText(/Angola/)).toBeVisible();
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menú', exact: true }).click();
  await btn('Archivo').click();
  await expect(page.getByText('2026-12-20')).toBeVisible();
  await page.getByTestId('game-stage').getByRole('button', { name: 'Menú', exact: true }).click();
  await page.getByLabel('Tema', { exact: true }).selectOption('space');
  await page.getByLabel('Dificultad', { exact: true }).selectOption('hard');
  await btn('Nuevo trío').click();
  const first = await page.getByTestId('ss-subject').textContent();
  for (let i = 0; i < 3; i++) {
    await page.locator('#estimate').fill('12,5');
    await btn('Confirmar estimación').click();
    await btn(i === 2 ? 'Resultados' : 'Siguiente').click();
  }
  await btn('Nuevo trío').click();
  await expect(page.getByTestId('ss-subject')).not.toHaveText(first!);
  await expectNoHorizontalOverflow(page);
});

test('two daily tabs cannot replace the first locked estimate or a free trio', async ({
  page,
  context,
}) => {
  const when = new Date('2026-12-21T12:00:00Z');
  await page.clock.setFixedTime(when);
  await freshStart(page, '/game/scale-shift');
  await page.getByTestId('ss-daily').click();
  const tab = await context.newPage();
  await tab.clock.setFixedTime(when);
  await tab.goto(page.url());
  await tab.getByTestId('ss-daily').click();
  const estimate = page.locator('#estimate');
  await estimate.fill('123');
  await estimate.press('Enter');
  await expect(page.getByText('Reference', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('button', { name: 'New trio' }).click();
  await waitForStored(page, (v) => !!(v as { free?: unknown })?.free);
  await tab.locator('#estimate').fill('456');
  await tab.locator('#estimate').press('Enter');
  await expect(tab.getByTestId('ss-synced')).toContainText('another tab');
  await expect(tab.getByTestId('ss-locked')).toContainText('123');
  await tab.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(tab.getByText('2 / 3')).toBeVisible();
  const day = dayNumber(when.getTime());
  await waitForStored(page, (v) => {
    const saved = v as { days?: Record<number, { guesses: number[] }>; free?: unknown };
    return saved?.days?.[day]?.guesses.join() === '123' && !!saved.free;
  });
  await expectNoHorizontalOverflow(tab);
  await tab.close();
});

test('resource planning resumes and shares an answer-free v2 trio in both languages', async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await freshStart(page, '/game/scale-shift');
  await page.getByLabel('Scenarios').selectOption('v2');
  await page.getByLabel('Topic', { exact: true }).selectOption('engineering');
  await page.getByRole('button', { name: 'New trio' }).click();
  const first = await page.getByTestId('ss-subject').textContent();
  const prompts = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await expect(page.getByTestId('ss-resources')).toBeVisible();
    prompts.add((await page.getByTestId('game-stage').locator('h2[tabindex="-1"]').textContent())!);
    await page.locator('#estimate').fill('12345');
    await page.locator('#estimate').press('Enter');
    await expect(page.getByTestId('ss-locked')).toBeVisible();
    if (!i) {
      await page.reload();
      await page.getByRole('button', { name: 'Resume', exact: true }).click();
    } else
      await page.getByRole('button', { name: i === 2 ? 'Results' : 'Next', exact: true }).click();
  }
  expect(prompts.size).toBe(3);
  await page.getByRole('button', { name: 'Copy challenge' }).click();
  const result = await page.getByLabel('Result', { exact: true }).inputValue();
  const url = result.split('\n').at(-1)!;
  expect(url).toMatch(/#\/game\/scale-shift\?trio=v2-\d+-\d+-\d+$/);
  expect(result).not.toContain(first);
  await expectNoHorizontalOverflow(page);
  const tab = await context.newPage();
  await freshStart(tab, new URL(url).hash.slice(1), 'es');
  await tab.getByRole('button', { name: 'Jugar al reto compartido' }).click();
  await expect(tab.getByTestId('ss-resources')).toContainText('Planificación de recursos');
  await expect(tab.locator('#estimate')).toHaveValue('');
  await expectNoHorizontalOverflow(tab);
  await tab.close();
});

for (const pack of ['v1', 'v2'] as const) {
  test(
    pack + ' compares measurements only after locking and preserves the scored answer',
    async ({ page, isMobile }) => {
      const es = isMobile;
      const ids = [896, 3385, 4803];
      const run = {
        ids: ids.map((i) => (pack === 'v2' ? i + 5008 : i)),
        guesses: [1000, 1000, 1000],
      };
      await freshStart(
        page,
        '/game/scale-shift?trio=' + pack + '-' + ids.join('-'),
        es ? 'es' : 'en',
      );
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      await button(es ? 'Jugar al reto compartido' : 'Play shared challenge').click();
      for (const [index, domain] of ['esbnyc.com', 'epa.gov', 'chara.gsu.edu'].entries()) {
        const info = page.getByTestId('ss-comparison');
        await expect(info).toHaveCount(0);
        await page.locator('#estimate').fill('1000');
        await page.locator('#estimate').press('Enter');
        await info.locator('summary').click();
        await expect(info.locator('a')).toHaveAttribute(
          'href',
          new RegExp(domain.replaceAll('.', '\\.')),
        );
        await expect(info).toContainText(es ? 'medida' : 'measurement');
        if (index === 0)
          await expect(page.getByTestId('ss-alternative')).toContainText(
            es ? 'puntuación' : 'score',
          );
        else await expect(page.getByTestId('ss-alternative')).toHaveCount(0);
        await expectNoHorizontalOverflow(page);
        await button(
          index === 2 ? (es ? 'Resultados' : 'Results') : es ? 'Siguiente' : 'Next',
        ).click();
      }
      await expect(page.getByTestId('ss-score')).toHaveText(
        score(run).toLocaleString(es ? 'es' : 'en', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }) + '×',
      );
    },
  );
}
