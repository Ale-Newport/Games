import type { GameProps } from '../../core/game-engine/types';
import { Theatre } from './Theatre';

export function Game({ services }: GameProps) {
  return <Theatre services={services} />;
}
