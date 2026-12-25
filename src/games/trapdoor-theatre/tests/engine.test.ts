import { describe, expect, it } from 'vitest';
import {
  ACTIONS,
  CLEARING,
  DYING,
  HERO_H,
  HERO_W,
  INTRO,
  POP,
  TILE,
  isShow,
  newShow,
  resetScene,
  sceneScore,
  shadows,
  skipScene,
  stageOf,
  step,
  windNow,
  type Move,
  type Show,
} from '../engine';
import { SCENES } from '../scenes';

const FLOOR = 11 * TILE - HERO_H;
/** A scene by its English name, curtain already up. */
const open = (name: string): Show => {
  const i = SCENES.findIndex((s) => s.name[0] === name);
  if (i < 0) throw new Error(`No scene called ${name}`);
  return { ...newShow(i, i), intro: 0 };
};
const hold = (s: Show, move: Move, n: number, until?: (s: Show) => boolean) => {
  let t = s;
  for (let k = 0; k < n && !until?.(t); k++) t = step(t, move);
  return t;
};
const place = (s: Show, tx: number, ty = 10): Show => ({
  ...s,
  hero: { ...s.hero, x: tx * TILE + 4, y: (ty + 1) * TILE - HERO_H, vx: 0, vy: 0 },
});
const piece = (s: Show, id: string) => s.pieces.find((p) => p.id === id)!;

describe('Tock', () => {
  it('runs at a steady top speed and stands on the floor', () => {
    const s = hold(open('Opening Night'), 'right', 30);
    expect(s.hero.vx).toBeCloseTo(2.4);
    expect(s.hero.y).toBeCloseTo(FLOOR);
    expect(s.hero.ground).toBe(true);
  });

  it('jumps higher while the button is held, a little over two and a half tiles at most', () => {
    const rise = (ticks: number) => {
      let s = open('Opening Night');
      let top = s.hero.y;
      for (let k = 0; k < 50; k++) {
        s = step(s, k < ticks ? 'jump' : 'idle');
        top = Math.min(top, s.hero.y);
      }
      return (FLOOR - top) / TILE;
    };
    expect(rise(40)).toBeGreaterThan(2.3);
    expect(rise(40)).toBeLessThan(2.7);
    expect(rise(3)).toBeLessThan(1.6);
  });

  it('needs the button let go before it jumps again', () => {
    const s = hold(open('Opening Night'), 'jump', 80);
    expect(s.hero.jumps).toBe(1);
    expect(s.hero.ground).toBe(true);
  });

  it('is stopped by the wings', () => {
    const s = hold(open('Opening Night'), 'left', 60);
    expect(s.hero.x).toBeCloseTo(TILE);
  });
});

describe('tricks', () => {
  it('a trapdoor gives way when Tock crosses its line, and the fall breaks it', () => {
    const s = hold(open('Opening Night'), 'right', 200, (x) => x.dying > 0);
    expect(s.fate).toBe('fall');
    expect(s.deaths).toBe(1);
    expect(s.marks).toHaveLength(1);
  });

  it('a breakage only costs the attempt: the scene is set again', () => {
    let s = hold(open('Opening Night'), 'right', 200, (x) => x.dying > 0);
    s = hold(s, 'idle', DYING);
    expect(s.dying).toBe(0);
    expect(s.tick).toBe(0);
    expect(s.hero.x).toBe(open('Opening Night').hero.x);
    expect(piece(s, 'a').y).toBe(11 * TILE);
    expect([s.tries, s.over]).toEqual([1, false]);
  });

  it('needles hurt only once they are out', () => {
    let s = place(open('First Fitting'), 8);
    s = step(s, 'idle');
    s = step(s, 'idle');
    expect(piece(s, 'q').on).toBe(true);
    s = place(s, 9);
    s = step(s, 'idle');
    expect(s.dying).toBe(0);
    s = hold(s, 'idle', POP, (x) => x.dying > 0);
    expect(s.fate).toBe('pins');
  });

  it('a sandbag hurts on the way down and is a block afterwards', () => {
    let s = place(open('Heads Up'), 9);
    s = hold(s, 'idle', 60);
    const bag = piece(s, 'x');
    expect(bag.set).toBe(true);
    expect(bag.y + bag.h).toBeCloseTo(11 * TILE);
    s = hold(s, 'right', 40);
    expect(s.dying).toBe(0);
    expect(s.hero.x + HERO_W).toBeCloseTo(bag.x);
    // Right under it, it hurts.
    s = hold(place(open('Heads Up'), 11), 'idle', 60, (x) => x.dying > 0);
    expect(s.fate).toBe('bag');
  });

  it('scenery that closes on Tock crushes it', () => {
    const s = hold(place(open('Low Ceiling'), 12), 'idle', 80, (x) => x.dying > 0);
    expect(s.fate).toBe('crush');
  });

  it('a lift carries whoever stands on it', () => {
    const s = hold(place(open('Going Up'), 9), 'idle', 12);
    expect(s.hero.y).toBeLessThan(FLOOR - TILE);
    expect(s.hero.y + HERO_H).toBeCloseTo(piece(s, 'a').y);
  });

  it('a real bell clears the scene; a fake one does not', () => {
    let s = place(open('Find the Clapper'), 12, 6);
    s = step(s, 'idle');
    expect(s.events).toContain('bell');
    expect(s.clearing).toBe(CLEARING);
    s = hold(s, 'idle', CLEARING);
    expect([s.over, s.won, s.cleared]).toEqual([true, true, 1]);
    let f = place(open('Find the Clapper'), 21);
    f = step(f, 'idle');
    expect(f.events).toContain('honk');
    expect(f.clearing).toBe(0);
  });

  it('trampolines throw, hoops turn gravity over, levers set things off', () => {
    let s = step(place(open('Boing'), 8), 'idle');
    expect(s.events).toContain('spring');
    s = step(place(open('The Hoop'), 6), 'idle');
    expect(s.mods.g).toBe(-1);
    s = hold(s, 'idle', 90);
    expect(s.hero.y).toBeCloseTo(TILE);
    s = step(place(open('Counterweight'), 6), 'idle');
    expect(piece(s, 'l').set).toBe(true);
  });

  it('paint lets Tock through; glass does not, and shows once touched', () => {
    const flat = hold(place(open('Trompe-l’œil'), 9), 'idle', 90, (x) => x.dying > 0);
    expect(flat.fate).toBe('fall');
    let s = place(open('Trompe-l’œil'), 14);
    expect(piece(s, 'g').set).toBe(false);
    s = hold(s, 'idle', 10);
    expect(s.hero.y).toBeCloseTo(FLOOR);
    expect(piece(s, 'g').set).toBe(true);
  });

  it('chained cues wait for the one before', () => {
    // The return trapdoor of Encore does nothing until the bell has run off.
    const s = hold(place(open('Encore'), 10), 'idle', 30);
    expect(s.given).toEqual([-1, -1]);
    expect(piece(s, 'a').y).toBe(11 * TILE);
  });
});

