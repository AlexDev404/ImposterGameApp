import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from 'cn';
import type { Command } from '../../shared/commands';
import type { RoomView } from '../../shared/protocol';
import { POINTS } from '../../shared/rules';
import { finalText, findPlayer, fitName, inRound, plural, verdictText } from '../../lib/room';
import Avatar from '../../components/party/Avatar';
import Countdown from '../../components/party/Countdown';
import { AnswerTiles, BadHints, QuizScore } from '../../components/party/Quiz';
import { Standings } from '../../components/party/Results';
import RoundScores from '../../components/party/RoundScores';
import VoteBoard from '../../components/party/VoteBoard';
import { Button } from '@/components/ui/button';
import RoleCard from './RoleCard';

interface PhaseProps {
  room: RoomView;
}

interface ActionPhaseProps extends PhaseProps {
  send: (command: Command) => void;
}

/** `isCompact` leaves room for the answers below on a small phone. */
const Heading = ({ title, isCompact, children }: { title: string; isCompact?: boolean; children?: ReactNode }) => (
  <div className={cn('text-center', isCompact ? 'mb-3' : 'mb-4')}>
    <h1 className={cn('font-bold text-balance [overflow-wrap:anywhere]', isCompact ? 'text-2xl leading-tight' : 'text-3xl')}>{title}</h1>
    {children && <p className={cn('mt-1 text-balance text-muted-foreground', isCompact ? 'text-base leading-snug' : 'text-lg')}>{children}</p>}
  </div>
);

const isOut = (room: RoomView) => !findPlayer(room, room.you?.id)?.alive;

export const Reveal = ({ room, send }: ActionPhaseProps) => (
  <div className="my-auto">
    <Heading title="Your secret card" />
    <RoleCard
      you={room.you!}
      isQuiz={room.config.mode === 'quiz'}
      onSeen={() => !findPlayer(room, room.you!.id)?.done && send({ type: 'markReady' })}
    />
  </div>
);

export const Discussion = ({ room }: PhaseProps) => {
  const speaker = findPlayer(room, room.speakerId);
  const isMyTurn = speaker?.id === room.you?.id;
  return (
    <>
      <div className="my-auto flex flex-col items-center py-4">
        {speaker && <Avatar player={speaker} className="mb-3 size-24" />}
        {speaker ? (
          <Heading title={isMyTurn ? 'Your turn' : `${speaker.name}'s turn`}>
            {isMyTurn ? 'Say one word about the secret word, out loud.' : 'Listen to their clue.'}
          </Heading>
        ) : (
          <Heading title="Talk it out">Whose clue didn't fit?</Heading>
        )}
      </div>
      {isOut(room)
        ? <p className="text-center text-muted-foreground">You've been voted out. Keep a straight face.</p>
        : <RoleCard key={room.round} you={room.you!} className="h-36" />}
    </>
  );
};

export const Hint = ({ room, send }: ActionPhaseProps) => {
  const you = room.you!;
  const isShared = room.players.some(p => p.id === you.id && p.done);
  const hint = you.hint === null ? null : room.quiz!.choices[you.hint];
  const instruction = isShared ? 'Waiting for the other hints.'
    : you.tipOff ? `It's ${you.tipOff}. Tap an answer to rule out: a lie, or the truth to blend in.`
      : `Your hint: it's not ${hint}. Probably. Tap it to tell everyone.`;
  return (
    <div className="my-auto">
      <Countdown room={room} className="text-4xl leading-none" />
      <Heading title={room.quiz!.question} isCompact>{instruction}</Heading>
      <AnswerTiles room={room} onPick={choice => send({ type: 'shareHint', choice, step: room.step })} />
    </div>
  );
};

export const Question = ({ room, send }: ActionPhaseProps) => {
  const you = room.you!;
  return (
    <div className="my-auto">
      <Countdown room={room} className="text-4xl leading-none" />
      <Heading title={room.quiz!.question} isCompact>
        {you.choice !== null ? 'Locked in.' : you.tipOff ? `It's ${you.tipOff}. Talk them out of it.` : 'Some hints are wrong, and one is a lie. Tap your answer.'}
      </Heading>
      <AnswerTiles room={room} onPick={choice => send({ type: 'answer', choice, step: room.step })} />
    </div>
  );
};

export const Answer = ({ room }: PhaseProps) => {
  const quiz = room.quiz!;
  return (
    <div className="my-auto space-y-4">
      <Heading title={quiz.results.at(-1) ? 'You got it right' : 'You got it wrong'}>{quiz.question}</Heading>
      <BadHints room={room} />
      <AnswerTiles room={room} className="grid-cols-1 gap-2" />
      <QuizScore room={room} />
    </div>
  );
};

