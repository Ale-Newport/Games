/**
 * Builds the #210 Theme Strands puzzles: for each theme, picks theme words whose lengths fill the
 * 6×8 grid exactly with the spangram, draws the spangram from one side to the opposite side, then
 * covers every remaining cell with the theme words as paths of adjacent cells (8 directions,
 * no shared cells, no crossing diagonals). Seeded; writes src/games/theme-strands/puzzles.ts.
 * Run: npx tsx tools/generate-strands.ts
 */
import { writeFileSync } from 'node:fs';
import { Rng } from '../src/core/game-engine/random';

const COLS = 6;
const ROWS = 8;
const N = COLS * ROWS;

interface Theme {
  id: string;
  lang: 'en' | 'es';
  clue: string;
  spangram: string;
  pool: string[];
}

const THEMES: Theme[] = [
  {
    id: 'en-desserts',
    lang: 'en',
    clue: 'Sweet tooth',
    spangram: 'DESSERTS',
    pool: [
      'COOKIE',
      'BROWNIE',
      'TART',
      'FUDGE',
      'MOUSSE',
      'SUNDAE',
      'PUDDING',
      'TRIFLE',
      'ECLAIR',
      'MUFFIN',
    ],
  },
  {
    id: 'en-sky',
    lang: 'en',
    clue: 'Look up tonight',
    spangram: 'STARGAZING',
    pool: ['COMET', 'MOON', 'PLANET', 'NEBULA', 'GALAXY', 'METEOR', 'ORBIT', 'ECLIPSE'],
  },
  {
    id: 'en-orchestra',
    lang: 'en',
    clue: 'In the pit',
    spangram: 'INSTRUMENTS',
    pool: ['VIOLIN', 'CELLO', 'FLUTE', 'OBOE', 'HARP', 'TRUMPET', 'TUBA', 'CLARINET'],
  },
  {
    id: 'en-cats',
    lang: 'en',
    clue: 'Big purrs',
    spangram: 'FELINES',
    pool: ['LION', 'TIGER', 'CHEETAH', 'JAGUAR', 'PUMA', 'LYNX', 'OCELOT', 'LEOPARD', 'COUGAR'],
  },
  {
    id: 'en-weather',
    lang: 'en',
    clue: 'Bring an umbrella?',
    spangram: 'FORECAST',
    pool: [
      'RAIN',
      'SNOW',
      'SLEET',
      'THUNDER',
      'CLOUD',
      'STORM',
      'DRIZZLE',
      'BREEZE',
      'MIST',
      'HAIL',
      'FROST',
    ],
  },
  {
    id: 'en-garden',
    lang: 'en',
    clue: 'In bloom',
    spangram: 'FLOWERBED',
    pool: ['ROSE', 'TULIP', 'DAISY', 'LILY', 'ORCHID', 'PEONY', 'POPPY', 'IRIS', 'VIOLET'],
  },
  {
    id: 'en-tools',
    lang: 'en',
    clue: 'Fix it yourself',
    spangram: 'HARDWARE',
    pool: [
      'HAMMER',
      'WRENCH',
      'PLIERS',
      'DRILL',
      'CHISEL',
      'SCREW',
      'NAIL',
      'LEVEL',
      'SANDER',
      'CLAMP',
      'TAPE',
    ],
  },
  {
    id: 'en-ocean',
    lang: 'en',
    clue: 'Deep blue',
    spangram: 'UNDERWATER',
    pool: ['SHARK', 'WHALE', 'SQUID', 'CORAL', 'CRAB', 'DOLPHIN', 'OCTOPUS', 'SEAL'],
  },
  {
    id: 'en-shapes',
    lang: 'en',
    clue: 'Sides and curves',
    spangram: 'GEOMETRY',
    pool: [
      'CIRCLE',
      'SQUARE',
      'OVAL',
      'CUBE',
      'CONE',
      'SPHERE',
      'PRISM',
      'RHOMBUS',
      'TRIANGLE',
      'HEXAGON',
      'STAR',
    ],
  },
  {
    id: 'en-breakfast',
    lang: 'en',
    clue: 'Rise and shine',
    spangram: 'BREAKFAST',
    pool: [
      'TOAST',
      'BACON',
      'CEREAL',
      'WAFFLE',
      'PANCAKE',
      'OATMEAL',
      'MUFFIN',
      'JUICE',
      'EGGS',
      'GRANOLA',
      'BAGEL',
    ],
  },
  {
    id: 'en-planets',
    lang: 'en',
    clue: 'Around the sun',
    spangram: 'SOLARSYSTEM',
    pool: ['MARS', 'VENUS', 'EARTH', 'SATURN', 'URANUS', 'NEPTUNE', 'MERCURY', 'JUPITER'],
  },
  {
    id: 'en-sports',
    lang: 'en',
    clue: 'Play ball!',
    spangram: 'BALLGAMES',
    pool: ['TENNIS', 'SOCCER', 'GOLF', 'RUGBY', 'CRICKET', 'HOCKEY', 'BASEBALL', 'POLO'],
  },
  {
    id: 'es-postres',
    lang: 'es',
    clue: 'Para golosos',
    spangram: 'POSTRES',
    pool: ['FLAN', 'TARTA', 'NATILLAS', 'CHURROS', 'HELADO', 'BIZCOCHO', 'TORRIJAS', 'GALLETA'],
  },
  {
    id: 'es-cielo',
    lang: 'es',
    clue: 'Mira arriba esta noche',
    spangram: 'ESTRELLAS',
    pool: ['LUNA', 'COMETA', 'PLANETA', 'GALAXIA', 'NEBULOSA', 'ORBITA', 'ECLIPSE', 'SATURNO'],
  },
  {
    id: 'es-orquesta',
    lang: 'es',
    clue: 'En el foso',
    spangram: 'INSTRUMENTOS',
    pool: ['VIOLIN', 'FLAUTA', 'ARPA', 'OBOE', 'TROMPETA', 'TUBA', 'CLARINETE', 'FAGOT'],
  },
  {
    id: 'es-felinos',
    lang: 'es',
    clue: 'Grandes ronroneos',
    spangram: 'FELINOS',
    pool: ['LEON', 'TIGRE', 'GUEPARDO', 'JAGUAR', 'PUMA', 'LINCE', 'OCELOTE', 'LEOPARDO'],
  },
  {
    id: 'es-tiempo',
    lang: 'es',
    clue: '¿Llevo paraguas?',
    spangram: 'PRONOSTICO',
    pool: ['LLUVIA', 'NIEVE', 'GRANIZO', 'TRUENO', 'NUBE', 'TORMENTA', 'BRISA', 'NIEBLA'],
  },
  {
    id: 'es-jardin',
    lang: 'es',
    clue: 'En flor',
    spangram: 'JARDINERIA',
    pool: ['ROSA', 'TULIPAN', 'MARGARITA', 'LIRIO', 'ORQUIDEA', 'AMAPOLA', 'VIOLETA', 'CLAVEL'],
  },
  {
    id: 'es-mar',
    lang: 'es',
    clue: 'Azul profundo',
    spangram: 'OCEANO',
    pool: ['TIBURON', 'BALLENA', 'CALAMAR', 'CORAL', 'CANGREJO', 'DELFIN', 'PULPO', 'FOCA'],
  },
  {
    id: 'es-deportes',
    lang: 'es',
    clue: '¡A jugar!',
    spangram: 'DEPORTES',
    pool: ['TENIS', 'FUTBOL', 'GOLF', 'RUGBY', 'HOCKEY', 'BEISBOL', 'POLO', 'VOLEIBOL'],
  },
  // Append only. Board geometry is seeded by the position of each theme.
  {
    id: 'en-airport',
    lang: 'en',
    clue: 'Final call',
    spangram: 'AIRPORT',
    pool: [
      'GATE',
      'PILOT',
      'RUNWAY',
      'TICKET',
      'ARRIVALS',
      'BAGGAGE',
      'TERMINAL',
      'CUSTOMS',
      'FLIGHT',
      'LOUNGE',
    ],
  },
  {
    id: 'en-sewing',
    lang: 'en',
    clue: 'A stitch in time',
    spangram: 'NEEDLEWORK',
    pool: [
      'SEAM',
      'THREAD',
      'BUTTON',
      'ZIPPER',
      'FABRIC',
      'THIMBLE',
      'PATTERN',
      'NEEDLE',
      'SCISSORS',
      'HEMLINE',
    ],
  },
  {
    id: 'en-bicycle',
    lang: 'en',
    clue: 'Two wheels, no engine',
    spangram: 'BICYCLE',
    pool: [
      'PEDAL',
      'CHAIN',
      'BRAKE',
      'SADDLE',
      'SPOKE',
      'FRAME',
      'WHEEL',
      'HANDLEBAR',
      'GEAR',
      'TIRE',
      'BELL',
      'SPROCKET',
      'SADDLEBAG',
    ],
  },
  {
    id: 'en-library',
    lang: 'en',
    clue: 'Quiet, please',
    spangram: 'LIBRARY',
    pool: [
      'SHELF',
      'READER',
      'BOOK',
      'RETURN',
      'NOVEL',
      'LOAN',
      'CATALOG',
      'INDEX',
      'AISLE',
      'DESK',
    ],
  },
  {
    id: 'en-pottery',
    lang: 'en',
    clue: 'Take it for a spin',
    spangram: 'POTTERY',
    pool: [
      'CLAY',
      'GLAZE',
      'KILN',
      'WHEEL',
      'VASE',
      'BOWL',
      'STONEWARE',
      'HANDLE',
      'CERAMIC',
      'PORCELAIN',
    ],
  },
  {
    id: 'en-spices',
    lang: 'en',
    clue: 'Shake things up',
    spangram: 'SPICERACK',
    pool: [
      'PEPPER',
      'CUMIN',
      'PAPRIKA',
      'CINNAMON',
      'NUTMEG',
      'CLOVE',
      'GINGER',
      'TURMERIC',
      'SAFFRON',
      'ANISE',
    ],
  },
  {
    id: 'en-theatre',
    lang: 'en',
    clue: 'Places, everyone',
    spangram: 'BACKSTAGE',
    pool: [
      'CURTAIN',
      'SCRIPT',
      'COSTUME',
      'CAST',
      'SCENERY',
      'MAKEUP',
      'PROPS',
      'ACTOR',
      'STAGE',
      'REHEARSAL',
    ],
  },
  {
    id: 'en-camping',
    lang: 'en',
    clue: 'Under canvas',
    spangram: 'CAMPING',
    pool: [
      'TENT',
      'PEGS',
      'TORCH',
      'STOVE',
      'TRAIL',
      'COMPASS',
      'LANTERN',
      'BACKPACK',
      'HAMMOCK',
      'MATCHES',
    ],
  },
  {
    id: 'en-river',
    lang: 'en',
    clue: 'Go with the flow',
    spangram: 'RIVERBANK',
    pool: [
      'DELTA',
      'SOURCE',
      'STREAM',
      'CHANNEL',
      'RAPIDS',
      'WATERFALL',
      'MOUTH',
      'MEANDER',
      'TRIBUTARY',
      'FLOOD',
    ],
  },
  {
    id: 'en-chess',
    lang: 'en',
    clue: 'Your move',
    spangram: 'CHESSBOARD',
    pool: ['PAWN', 'ROOK', 'BISHOP', 'KNIGHT', 'KING', 'QUEEN', 'CASTLE', 'CHECK', 'FILE', 'RANK'],
  },
  {
    id: 'en-camera',
    lang: 'en',
    clue: 'Hold still',
    spangram: 'PHOTOGRAPHY',
    pool: [
      'LENS',
      'FLASH',
      'TRIPOD',
      'SHUTTER',
      'FOCUS',
      'APERTURE',
      'FILM',
      'FRAME',
      'EXPOSURE',
      'FILTER',
    ],
  },
  {
    id: 'en-volcano',
    lang: 'en',
    clue: 'About to blow',
    spangram: 'VOLCANO',
    pool: [
      'LAVA',
      'MAGMA',
      'CRATER',
      'ERUPTION',
      'VENT',
      'BASALT',
      'PUMICE',
      'CONE',
      'PLUME',
      'CINDERS',
    ],
  },
  {
    id: 'es-aeropuerto',
    lang: 'es',
    clue: 'Última llamada',
    spangram: 'AEROPUERTO',
    pool: [
      'PUERTA',
      'PILOTO',
      'PISTA',
      'BILLETE',
      'LLEGADAS',
      'EQUIPAJE',
      'TERMINAL',
      'ADUANA',
      'VUELO',
      'MALETA',
    ],
  },
  {
    id: 'es-costura',
    lang: 'es',
    clue: 'Puntada a puntada',
    spangram: 'COSTURA',
    pool: [
      'HILO',
      'BOTON',
      'CREMALLERA',
      'TELA',
      'DEDAL',
      'PATRON',
      'AGUJA',
      'TIJERAS',
      'DOBLADILLO',
      'ALFILER',
    ],
  },
  {
    id: 'es-bicicleta',
    lang: 'es',
    clue: 'A dos ruedas',
    spangram: 'BICICLETA',
    pool: [
      'PEDAL',
      'CADENA',
      'FRENO',
      'SILLIN',
      'RADIO',
      'CUADRO',
      'RUEDA',
      'MANILLAR',
      'CAMBIO',
      'LLANTA',
    ],
  },
  {
    id: 'es-biblioteca',
    lang: 'es',
    clue: 'Silencio, por favor',
    spangram: 'BIBLIOTECA',
    pool: [
      'ESTANTE',
      'LECTOR',
      'LIBRO',
      'NOVELA',
      'PRESTAMO',
      'CATALOGO',
      'INDICE',
      'PASILLO',
      'MESA',
      'FICHA',
    ],
  },
  {
    id: 'es-ceramica',
    lang: 'es',
    clue: 'Manos en el barro',
    spangram: 'ALFARERIA',
    pool: [
      'ARCILLA',
      'ESMALTE',
      'HORNO',
      'TORNO',
      'JARRON',
      'CUENCO',
      'BARRO',
      'CERAMICA',
      'PORCELANA',
      'VASIJA',
    ],
  },
  {
    id: 'es-especias',
    lang: 'es',
    clue: 'Una pizca basta',
    spangram: 'ESPECIAS',
    pool: [
      'PIMIENTA',
      'COMINO',
      'PIMENTON',
      'CANELA',
      'NUEZMOSCADA',
      'CLAVO',
      'JENGIBRE',
      'CURCUMA',
      'AZAFRAN',
      'ANIS',
    ],
  },
  {
    id: 'es-teatro',
    lang: 'es',
    clue: 'Se abre el telón',
    spangram: 'TEATRO',
    pool: [
      'GUION',
      'VESTUARIO',
      'REPARTO',
      'DECORADO',
      'MAQUILLAJE',
      'ACTOR',
      'ESCENA',
      'ENSAYO',
      'BUTACA',
      'PALCO',
    ],
  },
  {
    id: 'es-campamento',
    lang: 'es',
    clue: 'Dormir bajo las estrellas',
    spangram: 'ACAMPADA',
    pool: [
      'TIENDA',
      'ESTACA',
      'LINTERNA',
      'HORNILLO',
      'SENDERO',
      'BRUJULA',
      'MOCHILA',
      'HAMACA',
      'CERILLAS',
      'SACO',
    ],
  },
  {
    id: 'es-ajedrez',
    lang: 'es',
    clue: 'Juegan blancas',
    spangram: 'AJEDREZ',
    pool: [
      'PEON',
      'TORRE',
      'ALFIL',
      'CABALLO',
      'DAMA',
      'ENROQUE',
      'JAQUE',
      'CASILLA',
      'FILA',
      'COLUMNA',
    ],
  },
  {
    id: 'es-camara',
    lang: 'es',
    clue: '¡No te muevas!',
    spangram: 'FOTOGRAFIA',
    pool: [
      'LENTE',
      'FLASH',
      'TRIPODE',
      'OBTURADOR',
      'ENFOQUE',
      'APERTURA',
      'PELICULA',
      'ENCUADRE',
      'CAMARA',
      'FILTRO',
    ],
  },
  {
    id: 'es-volcan',
    lang: 'es',
    clue: 'A punto de estallar',
    spangram: 'VOLCAN',
    pool: [
      'LAVA',
      'MAGMA',
      'CRATER',
      'ERUPCION',
      'CHIMENEA',
      'BASALTO',
      'CONO',
      'CENIZA',
      'LADERA',
      'ROCA',
    ],
  },
  {
    id: 'es-taller',
    lang: 'es',
    clue: 'Manos a la obra',
    spangram: 'HERRAMIENTAS',
    pool: [
      'MARTILLO',
      'SIERRA',
      'TALADRO',
      'LLAVE',
      'LIMA',
      'ALICATES',
      'MAZO',
      'TENAZAS',
      'NIVEL',
      'TORNILLO',
    ],
  },
  {
    id: 'es-desayuno',
    lang: 'es',
    clue: 'Recién levantados',
    spangram: 'DESAYUNO',
    pool: [
      'CAFE',
      'TOSTADA',
      'LECHE',
      'ZUMO',
      'HUEVO',
      'CEREAL',
      'FRUTA',
      'MANTEQUILLA',
      'MERMELADA',
      'YOGUR',
    ],
  },
  {
    id: 'es-figuras',
    lang: 'es',
    clue: 'Con regla y compás',
    spangram: 'GEOMETRIA',
    pool: [
      'TRIANGULO',
      'CUADRADO',
      'CIRCULO',
      'ROMBO',
      'OVALO',
      'TRAPECIO',
      'HEXAGONO',
      'CONO',
      'CUBO',
      'ESFERA',
    ],
  },
  {
    id: 'es-ropa',
    lang: 'es',
    clue: 'Abre el armario',
    spangram: 'VESTUARIO',
    pool: [
      'CAMISA',
      'FALDA',
      'PANTALON',
      'ABRIGO',
      'CHAQUETA',
      'VESTIDO',
      'JERSEY',
      'CALCETIN',
      'BLUSA',
      'BUFANDA',
    ],
  },
  {
    id: 'es-puerto',
    lang: 'es',
    clue: 'A buen puerto',
    spangram: 'NAVEGACION',
    pool: [
      'VELA',
      'ANCLA',
      'MARINERO',
      'BARCO',
      'NUDO',
      'PROA',
      'POPA',
      'TIMON',
      'CUBIERTA',
      'MASTIL',
    ],
  },
  {
    id: 'en-aquarium',
    lang: 'en',
    clue: 'A window under water',
    spangram: 'AQUARIUM',
    pool: [
      'FILTER',
      'GRAVEL',
      'HEATER',
      'CORAL',
      'BUBBLES',
      'GUPPY',
      'PLANTS',
      'GLASS',
      'PUMP',
      'TANK',
      'SNAIL',
      'ALGAE',
    ],
  },
  {
    id: 'en-forge',
    lang: 'en',
    clue: 'Strike while it’s hot',
    spangram: 'BLACKSMITH',
    pool: [
      'ANVIL',
      'BELLOWS',
      'TONGS',
      'APRON',
      'HAMMER',
      'FORGE',
      'IRON',
      'COALS',
      'STEEL',
      'SPARKS',
      'TEMPER',
      'QUENCH',
    ],
  },
  {
    id: 'en-bakery',
    lang: 'en',
    clue: 'On the rise',
    spangram: 'BREADMAKING',
    pool: [
      'YEAST',
      'FLOUR',
      'WATER',
      'SALT',
      'DOUGH',
      'KNEAD',
      'CRUST',
      'LOAF',
      'PROOF',
      'OVEN',
      'STARTER',
      'RISE',
    ],
  },
  {
    id: 'en-hive',
    lang: 'en',
    clue: 'Busy as can be',
    spangram: 'BEEHIVE',
    pool: [
      'POLLEN',
      'NECTAR',
      'COMB',
      'HONEY',
      'DRONE',
      'QUEEN',
      'WORKER',
      'LARVA',
      'STING',
      'SWARM',
      'WINGS',
      'FLOWER',
    ],
  },
  {
    id: 'en-maps',
    lang: 'en',
    clue: 'You are here',
    spangram: 'MAPMAKING',
    pool: [
      'LEGEND',
      'SCALE',
      'COMPASS',
      'NORTH',
      'BORDER',
      'COAST',
      'ISLAND',
      'CONTOUR',
      'RIVER',
      'SYMBOL',
      'GRID',
      'EQUATOR',
    ],
  },
  {
    id: 'en-station',
    lang: 'en',
    clue: 'All aboard',
    spangram: 'RAILWAY',
    pool: [
      'TICKET',
      'PLATFORM',
      'TRACK',
      'ENGINE',
      'CARRIAGE',
      'WHISTLE',
      'TUNNEL',
      'SIGNAL',
      'FREIGHT',
      'DEPOT',
      'EXPRESS',
      'STATION',
    ],
  },
  {
    id: 'en-archery',
    lang: 'en',
    clue: 'Right on target',
    spangram: 'ARCHERY',
    pool: [
      'QUIVER',
      'ARROW',
      'STRING',
      'NOCK',
      'SHAFT',
      'FEATHER',
      'RELEASE',
      'DRAW',
      'BULLSEYE',
      'ANCHOR',
      'STANCE',
      'LIMB',
    ],
  },
  {
    id: 'en-quake',
    lang: 'en',
    clue: 'Shaky ground',
    spangram: 'EARTHQUAKE',
    pool: [
      'TREMOR',
      'FAULT',
      'CRUST',
      'PLATE',
      'WAVES',
      'MAGNITUDE',
      'EPICENTER',
      'RUPTURE',
      'SHAKING',
      'SEISMIC',
      'FOCUS',
      'SHOCK',
    ],
  },
  {
    id: 'es-acuario',
    lang: 'es',
    clue: 'Un salón bajo el agua',
    spangram: 'ACUARIO',
    pool: [
      'FILTRO',
      'GRAVA',
      'PECES',
      'CORAL',
      'BURBUJAS',
      'ALGAS',
      'ROCA',
      'PLANTAS',
      'CRISTAL',
      'BOMBA',
      'CARACOL',
      'ARENA',
    ],
  },
  {
    id: 'es-fragua',
    lang: 'es',
    clue: 'Al rojo vivo',
    spangram: 'HERRERIA',
    pool: [
      'YUNQUE',
      'FUELLE',
      'TENAZAS',
      'MANDIL',
      'MARTILLO',
      'FRAGUA',
      'HIERRO',
      'CARBON',
      'ACERO',
      'CHISPAS',
      'TEMPLE',
      'FORJA',
    ],
  },
  {
    id: 'es-panaderia',
    lang: 'es',
    clue: 'Con las manos en la masa',
    spangram: 'PANADERIA',
    pool: [
      'LEVADURA',
      'HARINA',
      'AGUA',
      'MASA',
      'AMASAR',
      'CORTEZA',
      'HOGAZA',
      'HORNO',
      'BARRA',
      'MIGA',
      'TRIGO',
      'MOLDE',
    ],
  },
  {
    id: 'es-colmena',
    lang: 'es',
    clue: 'La corte de la reina',
    spangram: 'COLMENA',
    pool: [
      'POLEN',
      'NECTAR',
      'PANAL',
      'MIEL',
      'ZANGANO',
      'OBRERA',
      'LARVA',
      'AGUIJON',
      'ENJAMBRE',
      'ALAS',
      'CERA',
      'ABEJA',
    ],
  },
  {
    id: 'es-mapas',
    lang: 'es',
    clue: 'Para no perder el norte',
    spangram: 'CARTOGRAFIA',
    pool: [
      'LEYENDA',
      'ESCALA',
      'BRUJULA',
      'NORTE',
      'FRONTERA',
      'COSTA',
      'ISLA',
      'RELIEVE',
      'SIMBOLO',
      'PLANO',
      'MAPA',
      'ECUADOR',
    ],
  },
  {
    id: 'es-estacion',
    lang: 'es',
    clue: 'Viajeros al tren',
    spangram: 'FERROCARRIL',
    pool: [
      'BILLETE',
      'ANDEN',
      'VIAS',
      'VAGON',
      'SILBATO',
      'TUNEL',
      'SEMAFORO',
      'CARGA',
      'ESTACION',
      'TREN',
      'MAQUINISTA',
      'LOCOMOTORA',
    ],
  },
  {
    id: 'es-arqueria',
    lang: 'es',
    clue: 'En el centro de la diana',
    spangram: 'TIROCONARCO',
    pool: [
      'CARCAJ',
      'FLECHA',
      'CUERDA',
      'PLUMA',
      'PUNTA',
      'DIANA',
      'BLANCO',
      'TENSION',
      'SOLTAR',
      'DISPARO',
      'PUNTERIA',
      'BRAZAL',
    ],
  },
  {
    id: 'es-terremoto',
    lang: 'es',
    clue: 'Cuando la tierra tiembla',
    spangram: 'TERREMOTO',
    pool: [
      'TEMBLOR',
      'FALLA',
      'CORTEZA',
      'PLACA',
      'ONDAS',
      'MAGNITUD',
      'EPICENTRO',
      'SACUDIDA',
      'SISMO',
      'FOCO',
      'REPLICA',
      'GRIETA',
    ],
  },
  {
    id: 'en-orchard',
    lang: 'en',
    clue: 'Up the ladder with a basket',
    spangram: 'ORCHARD',
    pool: [
      'APPLE',
      'PEACH',
      'PEAR',
      'CHERRY',
      'PLUM',
      'LEMON',
      'APRICOT',
      'ORANGE',
      'QUINCE',
      'FIGS',
      'BLOSSOM',
      'BRANCH',
    ],
  },
  {
    id: 'en-museum',
    lang: 'en',
    clue: 'Look with your eyes only',
    spangram: 'MUSEUM',
    pool: [
      'FOSSIL',
      'STATUE',
      'PORTRAIT',
      'GALLERY',
      'EXHIBIT',
      'GUIDE',
      'FRAME',
      'CANVAS',
      'LABEL',
      'DISPLAY',
      'ARMOUR',
      'SCULPTURE',
    ],
  },
  {
    id: 'en-hockey',
    lang: 'en',
    clue: 'Face off on frozen ground',
    spangram: 'HOCKEY',
    pool: [
      'PUCK',
      'SKATES',
      'RINK',
      'GOALIE',
      'STICK',
      'HELMET',
      'PENALTY',
      'BOARDS',
      'PERIOD',
      'GLOVES',
      'NETS',
      'CHECK',
    ],
  },
  {
    id: 'en-news',
    lang: 'en',
    clue: 'Hot off the press',
    spangram: 'NEWSPAPER',
    pool: [
      'COLUMN',
      'EDITOR',
      'REPORTER',
      'HEADLINE',
      'BYLINE',
      'PRINT',
      'PHOTO',
      'TYPE',
      'NEWS',
      'PRESS',
      'ARTICLE',
      'STORY',
    ],
  },
  {
    id: 'en-safari',
    lang: 'en',
    clue: 'Through the binoculars',
    spangram: 'SAFARI',
    pool: [
      'GIRAFFE',
      'ZEBRA',
      'LION',
      'ELEPHANT',
      'RHINO',
      'HYENA',
      'CHEETAH',
      'LEOPARD',
      'GAZELLE',
      'BUFFALO',
      'HIPPO',
      'BABOON',
    ],
  },
  {
    id: 'en-sailing',
    lang: 'en',
    clue: 'Wind in your favour',
    spangram: 'SAILING',
    pool: [
      'MAST',
      'BOOM',
      'HULL',
      'RUDDER',
      'KEEL',
      'ANCHOR',
      'ROPE',
      'DECK',
      'TACK',
      'JIBE',
      'YACHT',
      'KNOT',
    ],
  },
  {
    id: 'en-laundry',
    lang: 'en',
    clue: 'Out to dry',
    spangram: 'LAUNDRY',
    pool: [
      'BASKET',
      'SOAP',
      'PEGS',
      'SOCKS',
      'BUBBLES',
      'SPIN',
      'RINSE',
      'SOAK',
      'FOLD',
      'IRON',
      'STAIN',
      'WASH',
    ],
  },
  {
    id: 'en-magic',
    lang: 'en',
    clue: 'Nothing up my sleeve',
    spangram: 'ILLUSION',
    pool: [
      'WAND',
      'CLOAK',
      'RABBIT',
      'CARDS',
      'TRICK',
      'MIRROR',
      'SECRET',
      'MAGIC',
      'ESCAPE',
      'COIN',
      'VANISH',
      'CAPE',
    ],
  },
  {
    id: 'en-cave',
    lang: 'en',
    clue: 'Bring a headlamp',
    spangram: 'CAVERN',
    pool: [
      'LIMESTONE',
      'CRYSTAL',
      'TUNNEL',
      'DARKNESS',
      'ECHO',
      'BATS',
      'DRIP',
      'ROCK',
      'POOL',
      'CHAMBER',
      'STONE',
      'PASSAGE',
    ],
  },
  {
    id: 'en-detective',
    lang: 'en',
    clue: 'Follow the trail',
    spangram: 'DETECTIVE',
    pool: [
      'ALIBI',
      'CLUE',
      'SUSPECT',
      'PROOF',
      'MOTIVE',
      'WITNESS',
      'CASE',
      'FILE',
      'PRINT',
      'EVIDENCE',
      'TRACES',
      'LEADS',
    ],
  },
  {
    id: 'es-huerto',
    lang: 'es',
    clue: 'De la rama a la cesta',
    spangram: 'FRUTALES',
    pool: [
      'CEREZA',
      'LIMON',
      'NARANJA',
      'PERA',
      'MANZANA',
      'HIGO',
      'CIRUELA',
      'MANGO',
      'KIWI',
      'GUINDA',
      'NISPERO',
      'NUEZ',
    ],
  },
  {
    id: 'es-museo',
    lang: 'es',
    clue: 'Se mira y no se toca',
    spangram: 'GALERIA',
    pool: [
      'CUADRO',
      'RETRATO',
      'MARCO',
      'PINTURA',
      'BUSTO',
      'ARTE',
      'ESCULTURA',
      'LIENZO',
      'SALA',
      'OBRA',
      'ARTISTA',
      'COLOR',
    ],
  },
  {
    id: 'es-patinaje',
    lang: 'es',
    clue: 'Sobre cuchillas',
    spangram: 'PATINAJE',
    pool: [
      'PISTA',
      'SALTO',
      'GIRO',
      'FIGURA',
      'HIELO',
      'PAREJA',
      'MUSICA',
      'RITMO',
      'VUELTA',
      'PASO',
      'FRENO',
      'DANZA',
    ],
  },
  {
    id: 'es-prensa',
    lang: 'es',
    clue: 'Recién salido de la imprenta',
    spangram: 'PERIODICO',
    pool: [
      'TINTA',
      'PRENSA',
      'PAPEL',
      'FOTO',
      'COLUMNA',
      'CRONICA',
      'NOTICIA',
      'PORTADA',
      'TITULAR',
      'PAGINA',
      'TEXTO',
      'FIRMA',
    ],
  },
  {
    id: 'es-sabana',
    lang: 'es',
    clue: 'Entre hierbas altas',
    spangram: 'SABANA',
    pool: [
      'JIRAFA',
      'CEBRA',
      'LEON',
      'ELEFANTE',
      'RINOCERONTE',
      'HIENA',
      'GUEPARDO',
      'LEOPARDO',
      'GACELA',
      'BUFALO',
      'ANTILOPE',
      'ACACIA',
    ],
  },
  {
    id: 'es-velero',
    lang: 'es',
    clue: 'A favor del viento',
    spangram: 'VELERO',
    pool: [
      'MASTIL',
      'CASCO',
      'TIMON',
      'QUILLA',
      'ANCLA',
      'CABO',
      'CUBIERTA',
      'PROA',
      'POPA',
      'ESTRIBOR',
      'NUDO',
      'LONA',
    ],
  },
  {
    id: 'es-colada',
    lang: 'es',
    clue: 'Del cesto al tendedero',
    spangram: 'COLADA',
    pool: [
      'JABON',
      'CESTO',
      'PINZA',
      'ROPA',
      'AGUA',
      'PLANCHA',
      'MANCHA',
      'LAVAR',
      'SECAR',
      'CAMISA',
      'TOALLA',
      'ESPUMA',
    ],
  },
  {
    id: 'es-magia',
    lang: 'es',
    clue: 'Nada por aquí, nada por allá',
    spangram: 'ILUSION',
    pool: [
      'VARITA',
      'CONEJO',
      'CARTAS',
      'TRUCO',
      'ESPEJO',
      'SECRETO',
      'MAGIA',
      'MONEDA',
      'CAPA',
      'SOMBRERO',
      'PALOMA',
      'NAIPES',
    ],
  },
  {
    id: 'es-cueva',
    lang: 'es',
    clue: 'Enciende la linterna',
    spangram: 'CAVERNA',
    pool: [
      'CRISTAL',
      'TUNEL',
      'OSCURIDAD',
      'ROCAS',
      'AGUA',
      'PIEDRA',
      'ESTALACTITA',
      'GOTA',
      'SALA',
      'GRUTA',
      'PASAJE',
      'GALERIA',
    ],
  },
  {
    id: 'es-detective',
    lang: 'es',
    clue: 'Tras la pista',
    spangram: 'DETECTIVE',
    pool: [
      'COARTADA',
      'PISTA',
      'PRUEBA',
      'MOTIVO',
      'TESTIGO',
      'CASO',
      'HUELLA',
      'RASTRO',
      'LUPA',
      'DELITO',
      'ENIGMA',
      'MISTERIO',
    ],
  },
];

