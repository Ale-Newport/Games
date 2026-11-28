import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Tener más puntos tras tres eras. Puntúan las guerras, las monedas (1 por cada 3), la
          maravilla, los edificios cívicos, el comercio, los gremios y la ciencia.
        </p>
        <h3>Cada elección</h3>
        <ul>
          <li>
            Todos eligen en secreto una carta de su mano y la <strong>construyen</strong>, la usan
            para alzar la siguiente <strong>fase de su maravilla</strong> o la{' '}
            <strong>venden</strong> por 3 monedas. Después se revela todo y las manos pasan (a la
            izquierda en las eras I y III, a la derecha en la II). La séptima carta se descarta.
          </li>
          <li>
            Los costes se pagan con lo que produce tu ciudad (su recurso propio y tus cartas de
            materias primas y artesanía). Lo que falte se compra a tus vecinos por 2 monedas la
            unidad (1 con un puesto comercial o un bazar). El juego busca el pago más barato.
          </li>
          <li>
            Algunas cartas son gratis si ya tienes la carta que las precede (se indica en la carta).
            No puedes construir dos cartas iguales.
          </li>
        </ul>
        <h3>Guerras y ciencia</h3>
        <p>
          Al final de cada era comparas tu fuerza con la de cada vecino: ganar da 1, 3 o 5 puntos
          según la era, perder resta 1. La ciencia da el cuadrado de cada símbolo (estrellas,
          letras, engranajes) más 7 por cada juego de los tres.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Have the most points after three ages. Wars, coins (1 per 3), your wonder, civic buildings,
        trade, guilds and science all score.
      </p>
      <h3>Each pick</h3>
      <ul>
        <li>
          Everyone secretly picks a card from their hand and <strong>builds</strong> it, uses it to
          raise the next <strong>stage of their wonder</strong>, or <strong>sells</strong> it for 3
          coins. Then everything is revealed and the hands pass on (left in ages I and III, right in
          age II). The seventh card is discarded.
        </li>
        <li>
          Costs are paid with what your city makes (its own resource and your raw-goods and craft
          cards). Whatever is missing is bought from your neighbours for 2 coins a unit (1 with a
          trading post or the bazaar). The game finds the cheapest way to pay.
        </li>
        <li>
          Some cards are free if you already have the card before them (shown on the card). You
          cannot build two identical cards.
        </li>
      </ul>
      <h3>Wars and science</h3>
      <p>
        At the end of each age you compare strength with each neighbour: a win scores 1, 3 or 5 by
        age, a loss costs 1. Science scores the square of each symbol (stars, letters, gears) plus 7
        for each set of all three.
      </p>
    </>
  );
}
