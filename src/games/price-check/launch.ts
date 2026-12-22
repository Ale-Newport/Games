import { Rng } from '../../core/game-engine/random';
import { newEndless, type PriceData, type Category } from './engine';

// Version 1 is ordered. Do not edit the sequence or the deal algorithm in place.
// Prices are advertised US amounts, before sales tax, for the configuration shown.
const sources = {
  z30: 'https://www.nikonusa.com/press-room/z-30-wwa',
  nikon: 'https://www.nikonusa.com/press-room/nikon-z50ii',
  z5: 'https://www.nikonusa.com/press-room/nikon-z5ii',
  xt50: 'https://newsroom-us.fujifilm.com/press-releases/press-release-details/2024/Calling-All-Creatives-Fujifilm-Announces-FUJIFILM-X-T50-Mirrorless-Digital-Camera-and-FUJINON-XF16-50mmF2-8-4-8-R-LM-WR-Lens-05-16-2024/default.aspx',
  xm5: 'https://newsroom-us.fujifilm.com/press-releases/press-release-details/2024/Light-in-Weight-Rich-in-Features-Fujifilm-Introduces-FUJIFILM-X-M5-Mirrorless-Digital-Camera-10-14-2024/default.aspx',
  xe5: 'https://newsroom-us.fujifilm.com/press-releases/press-release-details/2025/Fujifilm-Introduces-FUJIFILM-X-E5-Mirrorless-Digital-Camera-06-12-2025/default.aspx',
  cruiser: 'https://pressroom.toyota.com/the-evolution-of-a-legend-the-all-new-2024-land-cruiser/',
  versa:
    'https://usa.nissannews.com/en-US/releases/committed-to-value-class-leading-2024-nissan-versa-pricing-starts-at-16130',
  zSport: 'https://usa.nissannews.com/en-US/releases/all-new-2023-nissan-z-msrp-to-start-at-40990',
  camry: 'https://pressroom.toyota.com/its-a-vibe-in-toyotas-all-new-2025-camry-campaign/',
  carrera:
    'https://newsroom.porsche.com/en_US/2024/products/porsche-new-911-world-premiere-hybrid-36337.html',
  leaf: 'https://usa.nissannews.com/en-US/releases/2024-nissan-leaf-pricing-starts-at-28140',
  frontier:
    'https://usa.nissannews.com/en-US/releases/2024-nissan-frontier-pricing-starts-at-29770',
  gtr: 'https://usa.nissannews.com/en-US/releases/release-7cbe21246a278271e35b71171c0122dd-2023-nissan-gt-r-pricing-starts-at-113540',
  cayenne:
    'https://newsroom.porsche.com/en_US/2023/products/Porsche_Presents_The_2024_Cayenne.html',
  panamera:
    'https://newsroom.porsche.com/en_US/2023/products/The_new_2024_Panamera_More_digitai_more_luxurious_more_efficient-34461.html',
  runner:
    'https://pressroom.toyota.com/the-all-new-2025-toyota-4runner-the-icon-that-inspires-exploration/',
  pathfinder:
    'https://usa.nissannews.com/en-US/releases/ruggedly-refined-2024-nissan-pathfinder-starts-at-35810',

  nins: 'https://www.nintendo.com/us/whatsnew/nintendo-maintains-nintendo-switch-2-pricing-retail-pre-orders-to-begin-april-24-in-u-s/',
  xcore:
    'https://news.xbox.com/en-us/2022/09/07/xbox-elite-series-2-evolving-with-more-ways-to-play/',
  access:
    'https://news.xbox.com/en-us/2024/08/21/xbox-accessibility-adaptive-joystick-thumbstick-toppers/',
  stereo: 'https://news.xbox.com/en-us/2021/08/19/game-on-with-new-xbox-stereo-headset/',
  edge: 'https://blog.playstation.com/2022/10/18/dualsense-edge-wireless-controller-for-ps5-launches-globally-on-january-26/',
  vr2: 'https://blog.playstation.com/2022/11/02/playstation-vr2-launches-in-february-at-549-99',
  pspgo: 'https://blog.playstation.com/2009/10/01/pspgo-available-now/',
  portal:
    'https://blog.playstation.com/2023/08/23/playstations-first-remote-play-dedicated-device-playstation-portal-remote-player-to-launch-later-this-year-at-199-99/',
  lite: 'https://www.nintendo.com/us/whatsnew/nintendo-offers-more-ways-to-play-with-the-launch-of-a-blue-nintendo-switch-lite-system/',
  shuffle: 'https://www.apple.com/newsroom/2005/01/11Apple-Introduces-iPod-shuffle/',
  phone: 'https://www.apple.com/newsroom/2007/06/18iPhone-Delivers-Up-to-Eight-Hours-of-Talk-Time/',
  ibook: 'https://www.apple.com/newsroom/2001/05/01Apple-Unveils-All-New-iBook/',
  fold: 'https://news.samsung.com/us/galaxy-fold-interactive/',
  laptop:
    'https://blogs.windows.com/devices/2020/10/01/introducing-surface-laptop-go-new-updates-to-surface-pro-x-and-new-accessories/',
  air: 'https://www.apple.com/newsroom/2008/01/30MacBook-Air-Now-Shipping/',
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
// differences after the guess, with links to the announcements and contemporary reports.
type HistoricalNote = {
  url: string;
  yearMismatch?: boolean;
  bundle?: { source: string; url: string; key: 'bundle.snes' | 'bundle.evercade' };
} & (
  | { context: 'snes' | 'astro'; press: true }
  | { usd: number }
  | {
      context:
        | 'psp'
        | 'nes'
        | 'duo'
        | 'origami'
        | 'superNt'
        | 'megaSg'
        | 'evercade'
        | 'iphone12'
        | 'eos'
        | 'gfx'
        | 'specialOled'
        | 'controller'
        | 'seriesX'
        | 'seriesS'
        | 'switchLite';
    }
);
export const historicalNotes: Partial<Record<string, HistoricalNote>> = {
  Q96608989: {
    context: 'iphone12',
    url: 'https://www.apple.com/newsroom/2020/10/apple-announces-iphone-12-and-iphone-12-mini-a-new-era-for-iphone-with-5g/',
  },
  Q116742920: {
    context: 'eos',
    yearMismatch: true,
    url: 'https://www.usa.canon.com/newsroom/2023/20230207-camera',
  },
  Q122731264: {
    context: 'gfx',
    url: 'https://newsroom-us.fujifilm.com/press-releases/press-release-details/2023/Fujifilm-Bolsters-its-Flagship-Camera-Lineup-with-Launch-of-FUJIFILM-GFX100-II-Mirrorless-Digital-Camera-09-12-2023/default.aspx',
  },
  Q118274569: {
    context: 'specialOled',
    url: 'https://www.nintendo.com/us/whatsnew/nintendo-switch-oled-model-the-legend-of-zelda-tears-of-the-kingdom-edition-launches-on-april-28/',
  },
  Q89695113: { context: 'controller', url: sources.ps },
  Q64513817: { context: 'seriesX', url: sources.xbox },
  Q98967383: { context: 'seriesS', url: sources.xbox },
  Q65458682: { context: 'switchLite', url: sources.lite },
  Q183259: {
    context: 'snes',
    bundle: {
      source: 'TIME',
      url: 'https://time.com/archive/6717885/hold-on-to-your-joysticks/',
      key: 'bundle.snes',
    },
    press: true,
    url: 'https://tfpl.sfo2.digitaloceanspaces.com/Newspapers/Times-News_TN499/PDF/1991_06_06.pdf#page=23',
  },
  Q114713194: {
    context: 'astro',
    press: true,
    url: 'https://segabits.com/blog/2022/10/19/limited-run-games-announces-astro-city-mini-v-western-release-super-zaxxon-bonus-game-added/',
  },
  Q60749019: {
    context: 'megaSg',
    url: 'https://assets.analogue.co/press/6-Mega%20Sg/%2AIntroducing%20Mega%20Sg.pdf#page=17',
  },
  Q106764042: {
    context: 'evercade',
    bundle: {
      source: 'Nintendo Life',
      url: 'https://www.nintendolife.com/news/2021/05/this_christmas_were_getting_a_nes-like_console_that_plays_physical_carts',
      key: 'bundle.evercade',
    },
    url: 'https://www.youtube.com/watch?v=GTvp_vgdmFg',
  },
  Q115162661: {
    context: 'duo',
    yearMismatch: true,
    url: 'https://www.analogue.co/announcements/duo-preorder-may-19-2023',
  },
  Q94397518: {
    context: 'origami',
    yearMismatch: true,
    url: 'https://www.nintendo.com/us/store/products/paper-mario-the-origami-king-us-110720/',
  },
  Q48965915: {
    context: 'superNt',
    url: 'https://assets.analogue.co/press/7-Super%20Nt/%2AIntroducing%20Super%20Nt.pdf#page=11',
  },
  Q170325: { context: 'psp', yearMismatch: true, url: sources.psp },
  Q172742: { context: 'nes', yearMismatch: true, url: 'https://press.nintendo.com/CompanyHistory' },
  Q8079: {
    usd: 249.99,
    url: 'https://www.nintendoworldreport.com/pr/12050/official-wii-launch-details',
  },
  Q96219224: { usd: 399.99, url: sources.ps },
};

type RecordRow = [
  keyof typeof sources,
  Category,
  number,
  number,
  string,
  string,
  string,
  delivery?: number,
];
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
// Independent v1 pool for portable hardware. Its order also defines shared links.
const portable: RecordRow[] = [
  [
    'ibook',
    'tech',
    2001,
    1299,
    'Apple iBook · 500 MHz',
    'White notebook with a 10 GB drive, 64 MB of memory and a CD-ROM drive',
    'Portátil blanco con disco de 10 GB, 64 MB de memoria y lector de CD-ROM',
  ],
  [
    'shuffle',
    'gadgets',
    2005,
    99,
    'iPod shuffle · 512 MB',
    'The smaller capacity of the original screenless player',
    'La versión de menor capacidad del reproductor original sin pantalla',
  ],
  [
    'shuffle',
    'gadgets',
    2005,
    149,
    'iPod shuffle · 1 GB',
    'First generation, with twice the storage of the entry model',
    'Primera generación con el doble de espacio que el modelo básico',
  ],
  [
    'psp',
    'consoles',
    2005,
    249.99,
    'PSP Value Pack',
    'The North American launch bundle with headphones and a memory card',
    'El paquete de lanzamiento norteamericano con auriculares y tarjeta de memoria',
  ],
  [
    'phone',
    'gadgets',
    2007,
    499,
    'Apple iPhone · 4 GB',
    'The first model sold in the US, before monthly service charges',
    'El modelo original en EE. UU., sin incluir las cuotas mensuales',
  ],
  [
    'phone',
    'gadgets',
    2007,
    599,
    'Apple iPhone · 8 GB',
    'The larger capacity at the first US launch, excluding service charges',
    'La mayor capacidad del primer lanzamiento en EE. UU., sin incluir las cuotas',
  ],
  [
    'air',
    'tech',
    2008,
    1799,
    'MacBook Air · 80 GB',
    'The original slim notebook with a hard disk',
    'El portátil ultrafino original con disco duro',
  ],
  [
    'pspgo',
    'consoles',
    2009,
    249.99,
    'Sony PSPgo',
    'Sliding screen and 16 GB of internal storage',
    'Pantalla deslizante y 16 GB de almacenamiento interno',
  ],
  [
    'fold',
    'gadgets',
    2019,
    1980,
    'Samsung Galaxy Fold',
    'Starting price announced for the first folding model in the US',
    'Precio inicial anunciado para el primer modelo plegable en EE. UU.',
  ],
  [
    'laptop',
    'tech',
    2020,
    549.99,
    'Surface Laptop Go',
    'Entry configuration of the first generation',
    'Configuración básica de la primera generación',
  ],
  [
    'lite',
    'consoles',
    2021,
    199.99,
    'Nintendo Switch Lite',
    'The blue edition released in May, without a game',
    'La edición azul de mayo, sin juego incluido',
  ],
  [
    'portal',
    'consoles',
    2023,
    199.99,
    'PlayStation Portal',
    'Remote player for streaming from a PS5',
    'Dispositivo de juego a distancia que recibe la imagen de una PS5',
  ],
];

// The year is the announcement year, which may precede the shipping date.
const gear: RecordRow[] = [
  [
    'edge',
    'consoles',
    2022,
    199.99,
    'DualSense Edge',
    'Customisable PS5 controller with a carrying case',
    'Mando personalizable de PS5 con estuche',
  ],
  [
    'edge',
    'consoles',
    2022,
    19.99,
    'DualSense Edge · Stick Module',
    'One replacement stick, sold separately from the controller',
    'Un joystick de repuesto vendido por separado',
  ],
  [
    'vr2',
    'consoles',
    2022,
    549.99,
    'PlayStation VR2',
    'Standard headset package with two Sense controllers, without a game',
    'Visor con dos mandos Sense en el paquete básico sin juego',
  ],
  [
    'vr2',
    'consoles',
    2022,
    49.99,
    'PS VR2 Sense · Charging Station',
    'A charging dock for the pair of VR controllers',
    'Base para cargar los dos mandos de realidad virtual',
  ],
  [
    'stereo',
    'consoles',
    2021,
    59.99,
    'Xbox Stereo Headset',
    'Wired version with a 3.5 mm plug',
    'Versión con cable y conector de 3,5 mm',
  ],
  [
    'xcore',
    'consoles',
    2022,
    129.99,
    'Xbox Elite Series 2 · Core',
    'White controller without the optional accessory pack',
    'Mando blanco sin el paquete opcional de accesorios',
  ],
  [
    'xcore',
    'consoles',
    2022,
    59.99,
    'Xbox Elite · Complete Component Pack',
    'Accessory kit with paddles and a charging dock, sold without a controller',
    'Kit con palancas y base de carga, sin mando',
  ],
  [
    'access',
    'consoles',
    2024,
    29.99,
    'Xbox Adaptive Joystick',
    'One-handed joystick announced for early 2025',
    'Joystick para una mano anunciado para principios de 2025',
  ],
  [
    'nins',
    'consoles',
    2025,
    84.99,
    'Nintendo Switch 2 Pro Controller',
    'Full-size gamepad at the revised US preorder price in April',
    'Mando de tamaño completo al precio revisado de reserva en EE. UU. en abril',
  ],
  [
    'nins',
    'consoles',
    2025,
    54.99,
    'Nintendo Switch 2 Camera',
    'External camera at the April US preorder price',
    'Cámara externa al precio de reserva de abril en EE. UU.',
  ],
  [
    'nins',
    'consoles',
    2025,
    119.99,
    'Nintendo Switch 2 Dock Set',
    'Extra TV dock set at the April US preorder price',
    'Conjunto de base adicional para el televisor al precio de reserva de abril en EE. UU.',
  ],
  [
    'nins',
    'consoles',
    2025,
    24.99,
    'Joy-Con 2 Wheel Set',
    'Wheel accessories without controllers, at the April US preorder price',
    'Volantes sin mandos al precio de reserva de abril en EE. UU.',
  ],
];

const vehicles: RecordRow[] = [
  [
    'cruiser',
    'vehicles',
    2024,
    55950,
    'Toyota Land Cruiser 1958',
    '2024 model · entry grade with round headlights',
    'Modelo 2024 · versión de acceso con faros redondos',
    1395,
  ],
  [
    'versa',
    'vehicles',
    2023,
    16130,
    'Nissan Versa S',
    '2024 sedan · five-speed manual gearbox',
    'Sedán 2024 · cambio manual de cinco velocidades',
    1115,
  ],
  [
    'zSport',
    'vehicles',
    2022,
    40990,
    'Nissan Z Sport',
    '2023 coupé · six-speed manual gearbox',
    'Cupé 2023 · cambio manual de seis velocidades',
    1095,
  ],
  [
    'camry',
    'vehicles',
    2024,
    28400,
    'Toyota Camry LE',
    '2025 hybrid sedan · no all-wheel drive option added',
    'Sedán híbrido 2025 · sin la opción de tracción total',
    1095,
  ],
  [
    'carrera',
    'vehicles',
    2024,
    120100,
    'Porsche 911 Carrera',
    '2025 entry model · fixed roof',
    'Modelo de acceso de 2025 · techo fijo',
    1995,
  ],
  [
    'leaf',
    'vehicles',
    2023,
    28140,
    'Nissan LEAF S',
    '2024 electric hatchback · standard range',
    'Compacto eléctrico 2024 · autonomía estándar',
    1115,
  ],
  [
    'frontier',
    'vehicles',
    2023,
    29770,
    'Nissan Frontier S',
    '2024 pickup · King Cab 4×2',
    'Camioneta 2024 · cabina King Cab 4×2',
    1495,
  ],
  [
    'gtr',
    'vehicles',
    2022,
    215740,
    'Nissan GT-R NISMO',
    '2023 twin-turbo sports car · NISMO trim',
    'Deportivo biturbo 2023 · versión NISMO',
    1895,
  ],
  [
    'cayenne',
    'vehicles',
    2023,
    79200,
    'Porsche Cayenne',
    '2024 base SUV · standard body, without the coupé roof',
    'SUV básico 2024 · carrocería normal, sin techo de cupé',
    1650,
  ],
  [
    'panamera',
    'vehicles',
    2023,
    99900,
    'Porsche Panamera',
    '2024 model · starting price of the third generation',
    'Modelo 2024 · precio inicial de la tercera generación',
    1650,
  ],
  [
    'runner',
    'vehicles',
    2024,
    40770,
    'Toyota 4Runner',
    '2025 model · starting price announced in December',
    'Modelo 2025 · precio inicial anunciado en diciembre',
    1450,
  ],
  [
    'pathfinder',
    'vehicles',
    2023,
    35810,
    'Nissan Pathfinder S',
    '2024 three-row SUV · two-wheel drive',
    'SUV 2024 de tres filas · tracción en dos ruedas',
    1365,
  ],
];

export const LAUNCH_ROUNDS = 6;
// The camera sets use the same seeded order. Set 0 asks about the body
// and set 1 revisits the same cameras with one specified lens each.
const cameras = [
  {
    key: 'z30',
    name: 'Nikon Z 30',
    year: 2022,
    body: 709.95,
    kit: 849.95,
    lens: 'NIKKOR Z DX 16–50 mm f/3.5–6.3',
  },
  {
    key: 'nikon',
    name: 'Nikon Z50II',
    year: 2024,
    body: 909.95,
    kit: 1049.95,
    lens: 'NIKKOR Z 16–50 mm VR',
  },
  {
    key: 'z5',
    name: 'Nikon Z5II',
    year: 2025,
    body: 1699.95,
    kit: 1999.95,
    lens: 'NIKKOR Z 24–50 mm f/4–6.3',
  },
  {
    key: 'xt50',
    name: 'Fujifilm X-T50',
    year: 2024,
    body: 1399.95,
    kit: 1499.95,
    lens: 'FUJINON XC 15–45 mm OIS PZ',
  },
  {
    key: 'xm5',
    name: 'Fujifilm X-M5',
    year: 2024,
    body: 799.95,
    kit: 899.95,
    lens: 'FUJINON XC 15–45 mm OIS PZ',
  },
  {
    key: 'xe5',
    name: 'Fujifilm X-E5',
    year: 2025,
    body: 1699.95,
    kit: 1899.95,
    lens: 'FUJINON XF 23 mm F2.8 R WR',
  },
] as const;
const cameraRows: RecordRow[] = [false, true].flatMap((kit) =>
  cameras.map(({ key, name, year, body, kit: price, lens }): RecordRow => [
    key,
    'gadgets',
    year,
    kit ? price : body,
    kit ? name + ' + ' + lens : name,
    kit
      ? 'One-lens kit. Estimate the full price of the camera and lens together.'
      : 'Mirrorless camera body only, without a lens.',
    kit
      ? 'Kit con un objetivo. Estima el precio total de la cámara y el objetivo juntos.'
      : 'Solo el cuerpo de la cámara sin espejo, sin objetivo.',
  ]),
);
const packs = { '1': rows, p1: portable, g1: gear, v1: vehicles, c1: cameraRows };
export type Pack = keyof typeof packs;
const prefixes = { '1': 'launch-', p1: 'portable-', g1: 'gear-', v1: 'vehicle-', c1: 'camera-' };

export const SETS = rows.length / LAUNCH_ROUNDS;

export function readLaunch(code?: string) {
  const match = /^(1|p1|g1|v1|c1)-(0|[1-9]\d{0,9})-([0-9])$/.exec(code ?? '');
  if (!match || Number(match[2]) > 0xffffffff) return null;
  const pack = match[1] as Pack;
  const set = Number(match[3]);
  if (set >= packs[pack].length / LAUNCH_ROUNDS) return null;
  return { pack, seed: Number(match[2]), set };
}

export function launchDeck(base: PriceData, seed: number, set = 0, pack: Pack = '1') {
  const pool = packs[pack];
  const sets = pool.length / LAUNCH_ROUNDS;
  if (!Number.isInteger(set) || set < 0 || set >= sets) throw new RangeError('Unknown launch set');
  const order =
    pack === 'c1'
      ? new Rng(seed).shuffle(cameras.map((_, i) => i + set * LAUNCH_ROUNDS))
      : new Rng(seed)
          .shuffle(pool.map((_, i) => i))
          .slice(set * LAUNCH_ROUNDS, (set + 1) * LAUNCH_ROUNDS);
  const data: PriceData = {
    source: pack === 'v1' ? 'vehicles-v1' : 'launch-v1',
    cpi: base.cpi,
    items: order.map((i) => {
      const [, category, year, price, name, en, es] = pool[i]!;
      return [prefixes[pack] + i, category, 'USD', price, year, name, name, en, es, '', 0];
    }),
  };
  return {
    data,
    seed,
    set,
    pack,
    sets,
    code: `${pack}-${seed}-${set}`,
    bodyPrices:
      pack === 'c1' && set === 1 ? order.map((i) => cameras[i - LAUNCH_ROUNDS]!.body) : undefined,
    delivery: order.map((i) => pool[i]![7]),
    sources: order.map((i) => sources[pool[i]![0]]),
    session: newEndless(data, seed, 'hard', 'all', 'closest', new Set(), LAUNCH_ROUNDS),
  };
}
