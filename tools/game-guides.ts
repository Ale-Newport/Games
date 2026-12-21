/** Build static, bilingual guides from the same localized manifests as the library.
 * Run after Vite. No game code or runtime network requests are needed. */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { familyOf } from '../src/data/families';
import type { GameManifest } from '../src/core/game-engine/types';

const root = 'https://ale-newport.github.io/Games/';
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.svg?url'))
      return {
        format: 'module',
        source: 'export default ' + JSON.stringify(url.split('?')[0]),
        shortCircuit: true,
      };
    return next(url, context);
  },
});
const { MANIFESTS } = await import('../src/games/registry.ts');
hooks.deregister();
const groups = new Map<string, GameManifest[]>();
for (const m of MANIFESTS) {
  const id = familyOf(m.id)?.id ?? m.id;
  const members = groups.get(id) ?? [];
  if (members.length && familyOf(members[0]!.id) !== familyOf(m.id))
    throw Error('Slug conflict ' + id);
  groups.set(id, [...members, m]);
}
const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const paths = [''];
const put = (path: string, text: string) => writeFileSync('dist/' + path, text);
const css = `*{box-sizing:border-box}body{margin:auto;max-width:950px;padding:24px;color:#faf5ff;background:#100b20;font:1.13rem/1.6 system-ui,sans-serif}a{color:#69edff;text-underline-offset:4px}nav,footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));align-items:start;gap:24px;margin:32px 0;padding:24px;background:#20163c;border-radius:20px}img{width:100%;height:auto;border-radius:10px}h1,h2{line-height:1.2}h1{font-size:clamp(2rem,6vw,4rem)}h2{margin-top:0}small{color:#fdd14b}.play{display:inline-block;background:#ff559b;color:#1b0818;text-decoration:none;padding:10px 24px;font-weight:bold;border-radius:10px}a:focus-visible{outline:3px solid #fff;outline-offset:5px}`;
mkdirSync('dist/guide', { recursive: true });
put('guide/style.css', css);
copyFileSync('docs/media/scale-shift/scale-calculator-desktop.png', 'dist/guide/scale-shift.png');
for (const [id, games] of groups) {
  const first = games[0]!;
  const label = familyOf(first.id)?.name ?? first.title;
  const slug = 'guide/' + id + '/';
  const image = root + (id === 'scale-shift' ? 'guide/scale-shift.png' : 'og-image.png');
  mkdirSync('dist/' + slug + 'es', { recursive: true });
  for (const m of games) copyFileSync(new URL(m.preview), 'dist/' + slug + m.id + '.svg');
  for (const lang of ['en', 'es'] as const) {
    const es = lang === 'es';
    const path = slug + (es ? 'es/' : '');
    paths.push(path);
    const base = es ? '../../../' : '../../';
    const url = root + path;
    const title = esc(label[lang]) + ' · Arcade AI Lab';
    const description = esc(
      games.length === 1 ? first.tagline[lang] : games.map((m) => m.title[lang]).join(' · '),
    );
    const related = [...groups]
      .filter(([other, list]) => other !== id && list[0]!.category === first.category)
      .slice(0, 3);
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: label[lang],
      url,
      inLanguage: lang,
      gamePlatform: 'Web browser',
      isAccessibleForFree: true,
      genre: first.genre[lang],
    };
    const cards = games
      .map(
        (
          m,
        ) => `<article><img width="320" height="200" alt="${esc(m.title[lang])}" src="${es ? '../' : ''}${m.id}.svg"><div>
 <h2>${esc(games.length === 1 ? m.genre[lang] : m.title[lang])}</h2>
 <small>${m.players.min}${m.players.max === m.players.min ? '' : '–' + m.players.max} P · ${m.sessionMinutes} min · ${es ? 'Complejidad' : 'Complexity'} ${m.complexity}/5</small>
 <p>${esc(m.description[lang])}</p>
 <a class="play" href="${base}#/game/${m.id}">${es ? 'Jugar' : 'Play'} · ${esc(m.title[lang])}</a></div></article>`,
      )
      .join('\n');
    put(
      path + 'index.html',
      `<!doctype html><html lang="${lang}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${root + slug}"><link rel="alternate" hreflang="es" href="${root + slug}es/">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg"><link rel="stylesheet" href="${base}guide/style.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head><body>
<nav><a href="${base}#/library">← Arcade AI Lab</a><a href="${es ? '../' : 'es/'}" lang="${es ? 'en' : 'es'}">${es ? 'English' : 'Español'}</a></nav>
<main><h1>${esc(label[lang])}</h1><p>${description}</p>${cards}</main>
<h2>${es ? 'Otros juegos' : 'More games'}</h2>
<footer>${related.map(([other, list]) => `<a href="${base}guide/${other}/${es ? 'es/' : ''}">${esc((familyOf(list[0]!.id)?.name ?? list[0]!.title)[lang])}</a>`).join('')}</footer>
</body></html>`,
    );
  }
}
put(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((p) => '<url><loc>' + root + p + '</loc></url>').join('\n') +
    '\n</urlset>\n',
);
console.log(groups.size + ' guides in two languages, ' + MANIFESTS.length + ' launch targets');
