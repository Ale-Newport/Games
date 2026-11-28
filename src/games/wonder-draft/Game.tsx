import type { GameProps } from '../../core/game-engine/types';
import { WonderTable } from './WonderTable';

export function Game({ services }: GameProps) {
  return <WonderTable services={services} />;
}
