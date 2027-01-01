import type { RoomConfig, RoomView } from '../shared/protocol';
import { projectRoom } from '../server/application/queries';
import { Room } from '../server/domain/room';

export const WORDS = ['Apple', 'Banana', 'Carrot', 'Dog', 'Elephant', 'Forest', 'Guitar'];

/** A seeded generator, so that a failing test fails the same way every time. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

/** Drives a Room the way the host's and players' phones would. */
export class Table {
  readonly room: Room;
  readonly ids: string[];
  time = 0;

  constructor(size: number, config: Partial<RoomConfig> = {}, seed = 1) {
    this.room = new Room('TEST', seeded(seed), () => this.time);
    this.ids = Array.from({ length: size }, (_, i) => `p${i}`);
    for (const id of this.ids) {
      this.room.addPlayer(id, `Player ${id}`);
      this.room.setConnected(id, true);
    }
    this.room.configure({ mode: 'classic', imposterCount: 1, rounds: 3, voteSeconds: null, ...config });
  }

  view(id: string | null = null): RoomView {
    return projectRoom(this.room.state, id, 0, this.time);
  }

  get phase() {
    return this.room.state.phase;
  }

  get imposters(): string[] {
    return this.room.state.players.filter(p => p.role === 'Imposter').map(p => p.id);
  }

  get civilians(): string[] {
    return this.room.state.players.filter(p => p.role === 'Civilian').map(p => p.id);
  }

  next(): void {
    this.room.advance(this.room.state.step);
  }

  advanceTo(phase: RoomView['phase']): void {
    for (let i = 0; i < 12 && this.phase !== phase; i++) this.next();
    if (this.phase !== phase) throw new Error(`Never reached ${phase}, stuck in ${this.phase}`);
  }

  vote(votes: Record<string, string>): void {
    for (const [voter, target] of Object.entries(votes)) this.room.castVote(voter, target);
  }
}
