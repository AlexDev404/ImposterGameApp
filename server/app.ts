import { networkInterfaces } from 'node:os';
import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { streamSSE } from 'hono/streaming';
import type { ZodType } from 'zod';
import { codeSchema, commandSchema, nameSchema, volumeSchema } from '../shared/commands.ts';
import { ForbiddenError, NotFoundError, PartyRooms } from './application/partyRooms.ts';
import { GameError } from './domain/room.ts';
import { RoomStore } from './infrastructure/roomStore.ts';

/** Keeps proxies from closing quiet streams and lets browsers notice dead ones. */
const HEARTBEAT_MS = 15_000;

const validate = <Target extends 'json' | 'param', Schema extends ZodType>(target: Target, schema: Schema) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      return c.json({ message: result.error.issues[0]?.message ?? 'Invalid request.' }, 400);
    }
  });

/** This computer's address on the local network, for when it was opened as "localhost". */
const lanAddress = (): string | null => {
  const addresses = Object.values(networkInterfaces())
    .flatMap(list => list ?? [])
    .filter(a => a.family === 'IPv4' && !a.internal)
    .map(a => a.address);
  return addresses.find(a => a.startsWith('192.168.')) ?? addresses[0] ?? null;
};

export const createApp = (rooms = new PartyRooms(new RoomStore())) =>
  new Hono()
    .onError((error, c) => {
      if (error instanceof GameError) return c.json({ message: error.message }, 409);
      if (error instanceof NotFoundError) return c.json({ message: error.message }, 404);
      if (error instanceof ForbiddenError) return c.json({ message: error.message }, 403);
      console.error(error);
      return c.json({ message: 'Something went wrong on the server.' }, 500);
    })
    .use('/api/*', bodyLimit({
      maxSize: 256 * 1024,
      onError: c => c.json({ message: 'Your word pool is too big.' }, 413),
    }))

    // Commands
    .post('/api/rooms', validate('json', nameSchema), c =>
      c.json(rooms.createRoom(c.req.valid('json').name), 201))
    .post('/api/rooms/:code/players', validate('param', codeSchema), validate('json', nameSchema), c =>
      c.json(rooms.joinRoom(c.req.valid('param').code, c.req.valid('json').name), 201))
    .post('/api/rooms/:code/commands', validate('param', codeSchema), validate('json', commandSchema), c => {
      const token = c.req.header('Authorization')?.replace(/^Bearer /, '') ?? '';
      rooms.execute(c.req.valid('param').code, token, c.req.valid('json'));
      return c.body(null, 204);
    })
    // The TV has no seat and so no token. Anyone with the code may open a TV, and so may turn it down.
    .put('/api/rooms/:code/volume', validate('param', codeSchema), validate('json', volumeSchema), c => {
      rooms.setVolume(c.req.valid('param').code, c.req.valid('json'));
      return c.body(null, 204);
    })

    // Queries
    .get('/api/rooms/:code', validate('param', codeSchema), c =>
      c.json(rooms.getView(c.req.valid('param').code, c.req.query('token') ?? null)))
    .get('/api/rooms/:code/stream', validate('param', codeSchema), c => {
      const { code } = c.req.valid('param');
      // EventSource can't send headers, so the token travels in the query string.
      const token = c.req.query('token') ?? null;
      rooms.getView(code, token); // Reject bad requests before the stream starts.

      c.header('X-Accel-Buffering', 'no');
      return streamSSE(c, async stream => {
        let changed = true;
        let wake = () => {};
        const unsubscribe = rooms.subscribe(code, token, () => {
          changed = true;
          wake();
        });
        stream.onAbort(() => {
          unsubscribe();
          wake();
        });
        try {
          while (!stream.aborted) {
            if (changed) {
              changed = false;
              await stream.writeSSE({ event: 'room', data: JSON.stringify(rooms.getView(code, token)) });
            } else {
              await stream.writeSSE({ event: 'ping', data: '' });
            }
            if (changed || stream.aborted) continue;
            await new Promise<void>(resolve => {
              const timer = setTimeout(resolve, HEARTBEAT_MS);
              wake = () => {
                clearTimeout(timer);
                resolve();
              };
            });
          }
        } catch (error) {
          if (!(error instanceof ForbiddenError || error instanceof NotFoundError)) throw error;
          await stream.writeSSE({ event: 'gone', data: error.message });
        } finally {
          unsubscribe();
        }
      });
    })
    .get('/api/network', c => {
      const url = new URL(c.req.url);
      const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
      const address = isLocal ? lanAddress() : null;
      return c.json({ lanOrigin: address && `http://${address}${url.port ? `:${url.port}` : ''}` });
    });

export type AppType = ReturnType<typeof createApp>;
