import { dateOf } from '../games/shared/daily/calendar';
import { count } from './activity';
import { gameLink } from './router';

/** Keep the existing spoiler-free copy buttons, but include a clean game link.
 * Never forward arbitrary launch parameters or treat a failed copy as success. */
export async function copyResult(
  gameId: string,
  summary: string,
  day?: number,
  wordLang?: 'en' | 'es',
) {
  const url = gameLink(
    gameId,
    day !== undefined && day >= 0
      ? { challengeDate: dateOf(day), ...(wordLang ? { wordLang } : {}) }
      : undefined,
  );
  const text = summary + '\n' + url;
  count('shareClick', gameId);
  try {
    await navigator.clipboard.writeText(text);
    count('copy', gameId);
  } catch (error) {
    window.prompt(
      document.documentElement.lang === 'es' ? 'Copia el resultado' : 'Copy this result',
      text,
    );
    throw error;
  }
}
