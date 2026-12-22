/** Build static, bilingual guides from the same localized manifests as the library.
 * Run after Vite. No game code or runtime network requests are needed. */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { familyOf } from '../src/data/families';
import type { GameManifest } from '../src/core/game-engine/types';

const root = 'https://ale-newport.github.io/Games/';
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.svg?url'))
      return {
        format: 'module',
        source: 'export default ' + JSON.stringify(url.split('?')[0]),
        shortCircuit: true,
      };
    return next(url, context);
  },
});
const { MANIFESTS } = await import('../src/games/registry.ts');
hooks.deregister();
const groups = new Map<string, GameManifest[]>();
for (const m of MANIFESTS) {
  const id = familyOf(m.id)?.id ?? m.id;
  const members = groups.get(id) ?? [];
  if (members.length && familyOf(members[0]!.id) !== familyOf(m.id))
    throw Error('Slug conflict ' + id);
  groups.set(id, [...members, m]);
}
const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
// These are local screenshots of practice rounds without solutions on clean profiles.
// Refresh with tests/e2e/practice-previews.spec.ts and review before replacing.
const practice: Partial<Record<string, Record<'en' | 'es', { alt: string; tip: string }>>> = {
  'doodle-recognizer': {
    en: {
      alt: 'An unfinished duck outline in untimed practice. The recognizer suggests a snowman, rabbit or shoe.',
      tip: 'Try adding a beak in a separate stroke. If the guesses get worse, undo just that stroke and try a different angle.',
    },
    es: {
      alt: 'Contorno de un pato en práctica sin reloj. El juego propone muñeco de nieve, conejo o zapato.',
      tip: 'Dibuja el pico de un solo trazo. Si el juego se aleja de la respuesta, deshaz ese trazo y prueba otro ángulo.',
    },
  },
  'scale-shift': {
    en: {
      alt: 'Two light strips run the height of the Empire State Building. The estimate field asks for energy in kWh.',
      tip: 'Estimate the height in metres. Multiply by watts per metre for each strip, then by hours. Convert watt-hours to kilowatt-hours before locking.',
    },
    es: {
      alt: 'Dos tiras de luces recorren el Empire State Building. La casilla pide la energía en kWh.',
      tip: 'Estima la altura en metros. Multiplica por los vatios por metro de cada tira y por las horas. Convierte los vatios hora en kilovatios hora antes de confirmar.',
    },
  },
  'syllable-bomb': {
    en: {
      alt: 'Three players have two lives each. Player three needs a word containing HE.',
      tip: 'The letters can sit anywhere in the word, in the order shown. Have your word ready before the fuse runs out and pass the device with the next turn hidden.',
    },
    es: {
      alt: 'Tres jugadores con dos vidas cada uno. El tercero necesita una palabra que contenga RM.',
      tip: 'Las letras deben ir juntas y en ese orden, en cualquier parte de la palabra. Escríbela antes de que se agote la mecha y pasa el dispositivo con el siguiente turno oculto.',
    },
  },
  'higher-lower': {
    en: {
      alt: 'The population of Greece is visible. Two buttons ask whether Myanmar has more or fewer people.',
      tip: 'Check which statistic is in play. Here you only need to decide which country has more people. Its land area alone can be misleading.',
    },
    es: {
      alt: 'Se ve la población de Grecia. Dos botones preguntan si Myanmar tiene más o menos habitantes.',
      tip: 'Fíjate en qué dato se compara. Aquí solo tienes que decidir qué país tiene más habitantes. La superficie por sí sola puede engañar.',
    },
  },
  'word-groups': {
    en: {
      alt: 'Sixteen unselected word tiles in four rows, with four mistakes remaining.',
      tip: 'Look for four words that share a connection. Before submitting, check whether a fifth tile fits the same idea. Shuffle to break up distracting neighbours.',
    },
    es: {
      alt: 'Dieciséis palabras en cuatro filas, sin seleccionar y con cuatro errores disponibles.',
      tip: 'Elige cuatro palabras con algo en común. Antes de enviarlas, comprueba si una quinta también encaja. Baraja las fichas para ver otras conexiones.',
    },
  },
  'theme-strands': {
    en: {
      alt: 'The clue “Sides and curves” above a six-column grid of letters. No words have been found.',
      tip: 'Follow neighbouring letters, including diagonals. Trace words that match the clue and look for the longer word that crosses the board.',
    },
    es: {
      alt: 'La pista «Última llamada» sobre seis columnas de letras. Aún no se ha encontrado ninguna palabra.',
      tip: 'Une letras vecinas, también en diagonal. Busca palabras relacionadas con la pista y una que atraviese el tablero de lado a lado.',
    },
  },
  'country-shape': {
    en: {
      alt: 'A white country outline with a narrow southern tip and six empty guess rows.',
      tip: 'Use the coastline to make a first guess. Read the arrow as a direction from your guess to the target. Use the distance to decide how far to move.',
    },
    es: {
      alt: 'Una silueta blanca con un extremo sur estrecho y seis filas vacías para los intentos.',
      tip: 'Fíjate en la costa para elegir un país o territorio. La flecha apunta desde tu respuesta hacia el objetivo. La distancia indica cuánto debes desplazarte.',
    },
  },
  'flag-reveal': {
    en: {
      alt: 'One of six flag tiles reveals part of a yellow star. A guess of Mongolia gives a south arrow and five tries remain.',
      tip: 'A miss uncovers one more piece of the flag. Combine the new colour or shape with the direction and distance from your last guess.',
    },
    es: {
      alt: 'Una de las seis casillas muestra parte de una estrella amarilla. El intento con Mongolia indica el sur y quedan cinco oportunidades.',
      tip: 'Cada fallo descubre otra parte de la bandera. Combina la forma o el color que aparece con la dirección y la distancia desde tu última respuesta.',
    },
  },
  'year-guess': {
    en: {
      alt: 'The James Webb telescope launch question above a timeline from 3000 BC to 2025.',
      tip: 'Drag to the right century, then use the year buttons to narrow your guess. You can also type a date, including BC.',
    },
    es: {
      alt: 'Pregunta sobre el lanzamiento del telescopio James Webb y una línea del tiempo desde el 3000 a. C. hasta 2025.',
      tip: 'Arrastra el marcador hasta el siglo que buscas y ajusta el año con los botones. También puedes escribir una fecha anterior a nuestra era con «a. C.».',
    },
  },
  'size-sense': {
    en: {
      alt: 'Bunker Hill Monument beside a reference tower, with a handle to adjust the estimated height.',
      tip: 'Compare the two silhouettes. Drag the pink handle until the proportions look right, then check your estimate.',
    },
    es: {
      alt: 'El monumento de Bunker Hill junto a una torre de referencia y un control para ajustar la altura.',
      tip: 'Compara las dos siluetas. Arrastra el punto rosa hasta que las proporciones te parezcan correctas y comprueba tu estimación.',
    },
  },
  'clue-ladder': {
    en: {
      alt: 'A distance question about Kabul and Geneva with four locked clues.',
      tip: 'Start with an estimate. After a miss, compare the cost of the next clue with the risk of keeping your guess.',
    },
    es: {
      alt: 'Pregunta sobre la distancia entre Kabul y Ginebra con cuatro pistas bloqueadas.',
      tip: 'Empieza con una estimación. Si fallas, compara el coste de la siguiente pista con el riesgo de conservar tu respuesta.',
    },
  },
  'order-of-magnitude': {
    en: {
      alt: 'A scale from ten to the power of zero to ten to the power of sixteen for the length of the Verrazzano-Narrows Bridge.',
      tip: 'Think in metres. Start with a power of ten, then adjust the leading figure. In Easy you have three guesses to narrow the range.',
    },
    es: {
      alt: 'Escala de diez elevado a cero a diez elevado a dieciséis para la longitud del puente Verrazzano-Narrows.',
      tip: 'Piensa en metros. Elige primero la potencia de diez y ajusta la cifra inicial. En Fácil tienes tres intentos para acotar el intervalo.',
    },
  },
  'plot-the-point': {
    en: {
      alt: 'A 1984 scatter plot of age groups with Spain, Japan and Pakistan still to place.',
      tip: 'Read across for the share of children aged 0–14 and up for the share aged 65 or older. Select a country before you place its marker.',
    },
    es: {
      alt: 'Gráfica de dispersión de 1984 por edades con España, Japón y Pakistán aún sin colocar.',
      tip: 'Busca el porcentaje de población de 0 a 14 años en el eje horizontal y el de 65 años o más en el vertical. Selecciona un país antes de colocar su marcador.',
    },
  },
  'rough-guess': {
    en: {
      alt: 'Two handles mark a possible range for the height of Mount Rainier above sea level.',
      tip: 'Set a low and a high estimate in metres. A narrower range earns more points if it still contains the summit height.',
    },
    es: {
      alt: 'Dos tiradores delimitan un intervalo de altitudes para el monte Rainier sobre el nivel del mar.',
      tip: 'Marca una altitud mínima y otra máxima en metros. Cuanto más estrecho sea el intervalo, más puntos ganas si incluye la altitud de la cima.',
    },
  },
  'graph-forecast': {
    en: {
      alt: 'Moldova’s central government debt as a share of GDP, with the line hidden from 2013 through 2019.',
      tip: 'Start at the last white dot and draw through the shaded years. You can also open the data table and adjust one year at a time.',
    },
    es: {
      alt: 'Deuda del gobierno central de Moldova como porcentaje del PIB, con la línea oculta entre 2013 y 2019.',
      tip: 'Empieza en el último punto blanco y dibuja sobre la zona sombreada. También puedes abrir la tabla y ajustar los valores año a año.',
    },
  },
  'trend-draw': {
    en: {
      alt: 'The share of people aged 65 and over in China in 1977, with the world trend dotted through 2006.',
      tip: 'Draw China’s line from the white dot. Decide whether the gap with the world average grew or shrank over the next three decades.',
    },
    es: {
      alt: 'Porcentaje de personas de 65 años o más en China en 1977 y tendencia mundial de puntos hasta 2006.',
      tip: 'Traza la línea de China desde el punto blanco. Piensa si la distancia con la media mundial aumentó o disminuyó durante las tres décadas siguientes.',
    },
  },
  'gap-graph': {
    en: {
      alt: 'Mexico’s forest cover from 1993 to 2012, missing the values for 1999, 2005 and 2008.',
      tip: 'Compare the points on either side of a gap. Drag its numbered handle up or down to estimate the missing percentage.',
    },
    es: {
      alt: 'Superficie forestal de México entre 1993 y 2012, sin los porcentajes de 1999, 2005 y 2008.',
      tip: 'Compara los puntos a ambos lados de cada hueco. Arrastra el círculo numerado hacia arriba o abajo para estimar el porcentaje que falta.',
    },
  },
  'number-line': {
    en: {
      alt: 'A scale of imports as a share of GDP in 2002. Mexico, Jordan and Zimbabwe still need markers.',
      tip: 'India, the Philippines and Viet Nam are already marked. Choose another country and tap the line to place it relative to those three.',
    },
    es: {
      alt: 'Importaciones como porcentaje del PIB en 2002. Faltan las marcas de México, Jordania y Zimbabue.',
      tip: 'India, Filipinas y Viet Nam ya están en la recta. Elige otro país y toca la recta para situarlo con respecto a los tres.',
    },
  },
  'closest-call': {
    en: {
      alt: 'Sol, Ada and Bruno take turns estimating the atomic mass of silver. No guesses have been locked in.',
      tip: 'Use the slider for a rough estimate or type a value in daltons. Lock in your guess before the next player takes a turn.',
    },
    es: {
      alt: 'Sol, Ada y Bruno estiman por turnos la masa atómica de la plata. Nadie ha confirmado su respuesta.',
      tip: 'Mueve el control para hacer una estimación o escribe un valor en daltons. Confirma la respuesta antes de pasar el turno.',
    },
  },
  'equation-guess': {
    en: {
      alt: 'An empty grid with six rows of eight squares and a keypad of numbers and arithmetic signs.',
      tip: 'Build a true equation that fills all eight squares. Count the equals sign as one square and use the feedback to plan your next attempt.',
    },
    es: {
      alt: 'Cuadrícula vacía de seis filas de ocho casillas y teclado de números y signos aritméticos.',
      tip: 'Escribe una igualdad correcta de ocho casillas. Cuenta el signo igual como una casilla y usa las pistas para preparar el siguiente intento.',
    },
  },
  'price-check': {
    en: {
      alt: 'The first camera challenge asks for the 2025 US price of a Fujifilm X-E5 without a lens.',
      tip: 'Estimate just the camera body in US dollars. In the second set, the same six cameras return with a lens. How much does that change your guess?',
    },
    es: {
      alt: 'El primer reto de cámaras pide el precio en Estados Unidos de una Fujifilm X-E5 sin objetivo en 2025.',
      tip: 'Calcula en dólares cuánto costaba solo el cuerpo. En la segunda serie vuelven las mismas seis cámaras con un objetivo. ¿Cuánto cambia tu estimación?',
    },
  },
  'fact-match': {
    en: {
      alt: 'Five empty slots for distances from Delhi and seven numbers to choose from.',
      tip: 'In One check, start with the closest and farthest cities. Two numbers will be left over. You can change any match before submitting.',
    },
    es: {
      alt: 'Cinco huecos para las distancias desde Delhi y siete números disponibles.',
      tip: 'En Una comprobación, empieza por las ciudades más cercanas y las más lejanas. Sobrarán dos números. Puedes cambiar las parejas antes de confirmar.',
    },
  },
};
const paths = [''];
const put = (path: string, text: string) => writeFileSync('dist/' + path, text);
const css = `*{box-sizing:border-box}body{margin:auto;max-width:950px;padding:24px;color:#faf5ff;background:#100b20;font:1.13rem/1.6 system-ui,sans-serif}a{color:#69edff;text-underline-offset:4px}nav,footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));align-items:start;gap:24px;margin:32px 0;padding:24px;background:#20163c;border-radius:20px}img{width:100%;height:auto;border-radius:10px}h1,h2{line-height:1.2}h1{font-size:clamp(2rem,6vw,4rem)}h2{margin-top:0}small{color:#fdd14b}.play{display:inline-block;background:#ff559b;color:#1b0818;text-decoration:none;padding:10px 24px;font-weight:bold;border-radius:10px}details{margin:24px 0;padding:16px;background:#20163c;border-radius:12px}summary{cursor:pointer;color:#69edff;font-weight:700}details img{display:block;width:auto;max-width:100%;margin:auto}body{overflow-wrap:anywhere}a:focus-visible,summary:focus-visible{outline:3px solid #fff;outline-offset:5px}`;
mkdirSync('dist/guide', { recursive: true });
put('guide/style.css', css);
copyFileSync('docs/media/scale-shift/scale-calculator-desktop.png', 'dist/guide/scale-shift.png');
for (const [id, games] of groups) {
  const first = games[0]!;
  const label = familyOf(first.id)?.name ?? first.title;
  const slug = 'guide/' + id + '/';
  const fallbackImage = root + (id === 'scale-shift' ? 'guide/scale-shift.png' : 'og-image.png');
  mkdirSync('dist/' + slug + 'es', { recursive: true });
  for (const m of games) copyFileSync(new URL(m.preview), 'dist/' + slug + m.id + '.svg');
  for (const lang of ['en', 'es'] as const) {
    const es = lang === 'es';
    const path = slug + (es ? 'es/' : '');
    paths.push(path);
    const base = es ? '../../../' : '../../';
    const url = root + path;
    const example = practice[id]?.[lang];
    const image = example ? url + 'round.png' : fallbackImage;
    if (example)
      copyFileSync('docs/media/practice/' + id + '-' + lang + '.png', 'dist/' + path + 'round.png');
    const preview = example
      ? `<details><summary>${es ? 'Ver una ronda de práctica' : 'See a practice round'}</summary>
    <p>${esc(example.tip)}</p><a href="round.png"><img loading="lazy" src="round.png" alt="${esc(example.alt)}"></a></details>`
      : '';

    const title = esc(label[lang]) + ' · Arcade AI Lab';
    const description = esc(
      games.length === 1 ? first.tagline[lang] : games.map((m) => m.title[lang]).join(' · '),
    );
    const related = [...groups]
      .filter(([other, list]) => other !== id && list[0]!.category === first.category)
      .slice(0, 3);
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: label[lang],
      url,
      inLanguage: lang,
      ...(example ? { screenshot: image } : {}),
      gamePlatform: 'Web browser',
      isAccessibleForFree: true,
      genre: first.genre[lang],
    };
    const cards = games
      .map(
        (
          m,
        ) => `<article><img width="320" height="200" alt="${esc(m.title[lang])}" src="${es ? '../' : ''}${m.id}.svg"><div>
 <h2>${esc(games.length === 1 ? m.genre[lang] : m.title[lang])}</h2>
 <small>${m.players.min}${m.players.max === m.players.min ? '' : '–' + m.players.max} P · ${m.sessionMinutes} min · ${es ? 'Complejidad' : 'Complexity'} ${m.complexity}/5</small>
 <p>${esc(m.description[lang])}</p>
 <a class="play" href="${base}#/game/${m.id}">${es ? 'Jugar' : 'Play'} · ${esc(m.title[lang])}</a></div></article>`,
      )
      .join('\n');
    put(
      path + 'index.html',
      `<!doctype html><html lang="${lang}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${root + slug}"><link rel="alternate" hreflang="es" href="${root + slug}es/">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${image}">${example ? `<meta property="og:image:alt" content="${esc(example.alt)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(example.alt)}">` : ''}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg"><link rel="stylesheet" href="${base}guide/style.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head><body>
<nav><a href="${base}#/library">← Arcade AI Lab</a><a href="${es ? '../' : 'es/'}" lang="${es ? 'en' : 'es'}">${es ? 'English' : 'Español'}</a></nav>
<main><h1>${esc(label[lang])}</h1><p>${description}</p>${cards}${preview}</main>
<h2>${es ? 'Otros juegos' : 'More games'}</h2>
<footer>${related.map(([other, list]) => `<a href="${base}guide/${other}/${es ? 'es/' : ''}">${esc((familyOf(list[0]!.id)?.name ?? list[0]!.title)[lang])}</a>`).join('')}</footer>
</body></html>`,
    );
  }
}
put(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((p) => '<url><loc>' + root + p + '</loc></url>').join('\n') +
    '\n</urlset>\n',
);
console.log(groups.size + ' guides in two languages, ' + MANIFESTS.length + ' launch targets');
