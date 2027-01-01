import type { Command } from '../../shared/commands';
import type { RoomView } from '../../shared/protocol';
import { MIN_PLAYERS } from '../../shared/rules';
import { findPlayer, isDecisive, plural, progress } from '../../lib/room';
import ConfirmButton from '../../components/ConfirmButton';
import { Button } from '@/components/ui/button';

interface HostControlsProps {
  room: RoomView;
  send: (command: Command) => void;
  words: string[];
}

/** The host's remote control: always one big button for whatever comes next. */
const HostControls = ({ room, send, words }: HostControlsProps) => {
  const { phase, step } = room;
  const isSolo = room.config.mode === 'solo';
  const { done, total } = progress(room);
  const advance = () => send({ type: 'advance', step });
  const next = (label: string) => <Button size="xl" onClick={advance}>{label}</Button>;

  /** Like `next`, but checks first if some players haven't finished. */
  const nextWhenDone = (label: string, title: string, description: string) =>
    done === total ? next(label) : (
      <ConfirmButton
        size="xl"
        variant="secondary"
        title={title}
        description={description}
        confirmLabel={label}
        cancelLabel="Wait"
        onConfirm={advance}
      >
        {label} ({done}/{total})
      </ConfirmButton>
    );

  switch (phase) {
    case 'lobby': {
      const missing = MIN_PLAYERS - room.players.length;
      return (
        <Button size="xl" disabled={missing > 0} onClick={() => send({ type: 'startGame', words })}>
          {missing > 0 ? `Waiting for ${plural(missing, 'more player')}` : 'Start game'}
        </Button>
      );
    }
    case 'reveal':
      if (room.config.mode === 'quiz') {
        return nextWhenDone('First question', "Some players haven't seen their card", "They won't know which side they're on.");
      }
      return nextWhenDone('Start the clues', "Some players haven't seen their card", 'They can still look at it during the clues.');
    case 'discussion': {
      const toVote = isSolo ? 'Guess the word' : 'Open the vote';
      const talks = room.config.voteSeconds === null;
      const upNext = findPlayer(room, room.turnOrder[room.turnOrder.indexOf(room.speakerId ?? '') + 1]);
      return room.speakerId ? (
        <div className="space-y-2">
          <Button size="xl" onClick={() => send({ type: 'nextSpeaker', step })}>
            {upNext ? `Next: ${upNext.name}` : talks ? 'Open the floor' : toVote}
          </Button>
          {(upNext || talks) && <Button size="xl" variant="secondary" onClick={advance}>{toVote}</Button>}
        </div>
      ) : (
        <div className="space-y-2">
          {next(toVote)}
          <Button size="xl" variant="secondary" onClick={() => send({ type: 'startClueRound', step })}>
            Another round of clues
          </Button>
        </div>
      );
    }
    case 'guessing':
      return nextWhenDone('Open the vote', `${plural(total - done, 'player')} still guessing`, "An imposter who hasn't picked a word can't steal it.");
    case 'hint':
      return <Button size="xl" disabled>Waiting for hints ({done}/{total})</Button>;
    case 'question':
      return nextWhenDone('Show the answer', `${plural(total - done, 'player')} still to answer`, "Their answer won't count if you close the question now.");
    case 'answer':
      return next(room.round < room.config.rounds ? 'Next question' : 'Vote on who rigged it');
    case 'voting':
      // The clock closes a timed vote, unless everyone is done before that.
      if (room.msLeft !== null) return <Button size="xl" disabled>Waiting for votes ({done}/{total})</Button>;
      return nextWhenDone('Reveal the votes', `${plural(total - done, 'player')} still to vote`, "Their vote won't count if you close the vote now.");
    case 'votes':
      return next(isSolo ? 'Unmask the imposter' : 'Reveal the verdict');
    case 'verdict':
      if (isSolo) return next('Show the scores');
      return next(isDecisive(room) ? 'See who won' : 'Next round');
    case 'scores':
      return next(room.round < room.config.rounds ? 'Next word' : 'Final standings');
    case 'gameover':
      return next('Back to the lobby');
  }
};

export default HostControls;
