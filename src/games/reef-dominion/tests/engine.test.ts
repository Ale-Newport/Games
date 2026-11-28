import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  apply,
  bases,
  currentPlayer,
  decreeCard,
  isValidReef,
  legalActions,
  newReef,
  roosts,
  ruler,
  spreadCost,
  suitOf,
  type Reef,
} from '../engine';
import {
  ADJ,
  CARDS_PER_SUIT,
  COURT_HOME,
  REEFS,
  SHOAL_COST,
  SHOAL_HOME,
  SHOAL_POINTS,
  SUITS,
  WIN_POINTS,
} from '../world';

const card = (suit: (typeof SUITS)[number], k = 0) => SUITS.indexOf(suit) * CARDS_PER_SUIT + k;
/** Plays 'next' until it is the given faction's turn in the given phase. */
function until(g: Reef, phase: Reef['phase']): Reef {
  for (let k = 0; k < 50 && g.phase !== phase; k++) {
    const legal = legalActions(g);
    const next =
      legal.find((a) => a.t === 'next') ??
      legal.find((a) => a.t === 'turmoil') ??
      legal.find((a) => a.t === 'decree') ??
      legal[0]!;
    g = act(g, next);
  }
  return g;
}

describe('Reef Dominion rules', () => {
  it('the reefs: twelve, symmetric currents, all connected; 36 cards in three suits', () => {
    expect(REEFS).toHaveLength(12);
    REEFS.forEach((_, i) => ADJ[i]!.forEach((j) => expect(ADJ[j]).toContain(i)));
    const seen = new Set([0]);
    const stack = [0];
    while (stack.length)
      for (const j of ADJ[stack.pop()!]!)
        if (!seen.has(j)) {
          seen.add(j);
          stack.push(j);
        }
    expect(seen.size).toBe(12);
    expect(suitOf(card('tide', 3))).toBe('tide');
  });

  it('set-up: the Shoal everywhere but the far corner, the Court there, Alliance supporters', () => {
    const g = newReef(3, 2);
    expect(g.spots[COURT_HOME]!.warriors).toEqual({ shoal: 0, court: 6, alliance: 0 });
    expect(g.spots.filter((s) => s.warriors.shoal === 1)).toHaveLength(11);
    expect(g.spots[SHOAL_HOME]!.buildings).toEqual([{ f: 'shoal', kind: 'farm' }]);
    expect(roosts(g)).toBe(1);
    expect(g.sides[2]!.supporters).toHaveLength(3);
    expect(g.sides.every((s) => s.hand.length === 3)).toBe(true);
    expect(g.sides[0]!.kelp).toBe(1);
    expect([g.phase, g.left]).toEqual(['shoal', 3]);
    expect(isValidReef(g)).toBe(true);
    expect(newReef(2, 2).sides.map((s) => s.faction)).toEqual(['shoal', 'court']);
  });

  it('ruling and moving: most pieces rule, the Court wins ties; moves need rule at one end', () => {
    const g = newReef(3, 1);
    expect(ruler(g, COURT_HOME)).toBe('court');
    g.spots[5]!.warriors.court = 1;
    expect(ruler(g, 5)).toBe('court');
    g.spots[5]!.warriors.court = 0;
    expect(ruler(g, 5)).toBe('shoal');
    const moves = legalActions(g).filter((a) => a.t === 'move' && a.from === 5);
    expect(moves.length).toBeGreaterThan(0);
  });

  it('the Shoal: kelp, building costs and points, recruiting once, overwork and extra actions', () => {
    let g = newReef(3, 1);
    const shoal = g.sides[0]!;
    shoal.kelp = 5;
    const r = 5;
    g = act(g, { t: 'build', r, kind: 'forge' });
    expect(g.sides[0]!.kelp).toBe(5 - SHOAL_COST[1]!);
    expect(g.sides[0]!.vp).toBe(SHOAL_POINTS.forge[1]);
    expect(g.left).toBe(2);
    g = act(g, { t: 'recruit', r: -1 });
    expect(g.spots[ADJ[SHOAL_HOME]![1]!]!.warriors.shoal).toBe(2);
    expect(legalActions(g).some((a) => a.t === 'recruit')).toBe(false);
    g.sides[0]!.hand = [card('flame'), card('tide')];
    g = act(g, { t: 'extra', card: card('tide') });
    expect(g.left).toBe(2);
    g = act(g, { t: 'overwork', r: SHOAL_HOME, card: card('flame') });
    expect(g.sides[0]!.kelp).toBe(5 - SHOAL_COST[1]! + 1);
  });

  it('battles: hits capped by warriors, a defenceless defender takes one more, buildings score', () => {
    let g = newReef(3, 7);
    // The Shoal attacks the Court at its home with 3 warriors against none, roost only.
    g.spots[COURT_HOME]!.warriors.court = 0;
    g.spots[COURT_HOME]!.warriors.shoal = 3;
    const vp = g.sides[0]!.vp;
    g = act(g, { t: 'battle', r: COURT_HOME, target: 'court' });
    const b = g.log.find((e) => e.k === 'battle')!;
    if (b.k !== 'battle') throw new Error();
    expect(b.took).toBe(0);
    expect(b.dealt).toBeGreaterThanOrEqual(1);
    expect(roosts(g)).toBe(0);
    expect(g.sides[0]!.vp).toBe(vp + 1);
    expect(g.log.some((e) => e.k === 'removed' && e.what === 'roost')).toBe(true);
  });

  it('the Court: one or two decree cards, carried out in order by suit, or turmoil', () => {
    let g = until(newReef(3, 3), 'decree');
    const court = g.sides[1]!;
    court.hand = [card('sun'), card('flame', 1)];
    g = act(g, { t: 'decree', card: card('sun'), col: 'recruit' });
    expect(g.phase).toBe('decree');
    g = act(g, { t: 'next' });
    expect(g.phase).toBe('resolve');
    // The vizier (any suit) recruits first, at the home roost.
    expect(decreeCard(g)).toEqual({ col: 'recruit', card: -1 });
    g = act(g, { t: 'recruit', r: COURT_HOME });
    expect(g.spots[COURT_HOME]!.warriors.court).toBe(7);
    // Then the sun card: the home corner is a sun reef.
    expect(decreeCard(g)!.card).toBe(card('sun'));
    g = act(g, { t: 'recruit', r: COURT_HOME });
    expect(decreeCard(g)!.col).toBe('move');
    // Take the Court off the board: the move cannot be carried out.
    g.spots[COURT_HOME]!.warriors.court = 0;
    expect(legalActions(g)).toEqual([{ t: 'turmoil' }]);
    const vp = g.sides[1]!.vp;
    g = act(g, { t: 'turmoil' });
    expect(g.sides[1]!.decree.recruit).toEqual([-1]);
    // Turmoil costs the one card (not below 0); the evening still scores the roost.
    expect(g.sides[1]!.vp).toBe(Math.max(0, vp - 1) + 1);
    expect(g.turn).toBe(2);
  });

  it('the Alliance: spreading sympathy, outrage, revolt, supporters and officers, night operations', () => {
    let g = until(newReef(3, 4), 'birdsong');
    const al = g.sides[2]!;
    al.supporters = [card('sun'), card('sun', 1), card('sun', 2), card('flame')];
    const sunReef = REEFS.findIndex((r, i) => r.suit === 'sun' && g.spots[i]!.warriors.shoal <= 1);
    expect(spreadCost(g, sunReef)).toBe(1);
    g = act(g, { t: 'spread', r: sunReef });
    expect(g.spots[sunReef]!.sympathy).toBe(true);
    expect(g.sides[2]!.tokens).toBe(1);
    expect(g.sides[2]!.supporters).toHaveLength(3);
    g = act(g, { t: 'revolt', r: sunReef });
    expect(bases(g)).toEqual([{ f: 'alliance', kind: 'base', suit: 'sun' }]);
    expect(g.spots[sunReef]!.warriors.shoal).toBe(0);
    expect(g.spots[sunReef]!.warriors.alliance).toBe(1);
    expect(g.sides[2]!.officers).toBe(1);
    g = act(g, { t: 'next' });
    g.sides[2]!.hand = [card('sun', 5), card('tide', 5)];
    g = act(g, { t: 'train', card: card('sun', 5) });
    g = act(g, { t: 'mobilize', card: card('tide', 5) });
    expect(g.sides[2]!.officers).toBe(2);
    g = act(g, { t: 'next' });
    expect([g.phase, g.left]).toEqual(['evening', 2]);
    g = act(g, { t: 'recruit', r: sunReef });
    expect(g.spots[sunReef]!.warriors.alliance).toBe(2);
    // Outrage: the Shoal walks into the sympathetic reef and owes a matching card.
    const h = until(g, 'shoal');
    const from = ADJ[sunReef]!.find(
      (x) => h.spots[x]!.warriors.shoal > 0 && ruler(h, x) === 'shoal',
    );
    if (from !== undefined) {
      h.sides[0]!.hand = [card('sun', 7)];
      const sup = h.sides[2]!.supporters.length;
      const k = act(h, { t: 'move', from, to: sunReef, n: 1 });
      expect(k.sides[2]!.supporters).toHaveLength(sup + 1);
      expect(k.sides[0]!.hand).toEqual([]);
    }
  });

  it('reaching 30 points ends the game at once', () => {
    let g = newReef(2, 5);
    g.sides[0]!.vp = WIN_POINTS - 1;
    g.sides[0]!.kelp = 5;
    g = act(g, { t: 'build', r: 5, kind: 'forge' });
    expect(g.phase).toBe('over');
    expect(g.winners).toEqual([0]);
    expect(g.log.at(-1)).toMatchObject({ k: 'end', by: 'points' });
    expect(legalActions(g)).toEqual([]);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 8; seed++) {
      let g = newReef(2 + (seed % 2), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 30_000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidReef(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidReef({ ...newReef(3, 1), players: 4 })).toBe(false);
  });

  it('codes round-trip for every legal action; observations hide other hands', () => {
    let g = newReef(3, 6);
    const rng = new Rng(6);
    for (let k = 0; k < 400 && g.phase !== 'over'; k++) {
      const legal = legalActions(g);
      for (const a of legal) {
        const n = encode(a);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(CODE.size);
        expect(decode(n)).toEqual(a);
      }
      g = apply(g, legal[rng.int(legal.length)]!);
    }
    const o = observe(newReef(3, 6), 1);
    expect(o).not.toHaveProperty('deck');
    expect(o.hand).toHaveLength(3);
    expect(o.sides[2]).toMatchObject({ cards: 3, supporters: 3 });
    expect(o.sides[2]).not.toHaveProperty('hand');
    expect(currentPlayer(g)).toBeLessThan(3);
  });

  it('the admiral beats captains; captains beat random play', () => {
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
      const ids = seed % 2 ? ['admiral', 'captain'] : ['captain', 'admiral'];
      if (run(ids, seed).includes('admiral')) wins++;
    }
    // Even play would win 2 of 4.
    expect(wins).toBeGreaterThanOrEqual(3);
    let beat = 0;
    for (let seed = 1; seed <= 4; seed++)
      if (run(['captain', 'random', 'random'], seed).includes('captain')) beat++;
    expect(beat).toBeGreaterThanOrEqual(3);
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 3 }],
  playouts: 2,
  maxSteps: 30_000,
  checkObservation: (s) => {
    expect(observe(s, 0).spots).toEqual(s.spots);
  },
});
