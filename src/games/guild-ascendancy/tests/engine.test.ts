import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  apply,
  card,
  conflictOf,
  currentPlayer,
  isValidGuilds,
  legalActions,
  newGuilds,
  RESERVE_SLOT,
  strength,
  type Guilds,
} from '../engine';
import {
  CONFLICTS,
  ICONS,
  MARKET_CARDS,
  RESERVE,
  SPACES,
  START,
  WIN_VP,
  cardIndex,
} from '../world';

const space = (id: string) => SPACES.findIndex((s) => s.id === id);
/** Puts these cards in a player's hand (by id). */
function hand(g: Guilds, p: number, ids: string[]) {
  g.ps[p]!.hand = ids.map(cardIndex);
}
/** Everyone reveals and finishes buying until the round ends. */
function endRound(g: Guilds): Guilds {
  const r = g.round;
  for (let k = 0; k < 50 && g.round === r && g.phase !== 'over'; k++)
    g = act(g, g.phase === 'buy' ? { t: 'done' } : { t: 'reveal' });
  return g;
}

describe('Guild Ascendancy rules', () => {
  it('content: twelve spaces, four of each icon, ten starting cards, unique market cards', () => {
    expect(SPACES).toHaveLength(12);
    for (const i of ICONS) expect(SPACES.filter((s) => s.icon === i)).toHaveLength(4);
    expect(START).toHaveLength(10);
    expect(new Set(MARKET_CARDS.map((c) => c.id)).size).toBe(MARKET_CARDS.length);
    expect(CONFLICTS.map((c) => c.level).sort()).toEqual([1, 1, 1, 1, 2, 2, 2, 3, 3, 3]);
  });

  it('set-up: five cards, two agents, three troops, conflicts by level, a market of five', () => {
    const g = newGuilds(3, 2);
    for (const pl of g.ps) {
      expect(pl.hand).toHaveLength(5);
      expect(pl.deck).toHaveLength(5);
      expect([pl.agents, pl.garrison, pl.coins, pl.amber]).toEqual([2, 3, 2, 1]);
    }
    expect(g.conflicts.map((c) => CONFLICTS[c]!.level)).toEqual([1, 1, 1, 1, 2, 2, 2, 3, 3, 3]);
    expect(g.market).toHaveLength(5);
    expect(newGuilds(3, 2)).toEqual(g);
    expect(isValidGuilds(g)).toBe(true);
  });

  it('sending an agent: matching icon, free space, cost paid, effects and influence', () => {
    let g = newGuilds(2, 1);
    hand(g, 0, ['envoy', 'scout', 'purse', 'recruit', 'oath']);
    const hall = space('hall');
    const flats = space('flats');
    // An envoy (guild icon) cannot go to the deep.
    expect(legalActions(g).some((a) => a.t === 'send' && a.card === 0 && a.space === flats)).toBe(
      false,
    );
    g = act(g, { t: 'send', card: 0, space: hall, deploy: 0 });
    expect(g.ps[0]!.coins).toBe(4);
    expect(g.ps[0]!.influence.merchants).toBe(1);
    expect(g.occupied[hall]).toBe(0);
    expect(g.ps[0]!.agents).toBe(1);
    expect(g.turn).toBe(1);
    // The hall is taken for player 1.
    expect(legalActions(g).some((a) => a.t === 'send' && a.space === hall)).toBe(false);
    // Barracks costs 2 coins.
    g.ps[1]!.coins = 1;
    expect(legalActions(g).some((a) => a.t === 'send' && a.space === space('barracks'))).toBe(
      false,
    );
  });

  it('combat spaces: troops from the garrison and those gained go to the conflict', () => {
    let g = newGuilds(2, 1);
    hand(g, 0, ['scout', 'envoy', 'purse', 'recruit', 'oath']);
    g = act(g, { t: 'send', card: 0, space: space('ruins'), deploy: 2 });
    const pl = g.ps[0]!;
    expect([pl.garrison, pl.fighting]).toEqual([1, 3]);
    expect(pl.hand).toHaveLength(5);
    expect(strength(pl)).toBe(6);
  });

  it('influence: a point at 2, the alliance at 4 and when passed', () => {
    let g = newGuilds(2, 1);
    g.ps[0]!.influence.scholars = 1;
    hand(g, 0, ['envoy', 'envoy', 'purse', 'recruit', 'oath']);
    g = act(g, { t: 'send', card: 0, space: space('archive'), deploy: 0 });
    expect(g.ps[0]!.vp).toBe(1);
    g.ps[1]!.influence.scholars = 4;
    g.ps[1]!.marks = ['scholars'];
    g.ps[0]!.influence.scholars = 3;
    g.alliance.scholars = null;
    // Player 1's loremaster adds a scholars influence (to 5): the alliance is free, so it is theirs.
    hand(g, 1, ['loremaster', 'envoy', 'purse', 'recruit', 'oath']);
    g = act(g, { t: 'send', card: 0, space: space('hall'), deploy: 0 });
    expect(g.alliance.scholars).toBe(1);
    expect(g.ps[1]!.vp).toBe(1);
  });

  it('revealing: persuasion and swords; buying from the market and the reserve', () => {
    let g = newGuilds(2, 3);
    hand(g, 0, ['purse', 'purse', 'recruit', 'scout', 'oath']);
    g = act(g, { t: 'reveal' });
    expect(g.ps[0]!.persuasion).toBe(6);
    expect(g.ps[0]!.swords).toBe(3);
    expect(g.phase).toBe('buy');
    const slot = g.market.findIndex((c) => c !== null && card(c).cost <= 6)!;
    const bought = g.market[slot]!;
    const next = g.marketDeck[0];
    g = act(g, { t: 'buy', slot });
    expect(g.ps[0]!.discard).toContain(bought);
    expect(g.market[slot]).toBe(next);
    const left = g.ps[0]!.persuasion;
    if (left >= RESERVE[0]!.cost) {
      g = act(g, { t: 'buy', slot: RESERVE_SLOT });
      expect(g.ps[0]!.discard).toContain(cardIndex('ally'));
    }
    if (g.phase === 'buy') g = act(g, { t: 'done' });
    expect(g.turn).toBe(1);
  });

  it('the conflict: places by strength, ties take the place below, troops are lost', () => {
    let g = newGuilds(3, 4);
    g.ps[0]!.fighting = 3;
    g.ps[1]!.fighting = 2;
    g.ps[2]!.fighting = 2;
    for (const p of [0, 1, 2]) hand(g, p, ['envoy', 'envoy', 'envoy', 'envoy', 'envoy']);
    const conflict = conflictOf(g);
    const vp = conflict.rewards[0]!.vp ?? 0;
    g = endRound(g);
    const log = g.log.find((e) => e.k === 'conflict')!;
    if (log.k !== 'conflict') throw new Error();
    expect(log.strengths).toEqual([6, 4, 4]);
    expect(log.places).toEqual([0, 2, 2]);
    expect(g.ps[0]!.vp).toBe(vp);
    expect(g.ps.every((pl) => pl.fighting === 0 && pl.agents === 2 && pl.hand.length === 5)).toBe(
      true,
    );
    expect(g.round).toBe(2);
    expect(g.turn).toBe(1);
  });

  it('the end: 10 points finish the round and the game; most points win', () => {
    let g = newGuilds(2, 5);
    g.ps[1]!.vp = WIN_VP;
    g = endRound(g);
    expect(g.phase).toBe('over');
    expect(g.winners).toEqual([1]);
    expect(legalActions(g)).toEqual([]);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 8; seed++) {
      let g = newGuilds(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 5000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidGuilds(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidGuilds({ ...newGuilds(2, 1), players: 5 })).toBe(false);
  });

  it('codes round-trip for every legal action; observations hide other hands and decks', () => {
    let g = newGuilds(3, 6);
    const rng = new Rng(6);
    for (let k = 0; k < 300 && g.phase !== 'over'; k++) {
      const legal = legalActions(g);
      for (const a of legal) {
        const n = encode(a);
        expect(n).toBeLessThan(CODE.size);
        expect(decode(n)).toEqual(a);
      }
      g = apply(g, legal[rng.int(legal.length)]!);
    }
    const o = observe(newGuilds(3, 6), 1);
    expect(o.hand).toHaveLength(5);
    expect(o).not.toHaveProperty('marketDeck');
    expect(o.ps[0]).not.toHaveProperty('hand');
    expect(o.ps[0]!.handSize).toBe(5);
    expect(currentPlayer(g)).toBeLessThan(3);
  });

  it('the chancellor beats envoys; envoys beat random play', () => {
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
      const ids = seed % 2 ? ['chancellor', 'envoy'] : ['envoy', 'chancellor'];
      if (run(ids, seed).includes('chancellor')) wins++;
    }
    // Even play would win 2 of 4.
    expect(wins).toBeGreaterThanOrEqual(3);
    for (let seed = 1; seed <= 3; seed++) expect(run(['random', 'envoy'], seed)).toContain('envoy');
  }, 120_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 5_000,
  checkObservation: (s) => {
    expect(observe(s, 0).occupied).toEqual(s.occupied);
  },
});
