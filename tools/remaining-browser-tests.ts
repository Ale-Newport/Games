/** Compare --list and interrupted list-reporter logs from the same checkout and build.
 * Redirect stdout to a file for --test-list. Treat skipped and failed tests as pending.
 */
import { readFileSync } from 'node:fs';
import { stripVTControlCharacters } from 'node:util';
import { pathToFileURL } from 'node:url';

export function remainingTests(list: string, runs: string[]) {
  const clean = stripVTControlCharacters(list);
  const total = Number(/^Total: (\d+) tests? in /m.exec(clean)?.[1]);
  const titles = clean
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^\[[^\]]+\] › /.test(line));
  const pending = new Set(titles);
  if (!total || total !== titles.length || total !== pending.size)
    throw new Error(
      'Expected a complete, unambiguous Playwright --list --reporter=list inventory.',
    );
  for (const log of runs) {
    for (const line of stripVTControlCharacters(log).split(/\r?\n/)) {
      const match = /^\s*✓\s+\d+ (\[[^\]]+\] › )(?:tests\/e2e\/)?(.+) \([\d.]+(?:ms|s|m|h)\)$/.exec(
        line,
      );
      if (!match) continue;
      const title = match[1]! + match[2]!;
      if (!pending.delete(title)) throw new Error('Stale or repeated pass: ' + title);
    }
  }
  return { total, pending: [...pending] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [inventory, ...logs] = process.argv.slice(2);
  if (!inventory || !logs.length)
    throw new Error('Usage: remaining-browser-tests.ts inventory.log run.log [other.log ...]');
  const read = (file: string) => readFileSync(file, 'utf8');
  const { pending, total } = remainingTests(read(inventory), logs.map(read));
  console.error(`${total - pending.length} of ${total} passed, ${pending.length} pending`);
  if (pending.length) process.stdout.write(pending.join('\n') + '\n');
}
