import { Rng } from '../../core/game-engine/random';
import { newEndless, type PriceData, type Category } from './engine';

// Version 1 is ordered. Do not edit the sequence or the deal algorithm in place.
// Prices are advertised US amounts, before sales tax, for the configuration shown.
const sources = {
  psp: 'https://sony.mediaroom.com/2005-02-03-PSP-PlayStation-Portable-Set-to-Release-on-March-24-Across-North-America',
  ipod: 'https://www.apple.com/newsroom/2001/11/09Apple-s-iPod-Available-in-Stores-Tomorrow/',
  mac: 'https://www.apple.com/newsroom/2003/06/23Apple-Unleashes-the-Worlds-Fastest-Personal-Computer-the-Power-Mac-G5/',
  ipad: 'https://www.apple.com/newsroom/2010/03/29iPad-Arrives-This-Saturday/',
  vr: 'https://blog.google/products-and-platforms/products/google-ar-vr/experience-daydream-today/',
  home: 'https://blog.google/products-and-platforms/products/home/make-yourself-home-google-home/',
  surface: 'https://blogs.windows.com/devices/2018/08/02/surface-go-available-now-starting-at-399/',
  ps: 'https://blog.playstation.com/2020/09/16/playstation-5-launches-in-november-starting-at-399-for-ps5-digital-edition-and-499-for-ps5-with-ultra-hd-blu-ray-disc-drive/',
  xbox: 'https://news.xbox.com/en-us/wp-content/uploads/sites/2/2020/09/FACT-SHEET_Gen9-Hardware.pdf#page=1',
  iphone:
    'https://www.apple.com/newsroom/2020/10/apple-announces-iphone-12-and-iphone-12-mini-a-new-era-for-iphone-with-5g/',
  watch: 'https://blog.google/products-and-platforms/devices/pixel/google-pixel-watch/',
  pixel: 'https://blog.google/products-and-platforms/devices/pixel/pixel-7-pixel-7-pro/',
};
// Older challenges must still score against the published snapshot. Explain known
// differences after the guess, with links to the US announcements.
type HistoricalNote = { url: string } & ({ usd: number } | { context: 'psp' | 'nes' });
export const historicalNotes: Partial<Record<string, HistoricalNote>> = {
  Q170325: { context: 'psp', url: sources.psp },
  Q172742: { context: 'nes', url: 'https://press.nintendo.com/CompanyHistory' },
  Q8079: {
    usd: 249.99,
    url: 'https://www.nintendoworldreport.com/pr/12050/official-wii-launch-details',
  },
  Q96219224: { usd: 399.99, url: sources.ps },
};

