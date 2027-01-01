import type { QuestionCategory } from '../../shared/categories.ts';
import type { Level } from '../../shared/levels.ts';
import openTriviaDb from '../../data/questions/open-trivia-db.json';
import openTriviaQa from '../../data/questions/open-trivia-qa.json';
import original from '../../data/questions/original.json';

export interface Question {
  question: string;
  answer: string;
  wrong: string[];
  category: QuestionCategory;
  level: Level;
}

/** Only the server may import these, or anyone could look up the answers in the browser. */
export const QUESTIONS = [...original, ...openTriviaQa, ...openTriviaDb] as Question[];
