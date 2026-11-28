import type { Locale } from '../../core/i18n';

export function Rules({ locale }: { locale: Locale }) {
  if (locale === 'es') {
    return (
      <>
        <h3>Objetivo</h3>
        <p>
          Tener más puntos tras ocho rondas: los de tus sectores, los de las naves enemigas que
          destruyas y las batallas que ganes, y los de tus tecnologías.
        </p>
        <h3>Cada ronda</h3>
        <ul>
          <li>
            Por turnos, cada imperio hace una acción hasta que todos pasan:{' '}
            <strong>explorar</strong> un sector vecino (si no hay naves antiguas, lo reclamas),{' '}
            <strong>influir</strong> en un sector libre cercano, <strong>investigar</strong>{' '}
            (ciencia), <strong>reformar</strong> un plano de nave (una pieza en un hueco),{' '}
            <strong>construir</strong> una nave en un sector tuyo (materiales) o{' '}
            <strong>mover</strong> una nave.
          </li>
          <li>
            Cada acción y cada sector que controlas usan un disco de influencia; los discos fuera de
            su pista cuestan mantenimiento en créditos al final de la ronda. Si no puedes pagar,
            abandonas sectores.
          </li>
          <li>
            Al final de la ronda hay batalla donde coinciden naves rivales o naves antiguas y el
            guardián del núcleo: por orden de iniciativa cada nave tira un dado por cañón; con 6
            (sumando la puntería y restando el escudo del blanco) acierta. Después cobras lo que
            producen tus sectores.
          </li>
        </ul>
      </>
    );
  }
  return (
    <>
      <h3>Goal</h3>
      <p>
        Have the most points after eight rounds: those of your sectors, of the enemy ships you
        destroy and the battles you win, and of your technologies.
      </p>
      <h3>Each round</h3>
      <ul>
        <li>
          In turn, each empire takes one action until everyone has passed: <strong>explore</strong>{' '}
          a neighbouring sector (claiming it when no ancients guard it), <strong>influence</strong>{' '}
          a free sector nearby, <strong>research</strong> (science), <strong>upgrade</strong> a ship
          blueprint (a part into a slot), <strong>build</strong> a ship at a sector you hold
          (materials) or <strong>move</strong> a ship.
        </li>
        <li>
          Every action and every sector held uses an influence disc; discs off their track cost
          upkeep in credits at the end of the round. If you cannot pay, you give up sectors.
        </li>
        <li>
          At the end of the round, battles break out wherever rival ships, ancients or the
          core&apos;s guardian meet: in initiative order every ship rolls a die per cannon and hits
          on 6 (adding its aim, less the target&apos;s shield). Then your sectors&apos; production
          comes in.
        </li>
      </ul>
    </>
  );
}
