import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commandSchema } from '../shared/commands.ts';
import { LEVELS } from '../shared/levels.ts';
import { STARTER_WORDS, levelOf, wordsAtLevels } from '../words.ts';

test('the starter words are unique and a room accepts them all', () => {
  assert.ok(STARTER_WORDS.length > 1300);
  assert.equal(new Set(STARTER_WORDS.map(word => word.toLowerCase())).size, STARTER_WORDS.length);
  const command = commandSchema.parse({ type: 'startGame', words: STARTER_WORDS });
  assert.deepEqual(command, { type: 'startGame', words: STARTER_WORDS });
});

test('levels split the starter words, and always keep your own', () => {
  const pool = ['My Own Word', ...STARTER_WORDS];
  for (const level of LEVELS) {
    const words = wordsAtLevels(pool, [level]);
    assert.ok(words.length > 150, level);
    assert.ok(words.includes('My Own Word'));
    assert.ok(words.slice(1).every(word => levelOf(word) === level));
  }
  assert.deepEqual(wordsAtLevels(pool, LEVELS), pool);
});
