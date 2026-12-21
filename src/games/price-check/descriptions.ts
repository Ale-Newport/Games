import editorial from './descriptions.es.json';

/** Human-authored Spanish equivalents for recurring descriptions in the P2284 snapshot.
 * Use the original title and credit, including names. Prefer supplied translations. */
const labels: Record<string, string> = {
  'handheld game console': 'consola portátil',
  'handheld video game console': 'consola de videojuegos portátil',
  'home game console': 'consola doméstica',
  'home video game console': 'consola de videojuegos doméstica',
  'second-generation home video game console': 'consola doméstica de segunda generación',
  'dedicated home video game console': 'consola doméstica de juegos integrados',
  'video game console': 'consola de videojuegos',
  'camera lens': 'objetivo fotográfico',
  'zoom lens': 'objetivo con zoom',
  'optical mouse': 'ratón óptico',
  'credit-card-sized single-board computer':
    'ordenador de placa única del tamaño de una tarjeta de crédito',
  'high-end processor': 'procesador de gama alta',
  'imperial fabergé egg': 'huevo imperial de Fabergé',
  'fabergé egg': 'huevo de Fabergé',
  'video game bundle': 'paquete de videojuegos',
  'hardcover edition': 'edición de tapa dura',
  'paperback edition': 'edición de bolsillo',
  'french edition': 'edición en francés',
  'spanish edition': 'edición en español',
  'second edition': 'segunda edición',
  edition: 'edición',
  'video game': 'videojuego',
};
const works: Record<string, string> = {
  book: 'libro',
  novel: 'novela',
  painting: 'cuadro',
  sculpture: 'escultura',
  monograph: 'monografía',
  'punjabi book': 'libro en panyabí',
  'book written': 'libro escrito',
  'edition of a book': 'edición de un libro',
  'edition of book': 'edición del libro',
  'edition of punjabi book': 'edición de un libro en panyabí',
};
export function spanishDescription(en: string, es: string) {
  if (es || !en) return es;
  // The key includes the original description so a refreshed record cannot
  // silently inherit an obsolete clue.
  if (Object.hasOwn(editorial, en)) return editorial[en as keyof typeof editorial];
  const volume = /^(\d+)th volume of IFLA Series on Bibliographic Control$/.exec(en);
  if (volume) return 'Volumen ' + volume[1] + ' de la serie sobre control bibliográfico de la IFLA';
  const text = en.trim().replace(/\s+/g, ' ');
  const [, year = '', body = ''] = /^(?:(\d{4}) )?(.+)$/.exec(text) ?? [];
  const key = body.toLowerCase();
  if (Object.hasOwn(labels, key)) return labels[key] + (year ? ' de ' + year : '');
  const by = /^(?:a )?(.+?) by (.+)$/i.exec(body);
  if (
    by &&
    Object.hasOwn(works, by[1]!.toLowerCase()) &&
    !/ (on|in|of|from|about) /i.test(by[2]!)
  ) {
    return (
      works[by[1]!.toLowerCase()] +
      ' de ' +
      by[2]!.replace(/ and /g, ' y ') +
      (year ? ' (' + year + ')' : '')
    );
  }
  if (year && /^edition of [A-Z]/.test(body)) return 'edición de ' + year + ' de ' + body.slice(11);
  if (/^expansion pack for /.test(body)) return 'expansión de ' + body.slice(19);
  const french = /^(?:Paperback )?book edition, fr, (.+)$/i.exec(body);
  if (year && french)
    return 'edición en francés de ' + year + ' · ' + french[1]!.replace(/^, /, '');
  return en;
}
