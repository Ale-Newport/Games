import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { Rng } from '../../../core/game-engine/random';
import { AGENT_PRESETS, CODE, decode, encode, env, observe } from '../ai-adapter';
import {
  act,
  buildSpots,
  card,
  cardVp,
  copyable,
  currentPlayer,
  houseCost,
  isLegal,
  isValidLeague,
  legalActions,
  newLeague,
  scoreAll,
  type Action,
  type League,
} from '../engine';
import {
  CAPITAL,
  CARDS,
  CITIES,
  DISPLAY,
  HOUSES,
  LAND_ADJ,
  LANES,
  MARKET,
  PROVINCES,
  ROADS,
  SEA_ADJ,
  START_HAND,
  STORE,
  cardIndex,
} from '../world';

const play = (g: League, ...as: Action[]) => as.reduce((s, a) => act(s, a), g);
const handCard = (g: League, p: number, role: string) =>
  g.ps[p]!.hand.find((c) => card(c).role === role)!;

describe('Vallmont and the set-up', () => {
  it('a capital and 21 cities in 7 provinces of 3; roads join everything; lanes along the coast', () => {
    expect(CITIES).toHaveLength(22);
    PROVINCES.forEach((_, p) => expect(CITIES.filter((c) => c.province === p)).toHaveLength(3));
    const seen = new Set([CAPITAL]);
    const todo = [CAPITAL];
    while (todo.length)
      for (const n of LAND_ADJ[todo.pop()!]!)
        if (!seen.has(n)) {
          seen.add(n);
          todo.push(n);
        }
    expect(seen.size).toBe(22);
    expect(ROADS.length).toBeGreaterThan(30);
    expect(LANES).toHaveLength(12);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
  });

  it('city goods per seed (none of the dearest next to the capital), hands, coins, goods, colonists', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const g = newLeague(3, seed);
      expect(g.cityGood[CAPITAL]).toBeNull();
      for (const n of [...LAND_ADJ[CAPITAL]!, ...SEA_ADJ[CAPITAL]!])
        expect(['wine', 'cloth']).not.toContain(g.cityGood[n]);
      expect(g.market).toHaveLength(DISPLAY);
      expect(g.market.every((c) => c !== null && card(c).phase === 1)).toBe(true);
      expect(g.ps.map((x) => x.coins)).toEqual([5, 6, 7]);
      expect(g.ps[0]!.hand).toHaveLength(START_HAND.length);
      expect(g.ps[0]!.colonists).toEqual([
        { kind: 'land', at: CAPITAL },
        { kind: 'sea', at: CAPITAL },
      ]);
      expect(isValidLeague(g)).toBe(true);
    }
  });
});

