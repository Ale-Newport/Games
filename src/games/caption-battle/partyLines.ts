import { Rng } from '../../core/game-engine/random';
import { round, sceneOf, setCaption, type BattleState } from './engine';

// Local tables have a longer rotation. Keep the training action indices and
// their original distractors in ai-adapter unchanged.
const extra: Record<string, readonly (readonly [string, string])[]> = {
  'two-buttons': [
    ['The lift only goes to yesterday or Monday', 'Este ascensor solo va a ayer o al lunes'],
    [
      'One sends the email / The other replies to everyone',
      'Uno envía el correo / El otro responde a todos',
    ],
    ['I really miss light switches', 'Echo de menos los interruptores de antes'],
    ['Somebody put the labels on the bottom', 'Alguien pegó las etiquetas por debajo'],
    ['Dad said to press the blue one', 'Papá dijo que pulsara el azul'],
    [
      'Left is my right / Whose left did they mean?',
      'A mi izquierda / ¿O a la izquierda de la máquina?',
    ],
  ],
  'calm-fire': [
    ['My smoke alarm is finally in tune', 'Por fin he afinado la alarma de incendios'],
    ['At last the heating works', 'Por fin funciona la calefacción'],
    ['So this is the warm welcome', 'Así que esta era la cálida bienvenida'],
    ['The candles cost more than the cake', 'Las velas costaron más que la tarta'],
    ['I think the pepper was optional', 'Creo que la guindilla era opcional'],
    ['I can still hear the hold music', 'Todavía oigo la música de espera'],
  ],
  'snail-race': [
    ['The finish line used to be over there', 'Antes la meta estaba allí'],
    ['Grandma went home to get a faster camera', 'La abuela fue a buscar una cámara más rápida'],
    ['Photo finish / Oil painting start', 'Final de foto / Salida al óleo'],
    ['I signed up for the short walk', 'Yo me apunté al paseo corto'],
    ['The crowd is now on its third generation', 'Ya va por la tercera generación de aficionados'],
    ['Saving my sprint for the ride home', 'Me guardo el esprint para la vuelta a casa'],
  ],
  'cat-screen': [
    ['My approval rating since the new kitten arrived', 'Mi popularidad desde que llegó el gatito'],
    ['I put all nine lives into this', 'Me he jugado las siete vidas'],
    ['Can we turn the monitor upside down?', '¿Y si ponemos la pantalla boca abajo?'],
    ['That was the laser pointer budget', 'Ese era el presupuesto para el puntero láser'],
    ['The red dot is getting away', 'Se me escapa el punto rojo'],
    ['I only walked on the keyboard once', 'Solo pasé una vez por el teclado'],
  ],
  'robot-plant': [
    ['I gave it my window seat', 'Le he cedido mi sitio junto a la ventana'],
    ['Day four / Still no charging port', 'Día cuatro / Sigo sin encontrar el cargador'],
    ['Please grow up to be a solar panel', 'De mayor podrías ser un panel solar'],
    [
      'My first friend who also runs on sunlight',
      'Mi primer amigo que también funciona con luz solar',
    ],
    ['We take turns making oxygen and beeping', 'Nos turnamos para hacer oxígeno y pitidos'],
    ['I read the manual to it every night', 'Todas las noches le leo el manual'],
  ],
  'ghost-doorbell': [
    [
      'I could walk through / But I was raised properly',
      'Podría atravesar la puerta / Pero tengo modales',
    ],
    ['I left my keys in my other life', 'Me dejé las llaves en mi otra vida'],
    ['The camera says nobody is here', 'La cámara dice que no hay nadie'],
    ['I still get parcels at this address', 'Me siguen llegando paquetes a esta dirección'],
    ['I booked the midnight viewing', 'Tengo cita para ver el piso a medianoche'],
    ['I came to collect my security deposit', 'Vengo a recuperar la fianza'],
  ],
  'penguin-ice': [
    ['My entire floor plan fits in this photo', 'Aquí se ve el plano entero de mi piso'],
    ['The sea view is getting closer', 'Cada vez tengo el mar más cerca'],
    ['My roommate is due back any minute', 'Mi compañero de piso está a punto de volver'],
    ['I was promised a private island', 'Me prometieron una isla privada'],
    ['I had to leave the fridge on shore', 'Tuve que dejar la nevera en la costa'],
    [
      'Nobody told me the ferry was standing room only',
      'Nadie avisó de que en el ferry se viaja de pie',
    ],
  ],
  'dog-chef': [
    ['The chef recommends whatever you drop', 'El chef recomienda lo que se te caiga'],
    ['Every course comes with a walk', 'Cada plato incluye un paseo'],
    [
      'Table six would like to know who is a good boy',
      'La mesa seis pregunta quién es un buen chico',
    ],
    ['I buried the starters somewhere safe', 'Enterré los entrantes en un sitio seguro'],
    ['I reduced the sauce / By licking it', 'He reducido la salsa / A lametazos'],
    ['Please stop throwing the breadsticks', 'Por favor, dejad de lanzarme los palitos de pan'],
  ],
  'moon-delivery': [
    ['The helmet has no pizza slot', 'El casco no tiene ranura para la pizza'],
    ['The receipt is longer than the mission plan', 'El recibo es más largo que el plan de vuelo'],
    ['Half an hour late / By Earth time', 'Media hora de retraso / En horario terrestre'],
    ['I forgot to order a way home', 'Se me olvidó pedir el viaje de vuelta'],
    ['The slices keep drifting apart', 'Las porciones se alejan unas de otras'],
    ['They still spelled my name wrong', 'Hasta aquí han escrito mal mi nombre'],
  ],
  'balloon-cactus': [
    ['We met at a very quiet party', 'Nos conocimos en una fiesta muy tranquila'],
    ['I promised the kids I would keep it safe', 'Les prometí a los niños que lo cuidaría'],
    ['The wind has a terrible sense of humour', 'El viento tiene muy mala idea'],
    ['Our first dance is going to be tricky', 'El primer baile va a ser complicado'],
    ['Holding my breath / Both of us are', 'Aguanto la respiración / Los dos la aguantamos'],
    ['I should have asked for the gift receipt', 'Debí pedir el tique de regalo'],
  ],
  'rain-cloud': [
    ['I paid for the portable shower', 'Pagué por la ducha portátil'],
    ['Today I learned what local weather means', 'Hoy aprendí qué es un chubasco local'],
    ['I took one day off from the pond', 'Un día que me tomo libre en el estanque'],
    ['I can hear my neighbours watering their lawns', 'Oigo a los vecinos regando el césped'],
    ['At least the footprints wash away', 'Al menos se borran las huellas'],
    ['My shadow picked up a second job', 'Mi sombra se ha buscado un segundo empleo'],
  ],
  'tiny-trophy': [
    ['The prize money is inside', 'El premio en metálico está dentro'],
    ['The cheering was life size', 'Los aplausos sí eran de tamaño natural'],
    ['First place in miniature golf', 'Primer premio de minigolf'],
    ['My name goes on the box instead', 'Tendrán que grabar mi nombre en la caja'],
    ['I built a whole shelf for this', 'Le hice una estantería entera'],
    [
      'The handshake lasted longer than the engraving',
      'El apretón de manos duró más que el grabado',
    ],
  ],
  'egg-vacation': [
    ['Does this count as a business trip?', '¿Esto cuenta como viaje de trabajo?'],
    ['Checkout is when the toast pops up', 'Hay que dejar la habitación cuando salte la tostada'],
    [
      'I miss the carton / We used to go everywhere together',
      'Echo de menos la huevera / Íbamos juntos a todas partes',
    ],
    ['My towel is starting to sizzle', 'La toalla empieza a chisporrotear'],
  ],
  'printer-snack': [
    ['Please remove the staples first', 'Por favor, quita primero las grapas'],
    ['I like my salad with a little ink', 'Me gusta la ensalada con un toque de tinta'],
    ['Your homework has a nice crunch', 'Tus deberes están muy crujientes'],
    ['Finally a decent lunch break', 'Por fin una pausa para comer en condiciones'],
  ],
  'turtle-express': [
    ['Nobody told the passengers inside my shell', 'Nadie avisó a los pasajeros del caparazón'],
    ['I wanted to feel the wind in my shell', 'Quería sentir el viento en el caparazón'],
    ['The brakes arrive in a separate package', 'Los frenos llegan en otro paquete'],
    ['I think I just passed next Thursday', 'Creo que acabo de adelantar al jueves que viene'],
  ],
  'octopus-orchestra': [
    ['I have four different songs stuck in my head', 'Tengo cuatro canciones pegadas a la vez'],
    ['The tickets said eight soloists', 'En la entrada ponía ocho solistas'],
    ['I need someone to scratch my nose', 'Necesito que alguien me rasque la nariz'],
    ['The sheet music is for a flute', 'La partitura es para flauta'],
  ],
};

