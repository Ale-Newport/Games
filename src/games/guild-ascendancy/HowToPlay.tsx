import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Llegar a 10 puntos (la partida acaba al final de esa ronda) o tener más tras 10 rondas.
          Los puntos salen de los conflictos, de la influencia en los gremios y de algunas casillas
          y cartas.
        </p>
        <h3>Cada ronda</h3>
        <ul>
          <li>Todos roban 5 cartas. Por turnos, cada uno envía un agente o revela.</li>
          <li>
            <strong>Enviar un agente</strong> (tienes 2): juega una carta y elige una casilla libre
            con uno de sus iconos (gremio, ciudad, profundidad). Paga su coste, gana su efecto y el
            de la carta. En las casillas de gremio ganas influencia. Desde las casillas con ⚔ puedes
            mandar hasta 2 tropas de tu guarnición al conflicto, y las tropas que ganes allí van
            directas.
          </li>
          <li>
            <strong>Revelar</strong>: las cartas que te quedan dan persuasión (para comprar cartas
            del mercado o de la reserva) y espadas (que suman fuerza si tienes tropas en el
            conflicto). Después ya no juegas más esta ronda.
          </li>
          <li>
            Cuando todos han revelado se decide el conflicto: fuerza = 2 por tropa + espadas. El
            primero, segundo y tercero reciben su recompensa (los empatados, la del puesto de
            abajo). Las tropas del conflicto se pierden.
          </li>
        </ul>
        <h3>Gremios</h3>
        <p>
          Con 2 de influencia en un gremio ganas 1 punto. Quien llega primero a 4 (o supera al
          aliado) obtiene su alianza: 1 punto mientras la conserve.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Reach 10 points (the game ends at the end of that round) or have the most after 10 rounds.
        Points come from conflicts, influence with the guilds and some spaces and cards.
      </p>
      <h3>Each round</h3>
      <ul>
        <li>Everyone draws 5 cards. In turn, each sends an agent or reveals.</li>
        <li>
          <strong>Send an agent</strong> (you have 2): play a card and pick a free space with one of
          its icons (guild, city, deep). Pay its cost, gain its effect and the card&apos;s. Guild
          spaces give influence. From ⚔ spaces you may send up to 2 troops from your garrison to the
          conflict, and troops gained there go straight in.
        </li>
        <li>
          <strong>Reveal</strong>: your remaining cards give persuasion (to buy cards from the
          market or the reserve) and swords (adding strength if you have troops in the conflict).
          You are then done for the round.
        </li>
        <li>
          When everyone has revealed the conflict is decided: strength = 2 per troop + swords.
          First, second and third get their rewards (players tied take the place below). Troops in
          the conflict are lost.
        </li>
      </ul>
      <h3>Guilds</h3>
      <p>
        2 influence with a guild scores 1 point. The first to 4 (or to pass the ally) holds its
        alliance: 1 point while it lasts.
      </p>
    </>
  );
}
