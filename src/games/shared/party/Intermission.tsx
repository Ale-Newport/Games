import { gameHidden, onGameVisibilityChange } from '../../../core/input/game-visibility';
import { useEffect, useState } from 'react';
import { EyeOff, Play } from 'lucide-react';

/** Hide the private turn when passing the phone or leaving the tab. A deliberate
 * resume is required. Move absolute deadlines by the actual time paused. */
export function useIntermission(
  active: boolean,
  locale: string,
  shift?: (elapsed: number) => void,
) {
  const [since, setSince] = useState<number | null>(null);
  const es = locale === 'es';
  const hide = () => setSince((old) => old ?? Date.now());
  useEffect(() => {
    if (!active) return;
    const onVisibility = () => {
      if (gameHidden()) hide();
    };
    const unsubscribeVisibility = onGameVisibilityChange(onVisibility);
    window.addEventListener('pagehide', hide);
    return () => {
      unsubscribeVisibility();
      window.removeEventListener('pagehide', hide);
    };
  }, [active]);
  const paused = active && since !== null;
  return {
    paused,
    control: active && (
      <button type="button" className="btn" onClick={hide} data-testid="turn-hide">
        <EyeOff size={16} /> {es ? 'Pausar y ocultar' : 'Pause and hide'}
      </button>
    ),
    cover: paused ? (
      <section style={{ textAlign: 'center', padding: '3rem 1rem' }} data-testid="turn-private">
        <h2>{es ? 'Partida en pausa' : 'Game paused'}</h2>
        <p>{es ? 'Vuelve cuando tengas el dispositivo.' : 'Resume when you have the device.'}</p>
        <button
          type="button"
          className="btn btn-primary"
          autoFocus={!gameHidden()}
          data-testid="turn-resume"
          onClick={() => {
            shift?.(Math.max(0, Date.now() - since));
            setSince(null);
          }}
        >
          <Play size={16} />
          {es ? 'Continuar' : 'Resume'}
        </button>
      </section>
    ) : null,
  };
}
