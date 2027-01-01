/** What a word or a quiz question is about. Choosing none means everything. */
export const WORD_CATEGORIES = ['animals', 'food', 'nature', 'places', 'people', 'things', 'fun', 'ideas'] as const;
export type WordCategory = (typeof WORD_CATEGORIES)[number];
export const WORD_CATEGORY_NAMES: Record<WordCategory, string> = {
  animals: 'Animals',
  food: 'Food & drink',
  nature: 'Nature & space',
  places: 'Places & travel',
  people: 'People',
  things: 'Everyday things',
  fun: 'Sports & fun',
  ideas: 'Ideas',
};

export const QUESTION_CATEGORIES = ['general', 'geography', 'history', 'science', 'arts', 'screen', 'music', 'sports'] as const;
export type QuestionCategory = (typeof QUESTION_CATEGORIES)[number];
export const QUESTION_CATEGORY_NAMES: Record<QuestionCategory, string> = {
  general: 'General',
  geography: 'Geography',
  history: 'History & myths',
  science: 'Science & nature',
  arts: 'Art & books',
  screen: 'Film & TV',
  music: 'Music',
  sports: 'Sports & games',
};
