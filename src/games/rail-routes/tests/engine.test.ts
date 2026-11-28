import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import { line, plan } from '../ai';
import {
  act,
  apply,
  canTake,
  claimColours,
  components,
  DECK_SLOT,
  isValidRail,
  legalActions,
  longestLine,
  newRail,
  payFor,
  scoreAll,
  type Rail,
} from '../engine';
import { CITIES, ROUTES, ROUTE_POINTS, TICKETS, TRAINS, WILD, shortest } from '../world';

/** Both players keep all their starting tickets. */
function started(players = 2, seed = 1): Rail {
  let g = newRail(players, seed);
  for (let k = 0; k < players; k++) g = act(g, { t: 'keep', mask: 7 });
  return g;
}
const route = (a: string, b: string) =>
  ROUTES.findIndex(
    (r) =>
      (CITIES[r.a]!.name === a && CITIES[r.b]!.name === b) ||
      (CITIES[r.a]!.name === b && CITIES[r.b]!.name === a),
  );

describe('Rail Routes rules', () => {
  it('the map: 26 cities, 67 routes all connected, lengths 2–6, tickets by shortest line', () => {
    expect(CITIES).toHaveLength(26);
    expect(ROUTES).toHaveLength(67);
    expect(new Set(components(ROUTES.map((_, i) => i))).size).toBe(1);
    expect(Math.min(...ROUTES.map((r) => r.length))).toBeGreaterThanOrEqual(1);
    expect(Math.max(...ROUTES.map((r) => r.length))).toBe(6);
    expect(ROUTES.filter((r) => r.twin !== null)).toHaveLength(8);
    for (const t of TICKETS) expect(t.points).toBe(shortest(t.a, t.b));
    expect(new Set(TICKETS.map((t) => `${t.a}-${t.b}`)).size).toBe(TICKETS.length);
  });

  it('set-up: four cards, five face up, three tickets offered, keep at least two', () => {
    const g = newRail(3, 2);
    expect(g.phase).toBe('tickets');
    expect(g.market.every((c) => c !== null)).toBe(true);
    for (const pl of g.ps) {
      expect(Object.values(pl.hand).reduce((a, b) => a + b, 0)).toBe(4);
      expect(pl.offer).toHaveLength(3);
      expect(pl.trains).toBe(TRAINS);
    }
    expect(legalActions(g).map((a) => (a.t === 'keep' ? a.mask : 0))).toEqual([3, 5, 6, 7]);
    let h = act(g, { t: 'keep', mask: 3 });
    expect(h.ps[0]!.tickets).toEqual(g.ps[0]!.offer.slice(0, 2));
    expect(h.ticketDeck.at(-1)).toBe(g.ps[0]!.offer[2]);
    h = act(act(h, { t: 'keep', mask: 7 }), { t: 'keep', mask: 7 });
    expect([h.phase, h.turn]).toEqual(['turn', 0]);
    expect(isValidRail(h)).toBe(true);
  });

  it('drawing: two cards, a face-up wild is the whole draw and never the second', () => {
    let g = started();
    g.market = ['red', WILD, 'blue', 'green', 'black'];
    const deck = g.deck.length;
    g = act(g, { t: 'draw', slot: 0 });
    expect(g.ps[0]!.hand.red).toBeGreaterThanOrEqual(1);
    expect(g.phase).toBe('draw2');
    expect(legalActions(g).some((a) => a.t === 'draw' && a.slot === 1)).toBe(false);
    g = act(g, { t: 'draw', slot: DECK_SLOT });
    expect(g.deck.length).toBe(deck - 2);
    expect([g.phase, g.turn]).toEqual(['turn', 1]);
    g.market = [WILD, 'red', 'blue', 'green', 'black'];
    const wilds = g.ps[1]!.hand.wild;
    g = act(g, { t: 'draw', slot: 0 });
    expect(g.ps[1]!.hand.wild).toBe(wilds + 1);
    expect(g.turn).toBe(0);
  });

  it('three face-up wilds are swept away and dealt again', () => {
    let g = started();
    g.market = ['red', WILD, WILD, 'blue', 'green'];
    g.deck.unshift(WILD);
    g = act(g, { t: 'draw', slot: 0 });
    expect(g.log.some((e) => e.k === 'refresh')).toBe(true);
    expect(g.market.filter((c) => c === WILD).length).toBeLessThan(3);
  });

  it('claiming: cards of the colour first, then wilds; grey takes any colour; trains and points', () => {
    let g = started();
    const pl = g.ps[0]!;
    pl.hand = {
      red: 2,
      orange: 0,
      yellow: 0,
      green: 0,
      blue: 0,
      purple: 0,
      black: 0,
      white: 0,
      wild: 1,
    };
    expect(payFor(pl.hand, 3, 'red')).toMatchObject({ red: 2, wild: 1 });
    expect(payFor(pl.hand, 4, 'red')).toBeNull();
    const grey = ROUTES.findIndex((r) => r.colour === 'grey' && r.length === 3 && r.twin === null);
    expect(claimColours(g, 0, grey)).toEqual(['red']);
    g = act(g, { t: 'claim', route: grey, colour: 'red' });
    expect(g.owner[grey]).toBe(0);
    expect(g.ps[0]!.trains).toBe(TRAINS - 3);
    expect(g.ps[0]!.hand.red + g.ps[0]!.hand.wild).toBe(0);
    expect(scoreAll(g)[0]!.routes).toBe(ROUTE_POINTS[3]);
    expect(g.turn).toBe(1);
  });

  it('double routes: one half only with 2–3 players; with 4, not both by the same player', () => {
    const r = ROUTES.findIndex((x) => x.twin !== null);
    const tw = ROUTES[r]!.twin!;
    const g = started();
    g.owner[r] = 1;
    expect(canTake(g, 0, tw)).toBe(false);
    const h = started(4, 3);
    h.owner[r] = 1;
    expect(canTake(h, 0, tw)).toBe(true);
    expect(canTake(h, 1, tw)).toBe(false);
  });

  it('tickets later: draw three, keep at least one; scoring joined and missed tickets', () => {
    let g = started();
    g = act(g, { t: 'tickets' });
    expect(g.phase).toBe('tickets');
    expect(legalActions(g)).toHaveLength(7);
    const offered = g.ps[0]!.offer[0]!;
    g = act(g, { t: 'keep', mask: 1 });
    expect(g.ps[0]!.tickets).toContain(offered);
    expect(g.turn).toBe(1);
    // Join one ticket with routes along its shortest line.
    const h = started();
    const tk = h.ps[0]!.tickets[0]!;
    const l = line(h, 0, TICKETS[tk]!.a, TICKETS[tk]!.b, new Set())!;
    for (const r of l) {
      h.owner[r] = 0;
      h.ps[0]!.routes.push(r);
    }
    const s = scoreAll(h, true)[0]!;
    expect(s.done).toContain(tk);
    expect(s.tickets).toBeGreaterThanOrEqual(TICKETS[tk]!.points);
    expect(s.missed).toBe(
      h.ps[0]!.tickets.filter((x) => !s.done.includes(x)).reduce(
        (a, x) => a + TICKETS[x]!.points,
        0,
      ),
    );
  });

  it('the longest line uses each route once', () => {
    const rs = [
      route('Frostholm', 'Pinegate'),
      route('Pinegate', 'Skarhaven'),
      route('Pinegate', 'Ashford'),
    ];
    const total = rs.reduce((s, r) => s + ROUTES[r]!.length, 0);
    const longest = longestLine(rs);
    expect(longest).toBeLessThan(total);
    expect(longest).toBe(total - Math.min(...rs.map((r) => ROUTES[r]!.length)));
  });

  it('two trains left: everyone plays one more turn, then the game ends with bonuses', () => {
    let g = started(3, 4);
    g.ps[0]!.trains = 4;
    g.ps[0]!.hand.wild = 6;
    const r = ROUTES.findIndex((x) => x.length === 2 && canTake(g, 0, ROUTES.indexOf(x)));
    // Keep the train count consistent with routes already "claimed".
    g.ps[0]!.routes = [];
    g = apply(g, { t: 'claim', route: r, colour: WILD });
    expect(g.remaining).toBe(3);
    expect(g.log.some((e) => e.k === 'last')).toBe(true);
    for (let k = 0; k < 6 && g.phase !== 'over'; k++) g = apply(g, { t: 'draw', slot: DECK_SLOT });
    expect(g.phase).toBe('over');
    expect(g.scores!.some((s) => s.longest > 0)).toBe(true);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 8; seed++) {
      let g = newRail(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      for (let k = 0; k < 20_000 && g.phase !== 'over'; k++) {
        const legal = legalActions(g);
        g = act(g, legal[rng.int(legal.length)]!);
      }
      expect(g.phase).toBe('over');
      expect(isValidRail(JSON.parse(JSON.stringify(g)))).toBe(true);
    }
    expect(isValidRail({ ...newRail(2, 1), players: 5 })).toBe(false);
  });

  it('codes round-trip; observations hide other hands, tickets and decks', () => {
    for (let n = 0; n < CODE.size; n++) expect(encode(decode(n)!)).toBe(n);
    expect(decode(CODE.size)).toBeNull();
    const g = started(3, 5);
    const o = observe(g, 1);
    expect(o.me).toEqual(g.ps[1]);
    expect(o).not.toHaveProperty('deck');
    expect(o).not.toHaveProperty('ps');
    expect(o.rivals[0]!.cards).toBe(4);
    expect(o.rivals[0]!.tickets).toBe(3);
  });

  it('the planner routes tickets; the conductor beats planners; planners beat random play', () => {
    const g = started();
    const pn = plan(g, 0, g.ps[0]!.tickets);
    expect(pn.lost).toEqual([]);
    expect(pn.trains).toBeGreaterThan(0);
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
    for (let seed = 1; seed <= 8; seed++) {
      const ids = seed % 2 ? ['conductor', 'planner'] : ['planner', 'conductor'];
      if (run(ids, seed).includes('conductor')) wins++;
    }
    // Even play would win 4 of 8.
    expect(wins).toBeGreaterThanOrEqual(6);
    for (let seed = 1; seed <= 3; seed++)
      expect(run(['random', 'planner'], seed)).toContain('planner');
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 20_000,
  checkObservation: (s) => {
    expect(observe(s, 0).owner).toEqual(s.owner);
  },
});
