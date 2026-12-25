import { describe, expect, it } from 'vitest';
import { advance, cloneShow, newShow, step, type Show } from '../engine';
import { prompterPolicy } from '../players';
import { rookiePolicy } from '../rookie';
import { routeMove } from '../route-code';
import { ROUTES, TICKET_ROUTES } from '../routes';
import { SCENES } from '../scenes';

/** Plays a route until the bell rings, Tock breaks or the route runs out. */
function play(scene: number, route: string): Show {
  const s = newShow(scene, scene);
  s.intro = 0;
  while (!s.dying && !s.clearing && s.tick < route.length * 6 + 30)
    advance(s, routeMove(route, s.tick));
  return s;
}

describe('Trapdoor Theatre can be finished', () => {
  it('has a route for every scene', () => {
    expect(ROUTES).toHaveLength(SCENES.length);
    expect(TICKET_ROUTES).toHaveLength(SCENES.length);
  });

  it.each(SCENES.map((s, i) => [i + 1, s.name[0]] as const))('scene %i, %s', (n) => {
    const s = play(n - 1, ROUTES[n - 1]!);
    expect(s.fate).toBeNull();
    expect(s.events).toContain('bell');
  });

  it.each(SCENES.flatMap((s, i) => (s.ticket ? [[i + 1, s.name[0]] as const] : [])))(
    'golden ticket of scene %i, %s',
    (n) => {
      const s = play(n - 1, TICKET_ROUTES[n - 1]!);
      expect(s.ticket).toBe(true);
      expect(s.events).toContain('bell');
    },
  );

  it('the prompter plays the whole show without breaking once', () => {
    const s = newShow();
    while (!s.over && s.steps < 60 * 60 * 20) advance(s, prompterPolicy(s));
    expect(s.won).toBe(true);
    expect(s.cleared).toBe(108);
    expect(s.deaths).toBe(0);
  });

  it('the rookie, who believes what it sees, falls for most tricks', () => {
    const fooled = SCENES.filter((_, i) => {
      let s = newShow(i, i);
      s.intro = 0;
      for (let t = 0; t < 60 * 20 && !s.over && !s.deaths; t++) {
        s = cloneShow(s);
        advance(s, rookiePolicy(s));
      }
      return !s.over;
    });
    expect(fooled.length).toBeGreaterThanOrEqual(85);
    // The very first scene must fool it: that is how the game introduces itself.
    expect(fooled).toContain(SCENES[0]);
  });

  it('replays exactly', () => {
    const run = () => {
      let s = newShow(27, 28);
      for (let t = 0; t < 900 && !s.over; t++) s = step(s, prompterPolicy(s));
      return s;
    };
    expect(run()).toEqual(run());
  });
});
