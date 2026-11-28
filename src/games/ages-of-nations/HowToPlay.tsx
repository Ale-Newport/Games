import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Terminar las quince rondas (tres eras de cinco) con más cultura que nadie. La cultura
          llega de teatros, templos mejorados, maravillas, líderes, bonanzas y sucesos.
        </p>
        <h3>Tu turno</h3>
        <ul>
          <li>
            Tienes acciones <strong>civiles</strong> (4 al empezar) y <strong>militares</strong>{' '}
            (2); el gobierno decide cuántas.
          </li>
          <li>
            <strong>Tomar una carta</strong> de la fila cuesta 1, 2 o 3 acciones civiles según su
            sitio. Tecnologías y gobiernos cuestan además ciencia. Las tecnologías desbloquean el
            nivel 2 o 3 de un edificio; las maravillas se construyen después fase a fase con
            mineral; el líder da algo cada turno; las bonanzas se cobran al momento.
          </li>
          <li>
            <strong>Crecer</strong> (1 civil + comida) añade un trabajador libre.{' '}
            <strong>Construir</strong> (1 civil, o 1 militar para cuarteles, + mineral) pone un
            trabajador libre en un edificio; <strong>mejorar</strong> paga la diferencia.
            Laboratorios, templos y teatros tienen un límite por tipo según el gobierno.
          </li>
          <li>
            Al <strong>terminar el turno</strong> produces, comes 1 de comida por cada 3
            trabajadores (el hambre cuesta 2 de cultura por comida que falte) y, con más de 8
            trabajadores, cada uno de más pide 1 de felicidad: lo que falte se pierde en cultura.
          </li>
        </ul>
        <h3>Rondas, sucesos y eras</h3>
        <p>
          Tras cada ronda llega un suceso de la era: castiga a los más débiles en fuerza o
          felicidad, premia a los mejores o afecta a todos. Las dos cartas de la izquierda se
          descartan, la fila se desliza y se rellena con cartas de la era en curso.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Finish the fifteen rounds (three ages of five) with the most culture. Culture comes from
        theaters, upgraded temples, wonders, leaders, boons and events.
      </p>
      <h3>Your turn</h3>
      <ul>
        <li>
          You have <strong>civil</strong> actions (4 at the start) and <strong>military</strong>{' '}
          actions (2); your government sets how many.
        </li>
        <li>
          <strong>Taking a card</strong> from the row costs 1, 2 or 3 civil actions by its slot.
          Technologies and governments also cost science. Technologies unlock level 2 or 3 of a
          building; wonders are then built stage by stage with ore; a leader gives something every
          turn; boons pay at once.
        </li>
        <li>
          <strong>Grow</strong> (1 civil + food) adds an idle worker. <strong>Build</strong> (1
          civil, or 1 military for barracks, + ore) puts an idle worker in a building;{' '}
          <strong>upgrading</strong> pays the difference. Labs, temples and theaters are limited per
          kind by your government.
        </li>
        <li>
          When you <strong>end your turn</strong> you produce, eat 1 food per 3 workers (hunger
          costs 2 culture per missing food) and, beyond 8 workers, each extra worker needs 1
          happiness: whatever is missing is lost as culture.
        </li>
      </ul>
      <h3>Rounds, events and ages</h3>
      <p>
        After each round an event of the age strikes: it punishes the weakest in strength or
        happiness, rewards the leaders, or touches everyone. The two leftmost cards leave, the row
        slides and refills from the current age.
      </p>
    </>
  );
}
