import { useState } from 'react';
import { Link2 } from 'lucide-react';
import { count } from '../../../app/activity';
import { gameLink } from '../../../app/router';
import { randomSeed } from '../../../core/game-engine/random';
import type { GameServices } from '../../../core/game-engine/types';
import type { ArcadeOption } from './types';

type Choices = readonly Pick<ArcadeOption, 'id' | 'initial' | 'values'>[];
type Params = Readonly<Record<string, string>>;
const supported = new Set([
  'syllable-bomb',
  'higher-lower',
  'doodle-recognizer',
  'when-and-where',
  'disc-soccer',
  'stack-duel',
  'snake-arena',
  'cell-arena',
  'blocky-arena-fps',
  'painted-night-ride',
]);
export function readDeal(params: Params) {
  const n = Number(params.deal);
  return Number.isInteger(n) && n > 0 && n <= 0xffffffff ? n : null;
}
export function readOptions(choices: Choices, params: Params): Record<string, string> {
  return Object.fromEntries(
    choices.map((o) => {
      const value = params.arena === '1' && readDeal(params) ? params['opt_' + o.id] : undefined;
      return [o.id, value && o.values.includes(value) ? value : o.initial];
    }),
  );
}
export function challengeParams(choices: Choices, opts: Params, seed: number) {
  const params: Record<string, string> = { arena: '1', deal: String(seed) };
  for (const o of choices) {
    const v = opts[o.id];
    params['opt_' + o.id] = v && o.values.includes(v) ? v : o.initial;
  }
  return params;
}
/** The sender's next start and rematches use the same seed until released.
 * Resuming a save is independent of the challenge. */
export function useChallenge(id: string, services: GameServices, choices: Choices) {
  const [fixed, setFixed] = useState(() => readDeal(services.launchParams));
  const [copied, setCopied] = useState('');
  const es = services.locale === 'es';
  const seedFor = () => fixed ?? (randomSeed() >>> 0 || 1);
  const invite = (opts: Params, result?: { seed: number; score: string }) => {
    if (!supported.has(id)) return null;
    const link = (seed: number) =>
      (result ? result.score + '\n' : '') + gameLink(id, challengeParams(choices, opts, seed));
    const copy = async () => {
      const seed = result?.seed ?? seedFor();
      if (!result) setFixed(seed);
      const url = link(seed);
      count('shareClick', id);
      try {
        await navigator.clipboard.writeText(url);
        count('copy', id);
        setCopied(url);
      } catch {
        window.prompt(es ? 'Copia el enlace' : 'Copy challenge link', url);
      }
    };
    return (
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <button
          type="button"
          className="btn"
          aria-live="polite"
          data-testid="arena-copy"
          onClick={() => void copy()}
        >
          <Link2 size={16} />{' '}
          {(result || fixed) && copied === link(result?.seed ?? fixed!)
            ? es
              ? 'Enlace copiado'
              : 'Link copied'
            : es
              ? 'Copiar reto'
              : 'Copy challenge'}
        </button>
        {!result && fixed && (
          <p data-testid="arena-deal">
            {es ? 'Reto' : 'Challenge'} #{fixed} ·{' '}
            {es
              ? 'Pulsa empezar para jugar con la misma configuración inicial.'
              : 'Press Start to play the same setup.'}{' '}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFixed(null);
                setCopied('');
              }}
            >
              {es ? 'Aleatorio' : 'Randomize'}
            </button>
          </p>
        )}
      </div>
    );
  };
  return { seedFor, invite, fixed };
}
