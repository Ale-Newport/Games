import { count } from '../app/activity';
import { useState } from 'react';
import { Copy, ImageDown, Share2 } from 'lucide-react';
import type { Locale } from '../core/i18n';

async function card(title: string, heading: string, lines: string[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#160f2e';
  c.fillRect(0, 0, 1080, 1080);
  c.fillStyle = '#ff478c';
  c.fillRect(72, 90, 120, 14);
  c.fillStyle = '#f8f6ff';
  c.font = 'bold 52px sans-serif';
  c.fillText(title, 72, 210, 936);
  c.fillStyle = '#28edff';
  c.font = 'bold 112px sans-serif';
  c.fillText(heading, 72, 400, 936);
  c.font = 'bold 46px monospace';
  lines.slice(0, 7).forEach((line, i) => {
    c.fillStyle = '#342555';
    c.fillRect(72, 435 + i * 74, 936, 68);
    c.fillStyle = '#fff';
    c.fillText(line, 96, 482 + i * 74, 888);
  });
  c.fillStyle = '#ffd23f';
  c.font = 'bold 34px monospace';
  c.fillText('ARCADE AI LAB  /  ' + location.host + location.pathname, 72, 1000, 936);
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) =>
      blob
        ? resolve(new File([blob], 'arcade-result.png', { type: 'image/png' }))
        : reject(new Error('PNG unavailable')),
    ),
  );
}

export function ShareResult({
  gameId,
  gameLink = false,
  title,
  heading,
  lines,
  url,
  locale,
}: {
  gameId: string;
  gameLink?: boolean;
  title: string;
  heading: string;
  lines: string[];
  url: string;
  locale: Locale;
}) {
  const es = locale === 'es';
  const text = [title, heading, ...lines, url].join('\n');
  const [status, setStatus] = useState<'manual' | 'copied' | null>(null);
  async function send(mode: 'copy' | 'share' | 'image') {
    setStatus(null);
    count('shareClick', gameId);
    try {
      if (mode === 'image') {
        const file = await card(title, heading, lines);
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ text, files: [file] });
          count('nativeShare', gameId);
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(file);
          a.download = file.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        }
      } else if (mode === 'share' && navigator.share) {
        await navigator.share({ text });
        count('nativeShare', gameId);
      } else {
        await navigator.clipboard.writeText(text);
        count('copy', gameId);
        setStatus('copied');
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setStatus('manual');
    }
  }
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
      {gameLink && (
        <label style={{ width: '100%' }}>
          {es ? 'Mensaje para compartir' : 'Message to share'}
          <textarea
            className="input"
            style={{ width: '100%', display: 'block', resize: 'vertical', marginTop: 6 }}
            readOnly
            rows={Math.min(7, lines.length + 4)}
            onFocus={(event) => event.currentTarget.select()}
            value={text}
          />
        </label>
      )}
      {typeof navigator.share === 'function' && (
        <button type="button" className="btn btn-primary" onClick={() => void send('share')}>
          <Share2 size={16} />
          {es ? 'Compartir' : 'Share'}
        </button>
      )}
      <button type="button" className="btn" onClick={() => void send('copy')}>
        <Copy size={16} />
        {status === 'copied'
          ? es
            ? 'Copiado'
            : 'Copied'
          : gameLink
            ? es
              ? 'Copiar'
              : 'Copy'
            : es
              ? 'Copiar reto'
              : 'Copy challenge'}
      </button>
      <button type="button" className="btn" onClick={() => void send('image')}>
        <ImageDown size={16} />
        {es ? 'Imagen' : 'Image'}
      </button>
      <span role="status" className={status === 'manual' ? undefined : 'visually-hidden'}>
        {status === 'manual' &&
          (es ? 'Selecciona y copia el mensaje.' : 'Select and copy the message.')}
        {status === 'copied' && (es ? 'Mensaje copiado' : 'Message copied')}
      </span>
      {!gameLink && status === 'manual' && (
        <textarea
          style={{ width: '100%' }}
          aria-label={es ? 'Resultado' : 'Result'}
          readOnly
          rows={6}
          onFocus={(e) => e.target.select()}
          value={text}
        />
      )}
    </div>
  );
}
