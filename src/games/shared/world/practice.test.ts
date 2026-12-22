import { expect, it } from 'vitest';
import * as shape from '../../country-shape/engine';
import * as flag from '../../flag-reveal/engine';
import * as globe from '../../globe-hot-cold/engine';
import { practiceTarget } from './practice';

for (const [name, engine] of [
  ['Country Shape', shape],
  ['Flag Reveal', flag],
  ['Hot & Cold Globe', globe],
] as const) {
  it(name + ' exhausts every other country before recycling an older practice target', () => {
    const { TARGETS: targets } = engine;
    const today = engine.dailyTarget(320);
    const recent: string[] = [];
    for (let i = 0; i < targets.length * 4; i++) {
      const id = practiceTarget(targets, recent, today, i);
      expect(id).not.toBe(today);
      expect(targets).toContain(id);
      expect(recent.slice(-Math.floor((targets.length - 1) * 0.8))).not.toContain(id);
      recent.push(id);
      if (i === targets.length - 2) expect(new Set(recent).size).toBe(targets.length - 1);
    }
    expect(practiceTarget(targets, [], 'unknown', 9)).toBe(engine.randomGame(9).target);
  });
}
