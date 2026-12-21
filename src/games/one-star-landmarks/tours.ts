import { Rng } from '../../core/game-engine/random';
import type { Review } from './reviews';

// Each row is a fictional visit. Within each region, order is part of tour v1.
type Stop = [string, Review['en'], Review['es']];
const regions: Stop[][] = [
  [
    [
      'Q37200',
      [
        'The souvenir on my desk has a much better finish.',
        'I tried counting stone courses and lost my place every time I blinked.',
        'Only one of the ancient seven wonders left and they still haven’t put the smooth casing back.',
      ],
      [
        'El recuerdo de mi escritorio tiene mejor acabado.',
        'Intenté contar las hileras de piedra y perdía la cuenta cada vez que parpadeaba.',
        'Solo queda una de las siete maravillas antiguas y aún no le han repuesto el revestimiento liso.',
      ],
    ],
    [
      'Q130958',
      [
        'I asked for a profile shot. A tricky request, apparently.',
        'The paws came out beautifully. The human face could use a little work.',
        'A reclining stone lion guarding a desert burial ground and nobody can find its nose.',
      ],
      [
        'Pedí una foto de perfil. Se ve que era mucho pedir.',
        'Las patas salieron estupendas. A la cara humana le vendría bien un retoque.',
        'Un león de piedra tumbado ante una necrópolis en el desierto y nadie encuentra su nariz.',
      ],
    ],
    [
      'Q54495',
      [
        'My friend asked me to meet him at the other end. Very funny.',
        'Every train that crossed the steel arch was going faster than me.',
        'At midnight on the last day of the year the arch gets fireworks. The white sails next door get the postcard.',
      ],
      [
        'Mi amigo me citó en la otra punta. Qué gracioso.',
        'Cada tren que cruzaba el arco de acero me adelantaba.',
        'A medianoche en Nochevieja el arco se lleva los fuegos artificiales. Las velas blancas de al lado se llevan la postal.',
      ],
    ],
    [
      'Q43278',
      [
        'My waterproof jacket has filed a complaint of its own.',
        'I could hear the view long before I could see through the spray.',
        'A curtain of water drops into a border gorge. The nickname about thundering smoke should count as a weather warning.',
      ],
      [
        'Mi impermeable también ha puesto una reclamación.',
        'Oí las vistas mucho antes de distinguir nada entre la bruma.',
        'Una cortina de agua cae en una garganta fronteriza. El apodo del humo que truena debería contar como alerta meteorológica.',
      ],
    ],
    [
      'Q7296',
      [
        'The packing list looked like two holidays stapled together.',
        'I carried gloves through a forest and ended up needing them above the clouds.',
        'A snowy summit near the equator. Apparently the highest point in Africa comes without a radiator.',
      ],
      [
        'La lista de equipaje parecía la de dos viajes grapados juntos.',
        'Llevé guantes por el bosque y acabé usándolos por encima de las nubes.',
        'Una cima nevada cerca del ecuador. Resulta que el punto más alto de África viene sin calefacción.',
      ],
    ],
  ],
  [
    [
      'Q39231',
      [
        'I ordered two views for the price of one.',
        'All I got was a cloud and its reflection in the lake.',
        'The postcards promise a perfectly shaped volcanic cone with a white cap. Mine had a very low hat.',
      ],
      [
        'Quería dos vistas por el precio de una.',
        'Solo conseguí una nube y su reflejo en el lago.',
        'Las postales prometían un cono volcánico perfecto con gorro blanco. El mío llevaba el gorro hasta los ojos.',
      ],
    ],
    [
      'Q62939',
      [
        'I saved up enough for a look from the pavement.',
        'The hotel has its own little island. My budget barely stretched to the shore.',
        'It looks like a sail and somebody once played tennis on the helipad. I lost a ball just imagining it.',
      ],
      [
        'Ahorré lo suficiente para mirarlo desde la acera.',
        'El hotel tiene su propia islita. Mi presupuesto apenas llegaba a la orilla.',
        'Parece una vela y una vez jugaron al tenis en el helipuerto. Perdí una pelota solo de imaginarlo.',
      ],
    ],
    [
      'Q548679',
      [
        'I packed a towel and an unreasonable amount of optimism.',
        'My idea of a relaxing swim involves considerably less altitude.',
        'Who parks a ship across the roofs of three hotel towers and puts a pool on top?',
      ],
      [
        'Metí una toalla y demasiado optimismo en la maleta.',
        'Mi idea de un baño relajante requiere bastante menos altitud.',
        '¿A quién se le ocurre aparcar un barco sobre tres torres de hotel y ponerle una piscina encima?',
      ],
    ],
    [
      'Q83101',
      [
        'The lift was in more of a hurry than I was.',
        'My ears were still downstairs when I got to the observation deck.',
        'A skyscraper like a stack of bamboo sections. They even put the floor count in the name.',
      ],
      [
        'El ascensor tenía más prisa que yo.',
        'Al llegar al mirador mis oídos seguían en la planta baja.',
        'Un rascacielos con pinta de bambú por tramos. Hasta le pusieron el número de plantas en el nombre.',
      ],
    ],
    [
      'Q57965',
      [
        'I paid extra to find out what grey looks like from above.',
        'Down by the river the lights on the tower were much easier to see.',
        'They built a broadcasting tower tall enough to see a snow-capped volcano. Today it broadcast fog.',
      ],
      [
        'Pagué un suplemento para ver el gris desde arriba.',
        'Desde el río se veían mucho mejor las luces de la torre.',
        'Hicieron una torre de radiodifusión tan alta que se ve un volcán nevado. Hoy emitían niebla.',
      ],
    ],
  ],
  [
    [
      'Q44440',
      [
        'Tried to match the paint with a souvenir fridge magnet.',
        'By the time I held it up, the tops of both towers had disappeared.',
        'Orange suspension cables in the fog, a former island prison in the distance and a toll in just one direction.',
      ],
      [
        'Intenté comparar la pintura con la de un imán de nevera.',
        'Para cuando lo levanté, las dos torres ya se habían esfumado por arriba.',
        'Cables anaranjados entre la niebla, una antigua prisión en una isla a lo lejos y peaje en un solo sentido.',
      ],
    ],
    [
      'Q134883',
      [
        'I left my coat by the window. Or so I thought.',
        'Halfway through lunch the restaurant had quietly changed my view of the lake.',
        'A needle above the skyline with a revolving dining room and an outdoor walk for people who trust harnesses.',
      ],
      [
        'Dejé el abrigo junto a la ventana. O eso creía.',
        'A mitad del almuerzo el restaurante me había cambiado las vistas del lago sin avisar.',
        'Una aguja sobre los rascacielos con comedor giratorio y paseo exterior para quienes se fían de los arneses.',
      ],
    ],
    [
      'Q118841',
      [
        'The panorama setting on my phone gave up.',
        'My friend kept pointing out different colours in the rock. I was looking for the bottom.',
        'The river looks tiny from the rim. Hard to believe it carved all those miles of desert scenery.',
      ],
      [
        'El modo panorámico del móvil se rindió.',
        'Mi amiga señalaba colores en la roca. Yo seguía buscando el fondo.',
        'Desde el borde el río parece diminuto. Cuesta creer que haya excavado tantos kilómetros de paisaje desértico.',
      ],
    ],
    [
      'Q180376',
      [
        'Brought my best smile. Nobody asked to see my audition.',
        'All the attention went to a row of white letters up a hill.',
        'Apparently the film industry’s most famous backdrop started as a property advert. They cut the last four letters.',
      ],
      [
        'Llevé mi mejor sonrisa. Nadie me pidió una prueba de cámara.',
        'Todas las miradas iban a una fila de letras blancas en la ladera.',
        'El fondo más famoso del cine empezó como anuncio inmobiliario. Le cortaron las últimas cuatro letras.',
      ],
    ],
    [
      'Q160409',
      [
        'We agreed to meet by a tree. That was our first mistake.',
        'I passed a castle and a skating rink before I found the right bench.',
        'From above it’s a long green rectangle squeezed in a grid of skyscrapers. From below it’s mostly squirrels.',
      ],
      [
        'Quedamos junto a un árbol. Primer error.',
        'Pasé un castillo y una pista de patinaje antes de dar con el banco correcto.',
        'Desde arriba es un rectángulo verde en una cuadrícula de rascacielos. Desde abajo son todo ardillas.',
      ],
    ],
  ],
  [
    [
      'Q180901',
      [
        'I can see myself in the holiday photos about nine times.',
        'We took an escalator through a tube to get from one shiny ball to another.',
        'Someone built a giant model of an iron crystal for a world fair. I came for waffles and got a chemistry lesson.',
      ],
      [
        'Salgo unas nueve veces en las fotos del viaje.',
        'Subimos por una escalera mecánica dentro de un tubo para pasar de una bola brillante a otra.',
        'Hicieron un modelo gigante de un cristal de hierro para una exposición universal. Vine a por gofres y me dieron clase de química.',
      ],
    ],
    [
      'Q10257',
      [
        'Reserved a window seat for a very special crossing.',
        'My car got to ride a train. I got to watch the car in front.',
        'We travelled under the seabed from one side of the strait to the other. The ferry has better views.',
      ],
      [
        'Reservé ventanilla para una travesía muy especial.',
        'Mi coche viajó en tren. Yo me dediqué a mirar el coche de delante.',
        'Pasamos bajo el fondo marino de un lado al otro del estrecho. Desde el ferry se ve más.',
      ],
    ],
    [
      'Q106187',
      [
        'My walking boots and I disagree about the word “steps”.',
        'The paving runs straight into the surf. Maintenance appears to have stopped there.',
        'All those basalt columns make a stone honeycomb. Apparently a giant was in charge of the paving.',
      ],
      [
        'Mis botas y yo no coincidimos en lo que significa «escalones».',
        'El pavimento se mete en las olas. Ahí parece terminar el mantenimiento.',
        'Las columnas de basalto forman un panal de piedra. Por lo visto, un gigante se encargó del pavimento.',
      ],
    ],
    [
      'Q64436',
      [
        'The map looked like a wheel and I was supposed to get to the hub.',
        'Found the passage underneath just as I was about to give up on the traffic.',
        'Twelve avenues radiate from a monumental arch commissioned by an emperor. I took the wrong one twice.',
      ],
      [
        'El mapa parecía una rueda y yo tenía que llegar al centro.',
        'Encontré el paso subterráneo justo cuando iba a rendirme ante el tráfico.',
        'Doce avenidas parten de un arco monumental encargado por un emperador. Me equivoqué de salida dos veces.',
      ],
    ],
    [
      'Q244947',
      [
        'My neck hurts and I still haven’t counted them all.',
        'Two rows of stone arches above the square. I couldn’t spot any mortar.',
        'The Romans built all that to bring water into town and I still had to buy a bottle.',
      ],
      [
        'Me duele el cuello y aún no he terminado de contarlos.',
        'Dos filas de arcos de piedra sobre la plaza. No vi ni rastro de argamasa.',
        'Los romanos construyeron todo eso para traer agua a la ciudad y aun así tuve que comprar una botella.',
      ],
    ],
  ],
];

export const TOUR_REVIEWS = new Map(regions.flat().map(([id, en, es]) => [id, { en, es }]));
export interface Tour {
  seed: number;
  set: number;
}
export function readTour(raw?: string): Tour | null {
  const match = /^1-(0|[1-9]\d{0,9})-([0-3])$/.exec(raw ?? '');
  if (!match || Number(match[1]) > 0xffffffff) return null;
  return { seed: Number(match[1]), set: Number(match[2]) };
}
export function tourCode(t: Tour) {
  return '1-' + t.seed + '-' + t.set;
}

// Each stop appears once per four trips. All trips cover all four regions.
export function itinerary({ seed, set }: Tour) {
  if (!Number.isInteger(set) || set < 0 || set >= 4) throw new RangeError('Unknown trip');
  const rng = new Rng(seed);
  const pools = regions.map((region) => rng.shuffle(region.map((row) => row[0])));
  const extra = rng.shuffle(pools.map((p) => p[4]!));
  return rng.shuffle([...pools.map((p) => p[set]!), extra[set]!]);
}
