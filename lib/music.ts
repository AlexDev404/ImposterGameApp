import type { RoomView } from '../shared/protocol';
import { progress } from './room';
import type { Sound } from './sounds';

export type Track = 'lobby' | 'talk' | 'quiz';

/** What the TV plays right now. The lobby's song returns once the talking is over. */
export const trackFor = (room: RoomView): Track => {
  switch (room.phase) {
    case 'reveal': return room.config.mode === 'quiz' ? 'quiz' : 'talk';
    case 'discussion': return 'talk';
    case 'hint':
    case 'question':
    case 'answer': return 'quiz';
    case 'lobby':
    case 'guessing':
    case 'voting':
    case 'votes':
    case 'verdict':
    case 'scores':
    case 'gameover': return 'lobby';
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