const rc = (i: number) => [Math.floor(i / COLS), i % COLS] as const;
const neighbours = (i: number) => {
  const [r, c] = rc(i);
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) out.push(nr * COLS + nc);
    }
  return out;
};
const NB = Array.from({ length: N }, (_, i) => neighbours(i));

/** Key of the other diagonal of the 2×2 square a diagonal step a→b lies in. */
function crossKey(a: number, b: number): string | null {
  const [r1, c1] = rc(a);
  const [r2, c2] = rc(b);
  if (r1 === r2 || c1 === c2) return null;
  const top = Math.min(r1, r2);
  const left = Math.min(c1, c2);
  const main = (r1 === top) === (c1 === left); // ↘ diagonal
  return `${top},${left},${main ? 'anti' : 'main'}`;
}
const diagKey = (a: number, b: number) => {
  const [r1, c1] = rc(a);
  const [r2, c2] = rc(b);
  const top = Math.min(r1, r2);
  const left = Math.min(c1, c2);
  return `${top},${left},${(r1 === top) === (c1 === left) ? 'main' : 'anti'}`;
};

function subsetFor(pool: string[], target: number, rng: Rng): string[] | null {
  const order = rng.shuffle(pool);
  let best: string[] | null = null;
  const rec = (i: number, acc: string[], sum: number) => {
    if (sum === target) {
      if (!best || acc.length > best.length) best = [...acc];
      return;
    }
    if (sum > target || i >= order.length) return;
    rec(i + 1, [...acc, order[i]!], sum + order[i]!.length);
    rec(i + 1, acc, sum);
  };
  rec(0, [], 0);
  return best;
}

