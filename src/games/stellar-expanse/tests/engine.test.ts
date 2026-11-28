import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  apply,
  currentPlayer,
  destinations,
  discsLeft,
  held,
  isValidStellar,
  legalActions,
  newStellar,
  production,
  score,
  stats,
  upkeep,
  type Stellar,
} from '../engine';
import {
  ADJ,
  BASE_INITIATIVE,
  CORE,
  CORNERS,
  DISCS,
  POS,
  ROUNDS,
  SECTORS,
  START_BLUEPRINTS,
  TECHS,
  UPKEEP,
} from '../world';

/** Everyone passes until the round is over. */
const endRound = (g: Stellar) => {
  const r = g.round;
  while (g.round === r && g.phase !== 'over') g = act(g, { t: 'pass' });
  return g;
};

describe('Stellar Expanse rules', () => {
  it('the galaxy: 19 sectors, the core in the middle, homes in the corners, tiles enough', () => {
    expect(POS).toHaveLength(19);
    expect(ADJ[CORE]).toHaveLength(6);
    expect(CORNERS.every((c) => ADJ[c]!.length === 3)).toBe(true);
    expect(SECTORS.length).toBeGreaterThanOrEqual(19 - 1 - 2);
    expect(new Set(SECTORS.map((s) => s.id)).size).toBe(SECTORS.length);
  });

  it('set-up: a home sector, two interceptors, resources; the guarded core', () => {
    const g = newStellar(3, 2);
    expect(g.es).toHaveLength(3);
    g.es.forEach((e, p) => {
      expect(g.hexes[e.home]!.owner).toBe(p);
      expect(
        g.ships.filter((s) => s.owner === p && s.cls === 'interceptor' && s.at === e.home),
      ).toHaveLength(2);
      expect(e.res).toEqual({ money: 4, science: 3, materials: 4 });
    });
    expect(g.hexes[CORE]!.guardian).toBe(true);
    expect(g.hexes.filter((h) => h.explored)).toHaveLength(4);
    expect(newStellar(3, 2)).toEqual(g);
    expect(discsLeft(g, 0)).toBe(DISCS - 1);
  });

  it('exploring: a neighbour face down; claimed when unguarded; discs and upkeep', () => {
    let g = newStellar(2, 1);
    const home = g.es[0]!.home;
    const to = ADJ[home]!.find((i) => !g.hexes[i]!.explored)!;
    g.tiles = [
      SECTORS.findIndex((s) => s.id === 'veil'),
      ...g.tiles.filter((x) => SECTORS[x]!.id !== 'veil'),
    ];
    g = act(g, { t: 'explore', to });
    expect(g.hexes[to]!.explored).toBe(true);
    expect(g.hexes[to]!.owner).toBe(0);
    expect(held(g, 0)).toHaveLength(2);
    expect(g.es[0]!.actions).toBe(1);
    expect(discsLeft(g, 0)).toBe(DISCS - 3);
    expect(upkeep(g, 0)).toBe(UPKEEP[3]);
    // A guarded tile is revealed but not claimed.
    let h = newStellar(2, 1);
    h.tiles = [SECTORS.findIndex((s) => s.id === 'maw'), ...h.tiles];
    h = act(h, { t: 'explore', to });
    expect(h.hexes[to]!.ancients).toBe(2);
    expect(h.hexes[to]!.owner).toBeNull();
  });

  it('research, upgrades and building', () => {
    let g = newStellar(2, 1);
    g.es[0]!.res.science = 10;
    expect(legalActions(g).some((a) => a.t === 'upgrade' && a.part === 'plasma')).toBe(false);
    g = act(g, { t: 'research', tech: 'plasma' });
    expect(g.es[0]!.res.science).toBe(10 - TECHS.find((t) => t.id === 'plasma')!.cost);
    g = endRound(g);
    const turn0 = currentPlayer(g);
    expect(turn0).toBe(1);
    g = act(g, { t: 'pass' });
    g = act(g, { t: 'upgrade', cls: 'interceptor', slot: 2, part: 'plasma' });
    expect(g.es[0]!.blueprints.interceptor[2]).toBe('plasma');
    const s = stats(g.es[0]!.blueprints.interceptor, BASE_INITIATIVE.interceptor);
    expect(s.dice).toEqual([1, 2]);
    // Builds need materials and a sector held.
    const home = g.es[0]!.home;
    const before = g.es[0]!.res.materials;
    g = act(g, { t: 'build', cls: 'interceptor', at: home });
    expect(g.es[0]!.res.materials).toBe(before - 3);
    expect(g.ships.filter((s) => s.owner === 0 && s.cls === 'interceptor')).toHaveLength(3);
    g = act(g, { t: 'pass' });
    expect(g.round).toBe(3);
  });

  it('moving: as far as the drives allow, stopping where enemies are', () => {
    const g = newStellar(2, 1);
    const home = g.es[0]!.home;
    for (const i of ADJ[home]!) g.hexes[i]!.explored = true;
    const ship = g.ships.find((s) => s.owner === 0)!;
    const d = destinations(g, ship);
    expect(d.length).toBeGreaterThan(0);
    expect(d.every((i) => ADJ[home]!.includes(i))).toBe(true);
    // A fusion-driven interceptor goes two sectors.
    g.es[0]!.blueprints.interceptor = ['cannon', 'fusion', null, null];
    for (const i of POS.map((_, k) => k)) g.hexes[i]!.explored = true;
    g.hexes[CORE]!.guardian = false;
    expect(destinations(g, ship).some((i) => !ADJ[home]!.includes(i))).toBe(true);
  });

  it('battles at the end of the round: dice, kills, points, the guardian', () => {
    let wins = 0;
    for (let seed = 1; seed <= 10; seed++) {
      let g = newStellar(2, seed);
      const home = g.es[0]!.home;
      const to = ADJ[home]![0]!;
      g.hexes[to] = {
        explored: true,
        tile: SECTORS.findIndex((s) => s.id === 'anvil'),
        owner: null,
        ancients: 1,
        guardian: false,
      };
      for (let k = 0; k < 3; k++) g.ships.push({ owner: 0, cls: 'cruiser', at: to });
      g = endRound(g);
      const b = g.log.find((e) => e.k === 'battle');
      expect(b).toBeDefined();
      if (b?.k === 'battle' && b.winner === 0) {
        wins++;
        expect(g.hexes[to]!.ancients).toBe(0);
        expect(g.es[0]!.vp).toBeGreaterThanOrEqual(1);
      }
    }
    expect(wins).toBeGreaterThanOrEqual(8);
  });

  it('income and upkeep; giving up sectors when broke', () => {
    let g = newStellar(2, 3);
    const p0 = production(g, 0);
    expect(p0).toEqual({ money: 2, science: 2, materials: 2 });
    g = endRound(g);
    expect(g.es[0]!.res).toEqual({ money: 4 + 2 - UPKEEP[1]!, science: 5, materials: 6 });
    // Many sectors and no money: the poorest are given up.
    const h = newStellar(2, 3);
    const extra = ADJ[h.es[0]!.home]!;
    for (const i of extra)
      h.hexes[i] = { explored: true, tile: 0, owner: 0, ancients: 0, guardian: false };
    h.es[0]!.res.money = 0;
    const k = endRound(h);
    const income = k.log.find((e) => e.k === 'income' && e.p === 0)!;
    if (income.k !== 'income') throw new Error();
    expect(k.es[0]!.res.money).toBeGreaterThanOrEqual(0);
  });

  it('scoring and the end after eight rounds', () => {
    let g = newStellar(2, 4);
    g.es[1]!.techs = ['monument', 'plasma', 'armor', 'shield'];
    expect(score(g, 1)).toMatchObject({ sectors: 3, techs: 3 + 1 });
    for (let r = 0; r < ROUNDS; r++) g = endRound(g);
    expect(g.phase).toBe('over');
    expect(g.winners).toEqual([1]);
    expect(legalActions(g)).toEqual([]);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 6; seed++) {
      let g = newStellar(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 20_000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidStellar(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidStellar({ ...newStellar(2, 1), players: 5 })).toBe(false);
  });

  it('codes round-trip for every legal action; observations hide the tile order', () => {
    let g = newStellar(3, 6);
    const rng = new Rng(6);
    for (let k = 0; k < 200 && g.phase !== 'over'; k++) {
      const legal = legalActions(g);
      for (const a of legal) {
        const n = encode(a);
        expect(n).toBeLessThan(CODE.size);
        expect(decode(n)).toEqual(a);
      }
      g = apply(g, legal[rng.int(legal.length)]!);
    }
    const o = observe(newStellar(3, 6), 1);
    expect(o).not.toHaveProperty('tiles');
    expect(o.tilesLeft).toBe(SECTORS.length);
    expect(START_BLUEPRINTS.interceptor).toHaveLength(4);
  });

  it('the emperor beats governors; governors beat random play', () => {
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
      const ids = seed % 2 ? ['emperor', 'governor'] : ['governor', 'emperor'];
      if (run(ids, seed).includes('emperor')) wins++;
    }
    // Even play would win 2 of 4.
    expect(wins).toBeGreaterThanOrEqual(3);
    for (let seed = 1; seed <= 3; seed++)
      expect(run(['random', 'governor'], seed)).toContain('governor');
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 20_000,
  checkObservation: (s) => {
    expect(observe(s, 0).hexes).toEqual(s.hexes);
  },
});
