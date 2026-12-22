import { readdirSync } from 'node:fs';
import { sep } from 'node:path';
import { expect, test, type Locator } from '@playwright/test';

// WebKit can change currentSrc after a lazy image enters the viewport.
// Wait for a loaded image before asking the browser to decode that source.
async function decodedUrl(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      locator.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
    )
    .toBe(true);
  return locator.evaluate(async (image: HTMLImageElement) => {
    await image.decode();
    return image.currentSrc;
  });
}

// Exercise the same static build under the repository prefix, without
// depending on the public deployment or a server-side route fallback.
test('a nested Pages guide loads its assets and launches a refreshable camera challenge', async ({
  page,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(90000);
  const root = new URL('Games/', baseURL);
  const build = new Set(
    readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((file) =>
      file.split(sep).join('/'),
    ),
  );
  const broken: string[] = [];
  const files = new Set<string>();
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) {
      broken.push(url.pathname);
      return route.abort();
    }
    const file = url.pathname.slice(root.pathname.length);
    files.add(file);
    const asset = url.pathname.endsWith('/') ? file + 'index.html' : file;
    if (!build.has(asset)) {
      broken.push(file);
      return route.fulfill({ status: 404 });
    }
    await route.fulfill({ path: 'dist/' + asset });
  });
  const guide = 'guide/price-check/' + (isMobile ? 'es/' : '');
  await page.goto(root.href + guide);
  await page.locator('summary').click();
  expect(await decodedUrl(page.locator('details img'))).toBe(root.href + guide + 'round.png');
  expect(files.has(guide + 'round.png')).toBe(true);
  await page.locator('a.play').click();
  await expect(page).toHaveURL(root.href + '#/game/price-check');
  await expect(page.getByTestId('pc-menu')).toBeVisible({ timeout: 20000 });
  const challenge = root.href + '#/game/price-check?launch=c1-37-1';
  await page.goto(challenge);
  await page.reload();
  await expect(page).toHaveURL(challenge);
  await page.getByTestId('pc-cameras').click();
  await expect(page.getByTestId('pc-name')).toContainText('XF 23');
  await expect(page.getByTestId('pc-price')).toHaveCount(0);
  expect([...files].some((file) => file.startsWith('assets/') && file.endsWith('.js'))).toBe(true);
  // The atlas is a lazy data request shared by games under the same prefix.
  const tour = root.href + '#/game/when-and-where?arena=1&deal=3&opt_seconds=0&opt_tour=v1-1';
  await page.goto(tour);
  await page.reload();
  await expect(page.getByTestId('ww-route')).toHaveValue('1');
  await page.getByTestId('ww-start').click();
  await expect(page.getByTestId('ww-map').locator('path')).toHaveCount(200, { timeout: 20000 });
  expect([...files].filter((file) => /^assets\/world-50m-[^/]+\.json$/.test(file))).toHaveLength(1);
  await page.getByTestId('ww-map').press('Home');
  await page.getByTestId('ww-guess').click();
  await expect(page.getByTestId('ww-reveal')).toContainText('1968');
  // Shared ruleset IDs must not trigger a request per game before the first turn.
  expect([...files].filter((file) => file.startsWith('assets/rules-meta-'))).toEqual([]);
  // A direct game visit needs no catalogue artwork. The small SVG used to
  // be embedded in the entry script even when the library was never opened.
  expect([...files].some((file) => file.startsWith('assets/preview-'))).toBe(false);
  await page.goto(root.href + '#/library?q=price-check');
  const cover = page.getByTestId('game-card-price-check').locator('img');
  await expect(cover).toHaveAttribute('loading', 'lazy');
  const url = await decodedUrl(cover);
  expect(url.startsWith(root.href + 'assets/preview-')).toBe(true);
  expect(files.has(url.slice(root.href.length))).toBe(true);
  expect(broken).toEqual([]);
});
