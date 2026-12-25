import { describe, expect, it } from 'vitest';
import {
  TICKET_COUNT,
  actDone,
  earned,
  isOpen,
  isProgress,
  newProgress,
  withCleared,
  withSkipped,
  type Progress,
} from '../progress';
import { SCENES } from '../scenes';

const clear = (p: Progress, scene: number, breaks = 1, ticks = 300, ticket = false) =>
  withCleared(p, scene, { breaks, ticks, ticket });

describe('Trapdoor Theatre progress', () => {
  it('opens scenes one by one', () => {
    let p = newProgress();
    expect(isOpen(p, 0)).toBe(true);
    expect(isOpen(p, 1)).toBe(false);
    p = clear(p, 0);
    expect(isOpen(p, 1)).toBe(true);
    expect(isOpen(p, 2)).toBe(false);
    p = withSkipped(p, 1);
    expect(isOpen(p, 2)).toBe(true);
  });

  it('keeps the best of each scene, and a ticket for good', () => {
    let p = clear(newProgress(), 2, 9, 400, true);
    p = clear(p, 2, 3, 500);
    expect(p.done[2]).toEqual({ breaks: 3, ticks: 400 });
    expect(p.tickets).toEqual([2]);
    p = clear(p, 2, 0, 100, true);
    expect(p.tickets).toEqual([2]);
  });

  it('clearing a skipped scene takes the mark away; a cleared one cannot be skipped', () => {
    let p = withSkipped(newProgress(), 0);
    expect(p.skipped).toEqual([0]);
    p = clear(p, 0);
    expect(p.skipped).toEqual([]);
    expect(withSkipped(p, 0).skipped).toEqual([]);
  });

  it('gives achievements for real feats only', () => {
    let p = clear(newProgress(), 0);
    expect(earned(p, 0, 1)).toEqual(['first']);
    expect(earned(p, 0, 0)).toEqual(['first']);
    expect(earned(clear(p, 30), 30, 0)).toContain('sixth-sense');
    expect(earned(clear(p, 5), 5, 25)).toContain('stubborn');
    for (let i = 0; i < 9; i++) p = clear(p, i);
    expect(actDone(p, 0)).toHaveLength(9);
    expect(earned(p, 8, 2)).toContain('act');
    for (let i = 0; i < SCENES.length; i++) p = clear(p, i, 2, 200, !!SCENES[i]!.ticket);
    expect(TICKET_COUNT).toBe(36);
    expect(earned(p, 107, 2)).toEqual(
      expect.arrayContaining(['interval', 'curtain', 'tickets', 'box-office']),
    );
  });

  it('accepts its own saves and refuses damaged ones', () => {
    const p = clear(newProgress(), 2, 1, 200, true);
    expect(isProgress(JSON.parse(JSON.stringify(p)))).toBe(true);
    for (const bad of [
      null,
      {},
      { ...p, at: 400 },
      { ...p, tickets: ['x'] },
      { ...p, done: { 2: { breaks: -1, ticks: 3 } } },
      { ...p, done: { 999: { breaks: 1, ticks: 3 } } },
    ])
      expect(isProgress(bad)).toBe(false);
  });
});