describe('house rules', () => {
  it('swaps left and right', () => {
    const s = hold(open('Stage Directions'), 'left', 10);
    expect(s.hero.vx).toBeGreaterThan(0);
  });

  it('does not let Tock stop, and counts its jumps', () => {
    expect(hold(open('Cannot Stop'), 'idle', 20).hero.vx).toBeGreaterThan(2);
    let s = open('Three Jumps Only');
    for (let k = 0; k < 5; k++) s = hold(hold(s, 'jump', 3), 'idle', 50);
    expect(s.hero.jumps).toBe(3);
    expect(s.mods.jumps).toBe(0);
  });

  it('jumping turns gravity over where the script says so', () => {
    const s = step(open('Head over Heels'), 'jump');
    expect(s.mods.g).toBe(-1);
  });

  it('wind pushes, gusts turn round, belts carry', () => {
    const calm = open('Opening Night');
    expect(hold(open('Headwind'), 'idle', 20).hero.x).toBeLessThan(calm.hero.x);
    const g = open('Gusts');
    expect(windNow({ ...g, tick: 0 })).toBe(-windNow({ ...g, tick: g.mods.gustP }));
    const b = hold(place(open('Revolving Stage'), 6), 'idle', 20);
    expect(b.hero.x).toBeLessThan(6 * TILE);
  });

  it('a shadow repeats Tock late, wakes up when it moves, and breaks it on touch', () => {
    let s = hold(open('Your Shadow'), 'idle', 120);
    expect(shadows(s).echo).toBeNull();
    s = hold(s, 'right', 30);
    s = hold(s, 'idle', 60, (x) => shadows(x).echo !== null);
    expect(shadows(s).echo![0]).toBeLessThan(s.hero.x);
    s = hold(s, 'idle', 120, (x) => x.dying > 0);
    expect(s.fate).toBe('echo');
  });
});

describe('a run', () => {
  it('goes on to the next scene with the curtain and a clean count', () => {
    let s: Show = { ...newShow(0, 107), intro: 0, tries: 4, deaths: 4 };
    s = hold(place(s, 21), 'idle', CLEARING + 1);
    expect([s.scene, s.tries, s.deaths, s.intro]).toEqual([1, 0, 4, INTRO]);
    expect(s.score).toBe(sceneScore(4, 1, false));
  });

  it('scores breakages, speed and tickets', () => {
    expect(sceneScore(0, 0, false)).toBe(1200);
    expect(sceneScore(2, 600, true)).toBe(950 + 150 + 500);
    expect(sceneScore(500, 99999, false)).toBe(100);
  });

  it('starts an attempt again for free, and skips only when there is a next scene', () => {
    const s = hold(newShow(3, 107), 'right', 60);
    const again = resetScene(s);
    expect([again.tick, again.tries, again.scene]).toEqual([0, 0, 3]);
    expect(skipScene(s).scene).toBe(4);
    expect(skipScene(newShow(107, 107)).scene).toBe(107);
  });

  it('leaves the given state alone', () => {
    let s = open('Grand Shuffle');
    for (let k = 0; k < 200; k++) {
      const before = JSON.stringify(s);
      const next = step(s, ACTIONS[(k >> 3) % ACTIONS.length]!);
      expect(JSON.stringify(s)).toBe(before);
      s = next;
    }
  });

  it('recognises its own states and refuses others', () => {
    for (let i = 0; i < SCENES.length; i++) {
      const s = newShow(i, 107);
      expect(isShow(JSON.parse(JSON.stringify(s))), SCENES[i]!.name[0]).toBe(true);
    }
    const s = newShow(5, 8);
    for (const bad of [
      null,
      3,
      {},
      { ...s, scene: 200 },
      { ...s, pieces: [] },
      { ...s, hero: null },
    ])
      expect(isShow(bad)).toBe(false);
  });

  it('has a floor under every start', () => {
    for (let i = 0; i < SCENES.length; i++) {
      const s = hold({ ...newShow(i, i), intro: 0 }, 'idle', 10);
      expect(s.dying, SCENES[i]!.name[0]).toBe(0);
      expect(s.hero.ground || s.mods.g < 0, SCENES[i]!.name[0]).toBe(true);
      expect(stageOf(i).solids.length).toBeGreaterThan(3);
    }
  });
});
