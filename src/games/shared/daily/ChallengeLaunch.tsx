import { useState } from 'react';
import { Link2 } from 'lucide-react';
import { count } from '../../../app/activity';
import type { Locale } from '../../../core/i18n';

interface Launch<T> {
  gameId: string;
  testId: string;
  locale: Locale;
  invite?: T;
  fresh: () => T;
  link: (deal: T) => string;
  start: (deal: T) => void;
  label: string;
  sharedLabel: string;
}

/** Reserve the same deal for the sender before the first clipboard attempt.
 * The URL is built from the validated deal alone, including a possible zero seed. */
export function ChallengeLaunch<T>({
  gameId,
  testId,
  locale,
  invite,
  fresh,
  link,
  start,
  label,
  sharedLabel,
}: Launch<T>) {
  const [picked, setPicked] = useState<T | undefined>(invite);
  const [status, setStatus] = useState<'idle' | 'pending' | 'copied' | 'manual'>('idle');
  const es = locale === 'es';
  const reserve = () => picked ?? fresh();
  async function copy() {
    const next = reserve();
    setPicked(next);
    setStatus('pending');
    count('shareClick', gameId);
    try {
      await navigator.clipboard.writeText(link(next));
      count('copy', gameId);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => start(reserve())}
          data-testid={testId}
        >
          {picked === undefined ? label : sharedLabel}
        </button>
        <button
          type="button"
          className="btn"
          aria-live="polite"
          disabled={status === 'pending'}
          onClick={() => void copy()}
          data-testid="invite-copy"
        >
          <Link2 size={16} />{' '}
          {status === 'copied'
            ? es
              ? 'Enlace copiado'
              : 'Link copied'
            : es
              ? 'Copiar invitación'
              : 'Copy invite'}
        </button>
      </div>
      {status === 'manual' && picked !== undefined && (
        <label>
          {es
            ? 'Copia este enlace para jugar la misma partida'
            : 'Copy this link to play the same challenge'}
          <input
            style={{ width: '100%', minWidth: 0 }}
            readOnly
            value={link(picked)}
            data-testid="invite-link"
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      {picked !== undefined && (
        <button
          type="button"
          className="btn btn-small"
          disabled={status === 'pending'}
          onClick={() => {
            setStatus('idle');
            setPicked(undefined);
          }}
          data-testid="invite-release"
        >
          {es ? 'Usar otra partida' : 'Use a different deal'}
        </button>
      )}
    </>
  );
}
