import { useEffect, useRef, type ReactNode } from 'react';
import { Check, Maximize, Volume2, VolumeX } from 'lucide-react';
import { cn } from 'cn';
import type { PlayerView, RoomView } from '../../shared/protocol';
import { MIN_PLAYERS } from '../../shared/rules';
import { useIsFullscreen } from '../../hooks/useIsFullscreen';
import { useJoinOrigin } from '../../hooks/useJoinOrigin';
import useLocalStorage from '../../hooks/useLocalStorage';
import { useButtonClicks } from '../../hooks/useButtonClicks';
import { useMusic } from '../../hooks/useMusic';
import { useRoom } from '../../hooks/useRoom';
import { useTvEffects } from '../../hooks/useTvEffects';
import { useVolume } from '../../hooks/useVolume';
import { LOCAL_STORAGE_KEYS } from '../../constants';
import { trackFor } from '../../lib/music';
import { playSound, setEffectsVolume, type PlaySound } from '../../lib/sounds';
import { MODES, finalText, findPlayer, fitName, inRound, plural, progress, roundLabel, verdictText, voteRows } from '../../lib/room';
import Confetti from '../../components/Confetti';
import Avatar from '../../components/party/Avatar';
import Countdown from '../../components/party/Countdown';
import PlayerChip from '../../components/party/PlayerChip';
import { AnswerTiles, BadHints, QuizScore } from '../../components/party/Quiz';
import QrCode from '../../components/party/QrCode';
import { Standings } from '../../components/party/Results';
import RoundScores from '../../components/party/RoundScores';
import VolumeButton from '../../components/party/VolumeButton';
import VoteBoard from '../../components/party/VoteBoard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import VoteIntro from './VoteIntro';

interface SceneProps {
  room: RoomView;
}

const Title = ({ title, className, children }: { title: string; className?: string; children?: ReactNode }) => (
  <div className="text-center">
    <h1 className={cn('text-5xl font-extrabold tracking-tight text-balance', className)}>{title}</h1>
    {children && <p className="mt-2 text-xl text-balance text-muted-foreground">{children}</p>}
  </div>
);

