import type { GameProps } from '../../core/game-engine/types';
import { ReefTable } from './ReefTable';

export function Game({ services }: GameProps) {
  return <ReefTable services={services} />;
}
