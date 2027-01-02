import type { PlayerView, RoomView, SoloEntry } from '../shared/protocol';

export interface ScoreRow {
  player: PlayerView;
  entry: SoloEntry;
  before: number;
}

/** Free-for-all: the board as it was before this round and as it is now, best first. */
export const scoreboard = (room: RoomView): { before: ScoreRow[]; after: ScoreRow[] } => {
  if (room.verdict?.mode !== 'solo') return { before: [], after: [] };
  const entries = new Map(room.verdict.entries.map(entry => [entry.playerId, entry]));
  const before = room.players
    .flatMap(player => {
      const entry = entries.get(player.id);
      return entry ? [{ player, entry, before: player.score - entry.points }] : [];
    })
    .sort((a, b) => b.before - a.before);
  // From the old order, so that nobody trades places over a tie.
  return { before, after: [...before].sort((a, b) => b.player.score - a.player.score) };
};

/** Who passed someone, lowest place first. */
export const climbers = ({ before, after }: ReturnType<typeof scoreboard>): string[] =>
  after
    .filter((row, place) => before.indexOf(row) > place)
    .map(row => row.player.id)
    .reverse();
