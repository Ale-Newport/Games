/**
 * Exercise every shipped secret against the real vectors, independently of daily order.
 * Run with node --import tsx tools/check-semantic-games.ts. --review prints spoilers as
 * JSON lines on stdout for editorial review. Keep that output out of the web bundle.
 */
import assert from 'node:assert/strict';
import { fold, loadVectors, lookup } from '../src/games/shared/semantic/semantic';
import * as rank from '../src/games/word-rank/engine';
import { secretsFor as rankSecrets } from '../src/games/word-rank/secrets';
import * as warm from '../src/games/word-warmth/engine';
import { secretsFor as warmSecrets } from '../src/games/word-warmth/secrets';

const review = process.argv.includes('--review');
for (const lang of ['en', 'es'] as const) {
  const v = await loadVectors(lang);
  const indexOf = (secret: string) => {
    const target = lookup(v, secret.normalize('NFD'));
    assert(target !== null, secret);
    assert.equal(v.words[target], secret);
    return target;
  };
  let hints = 0;
  for (const secret of rankSecrets(lang)) {
    const target = indexOf(secret);
    let state = rank.newGame(secret, null, rank.MAX_GUESSES, lang);
    const ranks = rank.ranksFor(v, secret);
    assert.equal(ranks[target], 1);
    assert.equal(new Set(ranks).size, v.words.length, secret);
    // Follow the normal path down to rank two, then ask for another clue.
    for (const expected of [300, 150, 75, 37, 18, 9, 4, 2, 3]) {
      const before = state;
      state = rank.takeHint(v, state);
      const guess = state.guesses.at(-1)!;
      assert.equal(state.hints, before.hints + 1, secret);
      assert.equal(guess.rank, expected, secret);
      assert.equal(state.status, 'playing', secret);
      assert.notEqual(guess.word, target);
      assert.equal(rank.check(v, before, v.words[guess.word]!).rejection, null, secret);
      hints++;
    }
    let guarded: rank.RankState = {
      ...rank.newGame(secret, null, rank.MAX_GUESSES, lang),
      indirectHints: true,
    };
    for (let i = 0; i < 9; i++) {
      const before = guarded;
      guarded = rank.takeHint(v, guarded);
      const clue = guarded.guesses.at(-1)!;
      assert.equal(guarded.hints, i + 1, secret);
      const word = v.words[clue.word]!;
      assert(!fold(word, lang).includes(fold(secret, lang)), secret);
      assert.equal(rank.check(v, before, word).rejection, null, secret);
      assert.equal(ranks[clue.word], clue.rank, secret);
    }
    assert.equal(rank.guess(v, guarded, target).status, 'won', secret);
    assert.equal(rank.guess(v, state, target).status, 'won', secret);
    if (review)
      console.log(
        JSON.stringify({
          lang,
          game: 'word-rank',
          secret,
          hints: state.guesses.map((g) => v.words[g.word]),
        }),
      );
  }
  for (const secret of warmSecrets(lang)) {
    const target = indexOf(secret);
    const info = warm.secretInfo(v, secret);
    assert.equal(info.near.size, warm.NEAREST, secret);
    assert(!info.near.has(target), secret);
    const state = warm.newGame(secret, null, warm.MAX_GUESSES, lang);
    for (const place of [1, 10, warm.NEAREST]) {
      const word = info.nearestList[place - 1]!;
      const guessed = warm.guess(v, state, word);
      const score = place === 1 ? info.top1 : place === 10 ? info.top10 : info.top1000;
      assert.equal(guessed.status, 'playing', secret);
      assert.equal(guessed.guesses[0]!.score, score, secret);
      assert.equal(guessed.guesses[0]!.near, warm.NEAREST + 1 - place, secret);
    }
    assert.equal(warm.guess(v, state, target).status, 'won', secret);
    if (review)
      console.log(
        JSON.stringify({
          lang,
          game: 'word-warmth',
          secret,
          nearest: info.nearestList.slice(0, 10).map((i) => v.words[i]),
        }),
      );
  }
  console.error(
    lang,
    rankSecrets(lang).length,
    'rank secrets,',
    hints,
    'hints,',
    warmSecrets(lang).length,
    'warmth secrets',
  );
}
