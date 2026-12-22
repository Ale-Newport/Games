import type { Question } from './questions';

interface Reading {
  unit: 'km' | 'km²' | 'm';
  value: number | null;
  source: string;
  url: string;
  en: string;
  es: string;
}
const lake: Omit<Reading, 'value'> = {
  unit: 'km²',
  source: 'US EPA',
  url: 'https://www.epa.gov/greatlakes/physical-features-great-lakes',
  en: 'The EPA lists the water surface separately from the land that drains into this lake.',
  es: 'La EPA distingue entre la superficie del agua y la del terreno que vierte sus aguas en este lago.',
};
const comparisons: Partial<Record<string, Reading>> = {
  'body-diameter:Q308:body-diameter': {
    unit: 'km',
    value: 4879,
    source: 'NASA',
    url: 'https://science.nasa.gov/photojournal/solar-system-montage-high-resolution-2001-version/',
    en: 'Mercury’s diameter spans the entire planet. Its radius is half that distance.',
    es: 'El diámetro de Mercurio atraviesa todo el planeta. El radio es la mitad de esa distancia.',
  },
  'building-height:Q12495:building-height': {
    unit: 'm',
    value: 828,
    source: 'Burj Khalifa',
    url: 'https://www.burjkhalifa.ae/en/assets/FACT-SHEET.pdf#page=5',
    en: 'The measurement reaches the top of the tower, above the observation decks.',
    es: 'La medida llega a lo alto de la torre, por encima de los miradores.',
  },
  'building-height:Q9188:building-height': {
    unit: 'm',
    value: 443,
    source: 'Empire State Building',
    url: 'https://www.esbnyc.com/about/facts-figures',
    en: 'The building’s published height includes the antenna. The game uses a higher figure from its original dataset.',
    es: 'La altura publicada por el edificio incluye la antena. El juego conserva una cifra mayor de sus datos originales.',
  },
  'country-area:Q16': {
    unit: 'km²',
    value: 9984670,
    source: 'Statistics Canada',
    url: 'https://www150.statcan.gc.ca/n1/pub/11-402-x/2008000/pdf/geography-geographie-eng.pdf#page=1',
    en: 'Canada’s total area includes fresh water. The game rounds the total to four significant figures.',
    es: 'La superficie total de Canadá incluye el agua dulce. El juego redondea el total a cuatro cifras significativas.',
  },
  'island-area:Q193896': {
    unit: 'km²',
    value: 246.5,
    source: 'Air Quality Plan for Malta',
    url: 'https://sustainabledevelopment.gov.mt/wp-content/uploads/2024/10/Air-Quality-Plan-for-Malta-2023.pdf#page=15',
    en: 'The measurement covers the main island of Malta. Gozo and Comino have their own areas.',
    es: 'La medida corresponde a la isla principal de Malta. Gozo y Comino se miden por separado.',
  },
  'lake-area:Q1066': { ...lake, value: 82100 },
  'lake-area:Q1169': { ...lake, value: 57800 },
  'lake-area:Q1383': { ...lake, value: 59600 },
  'lake-area:Q5492': { ...lake, value: 25700 },
  'mountain-elev:Q130018': {
    unit: 'm',
    value: 6190,
    source: 'USGS',
    url: 'https://www.usgs.gov/news/national-news-release/new-elevation-nations-highest-peak',
    en: 'The 2015 survey reported 20,310 feet above sea level, about 6,190 metres.',
    es: 'La medición de 2015 dio 20 310 pies sobre el nivel del mar, unos 6190 metros.',
  },
  'river-length:Q1653': {
    unit: 'km',
    value: 2857,
    source: 'ICPDR',
    url: 'https://www.icpdr.org/sites/default/files/nodes/documents/ic231_drbmp_update_2021_final_clean.pdf#page=34',
    en: 'The 2021 basin plan lists the Danube as seven kilometres longer than the game’s reference.',
    es: 'El plan de cuenca de 2021 indica que el Danubio mide siete kilómetros más que la referencia del juego.',
  },
  'ship-length:Q191888:ship-length': {
    unit: 'm',
    value: 345,
    source: 'Cunard',
    url: 'https://www.cunard.com/content/dam/cunard/marketing-assets/vertrieb/cunard-insider-neuauflage-2022.pdf#page=11',
    en: 'This is the length of Queen Mary 2 from bow to stern.',
    es: 'Es la eslora del Queen Mary 2 de proa a popa.',
  },
  'star-diameter:Q12975:star-diameter': {
    unit: 'km',
    value: null,
    source: 'CHARA',
    url: 'https://chara.gsu.edu/photos-videos/image-gallery/altair',
    en: 'Rapid rotation makes Altair wider at the equator. The model uses a single diameter. The image illustrates the shape only.',
    es: 'La rápida rotación ensancha el ecuador de Altair. El modelo usa un solo diámetro. La imagen solo ilustra la forma.',
  },
};

// Both packs apply a linear conversion to the same frozen measurement.
// Keep external comparisons independent from the scored model and share code.
export function compareMeasurement(q: Question) {
  const reading = comparisons[q.id.replace(/^resources:/, '')];
  if (!reading) return;
  const alternative =
    reading.value === null || reading.value === q.base ? null : q.answer * (reading.value / q.base);
  return { ...reading, alternative };
}
