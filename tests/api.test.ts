import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Command } from '../shared/commands';
import type { RoomView } from '../shared/protocol';
import { createApp } from '../server/app';
import { WORDS } from './helpers';

const setUp = () => {
  const app = createApp();
  const post = (path: string, body: unknown, token?: string) =>
    app.request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
    });
  const create = async (name: string) =>
    (await post('/api/rooms', { name })).json() as Promise<{ code: string; token: string }>;
  const join = async (code: string, name: string) =>
    (await post(`/api/rooms/${code}/players`, { name })).json() as Promise<{ code: string; token: string }>;
  const send = (code: string, token: string, command: Command) =>
    post(`/api/rooms/${code}/commands`, command, token);
  return { app, post, create, join, send };
};

/** Reads server-sent events one at a time. */
const openStream = async (app: ReturnType<typeof createApp>, path: string) => {
  const abort = new AbortController();
  const response = await app.request(path, { signal: abort.signal });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  const next = async (): Promise<{ event: string; data: string }> => {
    while (!buffer.includes('\n\n')) {
      const { value, done } = await reader.read();
      if (done) throw new Error('stream ended');
      buffer += value;
    }
    const [raw] = buffer.split('\n\n', 1);
    buffer = buffer.slice(raw.length + 2);
    return { event: /event: (.*)/.exec(raw)![1], data: /data: (.*)/.exec(raw)?.[1] ?? '' };
  };
  const until = async (accept: (room: RoomView) => boolean): Promise<RoomView> => {
    for (;;) {
      const { event, data } = await next();
      if (event === 'room' && accept(JSON.parse(data))) return JSON.parse(data);
    }
  };
  return { next, until, close: () => reader.cancel() };
};

test('rejects bad input, unknown rooms, strangers and non-hosts', async () => {
  const { app, post, create, join, send } = setUp();
  const blank = await post('/api/rooms', { name: '   ' });
  assert.equal(blank.status, 400);
  assert.deepEqual(await blank.json(), { message: 'Enter a name first.' });
  assert.equal((await post('/api/rooms/ZZZZ/players', { name: 'Ana' })).status, 404);
  assert.equal((await app.request('/api/rooms/ZZZZ')).status, 404);

  const host = await create('Ana');
  const guest = await join(host.code.toLowerCase(), 'Ben');
  assert.equal(guest.code, host.code, 'codes are not case sensitive');
  assert.equal((await post(`/api/rooms/${host.code}/players`, { name: 'ana' })).status, 409);
  assert.equal((await send(host.code, 'nonsense', { type: 'leave' })).status, 403);
  assert.equal((await send(host.code, guest.token, { type: 'startGame', words: WORDS })).status, 403);
  assert.equal((await app.request(`/api/rooms/${host.code}?token=nonsense`)).status, 403);
  assert.equal((await send(host.code, host.token, { type: 'startGame', words: WORDS })).status, 409);
});

test('streams each viewer their own view and tells the TV who is connected', async () => {
  const { app, create, join, send } = setUp();
  const host = await create('Ana');
  const ben = await join(host.code, 'Ben');
  await join(host.code, 'Cleo');

  const tv = await openStream(app, `/api/rooms/${host.code}/stream`);
  const first = await tv.until(() => true);
  assert.equal(first.you, null);
  assert.ok(first.players.every(p => !p.connected));

  const phone = await openStream(app, `/api/rooms/${host.code}/stream?token=${ben.token}`);
  await tv.until(room => room.players[1].connected);
  assert.equal((await phone.until(room => room.displays === 1)).you!.isHost, false);

  assert.equal((await send(host.code, host.token, { type: 'startGame', words: WORDS })).status, 204);
  assert.ok((await phone.until(room => room.phase === 'reveal')).you!.role);
  assert.equal((await tv.until(room => room.phase === 'reveal')).you, null);

  await phone.close();
  await tv.until(room => !room.players[1].connected);
  await tv.close();
});

test('removing a player ends their stream, and the room closes with its last player', async () => {
  const { app, create, join, send } = setUp();
  const host = await create('Ana');
  const ben = await join(host.code, 'Ben');
  const phone = await openStream(app, `/api/rooms/${host.code}/stream?token=${ben.token}`);
  const view = await phone.until(() => true);
  await send(host.code, host.token, { type: 'removePlayer', playerId: view.you!.id });
  let event = await phone.next();
  while (event.event === 'room') event = await phone.next();
  assert.equal(event.event, 'gone');

  const tv = await openStream(app, `/api/rooms/${host.code}/stream`);
  await tv.until(() => true);
  await send(host.code, host.token, { type: 'leave' });
  assert.equal((await app.request(`/api/rooms/${host.code}`)).status, 404);
  event = await tv.next();
  while (event.event === 'room') event = await tv.next();
  assert.equal(event.event, 'gone');
});

test('the TV sets the volume without a seat, and everyone sees it', async () => {
  const { app, create } = setUp();
  const { code, token } = await create('Ana');
  const put = (path: string, body: unknown) =>
    app.request(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const stream = await openStream(app, `/api/rooms/${code}/stream?token=${token}`);
  assert.equal((await put(`/api/rooms/${code}/volume`, { music: 20, effects: 80 })).status, 204);
  const room = await stream.until(view => view.volume.music === 20);
  assert.equal(room.volume.effects, 80);
  await stream.close();
  assert.equal((await put(`/api/rooms/${code}/volume`, { music: 101, effects: 0 })).status, 400);
  assert.equal((await put('/api/rooms/ZZZZ/volume', { music: 1, effects: 1 })).status, 404);
});
