import { memoizeUntilFailure } from '../../core/assets/load';
import { fold, loadWordList } from '../shared/semantic/semantic';
import { loadWords } from './dictionary';
import { PROMPTS } from './prompts';

export interface Vocabulary {
  all: string[];
  common: string[];
  prompts: typeof PROMPTS;
  spellings: Map<string, string>;
}

// A prompt counts once per playable spelling, even if it occurs twice in the word.
// Require support in the top 4,000 as well as in the entire word list.
export function spanishVocabulary(source: readonly string[]): Vocabulary {
  const spellings = new Map<string, string>();
  for (const word of source) {
    if (!/^[a-záéíóúüñ]{3,15}$/.test(word)) continue;
    const key = fold(word, 'es');
    if (!spellings.has(key)) spellings.set(key, word);
  }
  const all = [...spellings.keys()];
  const counts = new Map<string, { total: number; common: number }>();
  for (const [index, word] of all.entries()) {
    const seen = new Set<string>();
    for (const size of [2, 3])
      for (let i = 0; i + size <= word.length; i++) seen.add(word.slice(i, i + size));
    for (const fragment of seen) {
      const n = counts.get(fragment) ?? { total: 0, common: 0 };
      n.total++;
      if (index < 4000) n.common++;
      counts.set(fragment, n);
    }
  }
  const prompts: typeof PROMPTS = { easy: [], medium: [], hard: [] };
  for (const [s, { total, common }] of counts) {
    if (total >= 450 && common >= 50) prompts.easy.push([s, total]);
    else if (total >= 100 && common >= 10) prompts.medium.push([s, total]);
    else if (total >= 25 && common >= 3) prompts.hard.push([s, total]);
  }
  if (Object.values(prompts).some((list) => !list.length))
    throw new Error('Spanish prompt pool incomplete');
  return { all, common: all, prompts, spellings };
}

export const vocabularies = {
  en: memoizeUntilFailure<Vocabulary>(async () => {
    const [all, common] = await Promise.all([loadWords(), loadWordList()]);
    return {
      all,
      common: common.filter((w) => /^[a-z]{3,15}$/.test(w)),
      prompts: PROMPTS,
      spellings: new Map(),
    };
  }),
  es: memoizeUntilFailure(async () => spanishVocabulary(await loadWordList('es'))),
};
