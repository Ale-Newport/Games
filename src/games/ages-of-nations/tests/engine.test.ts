import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  buildCost,
  eats,
  growCost,
  isLegal,
  isValidAges,
  kindWorkers,
  legalActions,
  needHappy,
  newAges,
  output,
  stageCost,
  totalWorkers,
  type Action,
  type Ages,
} from '../engine';
import {
  CARDS,
  cardIndex as cardIndexOf,
  EVENTS,
  KINDS,
  MAX_ROUNDS,
  ROUNDS_PER_AGE,
  ROW,
  ROW_COSTS,
  SLIDE,
} from '../world';

/** A game with a given card put into row slot 0. */
function withCard(id: string, seed = 1, players = 2): Ages {
  const g = newAges(players, seed);
  const i = cardIndexOf(id);
  for (const d of g.decks) {
    const at = d.indexOf(i);
    if (at >= 0) d.splice(at, 1);
  }
  const old = g.row.indexOf(i);
  if (old >= 0) g.row[old] = g.decks[0]!.shift()!;
  g.row[0] = i;
  return g;
}
const endAll = (g: Ages) => {
  const r = g.round;
  while (g.round === r && g.phase !== 'over') g = act(g, { t: 'end' });
  return g;
};

describe('Ages of Nations rules', () => {
  it('content: 39 cards in three ages, 18 events, six per age', () => {
    expect(CARDS).toHaveLength(39);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(39);
    for (const age of [1, 2, 3]) {
      expect(EVENTS.filter((e) => e.age === age)).toHaveLength(6);
      expect(CARDS.filter((c) => c.age === age).length).toBeGreaterThanOrEqual(
        2 * ROUNDS_PER_AGE + 1,
      );
    }
    expect(MAX_ROUNDS).toBe(ROUNDS_PER_AGE * 3);
  });

  it('set-up: seven workers, a row of eight age I cards, food and ore', () => {
    const g = newAges(3, 5);
    expect(g.ns).toHaveLength(3);
    expect(g.row).toHaveLength(ROW);
    expect(g.row.every((i) => i !== null && CARDS[i]!.age === 1)).toBe(true);
    for (const n of g.ns) {
      expect(totalWorkers(n)).toBe(8);
      expect(n.idle).toBe(1);
      expect(output(n)).toMatchObject({ food: 2, ore: 2, science: 1, happiness: 1, strength: 1 });
      expect(eats(n)).toBe(2);
      expect([n.civil, n.military, n.food, n.ore]).toEqual([4, 2, 2, 2]);
    }
    expect(newAges(3, 5)).toEqual(g);
  });

  it('growing costs food and a civil action; building uses an idle worker and ore', () => {
    let g = newAges(2, 1);
    expect(growCost(g.ns[0]!)).toBe(4);
    g.ns[0]!.food = 5;
    g = act(g, { t: 'grow' });
    expect(g.ns[0]!.idle).toBe(2);
    expect([g.ns[0]!.food, g.ns[0]!.civil]).toEqual([1, 3]);
    g = act(g, { t: 'build', kind: 'farm', level: 1 });
    expect([g.ns[0]!.workers.farm[0], g.ns[0]!.idle, g.ns[0]!.ore]).toEqual([3, 1, 0]);
    expect(isLegal(g, { t: 'build', kind: 'mine', level: 1 })).toBe(false);
    // Barracks use military actions.
    g.ns[0]!.ore = 10;
    g = act(g, { t: 'build', kind: 'barracks', level: 1 });
    expect([g.ns[0]!.civil, g.ns[0]!.military]).toEqual([2, 1]);
  });

  it('labs, temples and theaters are limited by the government', () => {
    const g = newAges(2, 1);
    const n = g.ns[0]!;
    n.ore = 30;
    n.idle = 4;
    n.workers.theater[0] = 2;
    expect(isLegal(g, { t: 'build', kind: 'theater', level: 1 })).toBe(false);
    expect(isLegal(g, { t: 'build', kind: 'lab', level: 1 })).toBe(true);
    expect(isLegal(g, { t: 'build', kind: 'farm', level: 1 })).toBe(true);
  });

  it('technologies cost science and unlock the next level; upgrades pay the difference', () => {
    let g = withCard('irrigation');
    expect(isLegal(g, { t: 'take', slot: 0 })).toBe(false);
    g.ns[0]!.science = 4;
    g = act(g, { t: 'take', slot: 0 });
    expect(g.ns[0]!.known.farm).toBe(2);
    expect([g.ns[0]!.science, g.ns[0]!.civil]).toEqual([0, 3]);
    expect(g.row[0]).toBeNull();
    g.ns[0]!.ore = 2;
    expect(buildCost(g.ns[0]!, 'farm', 2) - buildCost(g.ns[0]!, 'farm', 1)).toBe(2);
    g = act(g, { t: 'upgrade', kind: 'farm', from: 1, to: 2 });
    expect(g.ns[0]!.workers.farm).toEqual([1, 1, 0]);
    expect(output(g.ns[0]!).food).toBe(3);
    // Level 3 needs level 2 known first.
    const h = withCard('rotation');
    h.ns[0]!.science = 20;
    expect(isLegal(h, { t: 'take', slot: 0 })).toBe(false);
    h.ns[0]!.known.farm = 2;
    expect(isLegal(h, { t: 'take', slot: 0 })).toBe(true);
  });

  it('the row costs more civil actions to the right', () => {
    const g = newAges(2, 3);
    g.ns[0]!.civil = 1;
    const takes = legalActions(g).filter(
      (a): a is Extract<Action, { t: 'take' }> => a.t === 'take',
    );
    expect(takes.every((a) => ROW_COSTS[a.slot] === 1)).toBe(true);
    expect(ROW_COSTS[0]).toBe(1);
    expect(ROW_COSTS[ROW - 1]).toBe(3);
  });

  it('a government changes actions and the urban limit', () => {
    let g = withCard('monarchy');
    g.ns[0]!.science = 6;
    g = act(g, { t: 'take', slot: 0 });
    const n = g.ns[0]!;
    expect(n.gov).toEqual({ civil: 5, military: 3, limit: 3 });
    // One civil action was spent on the card itself.
    expect([n.civil, n.military]).toEqual([4, 3]);
    g = endAll(g);
    expect([g.ns[0]!.civil, g.ns[0]!.military]).toEqual([5, 3]);
  });

  it('wonders: take one, build stage by stage, then it yields every turn', () => {
    let g = withCard('granary');
    g = act(g, { t: 'take', slot: 0 });
    expect(g.ns[0]!.building).toEqual({ card: cardIndexOf('granary'), done: 0 });
    g.ns[0]!.ore = 6;
    expect(stageCost(g.ns[0]!)).toBe(3);
    g = act(g, { t: 'stage' });
    g = act(g, { t: 'stage' });
    expect(g.ns[0]!.wonders).toEqual([cardIndexOf('granary')]);
    expect(g.ns[0]!.building).toBeNull();
    expect(output(g.ns[0]!).food).toBe(4);
    // Monument: a one-time gain.
    let m = withCard('monument');
    m = act(m, { t: 'take', slot: 0 });
    m.ns[0]!.ore = 12;
    m = act(m, { t: 'stage' });
    m = act(m, { t: 'stage' });
    expect(m.ns[0]!.culture).toBe(12);
  });

  it('leaders: yields, extra actions, discounts', () => {
    let g = withCard('mason');
    g = act(g, { t: 'take', slot: 0 });
    g.ns[0]!.building = { card: cardIndexOf('granary'), done: 0 };
    expect(stageCost(g.ns[0]!)).toBe(2);
    let r = withCard('reformer');
    r = act(r, { t: 'take', slot: 0 });
    expect(r.ns[0]!.civil).toBe(4);
    r = endAll(r);
    expect(r.ns[0]!.civil).toBe(5);
    let m = withCard('magnate');
    m = act(m, { t: 'take', slot: 0 });
    expect(buildCost(m.ns[0]!, 'mine', 1)).toBe(1);
    expect(output(m.ns[0]!).ore).toBe(4);
  });

  it('end of turn: produce, eat, starve, unrest', () => {
    let g = newAges(2, 1);
    g = act(g, { t: 'end' });
    const n = g.ns[0]!;
    expect([n.food, n.ore, n.science, n.culture]).toEqual([2, 4, 1, 0]);
    // Starving costs culture; unrest costs culture.
    const h = newAges(2, 1);
    const m = h.ns[0]!;
    m.food = 0;
    m.workers.farm[0] = 0;
    m.idle = 3;
    m.culture = 10;
    expect(totalWorkers(m)).toBe(8);
    let k = act(h, { t: 'end' });
    expect(k.ns[0]!.culture).toBe(6);
    const u = newAges(2, 1);
    u.ns[0]!.idle = 4;
    u.ns[0]!.culture = 5;
    expect(needHappy(u.ns[0]!)).toBe(3);
    k = act(u, { t: 'end' });
    // Needs 3, has 1 happiness → 2 culture lost.
    expect(k.ns[0]!.culture).toBe(3);
  });

  it('after each round an event strikes and the row slides', () => {
    let g = newAges(2, 9);
    const right = g.row.slice(SLIDE);
    g.events[0] = ['raid', ...g.events[0]!.filter((e) => e !== 'raid')];
    g.ns[1]!.workers.barracks[0] = 0;
    g.ns[1]!.ore = 5;
    g = endAll(g);
    expect(g.round).toBe(2);
    expect(g.log.some((e) => e.k === 'event' && e.id === 'raid' && e.hit.join() === '1')).toBe(
      true,
    );
    // 5 + 2 made − 3 raided.
    expect(g.ns[1]!.ore).toBe(4);
    expect(g.row.slice(0, ROW - SLIDE)).toEqual(right);
    expect(g.row.every((c) => c !== null)).toBe(true);
  });

  it('the ages turn over every five rounds; after fifteen the most culture wins', () => {
    let g = newAges(2, 4);
    while (g.round < 6) g = endAll(g);
    expect(g.age).toBe(2);
    expect(g.row.slice(-SLIDE).every((c) => c !== null && CARDS[c]!.age === 2)).toBe(true);
    while (g.phase !== 'over') g = act(g, { t: 'end' });
    expect(g.round).toBe(MAX_ROUNDS);
    const best = Math.max(...g.ns.map((n) => n.culture));
    expect(g.winners.every((p) => g.ns[p]!.culture === best)).toBe(true);
    expect(legalActions(g)).toEqual([]);
  });

  it('famine takes a worker from the nation shortest of food', () => {
    let g = newAges(2, 2);
    g.age = 2;
    g.events[1] = ['famine'];
    g.ns[1]!.workers.farm[0] = 0;
    g.ns[1]!.idle = 3;
    g = endAll(g);
    expect(totalWorkers(g.ns[1]!)).toBe(7);
    expect(totalWorkers(g.ns[0]!)).toBe(8);
    expect(kindWorkers(g.ns[0]!, 'farm')).toBe(2);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 6; seed++) {
      let g = newAges(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 20_000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidAges(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidAges({ ...newAges(2, 1), players: 7 })).toBe(false);
  });

  it('codes round-trip; observations hide the generator and deck order', () => {
    for (let n = 0; n < CODE.size; n++) expect(encode(decode(n)!)).toBe(n);
    expect(decode(CODE.size)).toBeNull();
    const g = newAges(3, 2);
    const o = observe(g, 1);
    expect(o).not.toHaveProperty('rng');
    expect(o).not.toHaveProperty('decks');
    expect(o.deckSizes).toEqual(g.decks.map((d) => d.length));
    expect(o.ns).toEqual(g.ns);
    expect(KINDS).toHaveLength(6);
  });

  it('the sovereign beats chieftains; chieftains beat random play', () => {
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
    for (let seed = 1; seed <= 6; seed++) {
      const ids = seed % 2 ? ['sovereign', 'chieftain'] : ['chieftain', 'sovereign'];
      if (run(ids, seed).includes('sovereign')) wins++;
    }
    // Even play would win 3 of 6.
    expect(wins).toBeGreaterThanOrEqual(4);
    for (let seed = 1; seed <= 3; seed++)
      expect(run(['random', 'chieftain'], seed)).toContain('chieftain');
  }, 120_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 30_000,
  checkObservation: (s) => {
    expect(observe(s, 0).ns).toEqual(s.ns);
  },
});
