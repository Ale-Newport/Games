import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Adivinar dónde y cuándo transcurre cada escena callejera: cinco rondas, hasta 10 000
          puntos cada una.
        </p>
        <h3>Cómo se juega</h3>
        <ul>
          <li>
            El modo clásico mezcla cinco escenas. En Vuelta al mundo, empieza por la primera etapa y
            elige Siguiente etapa al terminar cada partida para recorrer las 100 escenas sin
            repetir.
          </li>
          <li>
            Con el mapa enfocado, usa las flechas para mover la marca, Mayús para dar saltos más
            grandes e Inicio para volver al centro.
          </li>
          <li>Arrastra la escena (o usa las flechas) para mirar a tu alrededor en 360°.</li>
          <li>
            Pistas: la arquitectura, los monumentos lejanos, el paisaje y el clima, la escritura de
            los rótulos, una bandera, y la época de coches, farolas, ropa y antenas.
          </li>
          <li>
            Haz clic en el mapa para poner tu marca (acerca con + o la rueda y arrastra para
            moverte) y elige el año entre 1850 y 2025.
          </li>
          <li>
            Hasta 5000 puntos por el lugar (bajan con la distancia) y 5000 por el año (bajan con los
            años de diferencia).
          </li>
          <li>
            Con reloj, al acabarse el tiempo cuenta lo que hayas puesto (sin marca, el lugar puntúa
            0).
          </li>
        </ul>
        <p>
          Las seis ciudades nuevas usan coordenadas redondeadas de{' '}
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
            GeoNames
          </a>{' '}
          (
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
          ). Las calles son ilustraciones originales.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Guess where and when each street scene takes place: five rounds, up to 10,000 points each.
      </p>
      <h3>How to play</h3>
      <ul>
        <li>
          Classic deals five random scenes. In World Tour, start with the first leg and choose Next
          leg after each game to visit all 100 scenes without repeats.
        </li>
        <li>
          Focus the map and use the arrow keys to move your pin. Hold Shift for larger steps. Home
          returns to the centre.
        </li>
        <li>Drag the scene (or use the arrow keys) to look around in 360°.</li>
        <li>
          Clues: the architecture, distant landmarks, terrain and climate, the script on the signs,
          a flag, and the era of the cars, lamps, clothes and roof antennas.
        </li>
        <li>
          Click the map to drop your pin (zoom with + or the wheel, drag to pan) and pick the year
          between 1850 and 2025.
        </li>
        <li>
          Up to 5,000 points for the place (falling with distance) and 5,000 for the year (falling
          with the years off).
        </li>
        <li>
          With a clock, when time runs out whatever you set counts (no pin scores 0 for the place).
        </li>
      </ul>
      <p>
        The six new cities use rounded coordinates from{' '}
        <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
          GeoNames
        </a>{' '}
        (
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        ). The street illustrations are original.
      </p>
    </>
  );
}
