import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Sumar más puntos con tus cartas: cada carta que tienes (en la mano o jugada) puntúa por su
          patrono. Hogar: 1 por cada 10 monedas de riqueza (monedas + bienes a precio de venta).
          Corona: 1 por casa fuera de ciudades de ladrillo. Cosecha: 1 por provincia con casa tuya.
          Moneda: 2 por tipo de bien de tus ciudades. Estandarte: 2 por colono. Oficio: puntos por
          casa en ciudades de su bien.
        </p>
        <h3>Tu turno: juega una carta</h3>
        <ul>
          <li>
            <strong>Constructor</strong>: mueve colonos (tantos pasos como colonos; los de tierra
            por caminos, los de mar por rutas) y construye casas en las ciudades donde están o junto
            a ellas. La casa cuesta bienes y monedas, más cuantas más casas haya ya.
          </li>
          <li>
            <strong>Alguacil</strong>: una provincia produce (cada casa da su bien) y tú te llevas
            su bonificación; la provincia queda agotada. O cobra 2 monedas por provincia agotada y
            reábrelas.
          </li>
          <li>
            <strong>Mercader</strong>: 3 monedas y compra o vende hasta dos tipos de bienes.
          </li>
          <li>
            <strong>Patricio</strong>: compra hasta 2 cartas del mercado (bienes + monedas según su
            sitio).
          </li>
          <li>
            <strong>Colono</strong>: funda colonos (grano + herramientas) en la capital o donde
            tengas casa, o toma 5 monedas + 1 por colono.
          </li>
          <li>
            <strong>Imitador</strong>: copia la última carta de un rival.{' '}
            <strong>Especialista</strong>: tus casas de su bien producen.{' '}
            <strong>Administrador</strong>: recupera las cartas jugadas.
          </li>
        </ul>
        <h3>Final</h3>
        <p>
          Cuando alguien construye su duodécima casa o el mercado se agota, gana 7 puntos y los
          demás juegan un turno más. Tu almacén guarda 12 bienes.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Score most with your cards: every card you own (in hand or played) scores for its patron.
        Hearth: 1 per 10 coins of wealth (coins + goods at their selling price). Crown: 1 per house
        outside brick cities. Harvest: 1 per province with your house. Coin: 2 per kind of good your
        cities make. Banner: 2 per colonist. Craft: points per house in cities of its good.
      </p>
      <h3>Your turn: play a card</h3>
      <ul>
        <li>
          <strong>Builder</strong>: move colonists (as many steps as you have colonists; land
          colonists along roads, sea colonists along lanes) and build houses in the cities where
          they stand or next to them. A house costs goods and coins, more the more houses are
          already there.
        </li>
        <li>
          <strong>Reeve</strong>: a province produces (every house gives its good) and you take its
          bonus; the province is spent. Or collect 2 coins per spent province and reopen them.
        </li>
        <li>
          <strong>Merchant</strong>: 3 coins, then buy or sell up to two kinds of goods.
        </li>
        <li>
          <strong>Patrician</strong>: buy up to 2 cards from the market (goods + coins for their
          slot).
        </li>
        <li>
          <strong>Settler</strong>: found colonists (grain + tools) in the capital or where you have
          a house, or take 5 coins + 1 per colonist.
        </li>
        <li>
          <strong>Mimic</strong>: copy a rival’s last card. <strong>Specialist</strong>: your houses
          of its good produce. <strong>Steward</strong>: take your played cards back.
        </li>
      </ul>
      <h3>The end</h3>
      <p>
        When someone builds a twelfth house or the market runs dry, they gain 7 points and everyone
        else plays one more turn. Your store holds 12 goods.
      </p>
    </>
  );
}
