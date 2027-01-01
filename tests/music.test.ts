import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import LOOPS from '../data/music.json';
import { trackFor } from '../lib/music';
import { Table, WORDS } from './helpers';

test('every track has its file', () => {
  for (const track of Object.keys(LOOPS)) assert.ok(existsSync(`public/music/${track}.mp3`), track);
});

test('the TV has a track for every phase, and the vote sounds different from the talk', () => {
  const table = new Table(5);
  assert.equal(trackFor(table.view()), 'lobby');
  table.room.start(WORDS);
  assert.equal(trackFor(table.view()), 'talk');
  table.advanceTo('voting');
  assert.equal(trackFor(table.view()), 'vote');
});
