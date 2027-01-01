import { Ban, Check, Circle, Diamond, Square, Triangle } from 'lucide-react';
import { cn } from 'cn';
import type { RoomView } from '../../shared/protocol';
import { findPlayer, plural } from '../../lib/room';
import Avatar from './Avatar';
import PlayerChip from './PlayerChip';

/** Shape as well as color, so that "blue diamond" can be called out across the room. */
const TILES = [
  { Icon: Triangle, color: 'bg-[#c42b2b]' },
  { Icon: Diamond, color: 'bg-[#1b62b0]' },
  { Icon: Circle, color: 'bg-[#8f5400]' },
  { Icon: Square, color: 'bg-[#1f7534]' },
];

/** The right answer turns green, whichever color it had. */
const RIGHT = 'bg-[#1f7534]';

interface AnswerTilesProps {
  room: RoomView;
  /** Leave out on the TV, which only shows the choices. */
  onPick?: (choice: number) => void;
  className?: string;
}

/** The four choices. Once the question is over: which was right, and who picked what. */
export const AnswerTiles = ({ room, onPick, className }: AnswerTilesProps) => {
  const { quiz, you } = room;
  if (!quiz) return null;
  const isOver = quiz.answer !== null;
  const isHinting = room.phase === 'hint';
  const hasShared = room.players.some(p => p.id === you?.id && p.done);
  // Everyone taps a tile to share, so that nobody's phone looks different from across the table.
  const picked = !onPick || !you ? null : isHinting ? you.hint : you.choice;
  const isLocked = isHinting ? hasShared : picked !== null;
  return (
    <ul className={cn('grid w-full grid-cols-2 gap-3', className)}>
      {quiz.choices.map((choice, index) => {
        const { Icon, color } = TILES[index];
        const isFaded = isOver ? index !== quiz.answer : picked !== null && index !== picked;
        const voters = (quiz.picks ?? []).filter(p => p.choice === index).flatMap(p => findPlayer(room, p.playerId) ?? []);
        const doubters = isOver ? [] : (quiz.hints ?? []).filter(h => h.choice === index).flatMap(h => findPlayer(room, h.playerId) ?? []);
        const PickedIcon = isHinting ? Ban : Check;
        const content = (
          <>
            <span className="flex min-w-0 items-center gap-[0.6em]">
              <Icon className="size-[1.2em] shrink-0 fill-current" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{choice}</span>
              {(isOver ? index === quiz.answer : index === picked) && <PickedIcon className="absolute top-2 right-2 size-[1.2em]" strokeWidth={isHinting ? 3 : 4} aria-label={isOver ? 'Right answer' : isHinting ? 'Your hint rules this out' : 'Your answer'} />}
            </span>
            {doubters.length > 0 && (
              <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8em] leading-tight font-medium">
                <Ban className="size-[1.2em] shrink-0" strokeWidth={3} aria-label="Ruled out by" />
                {doubters.map(player => (
                  <span key={player.id} className="inline-flex max-w-full items-center gap-1">
                    <Avatar player={{ ...player, alive: true }} className="size-[1.3em]" />
                    <span className="truncate">{player.name}</span>
                  </span>
                ))}
              </span>
            )}
            {voters.length > 0 && (
              <span className={cn('mt-2 flex flex-wrap gap-1.5 text-foreground', room.players.length > 6 && 'text-base')}>
                {voters.map(voter => <PlayerChip key={voter.id} player={voter} className="animate-pop bg-background" />)}
              </span>
            )}
          </>
        );
        const style = cn('relative flex h-full w-full flex-col justify-center rounded-xl px-3 py-2.5 text-left font-bold text-white transition-opacity', !isOver && 'min-h-16', isOver ? RIGHT : color);
        return (
          <li key={choice}>
            {onPick && !isOver ? (
              <button
                type="button"
                disabled={isLocked || (isHinting && picked !== null && index !== picked)}
                aria-pressed={index === picked}
                onClick={() => onPick(index)}
                className={cn(style, 'outline-none focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98]', isFaded && 'opacity-35')}
              >
                {content}
              </button>
            ) : (
              // Only the color fades, so that it's still clear who picked what.
              <div className={cn(style, isFaded && 'bg-card text-muted-foreground')}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

/** Who ruled out the right answer, this time or over the whole quiz. */
export const BadHints = ({ room, className }: { room: RoomView; className?: string }) => {
  const { quiz } = room;
  if (!quiz) return null;
  const isTotal = quiz.answer === null;
  const counts = isTotal
    ? [...quiz.badHints].sort((a, b) => b.count - a.count)
    : (quiz.hints ?? []).filter(h => h.choice === quiz.answer).map(h => ({ playerId: h.playerId, count: 1 }));
  const guilty = counts.filter(c => c.count > 0).flatMap(c => {
    const player = findPlayer(room, c.playerId);
    return player ? { player, count: c.count } : [];
  });
  return (
    <p className={cn('flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5', className)}>
      <span className="font-bold">{guilty.length > 0 ? 'Wrong hints:' : 'No wrong hints'}{!isTotal && guilty.length === 0 && ' this time'}</span>
      {guilty.map(({ player, count }) => (
        <span key={player.id} className="inline-flex min-w-0 items-center gap-1 text-base">
          <PlayerChip player={player} />
          {isTotal && <strong className="tabular-nums text-imposter">×{count}</strong>}
        </span>
      ))}
    </p>
  );
};

/** Civilians against imposters, so far. */
export const QuizScore = ({ room, className }: { room: RoomView; className?: string }) => {
  if (!room.quiz) return null;
  const { civilians, imposters } = room.quiz.score;
  return (
    <span role="img" className={cn('flex items-center justify-center gap-[0.6em] font-bold', className)} aria-label={`Civilians ${plural(civilians, 'point')}, imposters ${plural(imposters, 'point')}`}>
      <span>Civilians</span>
      <span className="text-[1.8em] leading-none font-extrabold tabular-nums">
        <span className="text-highlight">{civilians}</span>
        <span className="mx-[0.25em] text-muted-foreground">–</span>
        <span className="text-imposter">{imposters}</span>
      </span>
      <span>Imposters</span>
    </span>
  );
};
