import type { GameMode, PlayerView, PointReason, RoomView, VoteTarget } from '../shared/protocol';
import { POINTS, QUIZ_VOTE_POINTS } from '../shared/rules';

/** Wording and lookups shared by the phone and TV screens. */

export const MODES: Record<GameMode, { name: string; summary: string; rules: string[] }> = {
  classic: {
    name: 'Team vote',
    summary: 'Work together to vote the imposters out.',
    rules: [
      'Everyone but the imposters gets the secret word. Take turns giving a one-word clue out loud.',
      'Talk it over, then vote on your phones. Most votes is out; a tie spares everyone.',
      'Civilians win when the last imposter is out. Imposters win when they match the civilians in number.',
    ],
  },
  solo: {
    name: 'Free-for-all',
    summary: 'No teams, nobody is voted out. Most points wins.',
    rules: [
      'A new word and a new imposter every round. Give your clues out loud, then accuse someone in secret.',
      `Accuse an imposter: +${POINTS.sharpEye}, and +${POINTS.loneWolf} more if you're the only one who saw it. So don't share your hunch.`,
      `Innocent but accused: +${POINTS.decoy} per accuser, up to ${POINTS.maxDecoy}. Acting guilty pays.`,
      `Imposter: +${POINTS.getaway} if less than half the others accuse you, +${POINTS.heist} if you pick out the secret word.`,
      `First to tap the secret word: +${POINTS.fastest}, or +${POINTS.fastestImposter} for an imposter. Your first tap is final.`,
    ],
  },
  quiz: {
    name: 'Rigged quiz',
    summary: "Everyone gets a hint, but some are wrong and the imposter makes theirs up. Work out who to believe.",
    rules: [
      "For each question you get a hint: one answer it's not. Tap to share it, and all the hints appear at once.",
      "Most hints are right, but some are duds, and you can't tell if yours is. The imposter knows the answer and can rule out anything.",
      'Argue about who to believe, then tap your answer before time runs out. Your first tap is final.',
      'The right answer needs more taps than any other. If it gets them, civilians score a point. If not, the imposters do.',
      'Then you see who picked what and whose hint was wrong. Once is bad luck. Three times is suspicious.',
      `At the end, vote on who rigged it. Catching an imposter is worth ${QUIZ_VOTE_POINTS} points to the civilians, missing is worth ${QUIZ_VOTE_POINTS} to the imposters.`,
    ],
  },
};

export const REASONS: Record<PointReason, string> = {
  sharpEye: 'Sharp eye',
  loneWolf: 'Only one who saw it',
  decoy: 'Decoy',
  getaway: 'Got away',
  heist: 'Stole the word',
  fastest: 'Fastest tap',
};

export const findPlayer = (room: RoomView, id: string | null | undefined): PlayerView | undefined =>
  room.players.find(p => p.id === id);

/** Everyone taking part in the current round, in seat order. */
export const inRound = (room: RoomView): PlayerView[] =>
  room.players.filter(p => room.turnOrder.includes(p.id));

export const progress = (room: RoomView) => {
  const players = inRound(room);
  return { players, done: players.filter(p => p.done).length, total: players.length };
};

/** Steps a name down in size rather than cutting it short. Pass classes from large to small. */
export const fitName = (name: string, short: string, medium: string, long: string): string =>
  name.length <= 8 ? short : name.length <= 11 ? medium : long;

export const roundLabel = ({ config, round }: RoomView): string => {
  if (config.mode === 'classic') return `Round ${round}`;
  return `${config.mode === 'quiz' ? 'Question' : 'Round'} ${round} of ${config.rounds}`;
};

export const plural = (count: number, noun: string): string => `${count} ${noun}${count === 1 ? '' : 's'}`;

export interface VoteRow {
  target: VoteTarget;
  voters: PlayerView[];
}

/** The billboard: one row per accused player, in seat order, then skips and no-shows. */
export const voteRows = (room: RoomView): VoteRow[] => {
  const targets: VoteTarget[] = [...room.players.map(p => p.id), 'skip', null];
  return targets
    .map(target => ({
      target,
      voters: (room.votes ?? [])
        .filter(vote => vote.target === target)
        .flatMap(vote => findPlayer(room, vote.voterId) ?? []),
    }))
    .filter(row => row.voters.length > 0);
};

export const verdictText = (room: RoomView): { kicker: string; headline: string; detail: string } => {
  const { verdict } = room;
  if (verdict?.mode === 'solo') {
    const names = verdict.imposterIds.map(id => findPlayer(room, id)?.name ?? 'Someone who left');
    return {
      kicker: verdict.timedOut ? "Time's up" : 'Unmasked',
      headline: names.length === 1
        ? `${names[0]} was the imposter`
        : `${names.slice(0, -1).join(', ')} and ${names.at(-1)} were the imposters`,
      detail: `${verdict.timedOut ? "Not everyone voted in time, so nobody was accused. " : ''}The word was ${verdict.word}.`,
    };
  }
  const name = findPlayer(room, verdict?.ejectedId)?.name ?? 'They';
  const left = verdict?.impostersLeft ?? 0;
  // The quiz ends with this vote, so what matters is who gets the points.
  const quizPoints = (side: string) => `${QUIZ_VOTE_POINTS} points to the ${side}.`;
  const isQuiz = room.config.mode === 'quiz';
  const remaining = isQuiz ? quizPoints('imposters') : `${plural(left, 'imposter')} still at the table.`;
  switch (verdict?.outcome) {
    case 'caught':
      return {
        kicker: 'Caught',
        headline: `${name} was an imposter`,
        detail: isQuiz ? quizPoints('civilians') : left === 0 ? 'That was the last one.' : remaining,
      };
    case 'wrong':
      return { kicker: 'Wrong call', headline: `${name} was innocent`, detail: remaining };
    case 'tie':
      return { kicker: 'Tied vote', headline: 'Nobody is out', detail: remaining };
    default:
      return { kicker: 'Vote skipped', headline: 'Nobody is out', detail: remaining };
  }
};

/** Classic mode: whether the verdict on show ends the game. */
export const isDecisive = (room: RoomView): boolean => {
  if (room.verdict?.mode !== 'classic') return false;
  if (room.config.mode === 'quiz') return true;
  const alive = inRound(room).filter(p => p.alive).length;
  const { impostersLeft } = room.verdict;
  return impostersLeft === 0 || impostersLeft >= alive - impostersLeft;
};

export const finalText = (room: RoomView): string => {
  if (room.config.mode === 'solo') {
    const winners = (room.final?.standings ?? []).filter(s => s.place === 1);
    if (winners.length !== 1) return "It's a tie at the top";
    return `${findPlayer(room, winners[0].playerId)?.name} wins`;
  }
  if (room.final?.winner === 'civilians') return 'Civilians win';
  if (room.final?.winner === 'imposters') return 'Imposters win';
  return 'Game over';
};
