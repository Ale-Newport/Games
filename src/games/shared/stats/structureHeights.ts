import type { LocalizedText } from '../../../core/i18n';

// Published comparisons are independent of scored values and saved deals.
// Only scope is shown before a Size Sense guess is locked.
interface Height {
  scope: LocalizedText;
  after: LocalizedText;
  value: number;
  source: string;
  url: string;
}

export const structureHeights: Partial<Record<string, Height>> = {
  Q29294: {
    source: 'Skidmore, Owings & Merrill',
    url: 'https://www.som.com/projects/willis-tower-formerly-sears-tower/',
    value: 441.96,
    scope: {
      en: 'Estimate the height of the Chicago building itself, excluding rooftop antennas.',
      es: 'Estima la altura del edificio de Chicago sin las antenas de la azotea.',
    },
    after: {
      en: 'The architects give 1,450 ft, or 441.96 m. The archive uses 442.1 m.',
      es: 'Los arquitectos indican 1450 pies, equivalentes a 441,96 m. El archivo usa 442,1 m.',
    },
  },
  Q83063: {
    source: 'PETRONAS Twin Towers',
    url: 'https://www.petronastwintowers.com.my/the-towers/the-stories/',
    value: 451.9,
    scope: {
      en: 'Estimate the height of one Kuala Lumpur tower up to its pinnacle.',
      es: 'Calcula la altura de una de las torres de Kuala Lumpur hasta el pináculo.',
    },
    after: {
      en: 'The towers reach 451.9 m each. The archive rounds this to 452 m.',
      es: 'Cada torre mide 451,9 m. El archivo redondea esta altura a 452 m.',
    },
  },
  Q18547: {
    source: 'Gensler',
    url: 'https://www.gensler.com/projects/shanghai-tower',
    value: 632,
    scope: {
      en: 'Measure the full height of the spiralling tower in Shanghai.',
      es: 'Estima la altura total de la torre en espiral de Shanghái.',
    },
    after: {
      en: 'Gensler, the design firm, gives a height of 632 m.',
      es: 'Gensler, el estudio de arquitectura, indica una altura de 632 m.',
    },
  },
  Q16318627: {
    source: 'Abeno Harukas',
    url: 'https://www.abenoharukas-300.jp/en/',
    value: 300,
    scope: {
      en: 'Use the full height above ground of the Osaka skyscraper.',
      es: 'Calcula la altura total sobre el suelo del rascacielos de Osaka.',
    },
    after: {
      en: 'The complex puts the top of the building at 300 m above ground.',
      es: 'El complejo sitúa la parte superior del edificio a 300 m del suelo.',
    },
  },
  Q83101: {
    source: 'Taipei Financial Center Corporation',
    url: 'https://ws.taipei-101.com.tw/upload/charity/20251201/ab5fc87173084e3aaa33893afc215292/ab5fc87173084e3aaa33893afc215292.pdf#page=8',
    value: 508,
    scope: {
      en: 'Estimate the full height of the Taipei skyscraper, including the spire.',
      es: 'Calcula la altura total del rascacielos de Taipéi, incluida la aguja.',
    },
    after: {
      en: 'The company describes a design height of 508 m for the Taipei tower.',
      es: 'La empresa indica una altura de diseño de 508 m para la torre de Taipéi.',
    },
  },
  Q12495: {
    source: 'Burj Khalifa',
    value: 828,
    scope: {
      en: 'Estimate the full height of the Dubai tower, above the observation decks.',
      es: 'Estima la altura total de la torre de Dubái, por encima de los miradores.',
    },
    after: {
      en: 'The operator gives 828 m for the full tower.',
      es: 'El operador indica una altura total de 828 m.',
    },
    url: 'https://www.burjkhalifa.ae/en/assets/FACT-SHEET.pdf#page=5',
  },
  Q9188: {
    source: 'Empire State Building',
    value: 443,
    scope: {
      en: 'The archive uses a higher figure than the building’s published height with antenna.',
      es: 'El archivo usa una cifra mayor que la altura con antena publicada por el edificio.',
    },
    after: {
      en: 'The building lists 443 m including the antenna. The score uses the archive figure of 457.2 m.',
      es: 'El edificio indica 443 m con la antena. La puntuación usa los 457,2 m del archivo.',
    },
    url: 'https://www.esbnyc.com/about/facts-figures',
  },
  Q11245: {
    source: 'World Trade Center',
    value: 541.3,
    scope: {
      en: 'Use the full height of the New York tower, including the spire.',
      es: 'Usa la altura total de la torre de Nueva York, incluida la aguja.',
    },
    after: {
      en: 'The tower’s symbolic height of 1,776 ft converts to 541.3 m at the precision used here.',
      es: 'La altura simbólica de la torre, 1776 pies, equivale a 541,3 m con el redondeo del juego.',
    },
    url: 'https://wtc.com/work-place/1wtc/',
  },
  Q57965: {
    source: 'Tokyo Skytree',
    value: 634,
    scope: {
      en: 'Measure to the top of the broadcasting tower, beyond the viewing floors.',
      es: 'Mide hasta la punta de la torre de telecomunicaciones, por encima de los miradores.',
    },
    after: {
      en: 'The operator lists 634 m for the whole tower.',
      es: 'El operador indica 634 m para la torre completa.',
    },
    url: 'https://www.tokyo-skytree.jp/group/pre-learning/skytree/construction/overview.php',
  },
  Q183536: {
    source: 'Tokyo Tower',
    value: 333,
    scope: {
      en: 'Use the full height of the red and white tower in Tokyo.',
      es: 'Usa la altura total de la torre roja y blanca de Tokio.',
    },
    after: {
      en: 'The archive uses 332.6 m. The tower advertises the rounded height of 333 m.',
      es: 'El archivo usa 332,6 m. La torre anuncia una altura redondeada de 333 m.',
    },
    url: 'https://en.tokyotower.co.jp/plan/towerpedia/',
  },
  Q18536: {
    source: 'The Shard',
    value: 309.6,
    scope: {
      en: 'Use the archived height of the London skyscraper. The building publishes a slightly larger figure.',
      es: 'Usa la altura archivada del rascacielos de Londres. El edificio publica una cifra algo mayor.',
    },
    after: {
      en: 'The Shard lists 309.6 m. The original archive uses 306 m for scoring.',
      es: 'The Shard indica 309,6 m. El archivo original usa 306 m para puntuar.',
    },
    url: 'https://www.the-shard.com/about/',
  },
  Q151356: {
    source: 'Berliner Fernsehturm',
    value: 368,
    scope: {
      en: 'Include the mast above the sphere at Alexanderplatz.',
      es: 'Incluye el mástil sobre la esfera de Alexanderplatz.',
    },
    after: {
      en: 'The Berlin tower operator gives the total height as 368 m.',
      es: 'El operador de la torre de Berlín indica una altura total de 368 m.',
    },
    url: 'https://tv-turm.de/en/festival-of-lights-2024-in-berlin/',
  },
  Q180901: {
    source: 'Atomium',
    value: 102,
    scope: {
      en: 'Measure the entire Brussels structure to the top of its highest sphere.',
      es: 'Mide la estructura completa de Bruselas hasta lo alto de la esfera superior.',
    },
    after: {
      en: 'The Atomium lists 102 m for the whole structure.',
      es: 'El Atomium indica 102 m para la estructura completa.',
    },
    url: 'https://atomium.be/the_atomium_in_figures',
  },
  Q5317: {
    source: 'Space Needle',
    value: 184.4,
    scope: {
      en: 'Measure from the ground to the red warning beacon above the Seattle observation deck.',
      es: 'Mide desde el suelo hasta la baliza roja situada sobre el mirador de Seattle.',
    },
    after: {
      en: 'The Space Needle lists 605 ft to the beacon, about 184.4 m. The game rounds to 184 m.',
      es: 'La Space Needle indica 605 pies hasta la baliza, unos 184,4 m. El juego redondea a 184 m.',
    },
    url: 'https://www.spaceneedle.com/facts-1',
  },
  Q2027162: {
    source: 'National Park Service',
    value: 192,
    scope: {
      en: 'Estimate the vertical height of the arch in St. Louis, from the ground to the crown.',
      es: 'Estima la altura vertical del arco de San Luis, desde el suelo hasta la parte más alta.',
    },
    after: {
      en: 'The park lists 630 ft, about 192 m, for the arch’s height.',
      es: 'El parque indica que el arco mide 630 pies de alto, unos 192 m.',
    },
    url: 'https://www.nps.gov/jeff/planyourvisit/gateway-arch-fact-sheet.htm',
  },
  Q722125: {
    source: 'SkyCity Auckland',
    value: 328,
    scope: {
      en: 'Use the full height above the ground in Auckland, including the mast.',
      es: 'Usa la altura total sobre el suelo en Auckland, incluido el mástil.',
    },
    after: {
      en: 'SkyCity gives 328 m for the Auckland tower.',
      es: 'SkyCity indica 328 m para la torre de Auckland.',
    },
    url: 'https://skycityauckland.co.nz/sky-tower/',
  },
};
