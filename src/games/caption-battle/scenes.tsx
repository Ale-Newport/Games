/**
 * Original illustrated "meme" scenes for #216 Caption Battle (no photographs or existing meme
 * images): simple SVG situations that invite a caption. Each scene has bot captions in English and
 * Spanish written for this project.
 */
import type { ReactNode } from 'react';

export interface Scene {
  id: string;
  art: ReactNode;
  description: { en: string; es: string };
  captions: { en: string[]; es: string[] };
}

const ink = '#1a1420';
const face = (x: number, y: number, mood: 'worry' | 'smug' | 'shock' | 'calm' | 'sad') => (
  <g
    transform={`translate(${x} ${y})`}
    stroke={ink}
    strokeWidth={3}
    fill="none"
    strokeLinecap="round"
  >
    <circle cx={-10} cy={-4} r={3} fill={ink} />
    <circle cx={10} cy={-4} r={3} fill={ink} />
    {mood === 'worry' && <path d="M-10 14 q10 -8 20 0" />}
    {mood === 'smug' && <path d="M-10 10 q12 10 22 -4" />}
    {mood === 'shock' && <ellipse cx={0} cy={12} rx={6} ry={8} fill={ink} />}
    {mood === 'calm' && <path d="M-8 10 h16" />}
    {mood === 'sad' && <path d="M-10 16 q10 -10 20 0" />}
    {mood === 'worry' && <path d="M-18 -14 l10 4 M18 -14 l-10 4" />}
  </g>
);

