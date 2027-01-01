import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commandSchema } from '../shared/commands.ts';
import { WORD_CATEGORIES } from '../shared/categories.ts';
import { LEVELS } from '../shared/levels.ts';
import { STARTER_WORDS, chooseWords, labelsOf } from '../words.ts';

test('the starter words are unique and a room accepts them all', () => {
  assert.ok(STARTER_WORDS.length > 1300);
  assert.equal(new Set(STARTER_WORDS.map(word => word.toLowerCase())).size, STARTER_WORDS.length);
  const command = commandSchema.parse({ type: 'startGame', words: STARTER_WORDS });
  assert.deepEqual(command, { type: 'startGame', words: STARTER_WORDS });
});

test('levels split the starter words, and always keep your own', () => {
  const pool = ['My Own Word', ...STARTER_WORDS];
  for (const level of LEVELS) {
    const words = chooseWords(pool, [level], []);
    assert.ok(words.length > 150, level);
    assert.ok(words.includes('My Own Word'));
    assert.ok(words.slice(1).every(word => labelsOf(word)?.level === level));
  }
  assert.deepEqual(chooseWords(pool, LEVELS, []), pool);
});

test('every category has words, and choosing some leaves out the rest', () => {
  const pool = ['My Own Word', ...STARTER_WORDS];
  for (const category of WORD_CATEGORIES) {
    const words = chooseWords(pool, LEVELS, [category]);
    assert.ok(words.length > 100, category);
    assert.ok(words.includes('My Own Word'));
    assert.ok(words.slice(1).every(word => labelsOf(word)?.category === category));
  }
});
