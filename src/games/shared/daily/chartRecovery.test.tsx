// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import type { SaveSlot } from '../../../core/game-engine/types';
import { useNumericSaves } from './useNumericSaves';
import type { TimedRun } from './runs';

afterEach(cleanup);
type Run = TimedRun & { difficulty: string; drawing?: number[] };
type State = {
  session: Run | null;
  paused?: Run[];
  draft?: number[];
  daily: Record<string, number>;
  difficulty: string;
};
const daily: Run = { day: 12, status: 'playing', mode: 'daily', difficulty: 'normal' };
const practice: Run = { ...daily, mode: 'endless' };
const empty: State = { session: null, daily: {}, difficulty: 'normal' };

it('keeps both drawings when a second tab parks a daily and blocks an older drawing', async () => {
  let stored: State = { ...empty, session: daily, draft: [1, 2] };
  const slot: SaveSlot<State> = {
    load: async () => stored,
    clear: async () => {},
    save: async () => {
      throw new Error('transaction required');
    },
    update: async (change) => (stored = change(stored)),
  };
  function tab() {
    return renderHook(() =>
      useNumericSaves<Run, State>(
        slot,
        empty,
        12,
        () => true,
        ({ session, draft }) => (session && draft ? { ...session, drawing: draft } : session),
      ),
    ).result;
  }
  const a = tab(),
    b = tab(),
    stale = tab();
  await waitFor(() => expect([a, b, stale].every((t) => t.current.loaded)).toBe(true));
  await act(async () => b.current.persist({ session: practice, draft: [9] }));
  await act(async () => a.current.persist({ draft: [3, 4] }));
  expect(a.current.issue).toBeNull();
  expect(stored).toMatchObject({
    session: daily,
    draft: [3, 4],
    paused: [{ ...practice, drawing: [9] }],
  });
  await act(async () => stale.current.persist({ draft: [5] }));
  expect(stale.current.issue).toBe('conflict');
  await act(async () => b.current.persist({ draft: [8] }));
  expect(b.current.issue).toBeNull();
  expect(stored).toMatchObject({
    session: practice,
    draft: [8],
    paused: [{ ...daily, drawing: [3, 4] }],
  });
});
