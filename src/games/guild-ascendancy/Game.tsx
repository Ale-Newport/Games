import type { GameProps } from '../../core/game-engine/types';
import { GuildTable } from './GuildTable';

export function Game({ services }: GameProps) {
  return <GuildTable services={services} />;
}
