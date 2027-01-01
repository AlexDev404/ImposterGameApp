import { useEffect, useState } from 'react';
import { cn } from 'cn';
import type { RoomView, VoteTarget } from '../../shared/protocol';
import { findPlayer, fitName, voteRows } from '../../lib/room';
import Avatar from './Avatar';
import PlayerChip from './PlayerChip';

const VOTE_MS = 700;

/** Counts up to `total`, one step at a time. */
const useCountUp = (total: number): number => {
  const [count, setCount] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? total : 0);
  useEffect(() => {
    if (count >= total) return;
    const timer = setTimeout(() => setCount(count + 1), VOTE_MS);
    return () => clearTimeout(timer);
  }, [count, total]);
  return count;
};

const LABELS = { skip: 'Skipped', none: "Didn't vote" };

/** Who voted for whom. Votes land one by one, so the room finds out together. */
const VoteBoard = ({ room }: { room: RoomView }) => {
  const votes = room.votes ?? [];
  const shown = useCountUp(votes.length);
  const counted = new Set(votes.slice(0, shown).map(v => v.voterId));
  const isComplete = shown >= votes.length;

  const rows = voteRows(room);
  const isPlayer = (target: VoteTarget) => target !== null && target !== 'skip';
  const most = Math.max(0, ...rows.filter(r => isPlayer(r.target)).map(r => r.voters.length));

  return (
    <ul className={cn('grid w-full grid-cols-1 gap-2', rows.length > 5 && 'lg:grid-cols-2')}>
      {rows.map(({ target, voters }) => {
        const accused = isPlayer(target) ? findPlayer(room, target) : undefined;
        const landed = voters.filter(v => counted.has(v.id));
        const isTop = isComplete && accused && voters.length === most;
        return (
          <li
            key={target ?? 'none'}
            className={cn(
              'flex items-center gap-3 rounded-xl border-2 border-transparent bg-card px-3 py-2 transition-colors duration-500',
              isTop && 'border-highlight bg-secondary',
            )}
          >
            <div className="flex min-w-0 grow flex-col gap-x-3 gap-y-1.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-2 sm:w-[10.5rem] sm:shrink-0">
                {accused && <Avatar player={{ ...accused, alive: true }} className="size-9" />}
                <span className={cn('truncate font-bold', fitName(accused?.name ?? '', 'text-lg', 'text-base', 'text-base tracking-tight'), !accused && 'font-medium text-muted-foreground')}>
                  {accused?.name ?? LABELS[target === 'skip' ? 'skip' : 'none']}
                </span>
              </div>
              <div className="flex min-h-8 min-w-0 flex-wrap items-center gap-1.5">
                {landed.map(voter => <PlayerChip key={voter.id} player={voter} className="animate-pop" />)}
              </div>
            </div>
            <span className={cn('text-3xl font-extrabold tabular-nums', isTop ? 'text-highlight' : 'text-muted-foreground')}>
              {landed.length}
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default VoteBoard;
