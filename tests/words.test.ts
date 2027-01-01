import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commandSchema } from '../shared/commands.ts';
import { STARTER_WORDS } from '../words.ts';

test('the starter words are unique and a room accepts them all', () => {
  assert.ok(STARTER_WORDS.length > 1300);
  assert.equal(new Set(STARTER_WORDS.map(word => word.toLowerCase())).size, STARTER_WORDS.length);
  const command = commandSchema.parse({ type: 'startGame', words: STARTER_WORDS });
  assert.deepEqual(command, { type: 'startGame', words: STARTER_WORDS });
});
