import type { QuestionCategory } from './categories.ts';
import type { Level } from './levels.ts';

/**
 * The read model of a party room: what the server sends to the browsers
 * connected to it (players' phones and the optional TV display).
 *
 * The server never broadcasts raw state. Every connection receives a RoomView
 * built for it, so a phone only ever learns its own role and the TV never
 * learns anything the whole room shouldn't know yet.
 *
 * The write side lives in ./commands.
 */

/** classic: the group votes imposters out. solo: everyone plays for their own points. */
export type GameMode = 'classic' | 'solo' | 'quiz';

/**
 * The host moves the game from one phase to the next by hand; nothing is on a timer.
 *
 *   classic: lobby → reveal → discussion → voting → votes → verdict
 *            → discussion (next round) or gameover
 *   solo:    lobby → reveal → discussion → guessing → voting → votes → verdict
 *            → scores → reveal (next word) or gameover
 *   quiz:    lobby → reveal → hint → question → answer (repeated) → voting → votes
 *            → verdict → gameover
 */
export type Phase =
  | 'lobby'
  | 'reveal'
  | 'discussion'
  | 'guessing'
  | 'hint'
  | 'question'
  | 'answer'
  | 'voting'
  | 'votes'
  | 'verdict'
  | 'scores'
  | 'gameover';

export type Role = 'Imposter' | 'Civilian';

export interface RoomConfig {
  mode: GameMode;
  imposterCount: number;
  /** Number of words in solo mode, or questions in quiz mode. Ignored in classic mode. */
  rounds: number;
  /**
   * Null to talk it out before an untimed vote. Otherwise the clues lead straight
   * to a vote with this many seconds on the clock.
   */
  voteSeconds: number | null;
  /** Quiz mode: time to answer each question. */
  questionSeconds: number;
  /** Quiz mode: how hard the questions are. */
  questionLevels: Level[];
  /** Quiz mode: what the questions are about. Empty means everything. */
  questionCategories: QuestionCategory[];
}

export interface PlayerView {
  id: string;
  name: string;
  /** Index into the avatar palette. Unique within a room. */
  color: number;
  isHost: boolean;
  connected: boolean;
  /** False for people who joined mid-game and are waiting for the next one. */
  playing: boolean;
  /** False once voted out (classic mode only). */
  alive: boolean;
  /** Has looked at their card (reveal), picked a word (guessing) or voted (voting). */
  done: boolean;
  score: number;
}

/** A vote target: a player id, a deliberate skip, or null if they never voted. */
export type VoteTarget = string | 'skip' | null;

export interface VoteView {
  voterId: string;
  target: VoteTarget;
}

export interface ClassicVerdict {
  mode: 'classic';
  outcome: 'caught' | 'wrong' | 'tie' | 'skipped';
  ejectedId: string | null;
  impostersLeft: number;
}

export type PointReason = 'sharpEye' | 'loneWolf' | 'decoy' | 'getaway' | 'heist' | 'fastest';

export interface SoloEntry {
  playerId: string;
  points: number;
  reasons: { reason: PointReason; points: number }[];
}

export interface SoloVerdict {
  mode: 'solo';
  imposterIds: string[];
  word: string;
  /** One entry per player in the round, best round first. */
  entries: SoloEntry[];
  /** Time ran out before every civilian had voted, so the accusations don't count. */
  timedOut: boolean;
}

export type Verdict = ClassicVerdict | SoloVerdict;

export interface FinalView {
  /** Winning side in classic mode; null in solo mode or if the host ended the game early. */
  winner: 'civilians' | 'imposters' | null;
  /** The imposters won because time ran out before every civilian had voted. */
  timedOut: boolean;
  /** The word and the imposters of the last round. */
  word: string;
  imposterIds: string[];
  /** Solo mode standings, best first. Tied players share a place. */
  standings: { playerId: string; score: number; place: number }[];
}

export interface QuizView {
  question: string;
  choices: string[];
  /** How each question so far went: true if most of the table got it right. */
  results: boolean[];
  /** The answer each player ruled out. Null until everyone has. */
  hints: { playerId: string; choice: number }[] | null;
  /** How many times each player ruled out the right answer, counting finished questions. */
  badHints: { playerId: string; count: number }[];
  /** Points so far. The vote counts once there is a verdict. */
  score: { civilians: number; imposters: number };
  /** Index of the right choice, and what everyone picked. Only once the question is over. */
  answer: number | null;
  picks: { playerId: string; choice: number | null }[] | null;
}

/** What only this player may know. */
export interface PrivateView {
  id: string;
  isHost: boolean;
  role: Role | null;
  /** The secret word, or null for an imposter. */
  word: string | null;
  vote: VoteTarget;
  /**
   * Guessing phase: the words to pick from. Everyone gets the same list and
   * everyone picks, so that nobody can tell who is really guessing.
   */
  wordChoices: string[] | null;
  wordGuess: string | null;
  /** Quiz mode: the answer their hint rules out. Imposters make up their own. */
  hint: number | null;
  /** Quiz mode: the choice they locked in. */
  choice: number | null;
  /** Quiz mode: the right answer, which only imposters get to see beforehand. */
  tipOff: string | null;
}

/** How loud the TV plays, from 0 to 100. */
export interface Volume {
  music: number;
  effects: number;
}

export interface RoomView {
  code: string;
  phase: Phase;
  /** Increases whenever the host moves things along; echoed back to ignore double taps. */
  step: number;
  config: RoomConfig;
  round: number;
  players: PlayerView[];
  /** Number of TV displays connected. */
  displays: number;
  volume: Volume;
  /** Order in which players give their clues. */
  turnOrder: string[];
  /** Whose clue it is, or null once the floor is open. */
  speakerId: string | null;
  clueRound: number;
  /** Milliseconds left to vote or answer, or null if the clock isn't running. */
  msLeft: number | null;
  /** Who voted for whom. Only present once the host has revealed the votes. */
  votes: VoteView[] | null;
  verdict: Verdict | null;
  final: FinalView | null;
  /** Quiz mode, from the first question on. */
  quiz: QuizView | null;
  /** Absent on the TV display. */
  you: PrivateView | null;
}