const Lobby = ({ room, origin }: SceneProps & { origin: string }) => (
  <div className="grid h-full grid-cols-[19rem_1fr] items-center gap-9">
    <div className="text-center">
      <QrCode value={`${origin}/?room=${room.code}`} label="QR code to join this room" className="mx-auto size-64" />
      <p className="mt-3 text-lg text-muted-foreground">Scan to join, or open</p>
      <p className="text-xl font-bold break-all">{origin.replace(/^https?:\/\//, '')}</p>
      <p className="font-mono text-6xl font-extrabold tracking-[0.15em] text-highlight">{room.code}</p>
    </div>
    <div>
      <h1 className="text-4xl font-extrabold">{MODES[room.config.mode].name}</h1>
      <p className="mt-1 text-xl text-muted-foreground">{MODES[room.config.mode].summary}</p>
      <ul className="mt-6 grid grid-cols-3 gap-3">
        {room.players.map(player => (
          <li key={player.id} className={cn('flex animate-pop items-center gap-2 rounded-xl bg-card p-2', !player.connected && 'opacity-50')}>
            <Avatar player={player} className="size-11" />
            <span className={cn('min-w-0 truncate font-bold', fitName(player.name, 'text-lg', 'text-base', 'text-sm'))}>{player.name}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-lg text-muted-foreground">
        {room.players.length < MIN_PLAYERS
          ? `${plural(MIN_PLAYERS - room.players.length, 'more player')} needed to start.`
          : `${room.players.find(p => p.isHost)?.name} can start the game.`}
      </p>
    </div>
  </div>
);

/** Something everyone does on their own phone, and how far along the room is. */
const Waiting = ({ room, title, hint, doneLabel }: SceneProps & { title: string; hint: string; doneLabel: string }) => {
  const { players, done, total } = progress(room);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6">
      <Countdown room={room} className="-mb-4 text-8xl leading-none" />
      <Title title={title}>{hint}</Title>
      <ul className="flex flex-wrap justify-center gap-3">
        {players.map(player => (
          <li
            key={player.id}
            className={cn(
              'relative flex w-36 flex-col items-center rounded-xl border-2 border-transparent bg-card px-2 py-2.5 transition-colors',
              player.done && 'border-highlight bg-secondary',
              !player.connected && 'opacity-50',
            )}
          >
            <Avatar player={player} className="size-14" />
            <span className={cn('mt-1.5 w-full truncate text-center font-bold', fitName(player.name, 'text-lg', 'text-lg', 'text-base'))}>{player.name}</span>
            <span className={cn('text-sm', player.done ? 'font-semibold text-highlight' : 'text-muted-foreground')}>
              {player.done ? doneLabel : player.connected ? '…' : 'Offline'}
            </span>
            {player.done && (
              <span className="absolute -top-2 -right-2 flex size-8 animate-pop items-center justify-center rounded-full bg-highlight text-background">
                <Check className="size-5" strokeWidth={4} />
              </span>
            )}
          </li>
        ))}
      </ul>
      <BadHints room={room} className="text-xl" />
      <div className="w-[34rem]">
        <Progress value={(done / Math.max(1, total)) * 100} className="h-3 bg-muted [&>*]:bg-highlight" />
        <p className="mt-3 text-center text-2xl font-bold tabular-nums">{done} of {total}</p>
      </div>
    </div>
  );
};

const Discussion = ({ room }: SceneProps) => {
  const speaker = findPlayer(room, room.speakerId);
  const order = room.turnOrder.flatMap(id => findPlayer(room, id) ?? []);
  const position = order.findIndex(p => p.id === speaker?.id);
  const out = room.players.filter(p => p.playing && !p.alive);

  const state = (player: PlayerView, index: number) => {
    if (player.id === speaker?.id) return 'bg-highlight text-background';
    return !speaker || index < position ? 'bg-secondary' : 'bg-card text-muted-foreground';
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8">
      {speaker ? (
        <div key={speaker.id} className="flex animate-pop items-center gap-8">
          <Avatar player={speaker} className="size-44" />
          <div>
            <p className="text-2xl text-muted-foreground">
              Clue {position + 1} of {order.length}{room.clueRound > 1 && `, round ${room.clueRound}`}
            </p>
            <h1 className={cn('max-w-[38rem] truncate pb-2 font-extrabold tracking-tight', fitName(speaker.name, 'text-7xl', 'text-6xl', 'text-5xl'))}>{speaker.name}</h1>
            <p className="text-2xl">One word about the secret word</p>
          </div>
        </div>
      ) : (
        <Title title="Talk it out">Whose clue didn't fit? The host opens the {room.config.mode === 'solo' ? 'guessing' : 'vote'} when you're ready.</Title>
      )}
      <ol className="flex flex-wrap justify-center gap-2">
        {order.map((player, index) => (
          <li key={player.id} className={cn('flex items-center gap-2 rounded-full py-1 pr-4 pl-1.5 text-lg font-bold transition-colors', state(player, index))}>
            <Avatar player={player} className="size-8" />
            {player.name}
          </li>
        ))}
      </ol>
      {out.length > 0 && <p className="text-lg text-muted-foreground">Voted out: {out.map(p => p.name).join(', ')}</p>}
    </div>
  );
};

/** Long questions and big parties need the space for the names. */
const questionSize = ({ players, quiz }: RoomView) => {
  const { length } = quiz!.question;
  if (players.length > 6) return length > 60 ? 'text-2xl' : 'text-3xl';
  return length > 40 ? 'text-4xl' : 'text-5xl';
};

const Question = ({ room }: SceneProps) => {
  const { players, done, total } = progress(room);
  const isHinting = room.phase === 'hint';
  return (
    <div className={cn('flex h-full flex-col items-center justify-center', players.length > 6 ? 'gap-1.5' : 'gap-3')}>
      <Countdown room={room} className="text-5xl leading-none" />
      <Title title={room.quiz!.question} className={questionSize(room)}>{isHinting ? 'Everyone has a hint on their phone. Put yours on the table.' : 'Who do you believe? Some hints are wrong, and the imposter made theirs up.'}</Title>
      <AnswerTiles room={room} className="text-2xl" />
      <div className="flex flex-wrap items-center justify-center gap-2">
        {players.map(player => <PlayerChip key={player.id} player={player} className={cn('transition-opacity', !player.done && 'opacity-35')} />)}
        <span className="ml-2 text-xl font-bold tabular-nums">{done} of {total}</span>
      </div>
    </div>
  );
};

const Answer = ({ room }: SceneProps) => {
  const quiz = room.quiz!;
  const silent = (quiz.picks ?? []).filter(p => p.choice === null).flatMap(p => findPlayer(room, p.playerId) ?? []);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2">
      <p className={cn('rounded-full px-6 py-1 text-2xl font-extrabold', quiz.results.at(-1) ? 'bg-highlight text-background' : 'bg-destructive text-white')}>
        {quiz.results.at(-1) ? 'Point to the civilians' : 'Point to the imposters'}
      </p>
      <h1 className={cn('text-center font-extrabold tracking-tight text-balance', questionSize(room))}>{quiz.question}</h1>
      <AnswerTiles room={room} className="text-2xl" />
      {silent.length > 0 && <p className="text-lg text-muted-foreground">No answer from {silent.map(p => p.name).join(', ')}</p>}
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2">
        <QuizScore room={room} className="text-2xl" />
        <BadHints room={room} className="text-xl" />
      </div>
    </div>
  );
};

const Votes = ({ room }: SceneProps) => (
  <div className="flex h-full flex-col justify-center gap-5">
    <Title title="Who voted for whom" />
    <VoteBoard room={room} />
  </div>
);

const Verdict = ({ room }: SceneProps) => {
  const { verdict } = room;
  const { kicker, headline, detail } = verdictText(room);
  const isSolo = verdict?.mode === 'solo';
  const isGood = isSolo ? !verdict.timedOut : verdict?.outcome === 'caught';
  const unmasked = isSolo ? verdict.imposterIds : verdict?.ejectedId ? [verdict.ejectedId] : [];
  const rows = voteRows(room).filter(row => unmasked.includes(row.target ?? ''));
  const voters = rows.flatMap(row => row.voters);
  const timedOut = isSolo && verdict.timedOut;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5">
      {verdict?.mode === 'classic' && verdict.outcome === 'caught' && <Confetti />}
      <p className={cn('rounded-full px-6 py-1.5 text-2xl font-extrabold', isGood ? 'bg-highlight text-background' : 'bg-destructive text-white')}>
        {kicker}
      </p>
      <div className="flex gap-10">
        {unmasked.map(id => {
          const player = findPlayer(room, id);
          return player && <Avatar key={id} player={player} unmask={isSolo || isGood ? 'Imposter' : 'Civilian'} className="size-44" />;
        })}
      </div>
      <Title title={headline}>{detail}</Title>
      {unmasked.length > 0 && !timedOut && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-lg">
          <span className="text-muted-foreground">
            {voters.length === 0 ? 'Nobody saw it coming.' : isSolo ? 'Spotted by' : 'Voted out by'}
          </span>
          {voters.map(voter => <PlayerChip key={voter.id} player={voter} />)}
        </div>
      )}
    </div>
  );
};

const Scores = ({ room, onSound }: SceneProps & { onSound?: PlaySound }) => (
  <div className="flex h-full flex-col justify-center gap-5">
    <Title title="Scores">{room.round < room.config.rounds
      ? `${plural(room.config.rounds - room.round, 'round')} to go`
      : 'That was the last round'}</Title>
    <RoundScores room={room} onSound={onSound} />
  </div>
);

const GameOver = ({ room }: SceneProps) => {
  const { final, config } = room;
  if (!final) return null;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6">
      <Confetti />
      <Title title={finalText(room)}>
        {room.quiz ? <QuizScore room={room} /> : (
          <>
            {final.timedOut && 'Time ran out before everyone voted. '}
            The {config.mode === 'solo' && 'last '}word was <strong className="text-foreground">{final.word}</strong>.
          </>
        )}
      </Title>
      {config.mode === 'solo' ? <div className="w-full max-w-[52rem]"><Standings room={room} /></div> : (
        <ul className="flex gap-12">
          {final.imposterIds.map(id => {
            const player = findPlayer(room, id);
            return player && (
              <li key={id} className="flex flex-col items-center">
                <Avatar player={player} unmask="Imposter" className="size-40" />
                <span className="mt-3 text-3xl font-extrabold">{player.name}</span>
                <span className="text-xl text-muted-foreground">Imposter</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const Scene = ({ room, origin, onSound }: SceneProps & { origin: string; onSound?: PlaySound }) => {
  switch (room.phase) {
    case 'lobby':
      return <Lobby room={room} origin={origin} />;
    case 'reveal':
      return <Waiting room={room} title="Look at your phones" hint="Check your secret card, and keep it to yourself." doneLabel="Ready" />;
    case 'discussion':
      return <Discussion room={room} />;
    case 'guessing':
      return <Waiting room={room} title="Everyone is guessing the word" hint="The first to tap it scores extra. Who's taking too long?" doneLabel="Picked" />;
    case 'hint':
    case 'question':
      return <Question key={room.step} room={room} />;
    case 'answer':
      return <Answer key={room.step} room={room} />;
    case 'voting':
      return (
        <VoteIntro title="Who's the imposter?" onSound={onSound}>
          <Waiting room={room} title="Who's the imposter?" hint={room.msLeft === null
            ? 'Vote on your phone. Nobody sees who you picked until the vote closes.'
            : 'Vote on your phone before time runs out, or the imposter wins.'} doneLabel="Voted" />
        </VoteIntro>
      );
    case 'votes':
      return <Votes key={room.step} room={room} />;
    case 'verdict':
      return <Verdict key={room.step} room={room} />;
    case 'scores':
      return <Scores key={room.step} room={room} onSound={onSound} />;
    case 'gameover':
      return <GameOver room={room} />;
  }
};

/** Sets how loud the effects are, and plays one after a change so that people hear what they chose. */
const useEffectsVolume = (effects: number | null, isOn: boolean) => {
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (effects === null) return;
    setEffectsVolume(effects);
    const isChange = previous.current !== null && previous.current !== effects;
    previous.current = effects;
    if (!isChange || !isOn) return;
    const timer = window.setTimeout(() => void playSound('join'), 200);
    return () => window.clearTimeout(timer);
  }, [effects, isOn]);
};

/** The TV, once connected to a room. */
const Stage = ({ code, onEnded }: { code: string; onEnded: (message: string) => void }) => {
  const { room, live, ended } = useRoom({ code, token: null });
  const origin = useJoinOrigin();
  const isFullscreen = useIsFullscreen();
  const [isSoundOn, setIsSoundOn] = useLocalStorage(LOCAL_STORAGE_KEYS.TV_SOUND, true);
  const [volume, setVolume] = useVolume(code, room);
  const isBlocked = useMusic(isSoundOn && room ? trackFor(room) : null, volume.music);
  useButtonClicks(isSoundOn);
  useTvEffects(room, isSoundOn);
  useEffectsVolume(room ? volume.effects : null, isSoundOn);

  useEffect(() => {
    if (ended) onEnded(ended);
  }, [ended, onEnded]);

  if (!room) return <p className="text-3xl">Connecting to room {code}…</p>;

  const isPlaying = room.phase !== 'lobby' && room.phase !== 'gameover';
  const isSolo = room.config.mode === 'solo';

  return (
    <div className="flex h-full w-full flex-col px-5 py-2">
      <header className="flex h-10 shrink-0 items-center justify-between text-lg">
        <p className="font-bold">
          {MODES[room.config.mode].name}
          {isPlaying && (
            <span className="font-normal text-muted-foreground">
              {' '}· {roundLabel(room)}
              {room.config.mode === 'classic' && ` · ${plural(inRound(room).filter(p => p.alive).length, 'player')} left`}
            </span>
          )}
        </p>
        <div className="flex items-center gap-4">
          {!live && <p role="status" className="rounded-full bg-destructive px-4 text-white">Reconnecting…</p>}
          {room.phase !== 'lobby' && (
            <p className="text-muted-foreground">Room <span className="font-mono font-bold tracking-widest text-foreground">{room.code}</span></p>
          )}
          <Button
            variant="ghost"
            size={isSoundOn && isBlocked ? 'default' : 'icon'}
            aria-label="Sound"
            aria-pressed={isSoundOn}
            onClick={() => (isSoundOn && isBlocked) || setIsSoundOn(!isSoundOn)}
          >
            {isSoundOn && !isBlocked ? <Volume2 /> : <VolumeX />}
            {isSoundOn && isBlocked && 'Click for sound'}
          </Button>
          <VolumeButton
            volume={volume}
            onChange={next => {
              setVolume(next);
              setIsSoundOn(true);
            }}
          />
          {document.fullscreenEnabled && !isFullscreen && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Full screen"
              onClick={() => void document.documentElement.requestFullscreen()}
            >
              <Maximize />
            </Button>
          )}
        </div>
      </header>
      <div className="min-h-0 grow"><Scene room={room} origin={origin} onSound={isSoundOn ? playSound : undefined} /></div>
    </div>
  );
};

export default Stage;
