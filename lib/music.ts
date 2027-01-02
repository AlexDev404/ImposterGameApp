import type { RoomView } from '../shared/protocol';
import { progress } from './room';
import type { Sound } from './sounds';

export type Track = 'lobby' | 'cards' | 'talk' | 'talk2' | 'guess' | 'quiz' | 'vote' | 'win' | 'lose';

/** What the TV plays right now. Neighboring phases share a track, so that the music isn't forever starting over. */
export const trackFor = (room: RoomView): Track => {
  const { phase, config } = room;
  // Talking takes the longest, so every other round sounds different.
  const talk = room.round % 2 === 0 ? 'talk2' : 'talk';
  switch (phase) {
    case 'lobby': return 'lobby';
    case 'reveal': return config.mode === 'quiz' ? 'quiz' : 'cards';
    case 'discussion': return talk;
    case 'guessing': return 'guess';
    case 'hint':
    case 'question':
    case 'answer': return 'quiz';
    case 'voting':
    case 'votes': return 'vote';
    case 'verdict':
    case 'scores':
    case 'gameover': return wentWell(room) ? 'win' : 'lose';
  }
};

const wentWell = ({ phase, verdict, final }: RoomView): boolean => {
  if (phase === 'gameover') return !final?.timedOut && final?.winner !== 'imposters';
  return verdict?.mode === 'solo' ? !verdict.timedOut : verdict?.outcome === 'caught';
};

/** The sound that goes with what just changed on the TV, if any. */
export const effectFor = (before: RoomView, room: RoomView): Sound | null => {
  const { phase } = room;
  if (before.phase !== phase || before.step !== room.step) {
    if (phase === 'votes') return 'reveal';
    if (phase === 'answer') return room.quiz?.results.at(-1) ? 'success' : 'reveal';
    if (phase === 'verdict' && wentWell(room)) return 'success';
    if (phase === 'gameover' && wentWell(room)) return 'victory';
    return null;
  }
  if (phase === 'lobby') return room.players.length > before.players.length ? 'join' : null;
  return progress(room).done > progress(before).done ? 'done' : null;
};
