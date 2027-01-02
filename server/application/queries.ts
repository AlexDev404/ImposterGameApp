import type { Phase, RoomView } from '../../shared/protocol.ts';
import { quizScore, type Player, type RoomState } from '../domain/room.ts';

const VOTES_SHOWN: ReadonlySet<Phase> = new Set(['votes', 'verdict', 'scores']);

const isDone = (player: Player, phase: Phase): boolean => {
  switch (phase) {
    case 'reveal': return player.ready;
    case 'guessing': return player.wordGuess !== null;
    case 'hint': return player.hintShared;
    case 'question': return player.choice !== null;
    case 'voting': return player.vote !== null;
    default: return false;
  }
};

/**
 * Read model: what one viewer may see of a room. Pass null for a TV display.
 * This is the only place secrets are filtered, so nothing else may send state out.
 */
export const projectRoom = (state: Readonly<RoomState>, viewerId: string | null, displays: number, now = Date.now()): RoomView => {
  const { phase, turnOrder } = state;
  const votesShown = VOTES_SHOWN.has(phase);
  const viewer = state.players.find(p => p.id === viewerId && !p.gone);

  // People who left stay visible only while a result still refers to them.
  const isVisible = (p: Player) =>
    !p.gone ||
    ((votesShown || phase === 'answer') && turnOrder.includes(p.id)) ||
    (phase === 'gameover' && !!state.final?.imposterIds.includes(p.id));

  return {
    code: state.code,
    phase,
    step: state.step,
    config: state.config,
    round: state.round,
    displays,
    volume: state.volume,
    players: state.players.filter(isVisible).map(p => ({
      id: p.id,
      name: p.name,
      color: p.color,
      isHost: p.id === state.hostId,
      connected: p.connected,
      playing: p.playing,
      alive: p.alive,
      done: isDone(p, phase),
      score: p.score,
    })),
    turnOrder,
    speakerId: phase === 'discussion' && state.speakerIndex !== null
      ? turnOrder[state.speakerIndex] ?? null
      : null,
    clueRound: state.clueRound,
    msLeft: state.deadline === null ? null : Math.max(0, state.deadline - now),
    votes: votesShown
      ? state.players.filter(p => turnOrder.includes(p.id)).map(p => ({ voterId: p.id, target: p.vote }))
      : null,
    verdict: state.verdict,
    final: state.final,
    quiz: state.question && {
      question: state.question.text,
      choices: state.question.choices,
      results: state.results,
      hints: phase === 'question' || phase === 'answer'
        ? state.players.flatMap(p => (p.hint !== null && turnOrder.includes(p.id) ? { playerId: p.id, choice: p.hint } : []))
        : null,
      badHints: state.players.filter(p => turnOrder.includes(p.id)).map(p => ({ playerId: p.id, count: p.badHints })),
      score: quizScore(state),
      answer: phase === 'answer' ? state.question.answer : null,
      picks: phase === 'answer'
        ? state.players.filter(p => turnOrder.includes(p.id)).map(p => ({ playerId: p.id, choice: p.choice }))
        : null,
    },
    you: viewer
      ? {
          id: viewer.id,
          isHost: viewer.id === state.hostId,
          role: viewer.role,
          word: viewer.role === 'Civilian' && state.word ? state.word : null,
          vote: viewer.vote,
          wordChoices: phase === 'guessing' ? state.wordChoices : null,
          wordGuess: viewer.wordGuess,
          hint: viewer.hint,
          choice: viewer.choice,
          tipOff: (phase === 'hint' || phase === 'question') && viewer.role === 'Imposter' && state.question
            ? state.question.choices[state.question.answer]
            : null,
        }
      : null,
  };
};
