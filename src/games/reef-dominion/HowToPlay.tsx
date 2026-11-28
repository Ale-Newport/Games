import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Llegar antes que nadie a 30 puntos (o tener más tras 20 rondas). Cada facción juega con
          reglas distintas sobre los mismos doce arrecifes.
        </p>
        <h3>Común a todos</h3>
        <ul>
          <li>
            Domina un arrecife quien tiene más guerreros y edificios en él (la Corte gana los
            empates en los que participa). Mover guerreros a un arrecife vecino exige dominar el de
            origen o el de destino.
          </li>
          <li>
            Combatir: se tiran dos dados de 0 a 3; el atacante causa el mayor y el defensor el menor
            (la Alianza, al defender, causa el mayor), cada uno como mucho tantos daños como
            guerreros tiene allí. Un defensor sin guerreros sufre un daño más. Destruir un edificio
            o una simpatía da 1 punto.
          </li>
          <li>
            Quien entra en un arrecife con simpatía o la destruye debe dar a la Alianza una carta
            del palo de ese arrecife.
          </li>
        </ul>
        <h3>El Banco</h3>
        <p>
          Cada turno sus granjas dan algas y tiene 3 acciones: mover, combatir, construir (granja,
          forja o criadero en un arrecife que domina; cuesta algas y da puntos), reclutar (un
          guerrero en cada criadero, una vez) o sobreexplotar (descarta una carta del palo de una
          granja: +1 alga). Descartar una carta de marea da una acción más.
        </p>
        <h3>La Corte de las Mareas</h3>
        <p>
          Añade una o dos cartas a su decreto (reclutar, mover, combatir, construir) y debe
          cumplirlo entero, cada carta en un arrecife de su palo. Si no puede, cae en el caos:
          pierde un punto por carta y el decreto se vacía (salvo sus dos visires). Cada noche puntúa
          por sus nidos.
        </p>
        <h3>La Alianza a la Deriva</h3>
        <p>
          Al amanecer extiende simpatía (paga simpatizantes del palo; da puntos) o se alza en
          revuelta donde hay simpatía (2 simpatizantes: elimina a los enemigos y pone una base). De
          día pasa cartas a simpatizantes o forma oficiales. De noche cada oficial da una operación:
          mover, combatir, reclutar en una base u organizar.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Be first to 30 points (or have the most after 20 rounds). Each faction plays by different
        rules on the same twelve reefs.
      </p>
      <h3>For everyone</h3>
      <ul>
        <li>
          A reef is ruled by whoever has most warriors and buildings there (the Court wins ties it
          is part of). Moving warriors to a neighbouring reef needs you to rule where they leave or
          where they arrive.
        </li>
        <li>
          Battle: roll two dice from 0 to 3; the attacker deals the higher and the defender the
          lower (the Alliance, defending, deals the higher), each at most as many hits as it has
          warriors there. A defender with no warriors takes one more. Destroying a building or a
          sympathy token scores 1.
        </li>
        <li>
          Whoever walks into a sympathetic reef or destroys sympathy must give the Alliance a card
          of that reef's suit.
        </li>
      </ul>
      <h3>The Shoal</h3>
      <p>
        Each turn its farms give kelp and it has 3 actions: move, battle, build (a farm, forge or
        nursery on a reef it rules; costs kelp, scores points), recruit (a warrior at every nursery,
        once) or overwork (discard a card of a farm's suit: +1 kelp). Discarding a tide card gives
        one more action.
      </p>
      <h3>The Tide Court</h3>
      <p>
        It adds one or two cards to its decree (recruit, move, battle, build) and must carry it all
        out, each card on a reef of its suit. If it cannot, it falls into turmoil: it loses a point
        per card and the decree is cleared (but for its two viziers). Each evening it scores for its
        roosts.
      </p>
      <h3>The Drift Alliance</h3>
      <p>
        At dawn it spreads sympathy (paying supporters of the suit; scores points) or revolts where
        it has sympathy (2 supporters: removes the enemies there and places a base). By day it turns
        cards into supporters or trains officers. At night every officer gives an operation: move,
        battle, recruit at a base or organize.
      </p>
    </>
  );
}
