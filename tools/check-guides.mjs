import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { ROADMAP } from '../src/data/roadmap.ts';
const root = 'https://ale-newport.github.io/Games/';
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const pages = [
  ...new JSDOM(sitemap, { contentType: 'text/xml' }).window.document.querySelectorAll('loc'),
].map((e) => e.textContent);
assert.equal(pages[0], root);
assert.equal(new Set(pages).size, pages.length);
const launches = { en: [], es: [] };
for (const url of pages.slice(1)) {
  assert.ok(url.startsWith(root + 'guide/'));
  const src = readFileSync('dist/' + url.slice(root.length) + 'index.html', 'utf8');
  const doc = JSDOM.fragment(src);
  const lang = url.endsWith('/es/') ? 'es' : 'en';
  assert.ok(src.includes('<html lang="' + lang + '">'));
  assert.equal(doc.querySelector('link[rel=canonical]')?.getAttribute('href'), url);
  assert.equal(
    JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent).url,
    url,
  );
  assert.ok(doc.querySelector('h1')?.textContent.trim());
  for (const locale of ['en', 'es'])
    assert.ok(
      pages.includes(doc.querySelector('link[hreflang=' + locale + ']').getAttribute('href')),
    );
  for (const el of doc.querySelectorAll('[href],[src],meta[property="og:image"]')) {
    const target = new URL(
      el.getAttribute('href') || el.getAttribute('src') || el.getAttribute('content'),
      url,
    );
    assert.ok(target.href.startsWith(root), target.href);
    const file = target.pathname.slice(new URL(root).pathname.length);
    assert.ok(
      existsSync('dist/' + file + (file === '' || file.endsWith('/') ? 'index.html' : '')),
      url + ' -> ' + target.href,
    );
    if (target.hash.startsWith('#/game/')) {
      assert.equal(file, '');
      launches[lang].push(target.hash.slice(7));
    }
  }
}
for (const ids of Object.values(launches))
  assert.deepEqual(ids.sort(), ROADMAP.map((g) => g.id).sort());
console.log(
  pages.length - 1,
  'guide pages linked, all assets present and each game reachable once per language.',
);
