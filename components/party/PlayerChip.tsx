import { cn } from 'cn';
import type { PlayerView } from '../../shared/protocol';
import Avatar from './Avatar';

const PlayerChip = ({ player, className }: { player: PlayerView; className?: string }) => (
  <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary py-0.5 pr-3 pl-1 font-medium', className)}>
    <Avatar player={{ ...player, alive: true }} className="size-7" />
    <span className="truncate">{player.name}</span>
  </span>
);

export default PlayerChip;
