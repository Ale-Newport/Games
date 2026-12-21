import { useState } from 'react';
import { Copy } from 'lucide-react';
import { copyResult } from '../../../app/copy-result';

// Only aggregate counts can cross the copy boundary. No names, chats, drawings or prompts.
type Result =
  | { id: 'draw-telephone'; chains: number; steps: number }
  | { id: 'caption-battle' | 'sketch-guess'; scores: number[] }
  | { id: 'syllable-bomb'; words: number; players: number }
  | { id: 'code-words'; winner: 'red' | 'blue'; revealed: number };
export function summary(result: Result, es: boolean) {
  switch (result.id) {
    case 'draw-telephone':
      return es
        ? `${result.chains} cadenas · ${result.steps} pasos`
        : `${result.chains} chains · ${result.steps} steps`;
    case 'syllable-bomb':
      return es
        ? `${result.players} jugadores · ${result.words} palabras`
        : `${result.players} players · ${result.words} words`;
    case 'code-words':
      return es
        ? `Gana el equipo ${result.winner === 'red' ? 'rojo' : 'azul'} · ${result.revealed}/25`
        : `${result.winner === 'red' ? 'Red' : 'Blue'} wins · ${result.revealed}/25`;
    default:
      return (
        (es ? 'Marcador' : 'Scores') + ' · ' + [...result.scores].sort((a, b) => b - a).join(' / ')
      );
  }
}
export function Recap({
  result,
  title,
  locale,
}: {
  result: Result;
  title: string;
  locale: string;
}) {
  const [copied, setCopied] = useState(false);
  const es = locale === 'es';
  return (
    <button
      type="button"
      className="btn"
      data-testid="party-copy"
      aria-live="polite"
      onClick={() =>
        void copyResult(result.id, title + '\n' + summary(result, es)).then(
          () => setCopied(true),
          () => setCopied(false),
        )
      }
    >
      <Copy size={16} />
      {copied
        ? es
          ? 'Copiado'
          : 'Copied'
        : es
          ? 'Copiar resultado anónimo'
          : 'Copy anonymous result'}
    </button>
  );
}
