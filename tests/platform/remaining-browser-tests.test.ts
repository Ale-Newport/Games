import { expect, it } from 'vitest';
import { remainingTests } from '../../tools/remaining-browser-tests';

const name = 'games/a.spec.ts:31:5 › suite › acción (1s)';
const inventory = [
  'Listing tests:',
  '  [desktop] › ' + name,
  '  [mobile] › ' + name,
  'Total: 2 tests in 1 file',
].join('\r\n');
const pass = '  ✓    1 [desktop] › tests/e2e/' + name + ' (2.1s)';

it('matches only finished passes and preserves profile, numbers, accents and nested titles', () => {
  const log =
    '\u001b[33m' + pass + '\u001b[0m\n' + pass.replace('desktop', 'mobile').replace('✓', '✘');
  expect(remainingTests(inventory, [log]).pending).toEqual(['[mobile] › ' + name]);
  expect(
    remainingTests(inventory, [log, pass.replace('desktop', 'mobile').replace('2.1s', '900ms')])
      .pending,
  ).toEqual([]);
  expect(remainingTests(inventory, [pass.slice(0, -3)]).pending).toHaveLength(2);
});

it('rejects duplicate passes, mixed revisions and truncated inventories', () => {
  expect(() => remainingTests(inventory, [pass, pass])).toThrow('repeated');
  expect(() => remainingTests(inventory, [pass.replace('31:5', '32:5')])).toThrow('Stale');
  expect(() => remainingTests(inventory.split('Total')[0]!, [])).toThrow('complete');
  expect(() => remainingTests(inventory.replace('mobile', 'desktop'), [])).toThrow('unambiguous');
});
