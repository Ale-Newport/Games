// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { SaveSlot } from '../../../core/game-engine/types';
import type { TimedRun } from './runs';
import { useRunSaves } from './useRunSaves';

afterEach(cleanup);
type Run = TimedRun & { step: number };
type Saved = { session: Run | null; paused?: Run[]; daily: Record<string, number>; total: number };
const empty: Saved = { session: null, daily: {}, total: 0 };
const day = (step: number): Run => ({ mode: 'daily', day: 2, status: 'playing', step });
const valid = (value: unknown) => typeof (value as Run)?.step === 'number';
const count = (s: Saved) => ({ total: s.total + 1 });

async function setup(history: Saved['daily'] = {}) {
  let stored: Saved = { ...empty, session: day(0), daily: history };
  let fail = false;
  let delay: Promise<void> | null = null;
  const slot: SaveSlot<Saved> = {
    load: async () => stored,
    save: async () => {
      throw new Error('transaction required');
    },
    clear: async () => {},
    update: async (change) => {
      if (delay) await delay;
      const next = change(stored);
      if (fail) throw new Error('quota');
      stored = next;
      return next;
    },
  };
  const { result, rerender } = renderHook(
    (adapter: SaveSlot<Saved>) => useRunSaves<Run, Saved>(adapter, empty, 2, valid, () => true),
    { initialProps: slot },
  );
  await waitFor(() => expect(result.current.loaded).toBe(true));
  return {
    result,
    refresh: () => rerender({ ...slot }),
    read: () => stored,
    write: (s: Saved) => (stored = s),
    block: (wait: Promise<void>) => (delay = wait),
    offline: (b: boolean) => (fail = b),
  };
}

it('signals saving until the final queued transaction commits', async () => {
  const { result, read, block } = await setup();
  let release!: () => void;
  block(
    new Promise<void>((resolve) => {
      release = resolve;
    }),
  );
  act(() => {
    result.current.saveRun(day(1));
    result.current.saveRun(day(2));
  });
  expect(result.current.writing).toBe(true);
  expect(read().session).toEqual(day(0));
  await act(async () => release());
  expect(result.current.writing).toBe(false);
  expect(read().session).toEqual(day(2));
});

it('recovers the current draft when a legacy slot has null daily history', async () => {
  const { result, read } = await setup(null as unknown as Saved['daily']);
  expect(result.current.saved.daily).toEqual({});
  await act(async () => result.current.saveRun(day(1), count));
  expect(read()).toMatchObject({ daily: {}, session: day(1), total: 1 });
});

it('keeps real zero scores and drops damaged entries on load and on a later write', async () => {
  const { result, read, write } = await setup({ 1: 0, 2: NaN });
  expect(result.current.saved.daily).toEqual({ 1: 0 });
  write({ ...read(), daily: { 0: 42, 1: 0, 2: Infinity } });
  await act(async () => result.current.saveRun(day(1)));
  expect(read().daily).toEqual({ 0: 42, 1: 0 });
  expect(result.current.issue).toBeNull();
});

it('retries queued edits in order and reports a score only once after commit', async () => {
  const { result, read, offline } = await setup();
  const report = vi.fn();
  offline(true);
  await act(async () => {
    result.current.saveRun(day(1), count, report);
    result.current.saveRun(day(2));
  });
  expect(result.current.issue).toBe('write');
  expect(read().session).toEqual(day(0));
  expect(report).not.toHaveBeenCalled();
  offline(false);
  await act(async () => result.current.resume());
  expect(read()).toMatchObject({ session: day(2), total: 1 });
  expect(report).toHaveBeenCalledOnce();
  expect(result.current.issue).toBeNull();
});

it('does not replace a completed daily during retry or credit a second score', async () => {
  const { result, read, write, offline } = await setup();
  const report = vi.fn();
  offline(true);
  await act(async () => result.current.saveRun(day(1), count, report));
  write({ ...empty, daily: { 2: 0 }, total: 4 });
  offline(false);
  await act(async () => result.current.resume());
  expect(result.current.issue).toBe('conflict');
  expect(report).not.toHaveBeenCalled();
  expect(read()).toMatchObject({ ...empty, daily: { 2: 0 }, total: 4 });
});

it('updates a parked run against the latest tally without dropping its sibling', async () => {
  const { result, read, write } = await setup();
  const other: Run = { ...day(3), mode: 'endless' };
  write({ ...empty, session: other, paused: [day(0)], total: 4 });
  await act(async () => result.current.saveRun({ ...day(4), status: 'done' }, count));
  expect(read()).toMatchObject({ session: other, paused: [], total: 5 });
});

it('keeps the edit baseline if changing system preferences replaces the slot adapter', async () => {
  const { result, write, read, refresh } = await setup();
  write({ ...empty, session: day(2), total: 1 });
  await act(async () => refresh());
  await act(async () => result.current.saveRun(day(1), count));
  expect(result.current.issue).toBe('conflict');
  expect(read()).toMatchObject({ session: day(2), total: 1 });
});
