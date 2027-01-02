import { QUESTION_CATEGORIES } from './categories.ts';
import { LEVELS } from './levels.ts';
import { z } from 'zod';
import { CODE_LENGTH, MAX_NAME_LENGTH, MAX_QUESTION_SECONDS, MAX_ROUNDS, MAX_VOTE_SECONDS, MAX_WORD_LENGTH, MIN_QUESTION_SECONDS, MIN_ROUNDS,
  MIN_VOTE_SECONDS } from './rules.ts';

/** The write side of a party room: everything a browser can ask the server to do. */

export const nameSchema = z.object({
  name: z.string().trim()
    .min(1, 'Enter a name first.')
    .max(MAX_NAME_LENGTH, `Keep your name to ${MAX_NAME_LENGTH} characters.`),
});

export const codeSchema = z.object({
  code: z.string().trim().toUpperCase().length(CODE_LENGTH, `Room codes have ${CODE_LENGTH} letters.`),
});

const percent = z.number().int().min(0).max(100);
export const volumeSchema = z.object({ music: percent, effects: percent });

/** Echoes the `step` the host was looking at, so a double tap can't skip a phase. */
const step = z.number().int();

export const commandSchema = z.discriminatedUnion('type', [
  // Any player
  z.object({ type: z.literal('markReady') }),
  z.object({ type: z.literal('guessWord'), word: z.string() }),
  z.object({ type: z.literal('shareHint'), choice: z.number().int().min(0).max(3), step }),
  z.object({ type: z.literal('answer'), choice: z.number().int().min(0).max(3), step }),
  z.object({ type: z.literal('castVote'), target: z.string() }),
  z.object({ type: z.literal('claimHost') }),
  z.object({ type: z.literal('leave') }),
  // Host only
  z.object({
    type: z.literal('configure'),
    // Only what changed, so that two quick changes can't undo each other.
    config: z.object({
      mode: z.enum(['classic', 'solo', 'quiz']),
      imposterCount: z.number().int().min(1),
      rounds: z.number().int().min(MIN_ROUNDS).max(MAX_ROUNDS),
      voteSeconds: z.number().int().min(MIN_VOTE_SECONDS).max(MAX_VOTE_SECONDS).nullable(),
      questionSeconds: z.number().int().min(MIN_QUESTION_SECONDS).max(MAX_QUESTION_SECONDS),
      questionLevels: z.array(z.enum(LEVELS)).min(1).max(LEVELS.length),
      questionCategories: z.array(z.enum(QUESTION_CATEGORIES)).max(QUESTION_CATEGORIES.length),
    }).partial(),
  }),
  z.object({
    type: z.literal('startGame'),
    words: z.array(z.string().trim().min(1).max(MAX_WORD_LENGTH)).max(2000),
  }),
  z.object({ type: z.literal('advance'), step }),
  z.object({ type: z.literal('nextSpeaker'), step }),
  z.object({ type: z.literal('startClueRound'), step }),
  z.object({ type: z.literal('endGame') }),
  z.object({ type: z.literal('removePlayer'), playerId: z.string() }),
]);

export type Command = z.infer<typeof commandSchema>;

/** Commands only the host may send. */
export const HOST_COMMANDS: ReadonlySet<Command['type']> = new Set([
  'configure', 'startGame', 'advance', 'nextSpeaker', 'startClueRound', 'endGame', 'removePlayer',
]);
