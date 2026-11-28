import type { GameProps } from '../../core/game-engine/types';
import { RailTable } from './RailTable';

export function Game({ services }: GameProps) {
  return <RailTable services={services} />;
}
