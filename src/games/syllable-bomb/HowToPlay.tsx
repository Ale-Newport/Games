import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>Ser el último jugador con vidas.</p>
        <p>
          Por turnos pueden jugar de 2 a 8 personas. Pasa el dispositivo al jugador indicado. La
          mecha se pausa durante el relevo y continúa con el tiempo restante al pulsar «Empezar
          turno».
        </p>
        <p>
          Escoge inglés o español en la sala. En español puedes omitir tildes y diéresis. La Ñ
          cuenta como una letra distinta y no es obligatoria para el bonus. «Árbol» y «arbol»
          cuentan como la misma palabra.
        </p>
        <h3>Reglas</h3>
        <ul>
          <li>
            Quien tiene la bomba debe escribir una palabra (3 letras o más) que contenga las letras
            de la bomba y que nadie haya usado en la partida.
          </li>
          <li>
            Con una palabra válida, la bomba pasa al siguiente con letras nuevas. La mecha (oculta,
            de 10 a 30 s) sigue ardiendo entre pases.
          </li>
          <li>
            Si estalla en tus manos, pierdes una vida (empiezas con 2, máximo 3) y empieza una bomba
            nueva con el siguiente.
          </li>
          <li>
            Usa en tus palabras todas las letras extra (todas menos K, Ñ, W, X, Y, Z) para ganar una
            vida.
          </li>
        </ul>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>Be the last player with lives left.</p>
      <p>
        Pass and play supports 2–8 people. Hand the device to the indicated player. The fuse pauses
        during the handoff and resumes with its remaining time when they press Ready.
      </p>
      <p>
        Choose English or Spanish in the lobby. In Spanish accents and the diaeresis are optional. Ñ
        is separate from N and is not required for the bonus. “Árbol” and “arbol” count as the same
        word.
      </p>
      <h3>Rules</h3>
      <ul>
        <li>
          Whoever holds the bomb must type a word (3+ letters) containing the letters on it that
          nobody has used this game.
        </li>
        <li>
          A valid word passes the bomb on with new letters. The fuse (hidden, 10–30 s) keeps burning
          across passes.
        </li>
        <li>
          If it explodes in your hands you lose a life (you start with 2, at most 3) and a new bomb
          starts with the next player.
        </li>
        <li>Use every bonus letter (all but K, W, X, Y, Z) in your words to win a life.</li>
      </ul>
    </>
  );
}
