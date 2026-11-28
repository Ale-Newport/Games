import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Tener más puntos tras diez rondas: 1 por cada punto de tamaño de tus ciudades, 1 por cada
          dos avances, 4 por maravilla, 2 por objetivo cumplido y 1 por cada 3 de cultura.
        </p>
        <h3>Tu turno: tres acciones</h3>
        <ul>
          <li>
            <strong>Aprender un avance</strong> (2 comida; las ideas y luego el oro pueden
            sustituirla). Cada avance da 1 de ánimo o de cultura; muchos permiten un edificio.
          </li>
          <li>
            <strong>Fundar una ciudad</strong> con un colono, a más de una casilla de cualquier
            ciudad.
          </li>
          <li>
            <strong>Activar una ciudad</strong>: recoger de su casilla y de tantas vecinas como su
            tamaño; construir (comida + madera + mineral; una ciudad no puede superar tu número de
            ciudades más uno); alzar una maravilla; reclutar un colono (2 comida) o un ejército
            (comida + mineral). Activarla dos veces en una ronda baja su ánimo; las ciudades
            enfadadas no se activan.
          </li>
          <li>
            <strong>Mover</strong>: tres pasos (cuatro con Caminos); cada paso mueve todos tus
            ejércitos o colonos de una casilla a otra vecina. Entrar con ejércitos en una casilla
            enemiga provoca una batalla de dados: cada 5 puntos de dados es una baja.
          </li>
          <li>
            <strong>Celebrar</strong>: gasta tanto ánimo como el tamaño de la ciudad para subir su
            estado de ánimo. Las ciudades felices recogen una casilla más.
          </li>
        </ul>
        <p>
          El oro sirve como cualquier recurso. Los objetivos se comprueban al final de cada ronda.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Have the most points after ten rounds: 1 per size point of your cities, 1 per two advances,
        4 per wonder, 2 per objective met and 1 per 3 culture.
      </p>
      <h3>Your turn: three actions</h3>
      <ul>
        <li>
          <strong>Learn an advance</strong> (2 food; ideas, then gold, may stand in). Every advance
          gives 1 mood or culture; many open a building.
        </li>
        <li>
          <strong>Found a city</strong> with a settler, more than one space away from any city.
        </li>
        <li>
          <strong>Activate a city</strong>: collect from its space and as many neighbours as its
          size; build (food + wood + ore; a city may not pass your number of cities plus one); raise
          a wonder; recruit a settler (2 food) or an army (food + ore). Activating it twice in a
          round lowers its mood; angry cities cannot be activated.
        </li>
        <li>
          <strong>Move</strong>: three steps (four with Roads); each step moves all your armies or
          settlers on a space to a neighbouring space. Armies entering an enemy space fight with
          dice: every 5 points rolled is a casualty.
        </li>
        <li>
          <strong>Celebrate</strong>: spend as much mood as the city’s size to lift its mood. Happy
          cities collect one more space.
        </li>
      </ul>
      <p>Gold counts as any resource. Objectives are checked at the end of every round.</p>
    </>
  );
}
