import { useEffect, useState } from 'react';
import { localDay } from './calendar';

// Refresh menus at local midnight and catch up when a suspended page returns.
export function useLocalDay() {
  const [now, setNow] = useState(() => localDay());
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      const current = new Date();
      setNow(localDay(current));
      const midnight = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1);
      timer = window.setTimeout(refresh, Math.max(1, midnight.getTime() - current.getTime()));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return now;
}
