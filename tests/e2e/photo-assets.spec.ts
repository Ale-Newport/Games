import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

for (const game of ['aerial-eye', 'price-check']) {
  test(game + ' loads every credited JPEG from its production module', async ({ page }) => {
    test.setTimeout(180000);
    const root = join('src/games', game);
    const assets = join('dist', 'assets');
    const files = readdirSync(assets);
    const credits = JSON.parse(readFileSync(join(root, 'credits.json'), 'utf8')) as Record<
      string,
      { file: string }
    >;
    const ids = Object.keys(credits).sort();
    expect(ids.map((id) => id + '.jpg')).toEqual(
      readdirSync(join(root, 'images'))
        .filter((name) => name.endsWith('.jpg'))
        .sort(),
    );
    const modules = ids.map((id) => {
      const paths = files.filter((path) => path.startsWith(id + '-') && path.endsWith('.js'));
      expect(paths, id).toHaveLength(1);
      return { id, path: './assets/' + paths[0] };
    });
    await page.goto('./');
    // Keep only a handful of decoded images alive at once on narrow devices.
    for (let i = 0; i < modules.length; i += 6) {
      const loaded = await page.evaluate(
        async (batch) =>
          Promise.all(
            batch.map(async ({ id, path }) => {
              try {
                const image = new Image();
                const url = new URL(path, document.baseURI).href;
                const asset = await import(url);
                image.src = asset.default;
                await image.decode();
                if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
                return { id, src: image.src };
              } catch (error) {
                throw new Error(id + ' failed to decode', { cause: error });
              }
            }),
          ),
        modules.slice(i, i + 6),
      );
      for (const { id, src } of loaded) {
        // Vite may inline a small file or share the same URL across multiple items.
        const original = readFileSync(join(root, 'images', id + '.jpg'));
        const prefix = 'data:image/jpeg;base64,';
        const bundled = src.startsWith(prefix)
          ? Buffer.from(src.slice(prefix.length), 'base64')
          : readFileSync(join(assets, new URL(src).pathname.split('/').pop()!));
        expect(bundled.equals(original), id + ' ' + credits[id]!.file).toBe(true);
      }
    }
  });
}
