/**
 * Check the shipped photo credits against current Commons metadata, without
 * downloading images. Run with node --import tsx tools/check-photo-credits.ts.
 * --apply-attributions only adds missing attribution lines from matching files.
 * Review the diff before committing. Licence or author changes need manual review.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { join } from 'node:path';
import { creator, plain, reviewedCredit } from './commons-credit';

type Credit = {
  file: string;
  artist: string;
  license: string;
  licenseUrl: string;
  attribution?: string;
};
type Page = { title: string; imageinfo?: { extmetadata: Record<string, { value: string }> }[] };
const canonical = (url: string) => url.replace(/^http:/, 'https:').replace(/\/$/, '');
const key = (file: string) =>
  file
    .replace(/^File:/, '')
    .replace(/_/g, ' ')
    .normalize('NFC');
let issues = 0;
for (const game of ['aerial-eye', 'price-check']) {
  const path = join(import.meta.dirname, '..', 'src', 'games', game, 'credits.json');
  const credits = JSON.parse(readFileSync(path, 'utf8')) as Record<string, Credit>;
  const files = [...new Set(Object.values(credits).map((c) => c.file))];
  const pages = new Map<string, Page>();
  for (let i = 0; i < files.length; i += 25) {
    if (i) await wait(1100);
    const url = new URL('https://commons.wikimedia.org/w/api.php');
    url.search = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'imageinfo',
      iiprop: 'extmetadata',
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|Attribution',
      titles: files
        .slice(i, i + 25)
        .map((f) => 'File:' + f)
        .join('|'),
    }).toString();
    const result = JSON.parse(
      execFileSync(
        'curl',
        [
          '-fsS',
          '--max-time',
          '35',
          '--retry',
          '2',
          '-A',
          'ArcadeAILab/1.1 credit review (https://github.com/ale-newport/Games)',
          url.href,
        ],
        { encoding: 'utf8' },
      ),
    ) as { query?: { pages: Page[] } };
    if (!result.query) throw new Error('No Commons metadata for batch ' + i);
    for (const page of result.query.pages) pages.set(key(page.title), page);
  }
  let added = 0,
    matched = 0;
  for (const [id, c] of Object.entries(credits)) {
    const meta = pages.get(key(c.file))?.imageinfo?.[0]?.extmetadata;
    if (!meta) {
      console.error(game, id, 'file missing', c.file);
      issues++;
      continue;
    }
    const { artist, license, licenseUrl, attribution } = reviewedCredit(c.file, {
      artist: creator(meta.Artist?.value),
      license: plain(meta.LicenseShortName?.value),
      licenseUrl: meta.LicenseUrl?.value ?? '',
      attribution: plain(meta.Attribution?.value),
    });
    if (
      artist !== c.artist ||
      license !== c.license ||
      canonical(licenseUrl) !== canonical(c.licenseUrl) ||
      (c.attribution && c.attribution !== attribution)
    ) {
      console.error(game, id, c.file, { artist, license, licenseUrl, attribution });
      issues++;
      continue;
    }
    matched++;
    if (attribution && !c.attribution && attribution !== artist) {
      console.log(game, id, 'additional credit', attribution);
      c.attribution = attribution;
      added++;
    }
  }
  console.log(
    game,
    files.length,
    'unique files,',
    matched,
    'of',
    Object.keys(credits).length,
    'matching records,',
    added,
    'additional attributions',
  );
  if (added && process.argv.includes('--apply-attributions'))
    writeFileSync(path, JSON.stringify(credits, null, game === 'aerial-eye' ? 1 : 2) + '\n');
  else issues += added;
}
if (issues) process.exitCode = 1;