describe('role cards', () => {
  it('the builder moves colonists (one step each) and builds next to them; costs grow with neighbours', () => {
    let g = newLeague(2, 3);
    const city = LAND_ADJ[CAPITAL]![0]!;
    g.ps[0]!.goods = { brick: 5, grain: 5, tools: 5, wine: 5, cloth: 5 };
    g.ps[0]!.coins = 50;
    expect(buildSpots(g, 0)).toContain(city);
    g = act(g, { t: 'play', card: handCard(g, 0, 'builder') });
    expect(g.cur).toMatchObject({ step: 'move', moves: 2 });
    g = act(g, { t: 'done' });
    const c0 = houseCost(g, city).coins;
    g = act(g, { t: 'build', city });
    expect(g.ps[0]!.houses).toEqual([city]);
    expect(g.ps[0]!.coins).toBe(50 - c0);
    expect(houseCost(g, city).coins).toBe(c0 * 2);
    expect(isLegal(g, { t: 'build', city: CAPITAL })).toBe(false);
  });

  it('the patrician buys up to two cards, paying goods and the slot surcharge; the display refills', () => {
    let g = newLeague(2, 3);
    g.ps[0]!.goods = { brick: 4, grain: 4, tools: 4, wine: 0, cloth: 0 };
    g.ps[0]!.coins = 20;
    g = act(g, { t: 'play', card: handCard(g, 0, 'patrician') });
    const slot = legalActions(g).find((a) => a.t === 'buy')!;
    const bought = g.market[(slot as { slot: number }).slot]!;
    const top = g.deck[0]!;
    g = act(g, slot);
    expect(g.ps[0]!.hand).toContain(bought);
    expect(g.market[DISPLAY - 1]).toBe(top);
    expect(g.deck).toHaveLength(MARKET.length - DISPLAY - 1);
  });

  it('the reeve: every house in the province produces, the reeve takes the bonus; or collect and reopen', () => {
    let g = newLeague(2, 3);
    const city = CITIES.findIndex((c) => c.province === 4);
    g.ps[1]!.houses = [city];
    g.ps[0]!.goods = { brick: 0, grain: 0, tools: 0, wine: 0, cloth: 0 };
    g.ps[1]!.goods = { brick: 0, grain: 0, tools: 0, wine: 0, cloth: 0 };
    g = play(g, { t: 'play', card: handCard(g, 0, 'reeve') }, { t: 'province', i: 4 });
    expect(g.ps[1]!.goods[g.cityGood[city]!]).toBe(1);
    expect(g.ps[0]!.goods[g.bonusGood[4]!]).toBe(1);
    expect(g.provinceOpen[4]).toBe(false);
    g.turn = 0;
    const coins = g.ps[0]!.coins;
    g = play(g, { t: 'play', card: handCard(g, 0, 'reeve') }, { t: 'collect' });
    expect(g.ps[0]!.coins).toBe(coins + 2);
    expect(g.provinceOpen.every(Boolean)).toBe(true);
  });

  it('the merchant: 3 coins, then buy and sell at most two kinds of goods; the store holds 12', () => {
    let g = newLeague(2, 3);
    g = act(g, { t: 'play', card: handCard(g, 0, 'merchant') });
    expect(g.ps[0]!.coins).toBe(8);
    g = play(g, { t: 'sell', good: 'cloth' }, { t: 'sell', good: 'wine' });
    expect(g.ps[0]!.coins).toBe(8 + 7 + 6);
    expect(isLegal(g, { t: 'sell', good: 'grain' })).toBe(false);
    // A good sold this turn cannot be bought back in the same action.
    expect(isLegal(g, { t: 'purchase', good: 'cloth' })).toBe(false);
    g.ps[0]!.goods = { brick: 10, grain: 0, tools: 0, wine: 0, cloth: 2 };
    expect(isLegal(g, { t: 'purchase', good: 'cloth' })).toBe(false);
    expect(STORE).toBe(12);
  });

  it('the settler: colonists for grain and tools, or 5 coins plus one per colonist', () => {
    let g = newLeague(2, 3);
    g = play(
      g,
      { t: 'play', card: handCard(g, 0, 'settler') },
      { t: 'colonist', kind: 'land', at: CAPITAL },
    );
    expect(g.ps[0]!.colonists).toHaveLength(3);
    expect(g.ps[0]!.goods).toMatchObject({ grain: 1, tools: 0 });
    let h = newLeague(2, 3);
    h = play(h, { t: 'play', card: handCard(h, 0, 'settler') }, { t: 'cash' });
    expect(h.ps[0]!.coins).toBe(5 + 5 + 2);
  });

  it('the steward takes the played cards back (a coin per card beyond three); the mimic copies', () => {
    let g = newLeague(2, 3);
    const me = g.ps[0]!;
    me.discard = me.hand.filter((c) => card(c).role !== 'steward').slice(0, 5);
    me.hand = me.hand.filter((c) => !me.discard.includes(c));
    g = play(g, { t: 'play', card: handCard(g, 0, 'steward') }, { t: 'done' });
    expect(g.ps[0]!.hand).toHaveLength(START_HAND.length);
    // Six cards come back (the steward itself included): three beyond three.
    expect(g.ps[0]!.coins).toBe(5 + 3);
    // Its discard pile is now empty: nothing for a mimic to copy.
    expect(copyable(g, 1)).toEqual([]);
    // The mimic copies a rival's last card: here a merchant (3 coins, then trading).
    g.ps[0]!.discard = [handCard(g, 0, 'merchant')];
    const coins = g.ps[1]!.coins;
    g = play(
      g,
      { t: 'play', card: handCard(g, 1, 'mimic') },
      { t: 'copy', card: g.ps[0]!.discard[0]! },
    );
    expect(g.cur?.role).toBe('merchant');
    expect(g.ps[1]!.coins).toBe(coins + 3);
  });

  it('a specialist makes every house of its good produce', () => {
    let g = newLeague(2, 3);
    const mason = cardIndex('m-mason');
    const bricks = CITIES.map((_, i) => i).filter((i) => g.cityGood[i] === 'brick');
    g.ps[0]!.houses = bricks.slice(0, 3);
    g.ps[0]!.hand.push(mason);
    g.market = g.market.map((c) => (c === mason ? g.deck.shift()! : c));
    g.deck = g.deck.filter((c) => c !== mason);
    const before = g.ps[0]!.goods.brick;
    g = act(g, { t: 'play', card: mason });
    expect(g.ps[0]!.goods.brick).toBe(before + 3);
    expect(g.turn).toBe(1);
  });
});

