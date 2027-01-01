import WORDS from './data/words.json';
import { LEVELS, type Level } from './shared/levels';

const levels = new Map<string, Level>();
const words: string[] = [];
for (const level of LEVELS) {
  for (const word of WORDS[level]) {
    levels.set(word.toLowerCase(), level);
    words.push(word);
  }
}

/** Sorted, so that the word pool is easy to look through. */
export const STARTER_WORDS: string[] = words.sort((a, b) => a.localeCompare(b));

/** Words that people added themselves have no level. */
export const levelOf = (word: string): Level | undefined => levels.get(word.toLowerCase());

/** The words to play with. People's own words are always in. */
export const wordsAtLevels = (pool: string[], chosen: readonly Level[]): string[] =>
  pool.filter(word => {
    const level = levelOf(word);
    return !level || chosen.includes(level);
  });