export const SCENES: Scene[] = [
  {
    id: 'two-buttons',
    description: {
      en: 'A worried face between a red and a green button',
      es: 'Una cara preocupada entre un botón rojo y otro verde',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#ffe7a8" />
        <rect
          x="60"
          y="40"
          width="280"
          height="90"
          rx="12"
          fill="#5b6475"
          stroke={ink}
          strokeWidth={4}
        />
        <circle cx="140" cy="85" r="26" fill="#e84a5f" stroke={ink} strokeWidth={4} />
        <circle cx="260" cy="85" r="26" fill="#2aa198" stroke={ink} strokeWidth={4} />
        <circle cx="200" cy="215" r="60" fill="#f6c28b" stroke={ink} strokeWidth={4} />
        {face(200, 215, 'worry')}
        <path
          d="M150 170 q-10 -20 -2 -40 M250 170 q10 -20 2 -40"
          stroke={ink}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="232" cy="190" r="5" fill="#7fd3ff" />
      </>
    ),
    captions: {
      en: [
        'Save the money / Buy the snacks',
        'Reply now / Reply in three weeks',
        'Go to bed / One more episode',
        'Fix the bug / Rename the variable',
        'Do the dishes / Buy paper plates',
        'Say hi / Pretend to tie my shoe',
      ],
      es: [
        'Ahorrar / Comprar más chuches',
        'Contestar ya / Contestar en tres semanas',
        'Dormir / Un capítulo más',
        'Arreglar el error / Cambiar el nombre de la variable',
        'Fregar los platos / Comprar platos de papel',
        'Saludar / Hacer que me ato el zapato',
      ],
    },
  },
  {
    id: 'calm-fire',
    description: {
      en: 'Someone staying calm among the flames',
      es: 'Alguien mantiene la calma entre las llamas',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#ffd27f" />
        <path
          d="M20 300 q20 -90 50 -40 q10 -80 50 -30 q20 -70 50 0 M260 300 q20 -100 50 -40 q20 -60 60 10"
          fill="#ff6b35"
          stroke={ink}
          strokeWidth={4}
        />
        <rect
          x="150"
          y="150"
          width="110"
          height="120"
          rx="20"
          fill="#c9a26b"
          stroke={ink}
          strokeWidth={4}
        />
        <circle cx="205" cy="125" r="45" fill="#e8c39e" stroke={ink} strokeWidth={4} />
        {face(205, 125, 'calm')}
        <rect
          x="235"
          y="175"
          width="26"
          height="30"
          rx="4"
          fill="#fff"
          stroke={ink}
          strokeWidth={3}
        />
      </>
    ),
    captions: {
      en: [
        'Me during the group project',
        'The inbox: 4,812 unread',
        'Everything is under control',
        'Monday at 9:01',
        'My first day covering the night shift',
        'The recipe said a little heat',
      ],
      es: [
        'Yo en el trabajo en grupo',
        'La bandeja de entrada: 4812 sin leer',
        'Todo está bajo control',
        'Lunes a las 9:01',
        'Mi primera noche cubriendo el turno',
        'La receta decía a fuego lento',
      ],
    },
  },
  {
    id: 'snail-race',
    description: {
      en: 'A snail approaching the finish flag',
      es: 'Un caracol se acerca a la meta',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#bfe8a8" />
        <path d="M0 230 h400" stroke={ink} strokeWidth={4} />
        <rect x="330" y="120" width="8" height="110" fill={ink} />
        <path d="M338 120 h40 v30 h-40" fill="#fff" stroke={ink} strokeWidth={3} />
        <ellipse cx="120" cy="215" rx="60" ry="14" fill="#9e8ab4" stroke={ink} strokeWidth={4} />
        <circle cx="120" cy="180" r="34" fill="#d98f5b" stroke={ink} strokeWidth={4} />
        <path d="M120 180 m-18 0 a18 18 0 1 0 18 -18" fill="none" stroke={ink} strokeWidth={3} />
        <path d="M170 210 l14 -30 M180 210 l20 -26" stroke={ink} strokeWidth={4} />
        <circle cx="184" cy="178" r="5" fill={ink} />
        <path d="M30 200 h30 M20 215 h30" stroke={ink} strokeWidth={3} strokeDasharray="6 6" />
      </>
    ),
    captions: {
      en: [
        'My download at 99%',
        'Me running late but confident',
        'The queue at the post office',
        'My motivation on a Sunday',
        'My parcel is out for delivery',
        'Me heading to a 7 am class',
      ],
      es: [
        'Mi descarga al 99 %',
        'Yo llegando tarde pero seguro',
        'La cola de correos',
        'Mi motivación un domingo',
        'Mi paquete ya está en reparto',
        'Yo camino de clase a las siete',
      ],
    },
  },
  {
    id: 'cat-screen',
    description: {
      en: 'A startled cat looks at a falling graph',
      es: 'Un gato sorprendido ante una gráfica que cae',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#2b2d42" />
        <rect
          x="70"
          y="40"
          width="260"
          height="160"
          rx="10"
          fill="#8ecae6"
          stroke={ink}
          strokeWidth={5}
        />
        <path
          d="M100 160 l40 -50 l30 30 l40 -60 l50 80"
          stroke="#e63946"
          strokeWidth={6}
          fill="none"
        />
        <ellipse cx="200" cy="270" rx="70" ry="40" fill="#f4a261" stroke={ink} strokeWidth={4} />
        <path
          d="M150 245 l-6 -40 l26 22 M250 245 l6 -40 l-26 22"
          fill="#f4a261"
          stroke={ink}
          strokeWidth={4}
        />
        {face(200, 262, 'shock')}
      </>
    ),
    captions: {
      en: [
        'When you check your bank app after the weekend',
        'The stock I bought yesterday',
        'Me reading my own code from last year',
        'When the group chat has 200 new messages',
        'My savings after a trip to the vet',
        'The market for empty boxes just crashed',
      ],
      es: [
        'Cuando miras el banco después del finde',
        'Las acciones que compré ayer',
        'Yo leyendo mi código del año pasado',
        'Cuando el grupo tiene 200 mensajes nuevos',
        'Mis ahorros tras ir al veterinario',
        'Se hunde el mercado de cajas vacías',
      ],
    },
  },
  {
    id: 'robot-plant',
    description: { en: 'A robot tends to a tiny plant', es: 'Un robot cuida una planta diminuta' },
    art: (
      <>
        <rect width="400" height="300" fill="#d7f0ff" />
        <rect
          x="110"
          y="90"
          width="110"
          height="130"
          rx="14"
          fill="#b0bec5"
          stroke={ink}
          strokeWidth={4}
        />
        <rect
          x="125"
          y="40"
          width="80"
          height="60"
          rx="10"
          fill="#cfd8dc"
          stroke={ink}
          strokeWidth={4}
        />
        <circle cx="150" cy="70" r="7" fill="#00e5ff" stroke={ink} strokeWidth={2} />
        <circle cx="180" cy="70" r="7" fill="#00e5ff" stroke={ink} strokeWidth={2} />
        <path d="M220 140 h50 v-20" stroke={ink} strokeWidth={6} fill="none" />
        <path d="M262 90 l10 30 l10 -30 z" fill="#5c6bc0" stroke={ink} strokeWidth={3} />
        <rect x="270" y="210" width="50" height="40" fill="#bc6c25" stroke={ink} strokeWidth={4} />
        <path d="M295 210 q-15 -30 0 -50 q15 20 0 50" fill="#52b788" stroke={ink} strokeWidth={3} />
      </>
    ),
    captions: {
      en: [
        'Day 1 of being a responsible adult',
        'The AI trying to understand feelings',
        'Me watering the plant I already watered',
        'New hobby: day two',
        'New intern / Head of agriculture',
        'Have you tried turning it toward the sun?',
      ],
      es: [
        'Día 1 siendo un adulto responsable',
        'La IA intentando entender los sentimientos',
        'Yo regando la planta que ya regué',
        'Nuevo hobby: día dos',
        'Becario nuevo / Director de agricultura',
        '¿Has probado a ponerla al sol?',
      ],
    },
  },
  {
    id: 'ghost-doorbell',
    description: {
      en: 'A smiling ghost at a doorbell',
      es: 'Un fantasma sonriente junto a un timbre',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#3a3355" />
        <rect x="220" y="60" width="120" height="220" fill="#8d6e63" stroke={ink} strokeWidth={5} />
        <circle cx="320" cy="170" r="6" fill="#ffd166" />
        <path
          d="M90 260 v-120 a50 50 0 0 1 100 0 v120 l-16 -14 l-17 14 l-17 -14 l-17 14 l-17 -14 z"
          fill="#f8f9fa"
          stroke={ink}
          strokeWidth={4}
        />
        {face(140, 150, 'smug')}
        <rect
          x="200"
          y="140"
          width="14"
          height="22"
          rx="3"
          fill="#ffd166"
          stroke={ink}
          strokeWidth={2}
        />
      </>
    ),
    captions: {
      en: [
        'When you show up to the party nobody invited you to',
        'Me after ignoring messages for a month',
        'Delivery says “left at the door”',
        'Trick or treat? It is March',
        'My last unread email found my address',
        'I was told to come in spirit',
      ],
      es: [
        'Cuando vas a la fiesta a la que nadie te invitó',
        'Yo tras ignorar mensajes un mes',
        'El repartidor: “dejado en la puerta”',
        '¿Truco o trato? Es marzo',
        'El último correo sin leer sabe dónde vivo',
        'Dijeron que viniera en espíritu',
      ],
    },
  },
  {
    id: 'penguin-ice',
    description: {
      en: 'A penguin balances on a tiny ice floe',
      es: 'Un pingüino sobre un pequeño témpano',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#a8dadc" />
        <path d="M0 220 q100 -10 200 0 t200 0 v80 h-400z" fill="#457b9d" />
        <path d="M120 230 l60 -12 l40 12 l-30 10 z" fill="#f1faee" stroke={ink} strokeWidth={3} />
        <ellipse cx="170" cy="190" rx="22" ry="34" fill="#1d3557" stroke={ink} strokeWidth={3} />
        <ellipse cx="170" cy="198" rx="14" ry="24" fill="#f1faee" />
        <circle cx="170" cy="150" r="16" fill="#1d3557" stroke={ink} strokeWidth={3} />
        <path d="M184 150 l12 4 l-12 4" fill="#f4a261" />
        <path d="M260 120 q40 -40 80 0" stroke="#f1faee" strokeWidth={6} fill="none" />
      </>
    ),
    captions: {
      en: [
        'My personal space on the morning train',
        'Me after saying “I’ll just check one email”',
        'The last slice of pizza, alone and proud',
        'Working from home: the commute',
        'The balcony in the rental listing',
        'Finally got my own place',
      ],
      es: [
        'Mi espacio personal en el tren de la mañana',
        'Yo tras decir “solo miro un correo”',
        'La última porción de pizza, sola y orgullosa',
        'Teletrabajo: el trayecto',
        'El balcón del anuncio de alquiler',
        'Por fin vivo solo',
      ],
    },
  },
  {
    id: 'dog-chef',
    description: {
      en: 'A dog in a chef hat at the counter',
      es: 'Un perro con gorro de chef en la cocina',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#fff1e6" />
        <rect x="40" y="200" width="320" height="100" fill="#d4a373" stroke={ink} strokeWidth={4} />
        <circle cx="200" cy="140" r="56" fill="#ddb892" stroke={ink} strokeWidth={4} />
        <path
          d="M150 110 q-30 30 -10 60 M250 110 q30 30 10 60"
          fill="#7f5539"
          stroke={ink}
          strokeWidth={4}
        />
        <path d="M160 90 q40 -60 80 0 z" fill="#fff" stroke={ink} strokeWidth={4} />
        {face(200, 150, 'smug')}
        <ellipse cx="200" cy="235" rx="70" ry="18" fill="#8d99ae" stroke={ink} strokeWidth={4} />
        <path d="M160 225 q40 -30 80 0" fill="#e76f51" stroke={ink} strokeWidth={3} />
      </>
    ),
    captions: {
      en: [
        'Following the recipe exactly (I skipped six steps)',
        'Me after one cooking video',
        'Dinner is served: cereal',
        'Chef’s special: whatever was in the fridge',
        'The secret ingredient was on the floor',
        'I ate the evidence / And the garnish',
      ],
      es: [
        'Siguiendo la receta al pie de la letra (me salté seis pasos)',
        'Yo después de ver un vídeo de cocina',
        'La cena está servida: cereales',
        'Especialidad del chef: lo que había en la nevera',
        'El ingrediente secreto estaba en el suelo',
        'Me comí las pruebas / Y la guarnición',
      ],
    },
  },
  {
    id: 'moon-delivery',
    description: {
      en: 'An astronaut finds a pizza box on a tiny moon',
      es: 'Un astronauta encuentra una caja de pizza en una luna diminuta',
    },
    art: (
      <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
        <rect width="400" height="300" fill="#26234c" />
        <g fill="#fff2b0" stroke="none">
          {[
            [30, 90],
            [80, 40],
            [181, 63],
            [228, 95],
            [320, 182],
            [270, 40],
            [357, 105],
            [78, 168],
            [202, 166],
          ].map(([x, y], i) => (
            <path
              key={i}
              transform={`translate(${x} ${y})`}
              d="M0 -7L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z"
            />
          ))}
        </g>
        <circle cx="308" cy="79" r="36" fill="#fb8b77" />
        <ellipse
          cx="308"
          cy="79"
          rx="61"
          ry="10"
          transform="rotate(-22 308 79)"
          fill="none"
          stroke="#ffd99d"
          strokeWidth="7"
        />
        <ellipse cx="204" cy="332" rx="241" ry="135" fill="#c5c6e8" />
        <ellipse cx="76" cy="246" rx="32" ry="10" fill="#8589b8" />
        <ellipse cx="332" cy="259" rx="44" ry="13" fill="#8589b8" />
        <path d="M106 204v-42q0-30 32-30t32 30v42h-25l-7-22-6 22z" fill="#faf6e9" />
        <circle cx="138" cy="110" r="48" fill="#faf6e9" />
        <rect x="106" y="87" width="72" height="51" rx="23" fill="#f1ae69" />
        {face(144, 111, 'shock')}
        <path d="M115 154h46v16h-46z" fill="#58b9cb" />
        <path d="M201 211l34-36h69l-24 36z" fill="#fef0c8" />
        <path d="M201 211h79l24-36v14l-24 37h-79z" fill="#ff6954" />
        <ellipse cx="254" cy="193" rx="20" ry="10" fill="#ffc549" />
        <path d="M245 190h6m8 6h5" stroke="#d34240" />
      </g>
    ),
    captions: {
      en: [
        'Free delivery / Some restrictions apply',
        'I asked for extra space',
        'When the address says third rock',
        'Nobody tipped me for the return trip',
        'I forgot the garlic bread',
        'Thirty minutes or one light year',
      ],
      es: [
        'Envío gratis / Consulta las condiciones',
        'Pedí un poco más de espacio',
        'Cuando la dirección dice tercer planeta',
        'Ni una propina para el viaje de vuelta',
        'Se me olvidó el pan de ajo',
        'Treinta minutos o un año luz',
      ],
    },
  },
  {
    id: 'balloon-cactus',
    description: {
      en: 'A spiky cactus holds a single red balloon',
      es: 'Un cactus lleno de espinas sujeta un globo rojo',
    },
    art: (
      <g stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <rect width="400" height="300" fill="#ffe5aa" />
        <circle cx="63" cy="83" r="33" fill="#ffbb65" stroke="none" />
        <path d="M0 204q89-54 205 0t195-15v111H0Z" fill="#eab272" stroke="none" />
        <path
          d="M125 204V94a26 26 0 0152 0v55q25 0 25-22a13 13 0 0126 0q1 48-51 49v28z"
          fill="#70c69a"
        />
        <path
          d="M123 94l-12-9m14 43-15 2m25-56-8-12m33 6 8-12m9 40 14-7m-13 34 12-4m9 24-9-5m37 5 10 5"
          fill="none"
        />
        {face(151, 115, 'worry')}
        <path d="M104 194h92l-13 53h-66z" fill="#dc684b" />
        <path d="M100 185h100v19H100z" fill="#ff9674" />
        <path d="M215 133q28-30 48 2t31-15" fill="none" strokeWidth="3" />
        <path d="M293 118l-7 11h15z" fill="#ed4757" />
        <ellipse cx="294" cy="79" rx="36" ry="44" fill="#ed4757" />
        <path d="M272 74q0-15 13-21" fill="none" stroke="#fff1ed" strokeWidth="7" />
      </g>
    ),
    captions: {
      en: [
        'My only task at the birthday party',
        'The group asked me to hold the budget',
        'Me with a secret for five minutes',
        'This friendship has boundaries',
        'I am one sneeze away',
        'When someone hands me a newborn',
      ],
      es: [
        'Mi única tarea en el cumpleaños',
        'Me dejaron a cargo del presupuesto',
        'Yo con un secreto durante cinco minutos',
        'Esta amistad tiene límites',
        'Estoy a un estornudo del desastre',
        'Cuando me dejan al bebé en brazos',
      ],
    },
  },
  {
    id: 'rain-cloud',
    description: {
      en: 'One small rain cloud follows a duck on a sunny day',
      es: 'Una pequeña nube descarga lluvia sobre un pato en un día soleado',
    },
    art: (
      <g stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        <rect width="400" height="300" fill="#a2e3eb" />
        <circle cx="315" cy="99" r="40" fill="#ffd151" />
        {face(315, 100, 'smug')}
        <path d="M0 211q99-45 202-8t198-12v109H0Z" fill="#82c996" />
        <ellipse cx="152" cy="231" rx="113" ry="19" fill="#69b7e7" />
        <path d="M75 186q50 14 82-6q38-27 56 18q-7 44-86 27q-36-5-52-39Z" fill="#ffca45" />
        <path d="M105 196q25-4 42 7q-20 23-42-7Z" fill="#f7a83d" />
        <circle cx="185" cy="164" r="32" fill="#ffca45" />
        <path d="M211 162l27 10-28 7Z" fill="#ff854e" />
        <circle cx="192" cy="160" r="4" fill={ink} />
        <path
          d="M76 90a23 23 0 018-45a34 34 0 0163-5a25 25 0 0143 12a20 20 0 014 38Z"
          fill="#797ca4"
        />
        <path
          d="M90 105l-9 20m34-15-9 20m30-26-8 20m36-19-9 19m34-21-6 14m-82 24-10 22m39-24-9 22m24-22-6 14"
          stroke="#3676bb"
          strokeWidth="6"
        />
      </g>
    ),
    captions: {
      en: [
        'My forecast was very specific',
        'First day of my holiday',
        'Everyone else got the free trial',
        'I just washed my feathers',
        'When I hang out the laundry',
        'My personal cooling system',
      ],
      es: [
        'Mi pronóstico era muy específico',
        'Primer día de vacaciones',
        'Los demás tenían la prueba gratis',
        'Me acabo de lavar las plumas',
        'Justo cuando tiendo la ropa',
        'Mi sistema de refrigeración personal',
      ],
    },
  },
  {
    id: 'tiny-trophy',
    description: {
      en: 'A huge bear examines a tiny gold trophy',
      es: 'Un oso enorme examina un trofeo de oro diminuto',
    },
    art: (
      <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
        <rect width="400" height="300" fill="#cbb7ef" />
        <path d="M0 0h110l90 181L280 0h120L249 259h-94Z" fill="#e5d6ff" stroke="none" />
        <ellipse cx="164" cy="272" rx="119" ry="116" fill="#a76b53" />
        {[91, 235].map((x) => (
          <g key={x}>
            <circle cx={x} cy="91" r="27" fill="#a76b53" />
            <circle cx={x} cy="91" r="13" fill="#f4b99e" />
          </g>
        ))}
        <ellipse cx="163" cy="135" rx="91" ry="71" fill="#ae735a" />
        <ellipse cx="182" cy="157" rx="37" ry="30" fill="#ffdbb7" />
        <path d="M170 143q14-7 26 0l-12 11zM184 155v11" fill={ink} />
        <path d="M136 114l22 4m51 0 17-5" />
        <circle cx="151" cy="128" r="4" />
        <circle cx="216" cy="128" r="4" />
        <ellipse cx="290" cy="212" rx="60" ry="28" fill="#ae735a" />
        <path
          d="M280 151h24q0 17-9 19v9h10v6h-26v-6h10v-9q-9-2-9-19Z"
          fill="#ffcf40"
          strokeWidth="3"
        />
        <path d="M271 144l-8-9m29 4v-16m21 21 9-9" stroke="#fff" strokeWidth="6" />
      </g>
    ),
    captions: {
      en: [
        'My annual bonus arrived',
        'Three years of work / One icon',
        'The prize looked bigger online',
        'My team won the travel size',
        'I came first in a very small town',
        'When they say a little recognition',
      ],
      es: [
        'Ya llegó mi prima anual',
        'Tres años de trabajo / Un icono',
        'El premio parecía más grande en internet',
        'Ganamos la versión de viaje',
        'Quedé primero en un pueblo muy pequeño',
        'Dijeron que me darían un poco de reconocimiento',
      ],
    },
  },
  {
    id: 'egg-vacation',
    description: {
      en: 'A smiling fried egg relaxes under a beach umbrella in a frying pan',
      es: 'Un huevo frito sonríe bajo una sombrilla en una sartén',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#ffb28e" />
        <path d="M0 168H400V300H0Z" fill="#e27061" />
        <ellipse cx="176" cy="219" rx="141" ry="25" fill="#ab4546" />
        <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
          <path d="M274 162l101-38q20 3 12 22l-104 37" fill="#3e3948" />
          <ellipse cx="176" cy="183" rx="130" ry="48" fill="#505268" />
          <ellipse cx="176" cy="168" rx="130" ry="48" fill="#2a293c" />
          <path
            d="M90 173Q67 145 116 144Q139 122 173 144Q222 119 257 150Q288 181 234 182Q201 209 159 190Q104 206 90 173Z"
            fill="#fffdf3"
          />
          <circle cx="153" cy="154" r="36" fill="#ffcf33" />
          <path d="M212 167L244 77" fill="none" strokeLinecap="round" />
          <path d="M170 81Q243 19 307 122Z" fill="#fdf1da" />
        </g>
        <path
          d="M176 80Q207 56 246 63Q218 66 206 89ZM245 64Q278 80 300 117L271 108Q269 83 245 64"
          fill="#e63559"
        />
        {face(153, 154, 'smug')}
        <path
          d="M49 105q-12-11 0-23t0-22M72 101q-12-10 0-20"
          fill="none"
          stroke="#fff4e2"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    ),
    captions: {
      en: [
        'My out of office is on / So is the stove',
        'This was a much cheaper flight',
        'When the forecast says sunny side up',
        'The hotel said heated pool',
        'Five more minutes on this side',
        'I packed sunscreen and forgot the spatula',
        'My first day away from the fridge',
        'The travel agent works for the chef',
      ],
      es: [
        'Activé el modo vacaciones / Y el fuego también',
        'Ahora entiendo el precio del vuelo',
        'Hoy dan sol y una pizca de sal',
        'El hotel prometía piscina climatizada',
        'Cinco minutos más por este lado',
        'Traje crema solar y olvidé la espátula',
        'Mi primer día fuera de la nevera',
        'La agencia de viajes trabaja para el chef',
      ],
    },
  },
  {
    id: 'printer-snack',
    description: {
      en: 'A grinning printer is chewing the corner of a signed page',
      es: 'Una impresora sonriente se está comiendo una hoja firmada',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#a0e3db" />
        <path d="M0 190H400V300H0Z" fill="#387b90" />
        <ellipse cx="201" cy="221" rx="145" ry="23" fill="#215066" />
        <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
          <rect x="114" y="46" width="172" height="88" rx="9" fill="#626580" />
          <path d="M136 99V34H263V102Z" fill="#f8f6e8" />
          <rect x="70" y="89" width="260" height="129" rx="22" fill="#8d8bab" />
          <rect x="70" y="82" width="260" height="99" rx="19" fill="#eee7fe" />
          <path d="M104 146H295L275 191H124Z" fill="#36283f" />
          <path
            d="M106 146L128 162L145 146L166 163L184 146L207 163L226 146L248 163L268 146L280 158L295 146"
            fill="white"
            strokeWidth="3"
          />
          <path
            d="M145 174L237 167L259 186L252 195L272 201L268 213L286 215L298 233L169 248Z"
            fill="#fffaf0"
          />
          <circle cx="295" cy="110" r="9" fill="#3bc586" />
        </g>
        <path
          d="M165 126L182 116L165 108M235 126L218 116L235 108M168 194L218 190M174 207L225 202M199 229Q224 196 218 222T240 217L263 219"
          stroke={ink}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M308 193L326 203L303 213ZM326 224L338 217L343 231Z" fill="#fffaf0" />
      </>
    ),
    captions: {
      en: [
        'I only eat original copies',
        'The dog has an alibi this time',
        'Print two / One for the machine',
        'It waited until I signed',
        'My resignation was not accepted',
        'The warranty tasted like vanilla',
        'When the recipe says feed the printer',
        'I found the missing clause',
      ],
      es: [
        'Solo como documentos originales',
        'Esta vez el perro tiene coartada',
        'Imprime dos / Una para la máquina',
        'Esperó a que firmara',
        'No me han aceptado la dimisión',
        'La garantía sabía a vainilla',
        'Cuando el manual dice alimentar la impresora',
        'Ya encontré la cláusula que faltaba',
      ],
    },
  },
  {
    id: 'turtle-express',
    description: {
      en: 'A wide-eyed turtle crosses the sky with a rocket strapped to its shell',
      es: 'Una tortuga con los ojos muy abiertos cruza el cielo con un cohete en el caparazón',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#84c9f8" />
        <path
          d="M0 69q25-42 64-11q40-27 56 14h33v13H0ZM221 249q14-46 60-26q43-43 76 8q18-17 43-6v35H221Z"
          fill="#f1fbff"
        />
        <g transform="rotate(-13 200 150)" stroke={ink} strokeWidth="5" strokeLinejoin="round">
          <path d="M134 121L10 132L51 111L14 95L131 85Z" fill="#ff753c" />
          <path d="M128 113L64 110L120 95Z" fill="#ffea6e" stroke="none" />
          <path
            d="M169 183Q123 233 112 202L133 173M222 193Q259 230 269 200L245 170"
            fill="#8ce994"
          />
          <path d="M138 157Q108 199 207 204Q278 201 298 170L304 153L241 156Z" fill="#bded84" />
          <path d="M110 174Q119 113 184 112Q243 111 264 174Z" fill="#289377" />
          <path d="M150 174L166 146L207 146L222 174M166 146L161 122M207 146L217 122" fill="none" />
          <path d="M118 79H233Q276 98 233 119H118Z" fill="#fff1d2" />
          <path d="M118 79L146 64V132L118 119ZM231 78Q275 98 231 119Z" fill="#ef4460" />
          <rect x="173" y="77" width="17" height="99" rx="6" fill="#ffb240" />
          <circle cx="303" cy="140" r="38" fill="#8ce994" />
          {face(310, 142, 'shock')}
        </g>
        <path
          d="M22 208L86 191M51 231L96 219"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </>
    ),
    captions: {
      en: [
        'I said I could make it by five',
        'The hare filed a complaint',
        'My first week on the express route',
        'When the deadline moves to yesterday',
        'I was looking for the seat warmer',
        'Slow and steady / Terms have changed',
        'My commute after skipping breakfast',
        'I would like to unsubscribe from turbo',
      ],
      es: [
        'Dije que llegaba a las cinco',
        'La liebre ha puesto una reclamación',
        'Mi primera semana en la ruta exprés',
        'Cuando adelantan la entrega a ayer',
        'Solo buscaba la calefacción del asiento',
        'Sin prisa pero sin pausa / Cambiaron las reglas',
        'De camino al trabajo sin desayunar',
        'Quiero darme de baja del turbo',
      ],
    },
  },
  {
    id: 'octopus-orchestra',
    description: {
      en: 'An octopus plays several percussion instruments while looking anxiously at sheet music',
      es: 'Un pulpo toca varios instrumentos de percusión mientras mira la partitura con preocupación',
    },
    art: (
      <>
        <rect width="400" height="300" fill="#54457b" />
        <path d="M0 0H120L78 205L0 225ZM400 0H280L322 205L400 225Z" fill="#af3462" />
        <path d="M150 0H250L368 243H32Z" fill="#ffdfad" opacity=".23" />
        <ellipse cx="203" cy="239" rx="178" ry="29" fill="#322347" />
        <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M70 128V232M340 135V230M96 115L65 67M298 128L315 67"
            stroke="#f8cd7b"
            strokeWidth="8"
          />
          <ellipse cx="65" cy="133" rx="42" ry="9" fill="#ffcb44" />
          <ellipse cx="339" cy="140" rx="40" ry="9" fill="#ffcb44" />
          <path d="M138 149C125 61 175 51 203 51S277 71 265 149" fill="#ee7da8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const x = 95 + i * 30;
            const y = [106, 182, 214, 178, 187, 209, 176, 112][i];
            const d = `M${157 + i * 12} 144 Q${x} ${i % 7 === 0 ? 94 : 210} ${x} ${y}`;
            return (
              <g key={i}>
                <path d={d} strokeWidth="23" fill="none" />
                <path d={d} stroke="#ee7da8" strokeWidth="15" fill="none" />
              </g>
            );
          })}
          {face(201, 105, 'worry')}
          {[60, 265].map((x) => (
            <g key={x}>
              <rect x={x} y="187" width="75" height="41" rx="7" fill="#ce344f" />
              <ellipse cx={x + 37} cy="188" rx="38" ry="11" fill="#fffbe0" />
              <path d={`M${x + 4} 200l17 25 17-22 17 22 17-25`} fill="none" stroke="#fdd864" />
            </g>
          ))}
          <path d="M200 205V249M171 249H229" fill="none" strokeWidth="8" />
          <path d="M156 159L245 150L250 207L161 216Z" fill="#fff4d8" />
          <path d="M180 199V175L220 170V193" fill="none" />
          <ellipse cx="174" cy="199" rx="7" ry="5" fill={ink} />
          <ellipse cx="214" cy="193" rx="7" ry="5" fill={ink} />
        </g>
      </>
    ),
    captions: {
      en: [
        'I was told this was a duet',
        'The band budget covered one salary',
        'My other six hands are on a break',
        'I can play it / Who turns the page?',
        'When everyone else calls in sick',
        'The conductor asked for a little more arm',
        'I should have auditioned for the triangle',
        'Eight arms and I still lost the beat',
      ],
      es: [
        'Me dijeron que era un dúo',
        'El presupuesto de la banda daba para un sueldo',
        'Mis otros seis brazos están de descanso',
        'Puedo tocarla / ¿Quién pasa la página?',
        'Cuando todos los demás se ponen enfermos',
        'El director pidió un poco más de brazo',
        'Debí presentarme para tocar el triángulo',
        'Ocho brazos y sigo perdiendo el compás',
      ],
    },
  },
];
