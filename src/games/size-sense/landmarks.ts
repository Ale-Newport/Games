import { structureHeights } from '../shared/stats/structureHeights';
import { distinctName } from './names';
import type { LocalizedText } from '../../core/i18n';
import type { Thing } from './engine';

// These annotations are presentation only. The order and recorded values in
// objects.json determine daily games, comparison links and older saves.
interface Measurement {
  name?: LocalizedText;
  scope: LocalizedText;
  after: LocalizedText;
  source: string;
  url: string;
}

export const landmarks: Partial<Record<string, Measurement>> = {
  ...structureHeights,
  Q1009561: {
    scope: {
      en: 'Use the full height of the granite obelisk to its tip, rounded to whole metres.',
      es: 'Usa la altura del obelisco de granito hasta la punta, redondeada al metro más cercano.',
    },
    after: {
      en: 'The park gives 221 ft 5 in, about 67.49 m. That rounds to 67 m for the game. The park displays 67.5 m at one decimal place.',
      es: 'El parque indica 221 pies y 5 pulgadas, unos 67,49 m. Al redondear a metros enteros se obtienen los 67 m del juego. El parque muestra 67,5 m con un decimal.',
    },
    source: 'National Park Service',
    url: 'https://www.nps.gov/articles/000/bhm-by-the-numbers.htm',
  },
  Q1111991: {
    scope: {
      en: 'Measure from ground level to the top of the star, including the base.',
      es: 'Mide desde el suelo hasta lo alto de la estrella, incluida la base.',
    },
    after: {
      en: 'The museum gives 567.31 ft for the full monument, about 172.92 m. The game rounds this to 172.9 m.',
      es: 'El museo indica 567,31 pies para el monumento completo, unos 172,92 m. El juego redondea esta altura a 172,9 m.',
    },
    source: 'San Jacinto Museum',
    url: 'https://www.sanjacinto-museum.org/Discover/Monument/',
  },
  Q142917: {
    name: { en: 'Mother Ukraine in Kyiv', es: 'Madre Ucrania en Kiev' },
    scope: {
      en: 'Use the archived height for the monument including its pedestal. The museum gives a different total.',
      es: 'Usa la altura archivada del monumento con pedestal. El museo da otro total.',
    },
    after: {
      en: 'The game uses 108 m. The museum lists 102 m, consistent with the separate Wikidata figures of 62 m for the statue and 40 m for its pedestal.',
      es: 'El juego usa 108 m. El museo indica 102 m, que coinciden con la suma de los 62 m de la estatua y los 40 m del pedestal según Wikidata.',
    },
    source: 'National Museum of the History of Ukraine in the Second World War',
    url: 'https://www.warmuseum.kyiv.ua/en/about-us',
  },
  Q1454363: {
    name: { en: 'Liberty on the Île aux Cygnes', es: 'La Libertad de la Île aux Cygnes' },
    scope: {
      en: 'Use the Wikidata height of the replica in Paris, France.',
      es: 'Usa la altura que da Wikidata para la réplica de París, Francia.',
    },
    after: {
      en: 'Wikidata records 11 m for this replica. The city describes it as nearly 12 m.',
      es: 'Wikidata registra 11 m para esta réplica. La ciudad indica que mide casi 12 m.',
    },
    source: 'Ville de Paris',
    url: 'https://www.paris.fr/pages/5-choses-que-vous-ignorez-peut-etre-sur-la-statue-de-la-liberte-35789',
  },
  Q179900: {
    name: { en: 'David by Michelangelo', es: 'David de Miguel Ángel' },
    scope: {
      en: 'Estimate the marble statue in Florence.',
      es: 'Estima la altura de la escultura de mármol de Florencia.',
    },
    after: {
      en: 'The gallery lists its height as 517 cm, or 5.17 m.',
      es: 'La galería indica una altura de 517 cm, es decir, 5,17 m.',
    },
    source: 'Galleria dell’Accademia di Firenze',
    url: 'https://www.galleriaaccademiafirenze.it/opere/david-michelangelo/',
  },
  Q151952: {
    scope: {
      en: 'Use the height recorded by Wikidata. The Louvre lists a slightly different value.',
      es: 'Usa la altura registrada en Wikidata. La cifra del Louvre es algo distinta.',
    },
    after: {
      en: 'The game uses 202 cm from Wikidata. The Louvre catalogue lists 204 cm.',
      es: 'El juego usa los 202 cm de Wikidata. El catálogo del Louvre indica 204 cm.',
    },
    source: 'Musée du Louvre',
    url: 'https://collections.louvre.fr/ark:/53355/cl010277627',
  },
  Q216402: {
    scope: {
      en: 'Use the Wikidata height. The Louvre gives separate heights for the statue, ship and base.',
      es: 'Usa la altura de Wikidata. El Louvre distingue entre estatua, barco y pedestal.',
    },
    after: {
      en: 'The game uses 245 cm from Wikidata. The Louvre lists 328 cm for the statue and 564 cm for the full monument.',
      es: 'El juego usa los 245 cm de Wikidata. El Louvre indica 328 cm para la estatua y 564 cm para el monumento completo.',
    },
    source: 'Musée du Louvre',
    url: 'https://collections.louvre.fr/ark:/53355/cl010252531',
  },
  Q45178: {
    scope: {
      en: 'Measure from sea level to the highest point of the Sydney Opera House.',
      es: 'Mide desde el nivel del mar hasta el punto más alto de la Ópera de Sídney.',
    },
    after: {
      en: 'The opera house gives the highest point as 67 m above sea level.',
      es: 'La Ópera sitúa el punto más alto a 67 m sobre el nivel del mar.',
    },
    source: 'Sydney Opera House',
    url: 'https://www.sydneyoperahouse.com/sites/default/files/collaborodam_assets/tourism-sales-manual-december-2020.pdf#page=4',
  },
  Q12512: {
    scope: {
      en: 'Measure from the base to the top of the cross on the dome.',
      es: 'Mide desde la base hasta lo alto de la cruz de la cúpula.',
    },
    after: {
      en: 'The basilica gives 136.57 m, which rounds to the recorded 136.6 m.',
      es: 'La basílica indica 136,57 m, que al redondear dan los 136,6 m registrados.',
    },
    source: 'Basilica di San Pietro',
    url: 'https://www.basilicasanpietro.va/en/faq/what-is-the-height-of-st-peters-dome',
  },
};

export function describeThing(thing: Thing): Thing {
  const name = landmarks[thing.id]?.name ?? distinctName(thing.id);
  return name ? { ...thing, name } : thing;
}
