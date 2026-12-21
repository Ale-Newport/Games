// @vitest-environment jsdom
import { it, expect, vi, afterEach } from 'vitest';
import { activity, optIn, count } from '../../src/app/activity';
import { copyResult } from '../../src/app/copy-result';
afterEach(() => {
  vi.useRealTimers();
  optIn(false);
  vi.unstubAllGlobals();
});
it('counts only when enabled and expires old days and data on withdrawal', () => {
  count('open', 'snake');
  expect(activity()).toBeNull();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-01'));
  optIn(true);
  count('open', 'snake');
  count('firstInput', 'snake');
  expect(activity()?.['2027-01-01']?.games.snake?.open).toBe(1);
  vi.setSystemTime(new Date('2027-01-29'));
  count('visit');
  expect(Object.keys(activity()!)).toEqual(['2027-01-29']);
  optIn(false);
  expect(activity()).toBeNull();
});
it('copies a clean Pages URL without leaking the launch query or recording the summary', async () => {
  optIn(true);
  history.replaceState(null, '', '/Games/?campaign=foo#/game/chess?deal=12345');
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  await copyResult('chess', 'Sample score');
  expect(writeText).toHaveBeenCalledWith(
    'Sample score\n' + location.origin + '/Games/#/game/chess',
  );
  expect(JSON.stringify(activity())).not.toContain('Sample score');
  expect(Object.values(activity()!)[0]?.totals.copy).toBe(1);
  const fallback = vi.spyOn(window, 'prompt').mockReturnValue(null);
  writeText.mockRejectedValue(new Error('denied'));
  await expect(copyResult('chess', 'Other score')).rejects.toThrow('denied');
  expect(fallback).toHaveBeenCalledOnce();
  expect(Object.values(activity()!)[0]?.totals.copy).toBe(1);
});

it('shares a calendar challenge without any incidental launch settings', async () => {
  history.replaceState(null, '', '/Games/?campaign=test#/game/clue-ladder?deal=35');
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  await copyResult('clue-ladder', 'Day 100', 99);
  expect(writeText).toHaveBeenCalledWith(
    'Day 100\n' + location.origin + '/Games/#/game/clue-ladder?challengeDate=2026-04-10&pack=1',
  );
});
