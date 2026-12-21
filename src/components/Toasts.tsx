import { Trophy } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { usePlatform } from '../app/platform';
import styles from './Toasts.module.css';

export function Toasts() {
  const { toasts } = usePlatform();
  const items = useSyncExternalStore(toasts.subscribe, toasts.get);
  const toast = items[0];
  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast && (
        <button
          key={toast.id}
          type="button"
          className={styles.toast}
          data-notice=""
          data-testid="notice"
          onClick={() => toasts.dismiss(toast.id)}
        >
          <span className={styles.icon} aria-hidden="true">
            <Trophy size={20} />
          </span>
          <span className={styles.copy}>
            <span className={styles.title}>{toast.title}</span>
            <span className={styles.body}>{toast.body}</span>
          </span>
          {items.length > 1 && <span className={styles.more}>+{items.length - 1}</span>}
        </button>
      )}
    </div>
  );
}
