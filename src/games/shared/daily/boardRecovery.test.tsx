// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createTestServices } from '../../../core/game-engine/test-services';
import { useBoardSaves } from './useBoardSaves';
afterEach(cleanup);
const position = (step: number, puzzleId = 'A') => ({ puzzleId, status: 'playing', step });
type Board = ReturnType<typeof position>;
const valid = (s: unknown): s is Board => !!s && typeof (s as Board).step === 'number';

async function table() {
  let storage: unknown = null;
  let offline = false;
  const { services } = createTestServices({
    saveSlot: <T,>() => ({
      load: async () => storage as T | null,
      save: async () => {
        throw new Error('transaction required');
      },
      update: async (change: (value: T | null) => T) => {
        if (offline) throw new Error('storage full');
        const committed = change(structuredClone(storage) as T | null);
        storage = structuredClone(committed);
        return committed;
      },
      clear: async () => {
        storage = null;
      },
    }),
  });
  const { result } = renderHook(() => useBoardSaves<Board, number>(services, valid));
  await waitFor(() => expect(result.current.ready).toBe(true));
  const leave = vi.fn();
  await act(async () => {
    result.current.open(position(0), leave);
  });
  return {
    result,
    leave,
    read: () => storage,
    write: (data: unknown) => {
      storage = data;
    },
    fail: (value: boolean) => {
      offline = value;
    },
  };
}
it('keeps unsaved changes across visibility changes and retries a failed finish once', async () => {
  const { result, read, fail } = await table();
  const record = vi.fn();
  fail(true);
  await act(async () => result.current.persist({ state: position(1) }));
  expect(result.current.saveError).toBe(true);
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(result.current.draft('A')).toEqual(position(1));
  await act(async () => result.current.persist({ finished: 'A', result: 0 }, record));
  expect(record).not.toHaveBeenCalled();
  expect(result.current.open(position(0), vi.fn())).toBe(false);
  fail(false);
  await act(async () => result.current.retry());
  expect(record).toHaveBeenCalledExactlyOnceWith({ A: 0 });
  expect(read()).toMatchObject({ state: null, results: { A: 0 } });
  expect(result.current.saveError).toBe(false);
});
it('does not rebase a stale completion on a visibility refresh or award its score', async () => {
  const { result, read, write, leave } = await table();
  const record = vi.fn();
  write({ state: position(1, 'B'), results: { A: 3 } });
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await act(async () => result.current.persist({ finished: 'A', result: 0 }, record));
  expect(record).not.toHaveBeenCalled();
  expect(leave).toHaveBeenCalledOnce();
  expect(result.current.conflict).toBe(true);
  expect(read()).toMatchObject({ state: position(1, 'B'), results: { A: 3 } });
});
it('rejects a stale retry when a second tab advanced during a storage failure', async () => {
  const { result, fail, write, read, leave } = await table();
  fail(true);
  await act(async () => result.current.persist({ state: position(1) }));
  write({ state: position(2), results: {} });
  fail(false);
  await act(async () => result.current.retry());
  expect(leave).toHaveBeenCalledOnce();
  expect(read()).toMatchObject({ state: position(2) });
  expect(result.current.draft('A')).toEqual(position(2));
});
