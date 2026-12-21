import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Adivina cuánto costaba de verdad un objeto real en su año: consolas y videojuegos al salir
          a la venta, ordenadores, cámaras y móviles, libros, programas, aviones y cuadros o huevos
          Fabergé subastados.
        </p>
        <h3>Cómo se juega</h3>
        <ul>
          <li>Ves la foto (o una ilustración), el nombre, la descripción, el año y la moneda.</li>
          <li>Ajusta el precio con − y + (÷/×1,5), el deslizador o escribiéndolo, y fíjalo.</li>
          <li>
            Puntos: 100 × e^(−1,5 × |ln(estimación/precio)|): un 10 % de error da 87; un 25 %, 72;
            un 50 %, 54; el doble o la mitad, 35. A menos del 2 % es un acierto exacto (100).
          </li>
          <li>
            Regla <b>Sin pasarse</b>: si dices más que el precio real (más de un 0,5 %), no puntúas.
          </li>
          <li>
            Al revelar ves también el precio en dinero de hoy, calculado con la inflación del Banco
            Mundial del país de cada moneda (la Unión Europea para el euro).
          </li>
        </ul>
        <h3>Modos</h3>
        <p>
          <b>Diario</b>: seis artículos con la regla del más cercano. <b>Sin fin</b>: regla,
          dificultad y categoría a elegir.
        </p>
        <p>
          En <b>Precios de lanzamiento</b>, adivina el precio anunciado en EE. UU. para la versión
          indicada. Cada serie tiene seis productos. El enlace del resultado permite jugar la misma
          serie. Los retos de práctica no modifican tus partidas guardadas ni tus récords.
        </p>
        <h3>Datos</h3>
        <p>
          Los modos diario y sin fin usan 1.149 precios históricos de Wikidata. La primera cifra
          registrada puede estar redondeada o corresponder a otra fecha o mercado. Las series de
          lanzamiento usan anuncios de los fabricantes. Las 277 fotos de Wikimedia Commons incluyen
          su autor y licencia.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Guess what a real thing actually cost in its year: consoles and video games at launch,
        computers, cameras and phones, books, software, aircraft, and paintings or Fabergé eggs at
        auction.
      </p>
      <h3>How to play</h3>
      <ul>
        <li>You see the photo (or an illustration), name, description, year and currency.</li>
        <li>Set the price with − and + (÷/×1.5), the slider or by typing it, then lock it in.</li>
        <li>
          Points: 100 × e^(−1.5 × |ln(guess/price)|): 10 % off scores 87; 25 %, 72; 50 %, 54; double
          or half, 35. Within 2 % counts as exact (100).
        </li>
        <li>
          <b>Don’t go over</b> rule: guessing above the real price (by more than 0.5 %) scores
          nothing.
        </li>
        <li>
          The reveal also shows the price in today’s money, using the World Bank inflation of each
          currency’s country (the European Union for the euro).
        </li>
      </ul>
      <h3>Modes</h3>
      <p>
        <b>Daily</b>: six items under the closest rule. <b>Endless</b>: choose the rule, difficulty
        and category.
      </p>
      <p>
        In <b>Launch prices</b>, guess the advertised US price for the exact model shown. Each set
        has six products. Share the result to invite a friend to the same set. Practice leaves your
        saves and records alone.
      </p>
      <h3>Data</h3>
      <p>
        Daily and endless play draw on 1,149 historical Wikidata prices. The earliest recorded
        amount can be rounded or refer to a different date or market. Launch sets use manufacturer
        announcements. The 277 Wikimedia Commons photos include creator and licence details.
      </p>
    </>
  );
}
