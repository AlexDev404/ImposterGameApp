import { useEffect } from 'react';
import { Flag, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import type { Command } from '../../shared/commands';
import type { WordFilterProps } from '../../components/WordFilter';
import { useRoom } from '../../hooks/useRoom';
import { useVolume } from '../../hooks/useVolume';
import { useWakeLock } from '../../hooks/useWakeLock';
import { sendCommand, type Seat } from '../../lib/api';
import { MODES, findPlayer, roundLabel } from '../../lib/room';
import ConfirmButton from '../../components/ConfirmButton';
import VolumeButton from '../../components/party/VolumeButton';
import { Button } from '@/components/ui/button';
import HostControls from './HostControls';
import Lobby from './Lobby';
import { Answer, Discussion, GameOver, Guessing, Hint, Question, Reveal, Scores, VerdictPanel, Votes, Voting } from './phases';

interface RoomScreenProps {
  seat: Seat;
  /** What the host's game draws from. */
  words: string[];
  wordFilter: WordFilterProps;
  onExit: (message?: string) => void;
  onVibrate: () => void;
}

/** A player's phone in a party room. */
const RoomScreen = ({ seat, words, wordFilter, onExit, onVibrate }: RoomScreenProps) => {
  const { room, live, ended } = useRoom(seat);
  const [volume, setVolume] = useVolume(seat.code, room);
  useWakeLock();

  useEffect(() => {
    if (ended) onExit(ended);
  }, [ended, onExit]);

  const send = (command: Command) => {
    onVibrate();
    sendCommand(seat, command).catch((error: Error) => toast.error(error.message));
  };

  const leave = () => {
    onVibrate();
    // Leave the screen even if the server can't be told.
    sendCommand(seat, { type: 'leave' }).catch(() => {});
    onExit();
  };

  if (!room?.you) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-xl">Connecting to room {seat.code}…</p>
        <Button variant="secondary" size="lg" onClick={leave}>Leave room</Button>
      </div>
    );
  }

  const { you, phase } = room;
  const me = findPlayer(room, you.id)!;
  const host = room.players.find(p => p.isHost);
  const isPlaying = phase !== 'lobby' && phase !== 'gameover';

  const renderPhase = () => {
    if (phase === 'lobby') return <Lobby room={room} send={send} wordFilter={wordFilter} />;
    if (phase === 'gameover') return <GameOver room={room} />;
    if (!me.playing) {
      return (
        <div className="my-auto text-center">
          <h1 className="text-3xl font-bold">You're in</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            They're mid-{room.config.mode === 'solo' ? 'round' : 'game'}. You'll be dealt into the next one.
          </p>
        </div>
      );
    }
    switch (phase) {
      case 'reveal': return <Reveal key={room.step} room={room} send={send} />;
      case 'discussion': return <Discussion room={room} />;
      case 'guessing': return <Guessing room={room} send={send} />;
      case 'hint': return <Hint room={room} send={send} />;
      case 'question': return <Question room={room} send={send} />;
      case 'answer': return <Answer key={room.step} room={room} />;
      case 'voting': return <Voting room={room} send={send} />;
      case 'votes': return <Votes key={room.step} room={room} />;
      case 'verdict': return <VerdictPanel key={room.step} room={room} />;
      case 'scores': return <Scores key={room.step} room={room} />;
    }
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-lg leading-tight font-bold tracking-widest">{room.code}</p>
          <p className="truncate text-sm text-muted-foreground">
            {MODES[room.config.mode].name}
            {isPlaying && ` · ${roundLabel(room)}`}
          </p>
        </div>
        <div className="flex shrink-0">
          {you.isHost && room.displays > 0 && (
            <VolumeButton size="icon-lg" volume={volume} onChange={setVolume} hint="No sound? Press the speaker at the top right of the TV." />
          )}
          {you.isHost && isPlaying && (
            <ConfirmButton
              variant="ghost"
              size="icon-lg"
              aria-label="End game"
              title="End the game for everyone?"
              description="Everyone finds out who the imposters were, and you go back to the lobby from there."
              confirmLabel="End game"
              onConfirm={() => send({ type: 'endGame' })}
            >
              <Flag className="size-5" />
            </ConfirmButton>
          )}
          <ConfirmButton
            variant="ghost"
            size="icon-lg"
            aria-label="Leave room"
            title="Leave this room?"
            description={isPlaying ? "You'll be out of the current game." : 'You can come back with the room code.'}
            confirmLabel="Leave"
            onConfirm={leave}
          >
            <LogOut className="size-5" />
          </ConfirmButton>
        </div>
      </header>

      {!live && (
        <p role="status" className="mt-2 shrink-0 rounded-lg bg-secondary px-3 py-2 text-center font-medium">Reconnecting…</p>
      )}

      <div className="-mx-4 flex min-h-0 grow flex-col overflow-y-auto px-4 py-4">{renderPhase()}</div>

      <footer className="shrink-0 pt-2">
        {you.isHost && <HostControls room={room} send={send} words={words} />}
        {!you.isHost && host?.connected && (
          <p className="py-2 text-center text-muted-foreground">{host.name} moves the game along.</p>
        )}
        {!you.isHost && !host?.connected && (
          <div className="space-y-2 text-center">
            <p className="text-muted-foreground">{host?.name ?? 'The host'} has lost connection.</p>
            <Button size="xl" variant="secondary" onClick={() => send({ type: 'claimHost' })}>Take over as host</Button>
          </div>
        )}
      </footer>
    </div>
  );
};

export default RoomScreen;
