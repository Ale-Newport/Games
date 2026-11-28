import type { GameProps } from '../../core/game-engine/types';
import { RiseTable } from './RiseTable';

export function Game({ services }: GameProps) {
  return <RiseTable services={services} />;
}
