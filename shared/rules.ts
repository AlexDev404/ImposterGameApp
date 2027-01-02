export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MIN_ROUNDS = 1;
export const MAX_ROUNDS = 10;
/** How long a timed vote can take. */
export const MIN_VOTE_SECONDS = 10;
export const MAX_VOTE_SECONDS = 90;
export const DEFAULT_VOTE_SECONDS = 30;
export const MAX_NAME_LENGTH = 14;
export const MAX_WORD_LENGTH = 40;
export const CODE_LENGTH = 4;
/** Halfway, so that there's room to turn it up. */
export const DEFAULT_VOLUME = { music: 50, effects: 50 };

/** Quiz mode. An odd number of questions plus a vote worth two can't end in a tie. */
export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 9;
export const MIN_QUESTION_SECONDS = 10;
export const MAX_QUESTION_SECONDS = 90;
export const QUIZ_VOTE_POINTS = 2;
/** How long everyone has to put their hint on the table. */
export const HINT_SECONDS = 20;

/**
 * Quiz mode: how many of the honest hints are wrong this time. Without any,
 * ruling out the right answer would give the imposter away at once.
 */
export const pickDudCount = (civilians: number, random: () => number = Math.random): number => {
  if (civilians < 4) return random() < 0.25 ? 1 : 0;
  return Math.floor(random() * (Math.round(civilians / 4) + 1));
};

/** Solo mode: how many words are on offer when guessing, and the fewest that make it a real guess. */
export const WORD_CHOICES = 6;
export const MIN_WORDS_SOLO = 4;

/** Solo mode scoring. */
export const POINTS = {
  /** You accused an imposter. */
  sharpEye: 2,
  /** Bonus for being the only player who did. */
  loneWolf: 1,
  /** You're innocent and someone accused you. Per accuser, up to maxDecoy. */
  decoy: 1,
  maxDecoy: 3,
  /** You're an imposter and fewer than half of the other players accused you. */
  getaway: 3,
  /** You're an imposter and picked out the secret word. */
  heist: 2,
  /** You were the first to tap the secret word. An imposter gets more for it. */
  fastest: 1,
  fastestImposter: 2,
} as const;

/** Civilians must outnumber imposters, otherwise the game is over before it starts. */
export const maxImposters = (playerCount: number): number =>
  Math.max(1, Math.floor((playerCount - 1) / 2));

/**
 * Picks `count` distinct indices, favouring those that have been imposter less
 * often. Everyone keeps a chance, so the result is fair without being predictable.
 */
export const pickImposters = (
  timesImposter: number[],
  count: number,
  random: () => number = Math.random,
): number[] => {
  const maxFrequency = Math.max(0, ...timesImposter);
  const weights = timesImposter.map(freq => maxFrequency - freq + 1);
  const available = timesImposter.map((_, index) => index);
  const picked: number[] = [];

  while (picked.length < count && available.length > 0) {
    const totalWeight = available.reduce((sum, index) => sum + weights[index], 0);
    let roll = random() * totalWeight;
    // The last index is the fallback in case of floating point inaccuracies.
    let position = available.length - 1;
    for (let i = 0; i < available.length; i++) {
      if (roll < weights[available[i]]) {
        position = i;
        break;
      }
      roll -= weights[available[i]];
    }
    picked.push(...available.splice(position, 1));
  }
  return picked.sort((a, b) => a - b);
};

export const shuffle = <T,>(items: readonly T[], random: () => number = Math.random): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