type RecordRow = [keyof typeof sources, Category, number, number, string, string, string];
const rows: RecordRow[] = [
  [
    'ipod',
    'gadgets',
    2001,
    399,
    'Apple iPod',
    'Original pocket music player',
    'Primera versión del reproductor de música de bolsillo',
  ],
  [
    'mac',
    'tech',
    2003,
    1999,
    'Power Mac G5 · 1.6 GHz',
    'Entry-level desktop with one processor',
    'Ordenador de sobremesa básico con un procesador',
  ],
  [
    'mac',
    'tech',
    2003,
    2399,
    'Power Mac G5 · 1.8 GHz',
    'Single processor, midrange model',
    'Modelo intermedio con un procesador',
  ],
  [
    'mac',
    'tech',
    2003,
    2999,
    'Power Mac G5 · 2 × 2 GHz',
    'Top configuration with two processors',
    'Modelo superior con dos procesadores',
  ],
  [
    'ipad',
    'tech',
    2010,
    499,
    'iPad · 16 GB',
    'First generation, Wi-Fi only',
    'Primera generación, solo wifi',
  ],
  [
    'ipad',
    'tech',
    2010,
    699,
    'iPad · 64 GB',
    'First generation, Wi-Fi only',
    'Primera generación, solo wifi',
  ],
  [
    'vr',
    'gadgets',
    2016,
    79,
    'Google Daydream View',
    'Phone-based VR headset with a controller',
    'Visor de realidad virtual para móvil con mando',
  ],
  [
    'home',
    'gadgets',
    2016,
    129,
    'Google Home',
    'Original voice-controlled smart speaker',
    'Altavoz inteligente original con control por voz',
  ],
  [
    'surface',
    'tech',
    2018,
    399,
    'Microsoft Surface Go',
    'Starting price for the base tablet',
    'Precio inicial de la tableta básica',
  ],
  [
    'ps',
    'consoles',
    2020,
    399.99,
    'PlayStation 5 Digital Edition',
    'Original model without a disc drive',
    'Modelo original sin lector de discos',
  ],
  [
    'ps',
    'consoles',
    2020,
    499.99,
    'PlayStation 5',
    'Original model with an Ultra HD Blu-ray drive',
    'Modelo original con lector de Blu-ray Ultra HD',
  ],
  [
    'ps',
    'consoles',
    2020,
    69.99,
    'DualSense',
    'Standalone wireless controller for PS5',
    'Mando inalámbrico para PS5 vendido por separado',
  ],
  [
    'ps',
    'gadgets',
    2020,
    99.99,
    'PULSE 3D',
    'Wireless gaming headset for PS5',
    'Auriculares inalámbricos para PS5',
  ],
  [
    'ps',
    'gadgets',
    2020,
    59.99,
    'PS5 HD Camera',
    'Streaming camera with two lenses',
    'Cámara de dos lentes para transmitir en directo',
  ],
  [
    'ps',
    'consoles',
    2020,
    29.99,
    'PS5 Media Remote',
    'Handheld remote for video and music',
    'Mando a distancia para vídeo y música',
  ],
  [
    'ps',
    'consoles',
    2020,
    29.99,
    'DualSense Charging Station',
    'Dock for two controllers',
    'Base de carga para dos mandos',
  ],
  [
    'xbox',
    'consoles',
    2020,
    499,
    'Xbox Series X',
    'Original console with 1 TB of storage',
    'Consola original con 1 TB de almacenamiento',
  ],
  [
    'xbox',
    'consoles',
    2020,
    299,
    'Xbox Series S',
    'Original console with 512 GB of storage',
    'Consola original con 512 GB de almacenamiento',
  ],
  [
    'iphone',
    'gadgets',
    2020,
    799,
    'iPhone 12',
    'Advertised starting price, 64 GB',
    'Precio inicial anunciado, 64 GB',
  ],
  [
    'iphone',
    'gadgets',
    2020,
    699,
    'iPhone 12 mini',
    'Advertised starting price, 64 GB',
    'Precio inicial anunciado, 64 GB',
  ],
  [
    'watch',
    'gadgets',
    2022,
    349,
    'Google Pixel Watch · Wi-Fi',
    'First generation, Bluetooth and Wi-Fi',
    'Primera generación con Bluetooth y wifi',
  ],
  [
    'watch',
    'gadgets',
    2022,
    399,
    'Google Pixel Watch · LTE',
    'First generation with a mobile connection',
    'Primera generación con conexión móvil',
  ],
  [
    'pixel',
    'gadgets',
    2022,
    599,
    'Google Pixel 7',
    'Starting price for the standard phone',
    'Precio inicial del teléfono estándar',
  ],
  [
    'pixel',
    'gadgets',
    2022,
    899,
    'Google Pixel 7 Pro',
    'Starting price for the Pro model',
    'Precio inicial de la versión Pro',
  ],
];
export const LAUNCH_ROUNDS = 6;
export const SETS = rows.length / LAUNCH_ROUNDS;

export function readLaunch(code?: string) {
  const match = /^1-(0|[1-9]\d{0,9})-([0-3])$/.exec(code ?? '');
  if (!match || Number(match[1]) > 0xffffffff) return null;
  return { seed: Number(match[1]), set: Number(match[2]) };
}

export function launchDeck(base: PriceData, seed: number, set = 0) {
  const order = new Rng(seed)
    .shuffle(rows.map((_, i) => i))
    .slice(set * LAUNCH_ROUNDS, (set + 1) * LAUNCH_ROUNDS);
  const data: PriceData = {
    source: 'launch-v1',
    cpi: base.cpi,
    items: order.map((i) => {
      const [, category, year, price, name, en, es] = rows[i]!;
      return ['launch-' + i, category, 'USD', price, year, name, name, en, es, '', 0];
    }),
  };
  return {
    data,
    seed,
    set,
    code: `1-${seed}-${set}`,
    sources: order.map((i) => sources[rows[i]![0]]),
    session: newEndless(data, seed, 'hard', 'all', 'closest', new Set(), LAUNCH_ROUNDS),
  };
}
