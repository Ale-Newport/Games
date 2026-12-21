import { LIST_SIZES, TIMERS, ROUND_COUNTS, type Settings, type DealVersion } from './engine';

// The seed reproduces the category order and bot draws. Never serialize player-entered text.
export function encodeTable(seed: number, s: Settings, version: DealVersion = 1) {
  return [
    'v' + version,
    seed,
    s.lang,
    s.size,
    s.seconds,
    s.rounds,
    s.humans,
    s.bots,
    s.skill,
    Number(s.alliteration),
    Number(s.allLetters),
  ].join('-');
}

export function readTable(
  raw?: string,
): { version: DealVersion; seed: number; settings: Settings } | null {
  if (!raw || raw.length > 55) return null;
  const match =
    /^v[123]-(\d{1,10})-(en|es)-(\d+)-(\d+)-(\d+)-([1-4])-([0-5])-(easy|normal|hard)-([01])-([01])$/.exec(
      raw,
    );
  if (!match) return null;
  const [, seed, lang, n, t, r, humans, bots, skill, a, l] = match;
  const size = LIST_SIZES.find((v) => String(v) === n);
  const seconds = TIMERS.find((v) => String(v) === t);
  const rounds = ROUND_COUNTS.find((v) => String(v) === r);
  if (
    (raw.startsWith('v3-') && l !== '1') ||
    !size ||
    !seconds ||
    !rounds ||
    Number(seed) > 0xffffffff ||
    (lang !== 'en' && lang !== 'es') ||
    (skill !== 'easy' && skill !== 'normal' && skill !== 'hard')
  )
    return null;
  return {
    version: raw.startsWith('v3-') ? 3 : raw.startsWith('v2-') ? 2 : 1,
    seed: Number(seed),
    settings: {
      size,
      seconds,
      rounds,
      lang,
      humans: Number(humans),
      bots: Number(bots),
      skill,
      alliteration: a === '1',
      allLetters: l === '1',
    },
  };
}
