import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import LOOPS from '../data/music.json';
import { effectFor, trackFor } from '../lib/music';
import { Table, WORDS } from './helpers';

test('every track has its file', () => {
  for (const track of Object.keys(LOOPS)) assert.ok(existsSync(`public/music/${track}.mp3`), track);
});

test('the TV has a track for every phase, and the vote sounds different from the talk', () => {
  const table = new Table(5);
  assert.equal(trackFor(table.view()), 'lobby');
  table.room.start(WORDS);
  assert.equal(trackFor(table.view()), 'cards');
  table.advanceTo('discussion');
  assert.equal(trackFor(table.view()), 'talk');
  table.advanceTo('voting');
  assert.equal(trackFor(table.view()), 'vote');
});

test('the TV pops when someone joins or votes, and says nothing twice', () => {
  const table = new Table(4);
  const lobby = table.view();
  table.room.addPlayer('late', 'Late');
  assert.equal(effectFor(lobby, table.view()), 'join');
  assert.equal(effectFor(table.view(), table.view()), null);
  table.room.start(WORDS);
  table.advanceTo('voting');
  const before = table.view();
  table.vote({ p0: 'p1' });
  assert.equal(effectFor(before, table.view()), 'done');
});

test('only a good ending gets a fanfare', () => {
  for (const isCaught of [true, false]) {
    const table = new Table(4);
    table.room.start(WORDS);
    table.advanceTo('voting');
    const target = isCaught ? table.imposters[0] : table.civilians[0];
    for (const id of table.ids) if (id !== target) table.vote({ [id]: target });
    table.advanceTo('votes');
    const votes = table.view();
    table.advanceTo('verdict');
    assert.equal(effectFor(votes, table.view()), isCaught ? 'success' : null);
    assert.equal(trackFor(table.view()), isCaught ? 'win' : 'lose');
  }
});
