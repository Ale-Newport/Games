import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Sumar más puntos con tus rutas (1, 2, 4, 7, 10 o 15 según su longitud), tus billetes
          completados (restan si no los completas) y la línea continua más larga (+10).
        </p>
        <h3>Tu turno: una de tres cosas</h3>
        <ul>
          <li>
            <strong>Robar dos cartas</strong>, de las cinco visibles o del mazo. Coger un comodín
            visible cuenta como las dos, y no se puede coger como segunda carta.
          </li>
          <li>
            <strong>Reclamar una ruta</strong>: paga tantas cartas de su color como trenes tenga
            (las rutas grises, de cualquier color único); los comodines sustituyen a cualquiera. En
            las rutas dobles, con 2 o 3 jugadores solo se usa una.
          </li>
          <li>
            <strong>Robar billetes</strong>: mira tres y quédate al menos uno (al empezar, al menos
            dos).
          </li>
        </ul>
        <h3>Final</h3>
        <p>
          Cuando a alguien le quedan dos trenes o menos, todos (también él) juegan un último turno.
          Pulsa una ruta del mapa para ver lo que cuesta y reclamarla.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Score most with your routes (1, 2, 4, 7, 10 or 15 by length), your completed tickets (they
        cost you if not completed) and the longest continuous line (+10).
      </p>
      <h3>Your turn: one of three things</h3>
      <ul>
        <li>
          <strong>Draw two cards</strong>, from the five face up or the deck. Taking a face-up wild
          counts as both, and one cannot be taken as the second card.
        </li>
        <li>
          <strong>Claim a route</strong>: pay as many cards of its colour as it has trains (grey
          routes take any single colour); wilds stand in for any. With 2 or 3 players only one half
          of a double route can be used.
        </li>
        <li>
          <strong>Draw tickets</strong>: look at three and keep at least one (at the start, at least
          two).
        </li>
      </ul>
      <h3>The end</h3>
      <p>
        When someone has two trains or fewer, everyone (them included) plays one last turn. Click a
        route on the map to see its cost and claim it.
      </p>
    </>
  );
}
