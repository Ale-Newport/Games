import type { GameProps } from '../../core/game-engine/types';
import { StellarTable } from './StellarTable';

export function Game({ services }: GameProps) {
  return <StellarTable services={services} />;
}
