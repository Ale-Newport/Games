import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  ageDeck,
  currentPlayer,
  isValidDraft,
  left,
  legalActions,
  newDraft,
  payment,
  pricing,
  right,
  score,
  sciencePoints,
  shields,
  type Draft,
} from '../engine';
import { ALL_CARDS, BOARDS, CARDS, GUILDS, HAND, cardIndex } from '../world';

const id = (s: string) => cardIndex(s);
/** A 3-city game where every city has the given board and hand 0 is `hand`. */
function setup(hand: string[], boards = [0, 1, 2]): Draft {
  const g = newDraft(3, 1);
  g.cities.forEach((c, p) => (c.board = boards[p]!));
  g.hands[0] = hand.map(id);
  return g;
}
/** Everyone else sells their first card. */
function othersSell(g: Draft): Draft {
  while (g.phase === 'pick' && currentPlayer(g) !== 0) g = act(g, { mode: 'sell', hand: 0 });
  return g;
}
function play(g: Draft, mode: 'build' | 'stage' | 'sell', hand: number): Draft {
  g = act(g, { mode, hand });
  return othersSell(g);
}

describe('Wonder Draft rules', () => {
  it('decks: seven cards a city in every age for 3 to 5 cities; guilds in age III', () => {
    for (const n of [3, 4, 5])
      for (const a of [1, 2, 3]) {
        const d = ageDeck(a, n, new Rng(n * 10 + a));
        expect(d).toHaveLength(HAND * n);
        expect(d.filter((i) => ALL_CARDS[i]!.type === 'guild')).toHaveLength(a === 3 ? n + 2 : 0);
      }
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(ALL_CARDS.length);
    expect(GUILDS).toHaveLength(9);
    expect(BOARDS).toHaveLength(7);
    for (const c of CARDS)
      for (const ch of c.chain ?? []) expect(cardIndex(ch)).toBeGreaterThanOrEqual(0);
  });

  it('set-up: distinct boards, 3 coins, hands of seven', () => {
    const g = newDraft(5, 7);
    expect(new Set(g.cities.map((c) => c.board)).size).toBe(5);
    expect(g.cities.every((c) => c.coins === 3 && c.cards.length === 0)).toBe(true);
    expect(g.hands.every((h) => h.length === HAND)).toBe(true);
    expect(newDraft(5, 7)).toEqual(g);
    expect(left(g, 4)).toBe(0);
    expect(right(g, 0)).toBe(4);
  });

  it('choices stay hidden until the last city chooses, then hands pass left', () => {
    let g = newDraft(3, 2);
    const hands = g.hands.map((h) => [...h]);
    g = act(g, { mode: 'sell', hand: 0 });
    expect(g.pending[0]).toEqual({ mode: 'sell', hand: 0 });
    expect(currentPlayer(g)).toBe(1);
    g = act(g, { mode: 'sell', hand: 0 });
    g = act(g, { mode: 'sell', hand: 0 });
    expect(g.pick).toBe(2);
    expect(g.pending).toEqual([null, null, null]);
    expect(g.cities.map((c) => c.coins)).toEqual([6, 6, 6]);
    // City 0 now holds what city 2 (its right) had, less the card sold.
    expect(g.hands[0]).toEqual(hands[2]!.slice(1));
    expect(g.discard).toHaveLength(3);
  });

  it('building pays with own production, then buys from neighbours (2, or 1 with a post)', () => {
    // Board 0 makes stone; the bathhouse costs 1 stone.
    let g = setup(['bathhouse', 'palisade']);
    expect(pricing(g, 0, { mode: 'build', hand: 0 })).toEqual({
      paid: { left: 0, right: 0 },
      free: false,
    });
    // The palisade needs wood: board 5 (wood) on the left.
    g = setup(['palisade'], [0, 5, 2]);
    expect(payment(g, 0, { wood: 1 })).toEqual({ left: 2, right: 0 });
    g.cities[0]!.cards.push(id('westpost'));
    expect(payment(g, 0, { wood: 1 })).toEqual({ left: 1, right: 0 });
    g = play(g, 'build', 0);
    expect(g.cities[0]!.coins).toBe(2);
    expect(g.cities[1]!.coins).toBe(3 + 1 + 3);
    // Nothing to buy from and no coins: not possible.
    const h = setup(['palisade'], [0, 1, 2]);
    expect(payment(h, 0, { wood: 1 })).toBeNull();
    expect(legalActions(h).some((a) => a.mode === 'build' && a.hand === 0)).toBe(false);
  });

  it('choice producers and the cheapest assignment', () => {
    const g = setup([], [0, 1, 2]);
    g.cities[0]!.cards.push(id('treefarm'));
    // Wood or clay: one unit free, the second must be bought (clay from board 6? none).
    expect(payment(g, 0, { wood: 1 })).toEqual({ left: 0, right: 0 });
    expect(payment(g, 0, { wood: 1, clay: 1 })).toBeNull();
    g.cities[2]!.board = 6; // clay on the right
    expect(payment(g, 0, { wood: 1, clay: 1 })).toEqual({ left: 0, right: 2 });
    // Non-tradable producers do not help neighbours.
    g.cities[1]!.cards.push(id('caravan'));
    expect(payment(g, 0, { ore: 1 })).toEqual({ left: 2, right: 0 });
    expect(payment(g, 0, { ore: 2 })).toBeNull();
  });

  it('chains build free; duplicates are not allowed; coin costs are paid', () => {
    let g = setup(['temple', 'altar']);
    g.cities[0]!.cards.push(id('altar'));
    expect(pricing(g, 0, { mode: 'build', hand: 0 })!.free).toBe(true);
    expect(pricing(g, 0, { mode: 'build', hand: 1 })).toBeNull();
    g = setup(['treefarm']);
    g = play(g, 'build', 0);
    expect(g.cities[0]!.coins).toBe(2);
    g.cities[0]!.coins = 0;
    g.hands[0] = [id('hillquarry')];
    expect(pricing(g, 0, { mode: 'build', hand: 0 })).toBeNull();
  });

  it('wonder stages: paid in order, card tucked, effects apply', () => {
    // Board 2 (glass): stage 1 costs 2 clay; stage 2 gives 9 coins.
    let g = setup(['altar', 'well'], [2, 6, 0]);
    g.cities[1]!.cards.push(id('claybed'));
    g.cities[0]!.coins = 10;
    expect(pricing(g, 0, { mode: 'stage', hand: 0 })!.paid).toEqual({ left: 4, right: 0 });
    g = play(g, 'stage', 0);
    expect(g.cities[0]!.stages).toBe(1);
    expect(g.cities[0]!.cards).toEqual([]);
    expect(score(g, 0).wonder).toBe(3);
    g.cities[0]!.stages = 3;
    g.hands[0] = [id('well')];
    expect(pricing(g, 0, { mode: 'stage', hand: 0 })).toBeNull();
  });

  it('coins from trade cards count everyone’s cards once all are built', () => {
    let g = setup(['vineyard']);
    g.cities[0]!.cards.push(id('lumber'));
    g.cities[1]!.cards.push(id('oreseam'), id('claybed'));
    g.cities[2]!.cards.push(id('stonepit'));
    g = play(g, 'build', 0);
    expect(g.cities[0]!.coins).toBe(3 + 4);
  });

  it('science: squares plus sets, wildcards chosen best', () => {
    expect(sciencePoints({ stars: 1, letters: 1, gears: 1 }, 0)).toBe(10);
    expect(sciencePoints({ stars: 3, letters: 0, gears: 0 }, 0)).toBe(9);
    expect(sciencePoints({ stars: 2, letters: 2, gears: 1 }, 1)).toBe(4 + 4 + 4 + 14);
    expect(sciencePoints({ stars: 3, letters: 0, gears: 0 }, 1)).toBe(16);
  });

  it('wars at the end of each age: 1/3/5 for a win, −1 for a loss', () => {
    let g = newDraft(3, 3);
    g.cities[0]!.cards.push(id('palisade'));
    for (let k = 0; k < 18; k++) g = act(g, { mode: 'sell', hand: 0 });
    expect(g.age).toBe(2);
    expect(g.cities[0]!.tokens).toEqual([1, 1]);
    expect(g.cities[1]!.tokens).toEqual([-1]);
    expect(g.hands.every((h) => h.length === HAND)).toBe(true);
    expect(g.discard).toHaveLength(21);
    expect(shields(g, 0)).toBe(1);
  });

  it('scoring by category and the end', () => {
    let g = newDraft(3, 4);
    const c = g.cities[0]!;
    c.cards.push(id('altar'), id('lighthouse'), id('eastpost'), id('workers'), id('infirmary'));
    g.cities[1]!.cards.push(id('lumber'));
    g.cities[2]!.cards.push(id('claybed'), id('oreseam'));
    c.coins = 10;
    c.tokens = [5, -1];
    const s = score(g, 0);
    expect(s).toMatchObject({ military: 4, coins: 3, civic: 2, trade: 2, guild: 3, science: 1 });
    expect(s.total).toBe(4 + 3 + 2 + 2 + 3 + 1);
    for (let k = 0; k < 54 && g.phase !== 'over'; k++) g = act(g, legalActions(g).at(-1)!);
    expect(g.phase).toBe('over');
    expect(g.scores).toHaveLength(3);
    expect(g.winners.length).toBeGreaterThan(0);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 9; seed++) {
      let g = newDraft(3 + (seed % 3), seed);
      const rng = new Rng(seed);
      while (g.phase !== 'over') {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(isValidDraft(JSON.parse(JSON.stringify(g)))).toBe(true);
      expect(g.cities.every((c) => c.cards.length + c.stages <= 18)).toBe(true);
    }
    expect(isValidDraft({ ...newDraft(3, 1), players: 2 })).toBe(false);
  });

  it('codes round-trip; observations hide other hands, choices and decks', () => {
    for (let n = 0; n < CODE.size; n++) expect(encode(decode(n)!)).toBe(n);
    expect(decode(CODE.size)).toBeNull();
    let g = newDraft(4, 2);
    g = act(g, { mode: 'sell', hand: 3 });
    const o = observe(g, 1);
    expect(o.hand).toEqual(g.hands[1]);
    expect(o).not.toHaveProperty('hands');
    expect(o).not.toHaveProperty('pending');
    expect(o).not.toHaveProperty('rng');
    expect(o.chosen).toEqual([true, false, false, false]);
    expect(o.handSizes).toEqual([7, 7, 7, 7]);
    for (let k = 0; k < 3; k++) g = act(g, { mode: 'sell', hand: 0 });
    const plays = (x: { log: Draft['log'] }) =>
      x.log.flatMap((e) => (e.k === 'reveal' ? e.plays : []));
    expect(plays(observe(g, 1)).map((pl) => pl.card)).toEqual([-1, g.discard[1], -1, -1]);
  });

  it('the master beats apprentices; apprentices beat random play', () => {
    const run = (ids: string[], seed: number) => {
      const agents = ids.map((a) => AGENT_PRESETS.find((x) => x.id === a)!.create());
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
      const ids = ['apprentice', 'apprentice', 'apprentice'];
      ids[seed % 3] = 'master';
      if (run(ids, seed).includes('master')) wins++;
    }
    // Even play would win 2 of 6.
    expect(wins).toBeGreaterThanOrEqual(3);
    let beat = 0;
    for (let seed = 1; seed <= 5; seed++)
      if (run(['random', 'apprentice', 'random'], seed).includes('apprentice')) beat++;
    expect(beat).toBeGreaterThanOrEqual(4);
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 3 }, { players: 5 }],
  playouts: 2,
  maxSteps: 2_000,
  checkObservation: (s) => {
    expect(observe(s, 0).cities).toEqual(s.cities);
  },
});
