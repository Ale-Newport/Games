import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  apply,
  canFound,
  cityAt,
  collectSpaces,
  collectYield,
  isValidRise,
  legalActions,
  newRise,
  pay,
  score,
  size,
  type Rise,
} from '../engine';
import { ADJ, ADVANCES, HOMES, POS, RADIUS, ROUNDS, TERRAIN_POOL, distance } from '../world';

const home = (g: Rise, p: number) => g.ps[p]!.home;
/** A 2-player game with all land plains around player 0's home. */
function plain(seed = 1): Rise {
  const g = newRise(2, seed);
  g.terrain = g.terrain.map(() => 'plains');
  return g;
}
/** A pass ends the turn whatever actions are left. */
const endTurn = (g: Rise) => (g.phase === 'over' ? g : act(g, { t: 'pass' }));

describe('Rise of Cultures rules', () => {
  it('the land: 61 hexes, neighbours, homes, terrain per seed', () => {
    expect(POS).toHaveLength(3 * RADIUS * (RADIUS + 1) + 1);
    expect(ADJ[0]).toHaveLength(6);
    expect(Math.max(...POS.map((_, s) => distance(0, s)))).toBe(RADIUS);
    expect(TERRAIN_POOL).toHaveLength(POS.length - HOMES.length);
    const g = newRise(4, 3);
    expect(g.terrain.filter((x) => x === 'water')).toHaveLength(6);
    for (const h of HOMES) expect(g.terrain[h]).toBe('plains');
    expect(newRise(4, 3)).toEqual(g);
    expect(new Set(g.ps.map((pl) => pl.home)).size).toBe(4);
    expect(g.objectives).toHaveLength(6);
  });

  it('set-up: a city, a settler and an army at home; three actions', () => {
    const g = newRise(3, 2);
    for (const pl of g.ps) {
      expect(pl.cities).toHaveLength(1);
      expect(pl.units.map((u) => u.kind).sort()).toEqual(['army', 'settler']);
      expect(pl.res).toEqual({ food: 2, wood: 2, ore: 2, ideas: 1, gold: 1 });
    }
    expect([g.turn, g.actions, g.round]).toEqual([0, 3, 1]);
  });

  it('paying: ideas then gold stand in for food on advances, gold for anything', () => {
    expect(pay({ food: 1, wood: 0, ore: 0, ideas: 1, gold: 0 }, { food: 2 }, true)).toMatchObject({
      food: 0,
      ideas: 0,
    });
    expect(pay({ food: 1, wood: 0, ore: 0, ideas: 0, gold: 1 }, { food: 2 })).toMatchObject({
      gold: 0,
    });
    expect(pay({ food: 0, wood: 0, ore: 0, ideas: 3, gold: 0 }, { food: 1 })).toBeNull();
  });

  it('advances: cost, prerequisites, tokens, buildings they unlock', () => {
    let g = newRise(2, 1);
    expect(legalActions(g).some((a) => a.t === 'advance' && a.id === 'roads')).toBe(false);
    g = act(g, { t: 'advance', id: 'mining' });
    const pl = g.ps[0]!;
    expect(pl.advances).toEqual(['mining']);
    expect(pl.res.food).toBe(0);
    expect(pl.culture).toBe(1);
    expect(g.actions).toBe(2);
    expect(legalActions(g).some((a) => a.t === 'build' && a.b === 'mine')).toBe(true);
    expect(ADVANCES.filter((a) => a.unlocks)).toHaveLength(7);
  });

  it('collecting: own space plus one per size; happy one more, angry only one; buildings add', () => {
    const g = plain();
    const c = g.ps[0]!.cities[0]!;
    expect(collectSpaces(g, 0, c, 'food')).toHaveLength(2);
    c.mood = 2;
    expect(collectSpaces(g, 0, c, 'food')).toHaveLength(3);
    c.mood = 0;
    expect(collectSpaces(g, 0, c, 'food')).toHaveLength(1);
    c.mood = 1;
    c.buildings.push('farm', 'market');
    expect(collectYield(g, 0, c, 'food')).toEqual({ food: 5, gold: 1 });
    // Focus picks the terrain first.
    g.terrain[ADJ[c.at]![0]!] = 'hills';
    expect(collectYield(g, 0, c, 'ore')).toMatchObject({ ore: 1 });
  });

  it('a second activation in a round lowers the mood; angry cities cannot act', () => {
    let g = plain();
    const at = home(g, 0);
    g = act(g, { t: 'collect', at, focus: 'food' });
    expect(g.ps[0]!.cities[0]!.mood).toBe(1);
    g = act(g, { t: 'collect', at, focus: 'food' });
    expect(g.ps[0]!.cities[0]!.mood).toBe(0);
    g = endTurn(endTurn(endTurn(g)));
    // New round (the other player starts it): the city stays angry until celebrated.
    expect([g.round, g.turn]).toEqual([2, 0]);
    expect(legalActions(g).some((a) => a.t === 'collect' && a.at === at)).toBe(false);
    g.ps[0]!.mood = 5;
    g = act(g, { t: 'celebrate', at });
    expect(g.ps[0]!.cities[0]!.mood).toBe(1);
    expect(g.ps[0]!.mood).toBe(4);
  });

  it('building: cost, one of each, the size cap, ports on the coast, temple and academy', () => {
    let g = plain();
    const at = home(g, 0);
    g.ps[0]!.advances.push('myths', 'writing', 'fishing', 'farming');
    g.ps[0]!.res = { food: 8, wood: 8, ore: 8, ideas: 0, gold: 0 };
    g = act(g, { t: 'build', at, b: 'temple' });
    expect(g.ps[0]!.res).toMatchObject({ food: 7, wood: 7, ore: 7 });
    expect([g.ps[0]!.mood, g.ps[0]!.culture]).toEqual([2, 1]);
    // One city: size 2 at most.
    expect(legalActions(g).some((a) => a.t === 'build')).toBe(false);
    expect(size(g.ps[0]!.cities[0]!)).toBe(2);
    expect(legalActions(g).some((a) => a.t === 'build' && a.b === 'port')).toBe(false);
  });

  it('founding: settlers away from every city; recruiting settlers and armies', () => {
    let g = plain();
    const h = home(g, 0);
    expect(canFound(g, h)).toBe(false);
    expect(canFound(g, ADJ[h]![0]!)).toBe(false);
    const far = POS.map((_, s) => s).find((s) => distance(s, h) === 2)!;
    expect(canFound(g, far)).toBe(true);
    g.ps[0]!.units.find((u) => u.kind === 'settler')!.at = far;
    g = act(g, { t: 'found', at: far });
    expect(g.ps[0]!.cities.map((c) => c.at)).toEqual([h, far]);
    expect(g.ps[0]!.units.filter((u) => u.kind === 'settler')).toHaveLength(0);
    g = act(g, { t: 'recruit', at: h, kind: 'army' });
    expect(g.ps[0]!.units.filter((u) => u.kind === 'army' && u.at === h)).toHaveLength(2);
    expect(g.ps[0]!.res).toMatchObject({ food: 1, ore: 1 });
  });

  it('moving: three steps (four with Roads), stacks move together, settlers avoid enemies', () => {
    let g = plain();
    const h = home(g, 0);
    g.ps[0]!.units.push({ kind: 'army', at: h });
    g = act(g, { t: 'move' });
    expect(g.phase).toBe('move');
    expect(g.steps).toBe(3);
    const to = ADJ[h]![0]!;
    g = act(g, { t: 'step', from: h, to, kind: 'army' });
    expect(g.ps[0]!.units.filter((u) => u.kind === 'army' && u.at === to)).toHaveLength(2);
    g = act(g, { t: 'done' });
    expect(g.phase).toBe('action');
    expect(g.actions).toBe(2);
    // An enemy army next door: settlers may not step in.
    g.ps[1]!.units.push({ kind: 'army', at: ADJ[h]![1]! });
    g = act(g, { t: 'move' });
    expect(legalActions(g)).not.toContainEqual({
      t: 'step',
      from: h,
      to: ADJ[h]![1]!,
      kind: 'settler',
    });
    const r = plain();
    r.ps[0]!.advances.push('roads');
    expect(act(r, { t: 'move' }).steps).toBe(4);
  });

  it('battles: dice from the state, losses, cities taken, settlers lost', () => {
    let wins = 0;
    for (let seed = 1; seed <= 20; seed++) {
      let g = plain(seed);
      const h = home(g, 0);
      const target = ADJ[h]![0]!;
      g.ps[0]!.units.push({ kind: 'army', at: h }, { kind: 'army', at: h });
      g.ps[1]!.units.push({ kind: 'army', at: target });
      g = act(g, { t: 'move' });
      g = act(g, { t: 'step', from: h, to: target, kind: 'army' });
      const b = g.log.find((e) => e.k === 'battle');
      expect(b).toBeDefined();
      if (b?.k === 'battle' && b.b.won) {
        wins++;
        expect(g.ps[1]!.units.filter((u) => u.at === target)).toHaveLength(0);
        expect(g.ps[0]!.battlesWon).toBe(1);
      }
    }
    // Three armies against one win almost always.
    expect(wins).toBeGreaterThanOrEqual(17);
    // An undefended city with a settler is taken.
    let g = plain();
    const enemy = g.ps[1]!.home;
    g.ps[1]!.units = [{ kind: 'settler', at: enemy }];
    const next = ADJ[enemy]![0]!;
    g.ps[0]!.units = [{ kind: 'army', at: next }];
    g = act(g, { t: 'move' });
    g = act(g, { t: 'step', from: next, to: enemy, kind: 'army' });
    expect(cityAt(g, enemy)!.p).toBe(0);
    expect(cityAt(g, enemy)!.c.mood).toBe(0);
    expect(g.ps[1]!.units).toHaveLength(0);
    expect(g.log.some((e) => e.k === 'raze' && e.city)).toBe(true);
  });

  it('objectives at the end of a round; rounds rotate the first player; scoring and the end', () => {
    let g = newRise(2, 5);
    g.objectives = ['advances8', 'wonder', 'cities4', 'size5', 'rich', 'spread'];
    g.ps[1]!.advances = ADVANCES.slice(0, 8).map((a) => a.id);
    g = endTurn(endTurn(g));
    expect(g.ps[1]!.objectives).toEqual(['advances8']);
    expect(g.round).toBe(2);
    expect(g.turn).toBe(1);
    const s = score(g, 1);
    expect(s).toMatchObject({ cities: 1, advances: 4, objectives: 2 });
    while (g.phase !== 'over') g = endTurn(g);
    expect(g.round).toBe(ROUNDS);
    expect(g.winners).toEqual([1]);
    expect(legalActions(g)).toEqual([]);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 9; seed++) {
      let g = newRise(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 20_000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidRise(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidRise({ ...newRise(2, 1), players: 5 })).toBe(false);
  });

  it('codes round-trip for every legal action; observations leave out the generator', () => {
    let g = newRise(3, 4);
    const rng = new Rng(4);
    for (let k = 0; k < 300 && g.phase !== 'over'; k++) {
      const legal = legalActions(g);
      for (const a of legal) {
        const n = encode(a);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(CODE.size);
        expect(decode(n)).toEqual(a);
      }
      g = apply(g, legal[rng.int(legal.length)]!);
    }
    expect(decode(CODE.size)).toBeNull();
    expect(observe(g, 1)).not.toHaveProperty('rng');
  });

  it('the statesman beats chiefs; chiefs beat random play', () => {
    const run = (ids: string[], seed: number) => {
      const agents = ids.map((id) => AGENT_PRESETS.find((a) => a.id === id)!.create());
      let s = env.createInitialState({ players: ids.length }, seed);
      const rng = new Rng(seed * 7);
      while (!env.isTerminal(s)) {
        const p = env.getCurrentPlayer(s);
        s = env.applyAction(s, agents[p]!.selectAction(env, s, p, { rng }));
      }
      return s.winners.map((w) => ids[w]!);
    };
    let wins = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const ids = seed % 2 ? ['statesman', 'chief'] : ['chief', 'statesman'];
      if (run(ids, seed).includes('statesman')) wins++;
    }
    // Even play would win 2 of 4.
    expect(wins).toBeGreaterThanOrEqual(3);
    for (let seed = 1; seed <= 3; seed++) expect(run(['random', 'chief'], seed)).toContain('chief');
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 20_000,
  checkObservation: (s) => {
    expect(observe(s, 0).ps).toEqual(s.ps);
  },
});
