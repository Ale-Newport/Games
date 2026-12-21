import { it, expect } from 'vitest';
import { SOCCER } from '../../disc-soccer/definition';
import { DUEL } from '../../stack-duel/definition';
import { SNAKES } from '../../snake-arena/definition';
import { CELLS } from '../../cell-arena/definition';
import { OPTIONS, create } from '../../blocky-arena-fps/definition';
import { newRide, type Mode } from '../../painted-night-ride/sim';
import { challengeParams, readDeal, readOptions } from './Challenge';
for (const game of [
  SOCCER,
  DUEL,
  SNAKES,
  CELLS,
  { id: 'fps', options: OPTIONS, init: create },
  {
    id: 'ride',
    options: [{ id: 'ride', values: ['starlight', 'constellation', 'free'], initial: 'starlight' }],
    init: (seed: number, o: Record<string, string>) => newRide(seed, o.ride as Mode),
  },
]) {
  it('replays the initial state for ' + game.id, () => {
    const opts = Object.fromEntries(game.options.map((o) => [o.id, o.values.at(-1)!]));
    const params = challengeParams(game.options, { ...opts, nickname: 'private' }, 735);
    expect(JSON.stringify(params)).not.toContain('private');
    expect(game.init(readDeal(params)!, readOptions(game.options, params))).toEqual(
      game.init(735, opts),
    );
  });
}
it('ignores malformed and obsolete challenge options', () => {
  for (const deal of ['0', 'NaN', '-1', '1.2', '4294967296']) expect(readDeal({ deal })).toBeNull();
  for (const params of [
    { arena: '2', deal: '1', opt_level: 'hard' },
    { arena: '1', deal: '3', opt_level: 'impossible' },
  ]) {
    expect(readOptions(SOCCER.options, params).level).toBe('medium');
  }
});
