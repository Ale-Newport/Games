import { describe, expect, it } from 'vitest';
import { ACT_COUNT, ACT_SIZE, COLS, stageOf } from '../engine';
import { LOOKS } from '../draw';
import { ACTS, SCENES } from '../scenes';

describe('Trapdoor Theatre scenes', () => {
  it('twelve acts of nine scenes: 108', () => {
    expect(ACTS).toHaveLength(12);
    for (const act of ACTS) expect(act.scenes).toHaveLength(ACT_SIZE);
    expect(SCENES).toHaveLength(108);
    expect(ACT_COUNT).toBe(12);
    expect(LOOKS).toHaveLength(12);
  });

  it('names and hints every scene in both languages, with no name used twice', () => {
    for (const lang of [0, 1] as const) {
      expect(new Set(SCENES.map((s) => s.name[lang])).size).toBe(108);
      expect(new Set(SCENES.map((s) => s.hint[lang])).size).toBe(108);
      for (const s of SCENES) {
        expect(s.name[lang].length, s.name[0]).toBeGreaterThan(2);
        expect(s.hint[lang].length, s.name[0]).toBeGreaterThan(12);
        expect(s.hint[lang].length, s.name[0]).toBeLessThan(130);
      }
    }
  });

  it('repeats no set: every scene has its own props, cues and holes', () => {
    const sets = SCENES.map(({ name: _name, hint: _hint, ...set }) => JSON.stringify(set));
    expect(new Set(sets).size).toBe(108);
  });

  it('gives every scene something that moves, changes or lies', () => {
    for (const s of SCENES) {
      const props = Object.values(s.props ?? {});
      const lively =
        (s.cues?.length ?? 0) > 0 ||
        Object.keys(s.mods ?? {}).length > 0 ||
        !!s.bell?.osc ||
        props.some((p) => p.osc || p.blink || ['paint', 'glass', 'mock', 'spring'].includes(p.k));
      expect(lively, s.name[0]).toBe(true);
    }
  });

  it('only cues pieces that exist, and waits only for earlier cues', () => {
    for (const s of SCENES) {
      const ids = new Set(['bell', ...Object.keys(s.props ?? {})]);
      s.cues?.forEach((cue, i) => {
        if ('id' in cue.on) expect(ids.has(cue.on.id), `${s.name[0]}: ${cue.on.id}`).toBe(true);
        for (const act of cue.do)
          if (act.t !== 'mod') expect(ids.has(act.id), `${s.name[0]}: ${act.id}`).toBe(true);
        if (cue.need !== undefined) expect(cue.need, s.name[0]).toBeLessThan(i);
      });
    }
  });

  it('hides a golden ticket in scenes 3, 6 and 9 of each act, and nowhere else', () => {
    SCENES.forEach((s, i) => expect(!!s.ticket, s.name[0]).toBe((i + 1) % 3 === 0));
  });

  it('starts Tock on solid ground, inside the stage', () => {
    SCENES.forEach((s, i) => {
      const { start } = stageOf(i);
      expect(start[0], s.name[0]).toBeGreaterThan(0);
      expect(start[0], s.name[0]).toBeLessThan(COLS - 1);
    });
  });
});