function components(free: boolean[]): number[] {
  const seen = new Array<boolean>(N).fill(false);
  const sizes: number[] = [];
  for (let i = 0; i < N; i++) {
    if (!free[i] || seen[i]) continue;
    let size = 0;
    const stack = [i];
    seen[i] = true;
    while (stack.length) {
      const x = stack.pop()!;
      size++;
      for (const y of NB[x]!)
        if (free[y] && !seen[y]) {
          seen[y] = true;
          stack.push(y);
        }
    }
    sizes.push(size);
  }
  return sizes;
}

function subsetSums(lengths: number[]): Set<number> {
  let sums = new Set([0]);
  for (const l of lengths) sums = new Set([...sums, ...[...sums].map((s) => s + l)]);
  return sums;
}

function build(theme: Theme, seed: number) {
  const rng = new Rng(seed);
  const words = subsetFor(theme.pool, N - theme.spangram.length, rng);
  if (!words) throw new Error(`${theme.id}: no subset of the pool fills the grid`);
  for (let attempt = 0; attempt < 4000; attempt++) {
    const letters = new Array<string>(N).fill('');
    const free = new Array<boolean>(N).fill(true);
    const diags = new Set<string>();
    const paths: Record<string, number[]> = {};
    let budget = 20000;

    const walk = (word: string, path: number[], cond?: (p: number[]) => boolean): boolean => {
      if (--budget < 0) return false;
      if (path.length === word.length) {
        if (cond && !cond(path)) return false;
        const left = free.filter(Boolean).length;
        if (left === 0) return true;
        const remaining = words.filter((w) => !paths[w]).map((w) => w.length);
        const sums = subsetSums(remaining);
        return components(free).every((s) => sums.has(s));
      }
      const last = path[path.length - 1]!;
      for (const nb of rng.shuffle(NB[last]!)) {
        if (!free[nb]) continue;
        const ck = crossKey(last, nb);
        if (ck && diags.has(ck)) continue;
        free[nb] = false;
        letters[nb] = word[path.length]!;
        const dk = ck ? diagKey(last, nb) : null;
        if (dk) diags.add(dk);
        path.push(nb);
        if (walk(word, path, cond)) return true;
        path.pop();
        if (dk) diags.delete(dk);
        free[nb] = true;
        letters[nb] = '';
      }
      return false;
    };

    const place = (
      word: string,
      start: number,
      cond?: (p: number[]) => boolean,
    ): number[] | null => {
      if (!free[start]) return null;
      free[start] = false;
      letters[start] = word[0]!;
      const path = [start];
      if (walk(word, path, cond)) return path;
      free[start] = true;
      letters[start] = '';
      return null;
    };

    // Spangram: left↔right if it can, otherwise top↔bottom.
    const sp = theme.spangram;
    const horizontal = sp.length >= COLS && rng.chance(sp.length >= ROWS ? 0.5 : 1);
    const starts = horizontal
      ? Array.from({ length: ROWS }, (_, r) => r * COLS)
      : Array.from({ length: COLS }, (_, c) => c);
    const touches = (p: number[]) =>
      horizontal ? p.some((i) => rc(i)[1] === COLS - 1) : p.some((i) => rc(i)[0] === ROWS - 1);
    const spPath = place(sp, rng.pick(starts), touches);
    if (!spPath) continue;
    paths[sp] = spPath;

    let ok = true;
    for (const w of rng.shuffle(words)) {
      // Start from the free cell with the fewest free neighbours (a likely path end).
      const cells = rng.shuffle(free.flatMap((f, i) => (f ? [i] : [])));
      cells.sort(
        (a, b) => NB[a]!.filter((x) => free[x]).length - NB[b]!.filter((x) => free[x]).length,
      );
      let placed: number[] | null = null;
      for (const c of cells.slice(0, 6)) {
        for (const rev of [false, true]) {
          budget = 20000;
          const spelled = rev ? [...w].reverse().join('') : w;
          const p = place(spelled, c);
          if (p) {
            placed = rev ? [...p].reverse() : p;
            break;
          }
        }
        if (placed) break;
      }
      if (!placed) {
        ok = false;
        break;
      }
      paths[w] = placed;
    }
    if (!ok || free.some(Boolean)) continue;
    const rows = Array.from({ length: ROWS }, (_, r) =>
      letters.slice(r * COLS, r * COLS + COLS).join(''),
    );
    return { ...theme, words, rows, paths, horizontal };
  }
  throw new Error(`${theme.id}: could not fill the grid`);
}

const out = THEMES.map((t, i) => build(t, 1000 + i * 37));
const body = out
  .map(
    (p) => `  {
    id: ${JSON.stringify(p.id)},
    lang: ${JSON.stringify(p.lang)},
    clue: ${JSON.stringify(p.clue)},
    spangram: ${JSON.stringify(p.spangram)},
    words: ${JSON.stringify(p.words)},
    rows: ${JSON.stringify(p.rows)},
    paths: ${JSON.stringify(p.paths)},
  },`,
  )
  .join('\n');
writeFileSync(
  new URL('../src/games/theme-strands/puzzles.ts', import.meta.url),
  `/** GENERATED by tools/generate-strands.ts (themes and word pools are original). Do not edit. */\n` +
    `export interface StrandsPuzzle {\n  id: string;\n  lang: 'en' | 'es';\n  clue: string;\n  spangram: string;\n  words: string[];\n  /** Eight rows of six letters. */\n  rows: string[];\n  /** Cell indices (row * 6 + col) of each answer, spangram included, in reading order. */\n  paths: Record<string, number[]>;\n}\n\n` +
    `export const PUZZLES: StrandsPuzzle[] = [\n${body}\n];\n`,
);
console.log(`strands: ${out.length} puzzles`);
