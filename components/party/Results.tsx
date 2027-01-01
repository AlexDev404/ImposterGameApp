import { cn } from 'cn';
import type { RoomView } from '../../shared/protocol';
import { REASONS, findPlayer } from '../../lib/room';
import { Badge } from '@/components/ui/badge';
import Avatar from './Avatar';

/** Free-for-all: what everyone earned this round, above their running total. */
export const RoundScores = ({ room }: { room: RoomView }) => {
  if (room.verdict?.mode !== 'solo') return null;
  const points = new Map(room.verdict.entries.map(entry => [entry.playerId, entry]));
  const ranked = room.players.filter(p => points.has(p.id)).sort((a, b) => b.score - a.score);

  return (
    <ol className={cn('grid w-full grid-cols-1 gap-2', ranked.length > 5 && 'lg:grid-cols-2')}>
      {ranked.map(player => {
        const entry = points.get(player.id)!;
        return (
          <li
            key={player.id}
            className={cn(
              'flex items-center gap-3 rounded-xl border-2 border-transparent bg-card px-3 py-2',
              ranked.length > 8 && 'lg:py-0.5',
              player.id === room.you?.id && 'border-highlight',
            )}
          >
            <Avatar player={player} className="size-9" />
            <div className="min-w-0 grow text-left">
              <p className="truncate text-lg leading-tight font-bold">{player.name}</p>
              <p className="flex flex-wrap gap-1">
                {entry.reasons.map(({ reason, points }) => (
                  <Badge key={reason} variant="secondary">{REASONS[reason]} +{points}</Badge>
                ))}
                {entry.reasons.length === 0 && <span className="text-sm text-muted-foreground">No points this round</span>}
              </p>
            </div>
            <span className="text-3xl font-extrabold text-highlight tabular-nums">{player.score}</span>
          </li>
        );
      })}
    </ol>
  );
};

/** Free-for-all: final places. */
export const Standings = ({ room }: { room: RoomView }) => {
  const standings = room.final?.standings ?? [];
  return (
    <ol className={cn('grid w-full grid-cols-1 gap-2', standings.length > 6 && 'lg:grid-flow-col lg:grid-rows-6')}>
      {standings.map(({ playerId, score, place }) => {
        const player = findPlayer(room, playerId);
        return player && (
          <li
            key={playerId}
            className={cn(
              'flex items-center gap-3 rounded-xl border-2 border-transparent bg-card px-4 py-1.5',
              place === 1 && 'border-highlight bg-secondary',
            )}
          >
            <span className="w-6 text-xl font-extrabold text-muted-foreground tabular-nums">{place}</span>
            <Avatar player={player} className="size-8" />
            <span className="min-w-0 grow truncate text-left text-lg font-bold">{player.name}</span>
            <span className="text-2xl font-extrabold text-highlight tabular-nums">{score}</span>
          </li>
        );
      })}
    </ol>
  );
};
