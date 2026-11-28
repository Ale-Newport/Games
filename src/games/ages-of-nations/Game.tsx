import type { GameProps } from '../../core/game-engine/types';
import { AgesTable } from './AgesTable';

export function Game({ services }: GameProps) {
  return <AgesTable services={services} />;
}