describe('the end and scoring', () => {
  it('patrons: hearth, crown, harvest, coin, banner, craft', () => {
    const g = newLeague(2, 3);
    const me = g.ps[0]!;
    me.coins = 20;
    me.goods = { brick: 0, grain: 0, tools: 0, wine: 0, cloth: 2 };
    const cities = CITIES.map((_, i) => i).filter((i) => i !== CAPITAL);
    me.houses = cities.slice(0, 4);
    const id = (role: string) => START_HAND.findIndex((c) => c.role === role);
    expect(cardVp(g, 0, id('patrician'))).toBe(Math.floor((20 + 14) / 10));
    expect(cardVp(g, 0, id('builder'))).toBe(
      me.houses.filter((c) => g.cityGood[c] !== 'brick').length,
    );
    expect(cardVp(g, 0, id('reeve'))).toBe(new Set(me.houses.map((c) => CITIES[c]!.province)).size);
    expect(cardVp(g, 0, id('merchant'))).toBe(
      2 * new Set(me.houses.map((c) => g.cityGood[c])).size,
    );
    expect(cardVp(g, 0, id('settler'))).toBe(4);
    expect(scoreAll(g)[0]!.total).toBeGreaterThan(0);
  });

  it('the twelfth house ends the game after one more turn for everyone else, with a bonus', () => {
    let g = newLeague(3, 3);
    const me = g.ps[0]!;
    me.goods = { brick: 6, grain: 6, tools: 0, wine: 0, cloth: 0 };
    me.coins = 99;
    const spots = buildSpots(g, 0).filter(
      (c) => g.cityGood[c] === 'brick' || g.cityGood[c] === 'grain',
    );
    me.houses = CITIES.map((_, i) => i)
      .filter((i) => i !== CAPITAL && !spots.includes(i))
      .slice(0, HOUSES - 1);
    g = play(
      g,
      { t: 'play', card: handCard(g, 0, 'builder') },
      { t: 'done' },
      { t: 'build', city: spots[0]! },
    );
    expect(g.lastTurns).toEqual([1, 2]);
    expect(g.ps[0]!.bonus).toBe(7);
    if (g.phase === 'step') g = act(g, { t: 'done' });
    expect(currentPlayer(g)).toBe(1);
    g = play(g, { t: 'play', card: handCard(g, 1, 'settler') }, { t: 'cash' });
    g = play(g, { t: 'play', card: handCard(g, 2, 'settler') }, { t: 'cash' });
    expect(g.phase).toBe('over');
    expect(g.scores).toHaveLength(3);
  });

  it('random games end and stay valid', () => {
    for (let seed = 1; seed <= 6; seed++) {
      let g = newLeague(2 + (seed % 3), seed);
      const rng = new Rng(seed);
      let k = 0;
      while (g.phase !== 'over' && k++ < 30_000) {
        g = act(g, rng.pick(legalActions(g)));
        if (k % 30 === 0) expect(isValidLeague(JSON.parse(JSON.stringify(g)))).toBe(true);
      }
      expect(g.phase).toBe('over');
    }
  }, 60_000);
});

describe('AI', () => {
  it('codes round-trip; observations hide the deck order', () => {
    for (let n = 0; n < CODE.size; n++) expect(encode(decode(n)!)).toBe(n);
    const o = observe(newLeague(3, 2), 1);
    expect(o).not.toHaveProperty('rng');
    expect(o).not.toHaveProperty('deck');
    expect(o.deckSize).toBe(MARKET.length - DISPLAY);
  });

  it('the magnate beats clerks; clerks beat random play', () => {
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
      const ids = seed % 2 ? ['magnate', 'clerk'] : ['clerk', 'magnate'];
      if (run(ids, seed).includes('magnate')) wins++;
    }
    // Even play would win 2 of 4.
    expect(wins).toBeGreaterThanOrEqual(3);
    for (let seed = 1; seed <= 3; seed++) expect(run(['random', 'clerk'], seed)).toContain('clerk');
  }, 300_000);
});

describeAdapterContract(env, {
  configs: [{ players: 2 }, { players: 4 }],
  playouts: 2,
  maxSteps: 30_000,
  checkObservation: (s) => {
    expect(observe(s, 0).ps).toEqual(s.ps);
  },
});
