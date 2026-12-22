import { useEffect, type RefObject } from 'react';
import { useLatest } from '../../../core/game-engine/hooks';

// A suspended page may never receive pointerup or lostpointercapture. Commit
// the last sampled value and relinquish ownership before input can resume.
export function useInterruptedDrag(
  svg: RefObject<SVGSVGElement | null>,
  owner: RefObject<number | null>,
  finish: () => void,
) {
  const latest = useLatest(finish);
  useEffect(() => {
    const stop = () => {
      const id = owner.current;
      if (id === null) return;
      latest.current();
      if (svg.current?.hasPointerCapture?.(id)) svg.current.releasePointerCapture(id);
    };
    const visibility = () => {
      if (document.hidden) stop();
    };
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [latest, owner, svg]);
}
