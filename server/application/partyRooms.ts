import { randomUUID } from 'node:crypto';
import { HOST_COMMANDS, type Command } from '../../shared/commands.ts';
import type { RoomView, Volume } from '../../shared/protocol.ts';
import { GameError, type Room } from '../domain/room.ts';
import type { RoomSession, RoomStore } from '../infrastructure/roomStore.ts';
import { projectRoom } from './queries.ts';

export class NotFoundError extends Error {}
export class ForbiddenError extends Error {}

const ROOM_GONE = "That room doesn't exist. Check the code, or start a new one.";
/** Lets votes and answers that were sent in the last moment arrive. */
const GRACE_MS = 500;
const NOT_IN_ROOM = "You're no longer in this room.";

/** One handler per command. They only ever change the room; they return nothing. */
const handlers: {
  [T in Command['type']]: (room: Room, playerId: string, command: Extract<Command, { type: T }>) => void;
} = {
  markReady: (room, playerId) => room.markReady(playerId),
  guessWord: (room, playerId, { word }) => room.guessWord(playerId, word),
  shareHint: (room, playerId, { choice, step }) => room.shareHint(playerId, choice, step),
  answer: (room, playerId, { choice, step }) => room.answer(playerId, choice, step),
  castVote: (room, playerId, { target }) => room.castVote(playerId, target),
  claimHost: (room, playerId) => room.claimHost(playerId),
  leave: (room, playerId) => room.removePlayer(playerId),
  configure: (room, _, { config }) => room.configure(config),
  startGame: (room, _, { words }) => room.start(words),
  advance: (room, _, { step }) => room.advance(step),
  nextSpeaker: (room, _, { step }) => room.nextSpeaker(step),
  startClueRound: (room, _, { step }) => room.startClueRound(step),
  endGame: room => room.endGame(),
  removePlayer: (room, playerId, command) => {
    if (command.playerId === playerId) throw new GameError("You can't remove yourself. Leave instead.");
    room.removePlayer(command.playerId);
  },
};

/**
 * Application layer. Commands go in through `createRoom`, `joinRoom` and
 * `execute`; views come out through `getView` and `subscribe`. The two sides
 * meet only in the Room aggregate: a command changes it, then every open stream
 * is told to project itself a new view.
 */
export class PartyRooms {
  constructor(private readonly store: RoomStore) {}

  // --- Commands -------------------------------------------------------------

  createRoom(name: string): { code: string; token: string } {
    const session = this.store.create();
    return this.enrol(session, name);
  }

  joinRoom(code: string, name: string): { code: string; token: string } {
    return this.enrol(this.session(code), name);
  }

  execute(code: string, token: string, command: Command): void {
    const session = this.session(code);
    const playerId = this.authenticate(session, token);
    if (HOST_COMMANDS.has(command.type) && session.room.state.hostId !== playerId) {
      throw new ForbiddenError('Only the host can do that.');
    }
    const handle = handlers[command.type] as (room: Room, playerId: string, command: Command) => void;
    handle(session.room, playerId, command);
    this.publish(session);
    if (!session.room.state.hostId) this.store.delete(code); // The last player left.
  }

  setVolume(code: string, volume: Volume): void {
    const session = this.session(code);
    session.room.setVolume(volume);
    this.publish(session);
  }

  // --- Queries --------------------------------------------------------------

  /** The room as one viewer sees it. Without a token, that's the public TV view. */
  getView(code: string, token: string | null): RoomView {
    const session = this.session(code);
    return this.project(session, token === null ? null : this.authenticate(session, token));
  }

  /** Calls `onChange` whenever the view may have changed. Also tracks who is connected. */
  subscribe(code: string, token: string | null, onChange: () => void): () => void {
    const session = this.session(code);
    const playerId = token === null ? null : this.authenticate(session, token);
    session.streams.set(onChange, { playerId });
    this.updatePresence(session, playerId);
    return () => {
      if (session.streams.delete(onChange)) this.updatePresence(session, playerId);
    };
  }

  // --- Internals ------------------------------------------------------------

  private session(code: string): RoomSession {
    const session = this.store.get(code.toUpperCase());
    if (!session) throw new NotFoundError(ROOM_GONE);
    return session;
  }

  private authenticate({ room, tokens }: RoomSession, token: string): string {
    const playerId = tokens.get(token);
    if (!playerId || !room.has(playerId)) throw new ForbiddenError(NOT_IN_ROOM);
    return playerId;
  }

  private enrol(session: RoomSession, name: string) {
    const playerId = randomUUID();
    const token = randomUUID();
    session.room.addPlayer(playerId, name);
    session.tokens.set(token, playerId);
    this.publish(session);
    return { code: session.room.state.code, token };
  }

  private project({ room, streams }: RoomSession, playerId: string | null): RoomView {
    const displays = [...streams.values()].filter(s => s.playerId === null).length;
    return projectRoom(room.state, playerId, displays);
  }

  /** A player is connected while at least one of their tabs is. */
  private updatePresence(session: RoomSession, playerId: string | null): void {
    if (playerId !== null && session.room.has(playerId)) {
      const connected = [...session.streams.values()].some(s => s.playerId === playerId);
      session.room.setConnected(playerId, connected);
    }
    this.publish(session);
  }

  private publish(session: RoomSession): void {
    session.lastActive = Date.now();
    this.scheduleClock(session);
    for (const wake of [...session.streams.keys()]) wake();
  }

  /** The room knows when its clock runs out, but not when that moment has come. */
  private scheduleClock(session: RoomSession): void {
    clearTimeout(session.clock);
    const { deadline } = session.room.state;
    if (deadline === null) return;
    session.clock = setTimeout(() => {
      session.room.expireClock();
      this.publish(session);
    }, Math.max(0, deadline - Date.now()) + GRACE_MS);
  }
}
