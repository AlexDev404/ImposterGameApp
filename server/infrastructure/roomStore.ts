import { randomInt } from 'node:crypto';
import { CODE_LENGTH } from '../../shared/rules.ts';
import { GameError, Room } from '../domain/room.ts';

/** No vowels, so codes never spell anything; no lookalikes of digits either. */
const CODE_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const MAX_ROOMS = 2000;
const IDLE_MS = 30 * 60 * 1000;

/** A room plus everything about it that isn't part of the game. */
export interface RoomSession {
  readonly room: Room;
  /** Secret token → player id. */
  readonly tokens: Map<string, string>;
  /** Open event streams: one per connected tab, keyed by a callback that wakes it. */
  readonly streams: Map<() => void, { playerId: string | null }>;
  lastActive: number;
  /** Fires when a timed vote or question runs out. */
  clock?: ReturnType<typeof setTimeout>;
}

/** In-memory rooms. They live as long as the party does. */
export class RoomStore {
  private readonly sessions = new Map<string, RoomSession>();

  create(): RoomSession {
    this.dropIdle();
    if (this.sessions.size >= MAX_ROOMS) throw new GameError('The server is full. Try again later.');
    let code: string;
    do {
      code = Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('');
    } while (this.sessions.has(code));
    const session: RoomSession = {
      room: new Room(code), tokens: new Map(), streams: new Map(), lastActive: Date.now(),
    };
    this.sessions.set(code, session);
    return session;
  }

  get(code: string): RoomSession | undefined {
    return this.sessions.get(code);
  }

  delete(code: string): void {
    this.sessions.delete(code);
  }

  /** Forgets rooms nobody has been connected to for a while. */
  dropIdle(now = Date.now()): void {
    for (const [code, session] of this.sessions) {
      if (session.streams.size === 0 && now - session.lastActive > IDLE_MS) this.sessions.delete(code);
    }
  }
}