export function partyLines(scene: string, lang: BattleState['lang']) {
  return [
    ...sceneOf(scene).captions[lang],
    ...(extra[scene] ?? []).map((pair) => pair[lang === 'es' ? 1 : 0]),
  ];
}

// Just the remaining indices, one queue per language and illustration.
// Do not retain player names, captions, votes or results across games.
export type LineQueues = Map<string, number[]>;

export function seatBots(s: BattleState, queues: LineQueues): BattleState {
  if (s.phase !== 'caption') return s;
  const r = round(s);
  const key = s.lang + '/' + r.scene;
  const bank = partyLines(r.scene, s.lang);
  const rng = Rng.from(s.rng);
  const used = new Set(r.captions);
  let left = queues.get(key) ?? [];
  let next = s;
  s.players.forEach((p, i) => {
    if (!p.bot || r.captions[i] !== null) return;
    if (!left.length) {
      // At a cycle boundary, put lines already on this ballot at the back.
      const order = rng.shuffle(bank.map((_, j) => j));
      left = order.sort((a, b) => Number(used.has(bank[a]!)) - Number(used.has(bank[b]!)));
    }
    const line = bank[left.shift()!]!;
    used.add(line);
    next = setCaption(next, i, line);
  });
  if (next !== s) queues.set(key, left);
  return next;
}
