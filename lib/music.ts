import type { RoomView } from '../shared/protocol';

export type Track = 'lobby' | 'talk' | 'guess' | 'quiz' | 'vote' | 'win' | 'lose';

/** What the TV plays right now. Neighboring phases share a track, so that the music isn't forever starting over. */
export const trackFor = ({ phase, verdict, final, config }: RoomView): Track => {
  switch (phase) {
    case 'lobby': return 'lobby';
    case 'reveal': return config.mode === 'quiz' ? 'quiz' : 'talk';
    case 'discussion': return 'talk';
    case 'guessing': return 'guess';
    case 'hint':
    case 'question':
    case 'answer': return 'quiz';
    case 'voting':
    case 'votes': return 'vote';
    case 'verdict':
    case 'scores': {
      const isGood = verdict?.mode === 'solo' ? !verdict.timedOut : verdict?.outcome === 'caught';
      return isGood ? 'win' : 'lose';
    }
    case 'gameover': return final?.timedOut || final?.winner === 'imposters' ? 'lose' : 'win';
  }
};
