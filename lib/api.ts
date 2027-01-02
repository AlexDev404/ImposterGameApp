import { hc } from 'hono/client';
import type { AppType } from '../server/app';
import type { Command } from '../shared/commands';
import type { Volume } from '../shared/protocol';

/** A seat in a room: with a token you're a player, without one you're a TV. */
export interface Seat {
  code: string;
  token: string | null;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const UNREACHABLE = "Can't reach the party server. Check your connection and try again.";

const client = hc<AppType>(window.location.origin);

const unwrap = async <T extends Response | { ok: boolean; status: number; json(): Promise<unknown> }>(
  request: Promise<T>,
): Promise<T> => {
  let response: T;
  try {
    response = await request;
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
  if (response.ok) return response;
  const body = await response.json().catch(() => null) as { message?: string } | null;
  // Without a message this didn't come from our server, e.g. a static host's 404 page.
  throw body?.message ? new ApiError(body.message, response.status) : new ApiError(UNREACHABLE, 0);
};

const readSeat = async (response: { json(): Promise<unknown> }): Promise<Seat> => {
  const seat = await response.json().catch(() => null) as Seat | null;
  if (!seat?.code) throw new ApiError(UNREACHABLE, 0);
  return seat;
};

export const createRoom = async (name: string): Promise<Seat> =>
  readSeat(await unwrap(client.api.rooms.$post({ json: { name } })));

export const joinRoom = async (code: string, name: string): Promise<Seat> =>
  readSeat(await unwrap(client.api.rooms[':code'].players.$post({ param: { code }, json: { name } })));

/** Throws an ApiError if this seat is no longer valid. */
export const checkSeat = async ({ code, token }: Seat): Promise<void> => {
  const url = client.api.rooms[':code'].$url({ param: { code } });
  if (token) url.searchParams.set('token', token);
  await unwrap(fetch(url));
};

export const sendCommand = async ({ code, token }: Seat, command: Command): Promise<void> => {
  await unwrap(client.api.rooms[':code'].commands.$post(
    { param: { code }, json: command },
    { headers: { Authorization: `Bearer ${token}` } },
  ));
};

export const sendVolume = async (code: string, volume: Volume): Promise<void> => {
  await unwrap(client.api.rooms[':code'].volume.$put({ param: { code }, json: volume }));
};

export const openStream = ({ code, token }: Seat): EventSource => {
  const url = client.api.rooms[':code'].stream.$url({ param: { code } });
  if (token) url.searchParams.set('token', token);
  return new EventSource(url);
};

/**
 * Where other devices should go to open the game. Usually that's this page's
 * own origin, unless it was opened as localhost, which only works on this computer.
 */
export const fetchJoinOrigin = async (): Promise<string> => {
  const response = await unwrap(client.api.network.$get());
  return (await response.json()).lanOrigin ?? window.location.origin;
};
