import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RoomView } from '../shared/protocol';
import { climbers, scoreboard } from '../lib/scoreboard';

const roomWith = (scores: Record<string, [before: number, points: number]>) => ({
  players: Object.entries(scores).map(([id, [before, points]]) => ({ id, score: before + points })),
  verdict: {
    mode: 'solo',
    entries: Object.entries(scores).map(([playerId, [, points]]) => ({ playerId, points, reasons: [] })),
  },
}) as unknown as RoomView;

const order = (rows: ReturnType<typeof scoreboard>['before']) => rows.map(row => row.player.id).join('');

test('the board goes from last round’s order to the new one', () => {
  const board = scoreboard(roomWith({ a: [5, 0], b: [3, 3], c: [1, 1], d: [0, 4] }));
  assert.equal(order(board.before), 'abcd');
  assert.equal(order(board.after), 'badc');
  assert.deepEqual(climbers(board), ['d', 'b']);
  assert.deepEqual(board.before.map(row => row.before), [5, 3, 1, 0]);
});

test('catching up with someone is not passing them', () => {
  const board = scoreboard(roomWith({ a: [2, 2], b: [4, 0] }));
  assert.equal(order(board.after), 'ba');
  assert.deepEqual(climbers(board), []);
});
