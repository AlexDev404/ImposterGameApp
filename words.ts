import WORDS from './data/words.json';
import { WORD_CATEGORIES, type WordCategory } from './shared/categories';
import { LEVELS, type Level } from './shared/levels';

const labels = new Map<string, { level: Level; category: WordCategory }>();
const words: string[] = [];
for (const category of WORD_CATEGORIES) {
  for (const level of LEVELS) {
    for (const word of WORDS[category][level]) {
      labels.set(word.toLowerCase(), { level, category });
      words.push(word);
    }
  }
}

/** Sorted, so that the word pool is easy to look through. */
export const STARTER_WORDS: string[] = words.sort((a, b) => a.localeCompare(b));

/** Words that people added themselves have no labels. */
export const labelsOf = (word: string) => labels.get(word.toLowerCase());

/** The words to play with. No categories means all of them, and people's own words are always in. */
export const chooseWords = (pool: string[], levels: readonly Level[], categories: readonly WordCategory[]): string[] =>
  pool.filter(word => {
    const label = labelsOf(word);
    return !label || (levels.includes(label.level) && (categories.length === 0 || categories.includes(label.category)));
  });
