import { describe, expect, it } from 'vitest';
import { describeAdapterContract } from '../../../ai/protocols/contract-suite';
import { MAX_STEPS, env } from '../ai-adapter';
import { ACTIONS, type Move } from '../engine';
import { manifest } from '../manifest';

describe('trapdoor-theatre setup', () => {
  it('binds the rules and the manifest', () => {
    expect(manifest.id).toBe(env.id);
    expect(manifest.version).toBe(env.version);
    const run = env.createInitialState({ options: { act: '3' } }, 1);
    expect([run.state.first, run.state.last]).toEqual([18, 26]);
    const all = env.createInitialState({ options: { act: 'all' } }, 1);
    expect([all.state.first, all.state.last]).toEqual([0, 107]);
  });

  it('keeps the trails of the shadow and the reflection through a save', () => {
    let run = env.createInitialState({ options: { act: '11' } }, 1);
    for (let t = 0; t < 1200; t++) {
      run = env.applyAction(run, ACTIONS[(t >> 4) % ACTIONS.length]!);
      const data = env.serializeState(run);
      expect(env.serializeState(env.deserializeState(data))).toBe(data);
      expect(env.serializeState(env.cloneState(run))).toBe(data);
    }
    expect(run.state.trail.length).toBeGreaterThan(20);
  });
});

describeAdapterContract(env, {
  configs: [undefined],
  playouts: 2,
  maxSteps: MAX_STEPS + 1,
  illegalActions: () => ['fly', 'dive'] as unknown as Move[],
});
