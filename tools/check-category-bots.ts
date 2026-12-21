/** Compare the same 100 first-round deals per initial. Output contains no player data or answers. */
import assert from 'node:assert/strict';
import {
  ALL_LETTERS,
  DEFAULT_SETTINGS,
  candidates,
  categoryById,
  currentRound,
  newGame,
  normalize,
  type Settings,
} from '../src/games/category-letters/engine';

function measure(round: ReturnType<typeof currentRound>, settings: Settings, version: 3 | 4 | 5) {
  const bots = round.answers.slice(settings.humans);
  assert.equal(bots.length, settings.bots);
  let entries = 0,
    covered = 0,
    singletons = 0;
  for (const [index, id] of round.categories.entries()) {
    const available = new Set(
      candidates(categoryById(id, version), settings.lang, round.letter)
        .map((a) => a.key)
        .filter(Boolean),
    );
    assert(available.size > 0, id);
    if (available.size === 1) singletons++;
    for (const bot of bots) {
      const answer = bot[index];
      if (!answer) continue;
      entries++;
      available.delete(normalize(answer));
    }
    if (!available.size) covered++;
  }
  return { entries, covered, singletons };
}

for (const lang of ['en', 'es'] as const) {
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    lang,
    allLetters: true,
    humans: 1,
    bots: 3,
    skill: 'hard',
    size: 12,
  };
  const counts = new Map(
    [...ALL_LETTERS[lang]].map((letter) => [
      letter,
      {
        rounds: 0,
        singletons: 0,
        coveredV3: 0,
        entriesV3: 0,
        coveredV4: 0,
        entriesV4: 0,
        singletonsV5: 0,
        coveredV5: 0,
        entriesV5: 0,
      },
    ]),
  );
  let remaining = counts.size;
  for (let seed = 0; remaining > 0 && seed < 100_000; seed++) {
    const original = currentRound(newGame(settings, seed, [], 3));
    const stats = counts.get(original.letter)!;
    if (stats.rounds === 100) continue;
    const updated = currentRound(newGame(settings, seed, [], 4));
    assert.equal(original.letter, updated.letter);
    assert.deepEqual(original.categories, updated.categories);
    assert.equal(original.categories.length, settings.size);
    const reviewed = currentRound(newGame(settings, seed, [], 5));
    assert.equal(original.letter, reviewed.letter);
    const a = measure(original, settings, 3),
      b = measure(updated, settings, 4),
      c = measure(reviewed, settings, 5);
    assert.equal(c.covered, 0, lang + ' v5 seed ' + seed);
    stats.singletonsV5 += c.singletons;
    stats.coveredV5 += c.covered;
    stats.entriesV5 += c.entries;
    assert.equal(b.covered, 0, lang + ' seed ' + seed);
    assert(b.entries <= a.entries);
    stats.singletons += a.singletons;
    stats.coveredV3 += a.covered;
    stats.coveredV4 += b.covered;
    stats.entriesV3 += a.entries;
    stats.entriesV4 += b.entries;
    if (++stats.rounds === 100) remaining--;
  }
  assert.equal(remaining, 0, 'Insufficient sample for ' + lang);
  for (const [letter, stats] of counts) console.log(JSON.stringify({ lang, letter, ...stats }));
}
