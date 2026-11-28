import type { GameProps } from '../../core/game-engine/types';
import { LeagueTable } from './LeagueTable';

export function Game({ services }: GameProps) {
  return <LeagueTable services={services} />;
}
