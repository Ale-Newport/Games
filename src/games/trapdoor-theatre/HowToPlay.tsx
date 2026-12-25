import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Toca la campana de cada escena. Hay doce actos de nueve escenas; cada escena abre la
          siguiente.
        </p>
        <h3>Cómo se juega</h3>
        <ul>
          <li>Tock corre y salta; cuanto más mantengas el salto, más alto llega.</li>
          <li>
            El tramoyista prepara trampas que saltan cuando cruzas una línea, saltas, esperas o
            tocas algo. Nada depende del azar: si haces lo mismo, ocurre lo mismo.
          </li>
          <li>
            Romperse no cuesta nada más que el intento. No hay vidas. Queda una pluma donde te
            rompiste.
          </li>
          <li>
            El teatro miente, pero deja señales: el decorado suelto tiene bisagras de latón, el
            pintado no tiene clavos, las agujas pintadas no brillan y solo una campana de verdad
            tiene badajo.
          </li>
          <li>
            Los focos queman siempre; los sacos solo hacen daño al caer; los aros dan la vuelta a la
            gravedad; las sombras y los reflejos te repiten con retraso.
          </li>
          <li>
            Las escenas 3, 6 y 9 de cada acto esconden una entrada dorada: cógela y toca la campana
            en el mismo intento.
          </li>
          <li>
            Hay una pista en todas las escenas. Tras ocho roturas puedes saltarte la escena, si tú
            quieres, y volver más tarde.
          </li>
          <li>
            Puntos por escena: 1000 menos 25 por rotura (mínimo 100), hasta 200 por rapidez y 500
            por la entrada.
          </li>
        </ul>
        <h3>Controles</h3>
        <p>
          <kbd>←</kbd>/<kbd>→</kbd> o <kbd>A</kbd>/<kbd>D</kbd> corren · <kbd>Espacio</kbd>,{' '}
          <kbd>↑</kbd> o <kbd>W</kbd> saltan · <kbd>R</kbd> repite · <kbd>P</kbd> pausa ·{' '}
          <kbd>H</kbd> pista · o los botones táctiles.
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Ring the bell of every scene. There are twelve acts of nine scenes; each scene opens the
        next.
      </p>
      <h3>How to play</h3>
      <ul>
        <li>Tock runs and jumps; the longer you hold jump, the higher it goes.</li>
        <li>
          The stagehand sets tricks that go off when you cross a line, jump, wait or touch
          something. Nothing is random: do the same and the same happens.
        </li>
        <li>
          Breaking costs nothing but the attempt. There are no lives. A feather stays where you
          broke.
        </li>
        <li>
          The theatre lies, but it leaves signs: loose scenery has brass hinges, painted scenery has
          no nails, painted needles do not glint, and only a real bell has a clapper.
        </li>
        <li>
          Lamps always burn; sandbags hurt only while falling; hoops turn gravity over; shadows and
          reflections repeat you a moment later.
        </li>
        <li>
          Scenes 3, 6 and 9 of each act hide a golden ticket: pick it up and ring the bell in the
          same attempt.
        </li>
        <li>
          Every scene has a hint. After eight breakages you may skip the scene, if you choose to,
          and come back later.
        </li>
        <li>
          Points per scene: 1000 less 25 for each breakage (never below 100), up to 200 for speed
          and 500 for the ticket.
        </li>
      </ul>
      <h3>Controls</h3>
      <p>
        <kbd>←</kbd>/<kbd>→</kbd> or <kbd>A</kbd>/<kbd>D</kbd> run · <kbd>Space</kbd>, <kbd>↑</kbd>{' '}
        or <kbd>W</kbd> jumps · <kbd>R</kbd> again · <kbd>P</kbd> pause · <kbd>H</kbd> hint · or the
        touch buttons.
      </p>
    </>
  );
}