export const Guessing = ({ room, send }: ActionPhaseProps) => {
  const you = room.you!;
  return (
    <div className="my-auto">
      <Heading title="Which one is the word?">
        {you.role === 'Imposter'
          ? `Steal it for ${POINTS.heist} points, or ${POINTS.heist + POINTS.fastestImposter} if you're the first to tap it. You only get one tap!`
          : `Be the first to tap it for ${plural(POINTS.fastest, 'extra point')}. You only get one tap!`}
      </Heading>
      <div className="grid grid-cols-2 gap-3">
        {you.wordChoices?.map(word => (
          <Button
            key={word}
            variant={you.wordGuess === word ? 'default' : 'secondary'}
            aria-pressed={you.wordGuess === word}
            className={cn(
              'h-auto min-h-20 rounded-xl px-2 font-bold whitespace-normal [overflow-wrap:anywhere]',
              word.length > 12 ? 'text-sm' : 'text-lg',
              you.wordGuess === word && 'disabled:opacity-100',
            )}
            disabled={you.wordGuess !== null}
            onClick={() => send({ type: 'guessWord', word })}
          >
            {word}
          </Button>
        ))}
      </div>
    </div>
  );
};

export const Voting = ({ room, send }: ActionPhaseProps) => {
  const you = room.you!;
  if (isOut(room)) {
    return <div className="my-auto"><Countdown room={room} className="text-6xl" /><Heading title="You're out">The others are voting.</Heading></div>;
  }
  const options = inRound(room).filter(p => p.id !== you.id);
  return (
    <div className="my-auto">
      <Countdown room={room} className="text-6xl" />
      <Heading title="Who's the imposter?">
        {room.msLeft === null
          ? 'You can change your mind until the host closes the vote.'
          : "Vote before time runs out, or the imposter wins."}
      </Heading>
      <BadHints room={room} className="mb-4" />
      <div className="grid grid-cols-2 gap-2">
        {options.map(player => {
          const isPicked = you.vote === player.id;
          return (
            <Button
              key={player.id}
              variant={isPicked ? 'default' : 'secondary'}
              aria-pressed={isPicked}
              className="relative h-16 justify-start rounded-xl px-2 font-bold"
              onClick={() => send({ type: 'castVote', target: player.id })}
            >
              <Avatar player={player} className="size-8" />
              <span className={cn('min-w-0 text-left leading-tight whitespace-normal [overflow-wrap:anywhere]', fitName(player.name, 'text-base', 'text-base', 'text-sm tracking-tight'))}>{player.name}</span>
              {isPicked && <Check className="absolute top-1 right-1" />}
            </Button>
          );
        })}
        <Button
          variant={you.vote === 'skip' ? 'default' : 'outline'}
          aria-pressed={you.vote === 'skip'}
          className="col-span-2 h-12 rounded-xl text-base"
          onClick={() => send({ type: 'castVote', target: 'skip' })}
        >
          {room.config.mode === 'solo' ? 'Accuse nobody' : 'Skip this vote'}
        </Button>
      </div>
    </div>
  );
};

export const Votes = ({ room }: PhaseProps) => (
  <>
    <Heading title="The votes are in" />
    <VoteBoard room={room} />
  </>
);

export const VerdictPanel = ({ room }: PhaseProps) => {
  const { verdict } = room;
  const { kicker, headline, detail } = verdictText(room);
  const unmasked = verdict?.mode === 'solo' ? verdict.imposterIds : verdict?.ejectedId ? [verdict.ejectedId] : [];
  const isImposter = verdict?.mode === 'solo' || verdict?.outcome === 'caught';
  const mine = verdict?.mode === 'solo' ? verdict.entries.find(e => e.playerId === room.you?.id) : undefined;
  return (
    <div className="my-auto flex flex-col items-center text-center">
      <p className={cn('mb-4 text-xl font-bold', isImposter ? 'text-highlight' : 'text-imposter')}>{kicker}</p>
      <div className="mb-4 flex flex-wrap justify-center gap-4">
        {unmasked.map(id => {
          const player = findPlayer(room, id);
          return player && <Avatar key={id} player={player} unmask={isImposter ? 'Imposter' : 'Civilian'} className={unmasked.length > 1 ? 'size-20' : 'size-28'} />;
        })}
      </div>
      <Heading title={headline}>{detail}</Heading>
      {mine && <p className="text-2xl font-bold">You earned {mine.points === 1 ? '1 point' : `${mine.points} points`}.</p>}
    </div>
  );
};

export const Scores = ({ room }: PhaseProps) => (
  <>
    <Heading title={`After round ${room.round}`} />
    <RoundScores room={room} />
  </>
);

export const GameOver = ({ room }: PhaseProps) => {
  const { final, config } = room;
  if (!final) return null;
  return (
    <div className="my-auto space-y-4">
      <Heading title={finalText(room)}>
        {room.quiz ? <QuizScore room={room} /> : (
          <>
            {final.timedOut && 'Time ran out before everyone voted. '}
            The {config.mode === 'solo' && 'last '}word was <strong className="text-foreground">{final.word}</strong>.
          </>
        )}
      </Heading>
      {config.mode === 'solo' ? <Standings room={room} /> : (
        <ul className="flex flex-wrap justify-center gap-6">
          {final.imposterIds.map(id => {
            const player = findPlayer(room, id);
            return player && (
              <li key={id} className="flex flex-col items-center text-center">
                <Avatar player={player} unmask="Imposter" className="size-24" />
                <span className="mt-2 text-lg font-bold">{player.name}</span>
                <span className="text-muted-foreground">Imposter</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
