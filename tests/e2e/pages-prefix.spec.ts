import { readdirSync } from 'node:fs';
import { sep } from 'node:path';
import { expect, test } from '@playwright/test';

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
  await page.locator('details img').evaluate((node: HTMLImageElement) => node.decode());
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
  expect(broken).toEqual([]);
});
