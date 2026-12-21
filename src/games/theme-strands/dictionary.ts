/**
 * Words that count toward hints in #210 Theme Strands (uppercase, accents removed, Ñ kept).
 * English: the 30,000-word vocabulary of the shared semantic module plus the five-letter words of
 * the word-guess game (Webster's Second International, public domain). Spanish: reviewed bonus words plus the Spanish lists
 * already in the project (five-letter words, survey answers, category answers). Simplification: the
 * Spanish list is smaller, so fewer Spanish non-theme words earn hints.
 */
import { EXTRA_CATEGORIES } from '../category-letters/categories';
import { loadWordList } from '../shared/semantic/semantic';
import { SHEETS } from '../shared/survey/sheets';
import { validWords } from '../word-guess/words';

export const fold = (w: string) =>
  w
    .toUpperCase()
    .split('')
    .map((ch) => (ch === 'Ñ' ? ch : ch.normalize('NFD').replace(/\p{Diacritic}/gu, '')))
    .join('');

const usable = (w: string) => /^[A-ZÑ]{4,}$/.test(w);

// Additional everyday Spanish words with verified non-answer paths on the 24 boards.
// Keep accents for review. The board uses the same folding as the other sources.
export const BONUS_ES = `
acento acera aclarar acné acta actual aérea afán aire alarde alelo alerta alertar aleta alfa
aliento alinear allí amar amarga amor anilla ante antro aorta apretar arca arcano arcilla área
aria ariete arma arte arteria artesano artrosis asta atar atenta atraer atraso atrio aura beso
biólogo cadena caer cala calar cana cantera cantero caos cara caro cartera cartero cartón casona
casual celo cena cenit cepa cera cercano cero chal cien ciento cierto cima cine cita clan clon
clonar colina coma concreta contar cordel coro coronar corral correa craneal cráneo cráter
cresta cría criar daga dorso dual dura duro élite ella enlace ente entera enterar entero entrar
erario errata escaló escritura este éter ética euro filo fósil halo hiato hola hurto inerte isla
laca ladera lata laudo letal liar lineal lino liso loma losa lote lúpulo mala malo manera mantra
mentir mentira mero mica motora nada nana neto noria nota notaría notarial notoria oleada óleo
oler olor once oral orar orilla otra otro páramo parental pata patear peatón pelo peón peor pero
pila placa plan platea pliego polea poro postre proa prócer proteína rama ramo rana rara raro
raso rata rato reacio realce recaer recién reinar rematar remate rencor rentar restar retina
reto retrato retro rico ritual roca roce rollo romper rota roto rotor ruta saciar salada sana
sanear sano sarta satén sátira seda sedoso sentar sermón silo sola sólido sonoro surtir tala
talco taller tanteo tara tasa tema tenor tensa tentar tetera tina tino tira tirón tono torear
torneo torso traer tranca trasera traste tratar trío urea veinte velo vial
`
  .trim()
  .split(/\s+/);

function spanishWords(): Set<string> {
  const out = new Set(BONUS_ES.map(fold));
  for (const w of validWords('es')) out.add(fold(w));
  for (const s of SHEETS)
    for (const band of ['a', 'b', 'c', 'd', 'e', 'f'] as const)
      for (const item of s[band].split(';')) {
        const es = item.split('|')[1] ?? '';
        for (const name of es.split('/')) for (const word of name.split(/\s+/)) out.add(fold(word));
      }
  for (const c of EXTRA_CATEGORIES)
    for (const name of c.es.split(';')) for (const word of name.split(/\s+/)) out.add(fold(word));
  return new Set([...out].filter(usable));
}

const cache = new Map<'en' | 'es', Promise<Set<string>>>();

export function loadDictionary(lang: 'en' | 'es'): Promise<Set<string>> {
  let d = cache.get(lang);
  if (!d) {
    d =
      lang === 'es'
        ? Promise.resolve(spanishWords())
        : loadWordList().then(
            (words) =>
              new Set([...words.map(fold), ...[...validWords('en')].map(fold)].filter(usable)),
          );
    cache.set(lang, d);
  }
  return d;
}
