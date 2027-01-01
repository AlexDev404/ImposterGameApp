import { Check, Circle, Diamond, Square, Triangle } from 'lucide-react';
import { cn } from 'cn';
import type { RoomView } from '../../shared/protocol';
import { findPlayer, plural } from '../../lib/room';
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
  const picked = onPick ? you?.choice ?? null : null;
  const isLocked = picked !== null;
  return (
    <ul className={cn('grid w-full grid-cols-2 gap-3', className)}>
      {quiz.choices.map((choice, index) => {
        const { Icon, color } = TILES[index];
        const isFaded = isOver ? index !== quiz.answer : isLocked && index !== picked;
        const voters = (quiz.picks ?? []).filter(p => p.choice === index).flatMap(p => findPlayer(room, p.playerId) ?? []);
        const content = (
          <>
            <span className="flex min-w-0 items-center gap-[0.6em]">
              <Icon className="size-[1.2em] shrink-0 fill-current" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{choice}</span>
              {(isOver ? index === quiz.answer : index === picked) && <Check className="absolute top-2 right-2 size-[1.2em]" strokeWidth={4} aria-label={isOver ? 'Right answer' : 'Your answer'} />}
            </span>
            {voters.length > 0 && (
              <span className={cn('mt-2 flex flex-wrap gap-1.5 text-foreground', room.players.length > 6 && 'text-base')}>
                {voters.map(voter => <PlayerChip key={voter.id} player={voter} className="animate-pop bg-background" />)}
              </span>
            )}
          </>
        );
        const style = cn('relative flex h-full w-full flex-col justify-center rounded-xl p-3 text-left font-bold text-white transition-opacity', !isOver && 'min-h-20', isOver ? RIGHT : color);
        return (
          <li key={choice}>
            {onPick && !isOver ? (
              <button
                type="button"
                disabled={isLocked}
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
