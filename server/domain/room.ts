import type {
  ClassicVerdict, FinalView, Phase, PointReason, Role, RoomConfig, SoloEntry, SoloVerdict, Verdict,
  Volume, VoteTarget,
} from '../../shared/protocol.ts';
import {
  DEFAULT_VOLUME, HINT_SECONDS, MAX_PLAYERS, MAX_QUESTIONS, MIN_PLAYERS, MIN_QUESTIONS, MIN_WORDS_SOLO, POINTS, QUIZ_VOTE_POINTS, WORD_CHOICES,
  maxImposters, pickDudCount, pickImposters, shuffle,
} from '../../shared/rules.ts';
import { QUESTIONS, type Question } from './questions.ts';

/** A rule violation worth explaining to the person who caused it. */
export class GameError extends Error {}

export interface Player {
  id: string;
  name: string;
  color: number;
  connected: boolean;
  /** Was dealt into the current game or round. */
  playing: boolean;
  alive: boolean;
  /** Left or was removed mid-game. Kept so that votes and results can still name them. */
  gone: boolean;
  role: Role | null;
  ready: boolean;
  vote: VoteTarget;
  wordGuess: string | null;
  /** Quiz mode: the answer their hint rules out, and whether they've put it on the table. */
  hint: number | null;
  hintShared: boolean;
  badHints: number;
  choice: number | null;
  score: number;
  timesImposter: number;
}

export interface RoomState {
  readonly code: string;
  hostId: string;
  players: Player[];
  phase: Phase;
  step: number;
  config: RoomConfig;
  volume: Volume;
  round: number;
  word: string;
  wordChoices: string[];
  /** Who tapped the secret word first this round. */
  fastestId: string | null;
  /** Everyone taking part in the current round, in the order they give clues. */
  turnOrder: string[];
  speakerIndex: number | null;
  clueRound: number;
  /** When a timed vote or question ends. Null if there is no timer, or everyone is done. */
  deadline: number | null;
  verdict: Verdict | null;
  final: FinalView | null;
  /** Quiz mode: the current question, with its choices shuffled. */
  question: { text: string; choices: string[]; answer: number } | null;
  results: boolean[];
}

/** One point per question for whoever won it, and a bigger prize for the vote. */
export const quizScore = ({ results, verdict }: Pick<RoomState, 'results' | 'verdict'>) => {
  const right = results.filter(Boolean).length;
  const caught = verdict?.mode === 'classic' && verdict.outcome === 'caught';
  return {
    civilians: right + (caught ? QUIZ_VOTE_POINTS : 0),
    imposters: results.length - right + (verdict && !caught ? QUIZ_VOTE_POINTS : 0),
  };
};

/**
 * Write model of a party room: the rules of the game and nothing else. It knows
 * nothing about connections, and everything it shows to people goes through the
 * projections in application/queries.
 */
export class Room {
  private readonly s: RoomState;
  private words: string[] = [];
  private readonly usedWords = new Set<string>();
  private readonly usedQuestions = new Set<Question>();

  constructor(
    code: string,
    private readonly random: () => number = Math.random,
    private readonly now: () => number = Date.now,
  ) {
    this.s = {
      code,
      hostId: '',
      players: [],
      phase: 'lobby',
      step: 0,
      config: { mode: 'classic', imposterCount: 1, rounds: 5, voteSeconds: null, questionSeconds: 30, questionLevels: ['medium', 'hard'], questionCategories: [] },
      volume: DEFAULT_VOLUME,
      round: 0,
      word: '',
      wordChoices: [],
      fastestId: null,
      turnOrder: [],
      speakerIndex: null,
      clueRound: 1,
      deadline: null,
      verdict: null,
      final: null,
      question: null,
      results: [],
    };
  }

  get state(): Readonly<RoomState> {
    return this.s;
  }

  // --- People ---------------------------------------------------------------

  addPlayer(id: string, name: string): void {
    const present = this.present();
    if (present.length >= MAX_PLAYERS) throw new GameError('This room is full.');
    if (present.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      throw new GameError('Someone in this room already has that name.');
    }
    const taken = new Set(present.map(p => p.color));
    let color = 0;
    while (taken.has(color)) color++;

    this.s.players.push({
      id, name, color,
      connected: false, playing: false, alive: false, gone: false,
      role: null, ready: false, vote: null, wordGuess: null, hint: null, hintShared: false, badHints: 0, choice: null,
      score: 0, timesImposter: 0,
    });
    if (!this.s.hostId) this.s.hostId = id;
  }

  has(id: string): boolean {
    return this.present().some(p => p.id === id);
  }

  setConnected(id: string, connected: boolean): void {
    this.find(id).connected = connected;
  }

  /** Someone left for good or was removed by the host. */
  removePlayer(id: string): void {
    const player = this.find(id);
    player.gone = true;
    player.connected = false;
    if (this.s.phase === 'lobby') this.s.players = this.present();
    if (this.s.hostId === id) {
      const next = this.present().find(p => p.connected) ?? this.present()[0];
      this.s.hostId = next?.id ?? '';
    }
    this.withdraw(player);
  }

  /** Lets the group carry on when the host's phone has dropped off. */
  claimHost(id: string): void {
    const host = this.s.players.find(p => p.id === this.s.hostId);
    if (host?.connected) throw new GameError(`${host.name} is still hosting.`);
    this.s.hostId = this.find(id).id;
  }

  // --- Host controls --------------------------------------------------------

  configure(changes: Partial<RoomConfig>): void {
    this.requireLobby();
    const config = { ...this.s.config, ...changes };
    if (config.mode === 'quiz') {
      config.rounds = Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, config.rounds | 1)); // Odd, see QUIZ_VOTE_POINTS.
    }
    this.s.config = { ...config, imposterCount: Math.min(config.imposterCount, maxImposters(MAX_PLAYERS)) };
  }

  /** At any time, and by the TV too. */
  setVolume(volume: Volume): void {
    this.s.volume = volume;
  }

  start(words: string[]): void {
    this.requireLobby();
    const unique = [...new Set(words)];
    if (this.present().length < MIN_PLAYERS) {
      throw new GameError(`You need at least ${MIN_PLAYERS} players.`);
    }
    if (unique.length === 0 && this.s.config.mode !== 'quiz') {
      throw new GameError('Your word pool is empty. Add some words first.');
    }
    if (this.s.config.mode === 'solo' && unique.length < MIN_WORDS_SOLO) {
      throw new GameError(`Free-for-all needs at least ${MIN_WORDS_SOLO} words in your word pool.`);
    }
    this.words = unique;
    this.s.round = 1;
    for (const player of this.s.players) player.score = 0;
    this.deal();
  }

  /** Moves to the next phase. Ignored if the host was looking at an older step. */
  advance(step: number): void {
    if (step !== this.s.step) return;
    // Closing a timed vote early would dodge what happens when it runs out.
    if (this.s.phase === 'voting' && this.s.deadline !== null) return;
    const solo = this.s.config.mode === 'solo';
    const quiz = this.s.config.mode === 'quiz';
    switch (this.s.phase) {
      case 'lobby':
        return;
      case 'reveal':
        return quiz ? this.ask() : this.startClues();
      case 'hint':
        return this.closeHints();
      case 'question':
        return this.closeQuestion();
      case 'answer':
        if (this.s.round >= this.s.config.rounds) return this.enter('voting');
        this.s.round++;
        return this.ask();
      case 'discussion':
        return this.endClues();
      case 'guessing':
        return this.enter('voting');
      case 'voting':
        return this.enter('votes');
      case 'votes':
        return this.settle();
      case 'verdict':
        if (solo) return this.enter('scores');
        if (quiz) {
          const { civilians, imposters } = quizScore(this.s);
          return this.finish(civilians > imposters ? 'civilians' : 'imposters');
        }
        if (this.finishIfDecided()) return;
        this.s.round++;
        return this.startClues();
      case 'scores':
        if (this.s.round >= this.s.config.rounds || this.present().length < MIN_PLAYERS) {
          return this.finish(null);
        }
        this.s.round++;
        return this.deal();
      case 'gameover':
        return this.returnToLobby();
    }
  }

  nextSpeaker(step: number): void {
    const { speakerIndex, turnOrder } = this.s;
    if (step !== this.s.step || this.s.phase !== 'discussion' || speakerIndex === null) return;
    const isLast = speakerIndex + 1 >= turnOrder.length;
    if (isLast && this.s.config.voteSeconds !== null) return this.endClues();
    this.s.speakerIndex = isLast ? null : speakerIndex + 1;
    this.s.step++;
  }

  startClueRound(step: number): void {
    if (step !== this.s.step || this.s.phase !== 'discussion') return;
    this.s.clueRound++;
    this.s.speakerIndex = 0;
    this.s.step++;
  }

  /**
   * Time is up. In a vote, imposters win if a civilian hasn't voted. One who
   * didn't vote themselves gains nothing by it, or they'd never have to.
   */
  expireClock(): void {
    const { phase, deadline } = this.s;
    if (deadline === null || this.now() < deadline) return;
    if (phase === 'hint') return this.closeHints();
    if (phase === 'question') return this.closeQuestion();
    if (this.active().every(p => p.vote !== null || p.role === 'Imposter')) return this.enter('votes');
    if (this.s.config.mode === 'solo') this.settle(true);
    else this.finish('imposters', true);
  }

  endGame(): void {
    if (this.s.phase === 'lobby' || this.s.phase === 'gameover') return;
    this.finish(null);
  }

  // --- Player actions -------------------------------------------------------

  markReady(id: string): void {
    const player = this.activePlayer(id);
    if (player && this.s.phase === 'reveal') player.ready = true;
  }

  guessWord(id: string, word: string): void {
    const player = this.activePlayer(id);
    if (!player || this.s.phase !== 'guessing' || !this.s.wordChoices.includes(word)) return;
    // It's a race, so the first tap is final. Otherwise an imposter could just try every word.
    if (player.wordGuess !== null) return;
    player.wordGuess = word;
    if (word === this.s.word) this.s.fastestId ??= id;
  }

  /** Civilians put their own hint on the table, whatever they tap. Imposters choose what to claim. */
  shareHint(id: string, choice: number, step: number): void {
    const player = this.activePlayer(id);
    if (!player || this.s.phase !== 'hint' || step !== this.s.step || player.hintShared) return;
    if (player.role === 'Imposter') player.hint = choice;
    player.hintShared = true;
    this.closeHintsIfAllShared();
  }

  /** The first answer is final. Ignored if it was meant for an earlier question. */
  answer(id: string, choice: number, step: number): void {
    const player = this.activePlayer(id);
    if (!player || this.s.phase !== 'question' || step !== this.s.step || player.choice !== null) return;
    player.choice = choice;
    this.closeQuestionIfAllAnswered();
  }

  castVote(id: string, target: string): void {
    const voter = this.activePlayer(id);
    if (!voter || this.s.phase !== 'voting') return;
    if (target === id) throw new GameError("You can't vote for yourself.");
    if (target !== 'skip' && !this.activePlayer(target)) {
      throw new GameError('That player is not in this round.');
    }
    voter.vote = target;
    this.stopClockIfAllVoted();
  }

  // --- Internals ------------------------------------------------------------

  private present(): Player[] {
    return this.s.players.filter(p => !p.gone);
  }

  /** Players who can speak, vote and be voted for right now. */
  private active(): Player[] {
    return this.present().filter(p => p.playing && p.alive);
  }

  /** Everyone whose vote counts in the round on show, including whoever it ejected. */
  private participants(): Player[] {
    return this.s.players.filter(p => this.s.turnOrder.includes(p.id));
  }

  private activePlayer(id: string): Player | undefined {
    return this.active().find(p => p.id === id);
  }

  private find(id: string): Player {
    const player = this.present().find(p => p.id === id);
    if (!player) throw new GameError('That player is not in this room.');
    return player;
  }

  private requireLobby(): void {
    if (this.s.phase !== 'lobby') throw new GameError('The game has already started.');
  }

  private enter(phase: Phase): void {
    const { mode, voteSeconds, questionSeconds } = this.s.config;
    const seconds = phase === 'hint' ? HINT_SECONDS
      : phase === 'question' ? questionSeconds
      : phase === 'voting' && mode !== 'quiz' ? voteSeconds
      : null;
    this.s.phase = phase;
    this.s.deadline = seconds === null ? null : this.now() + seconds * 1000;
    this.s.step++;
  }

  private endClues(): void {
    this.enter(this.s.config.mode === 'solo' ? 'guessing' : 'voting');
  }

  private ask(): void {
    const { questionLevels, questionCategories } = this.s.config;
    const pool = QUESTIONS.filter(q =>
      questionLevels.includes(q.level) && (questionCategories.length === 0 || questionCategories.includes(q.category)));
    let fresh = pool.filter(q => !this.usedQuestions.has(q));
    if (fresh.length === 0) {
      for (const question of pool) this.usedQuestions.delete(question);
      fresh = pool;
    }
    const question = fresh[Math.floor(this.random() * fresh.length)];
    this.usedQuestions.add(question);
    const choices = shuffle([question.answer, ...question.wrong], this.random);
    this.s.question = { text: question.question, choices, answer: choices.indexOf(question.answer) };
    for (const player of this.s.players) Object.assign(player, { choice: null, hint: null, hintShared: false });
    this.dealHints();
    this.enter('hint');
  }

  /** Every civilian gets one answer to rule out. Most hints are right, and they don't know if theirs is. */
  private dealHints(): void {
    const { answer } = this.s.question!;
    const civilians = shuffle(this.active().filter(p => p.role === 'Civilian'), this.random);
    const duds = pickDudCount(civilians.length, this.random);
    const wrong = this.wrongChoices();
    civilians.forEach((player, i) => { player.hint = i < duds ? answer : wrong[i % wrong.length]; });
  }

  private wrongChoices(): number[] {
    return shuffle([0, 1, 2, 3].filter(choice => choice !== this.s.question!.answer), this.random);
  }

  private closeHintsIfAllShared(): void {
    if (this.active().every(p => p.hintShared)) this.closeHints();
  }

  /** Hints that weren't shared in time go on the table anyway: staying silent would say too much. */
  private closeHints(): void {
    for (const player of this.active()) player.hint ??= this.wrongChoices()[0];
    this.enter('question');
  }

  private closeQuestionIfAllAnswered(): void {
    if (this.active().every(p => p.choice !== null)) this.closeQuestion();
  }

  /** The table gets it right if the right answer has more picks than any other. */
  private closeQuestion(): void {
    const tally = [0, 0, 0, 0];
    for (const { choice } of this.active()) if (choice !== null) tally[choice]++;
    const right = this.s.question!.answer;
    for (const player of this.active()) if (player.hint === right) player.badHints++;
    this.s.results.push(tally.every((count, choice) => choice === right || count < tally[right]));
    this.enter('answer');
  }

  private stopClockIfAllVoted(): void {
    if (this.active().every(p => p.vote !== null)) this.s.deadline = null;
  }

  /** Deals a new word and new roles to everyone in the room. */
  private deal(): void {
    const { s, random } = this;
    s.players = this.present();
    s.verdict = null;
    s.final = null;
    s.question = null;
    s.results = [];
    s.word = s.config.mode === 'quiz' ? '' : this.pickWord();
    const decoys = shuffle(this.words.filter(w => w !== s.word), random).slice(0, WORD_CHOICES - 1);
    s.wordChoices = shuffle([s.word, ...decoys], random);
    s.fastestId = null;

    const imposters = pickImposters(
      s.players.map(p => p.timesImposter),
      Math.min(s.config.imposterCount, maxImposters(s.players.length)),
      random,
    );
    s.players.forEach((player, index) => {
      const isImposter = imposters.includes(index);
      Object.assign(player, { playing: true, alive: true, ready: false, vote: null, wordGuess: null, hint: null, hintShared: false, badHints: 0, choice: null });
      player.role = isImposter ? 'Imposter' : 'Civilian';
      if (isImposter) player.timesImposter++;
    });
    s.turnOrder = s.players.map(p => p.id);
    s.speakerIndex = null;
    this.enter('reveal');
  }

  private pickWord(): string {
    let fresh = this.words.filter(w => !this.usedWords.has(w));
    if (fresh.length === 0) {
      this.usedWords.clear();
      fresh = this.words;
    }
    const word = fresh[Math.floor(this.random() * fresh.length)];
    this.usedWords.add(word);
    return word;
  }

  private startClues(): void {
    for (const player of this.s.players) {
      player.vote = null;
      player.wordGuess = null;
    }
    this.s.verdict = null;
    this.s.turnOrder = shuffle(this.active().map(p => p.id), this.random);
    this.s.speakerIndex = 0;
    this.s.clueRound = 1;
    this.enter('discussion');
  }

  private settle(timedOut = false): void {
    if (this.s.config.mode === 'solo') {
      const verdict = this.scoreSolo(timedOut);
      for (const player of this.s.players) {
        player.score += verdict.entries.find(e => e.playerId === player.id)?.points ?? 0;
      }
      this.s.verdict = verdict;
    } else {
      this.s.verdict = this.judgeClassic();
    }
    this.enter('verdict');
  }

  /** The player with the most votes is out. Ties and a majority of skips spare everyone. */
  private judgeClassic(): ClassicVerdict {
    const tally = new Map<string, number>();
    for (const { vote } of this.participants()) {
      if (vote !== null) tally.set(vote, (tally.get(vote) ?? 0) + 1);
    }
    const most = Math.max(0, ...tally.values());
    const leaders = [...tally.keys()].filter(target => tally.get(target) === most);

    let outcome: ClassicVerdict['outcome'];
    let ejectedId: string | null = null;
    if (leaders.length === 0 || (leaders.length === 1 && leaders[0] === 'skip')) {
      outcome = 'skipped';
    } else if (leaders.length > 1) {
      outcome = 'tie';
    } else {
      const ejected = this.s.players.find(p => p.id === leaders[0])!;
      ejected.alive = false;
      ejectedId = ejected.id;
      outcome = ejected.role === 'Imposter' ? 'caught' : 'wrong';
    }
    return {
      mode: 'classic',
      outcome,
      ejectedId,
      impostersLeft: this.active().filter(p => p.role === 'Imposter').length,
    };
  }

  /** See POINTS for what each reason means. */
  private scoreSolo(timedOut: boolean): SoloVerdict {
    const players = this.participants();
    const imposterIds = players.filter(p => p.role === 'Imposter').map(p => p.id);
    // Without a finished vote nobody is accused, so every imposter gets away.
    const accusations = timedOut ? [] : players;
    const sharpEyes = accusations.filter(p => p.vote !== null && imposterIds.includes(p.vote));

    const entries = players.map((player): SoloEntry => {
      const reasons: SoloEntry['reasons'] = [];
      const award = (reason: PointReason, points: number) => reasons.push({ reason, points });
      const accusers = accusations.filter(p => p.vote === player.id).length;

      if (sharpEyes.includes(player)) {
        award('sharpEye', POINTS.sharpEye);
        if (sharpEyes.length === 1) award('loneWolf', POINTS.loneWolf);
      }
      if (player.role === 'Imposter') {
        if (accusers * 2 < players.length - 1) award('getaway', POINTS.getaway);
        if (player.wordGuess === this.s.word) award('heist', POINTS.heist);
      } else if (accusers > 0) {
        award('decoy', Math.min(accusers * POINTS.decoy, POINTS.maxDecoy));
      }
      if (player.id === this.s.fastestId) {
        award('fastest', player.role === 'Imposter' ? POINTS.fastestImposter : POINTS.fastest);
      }
      return { playerId: player.id, points: reasons.reduce((sum, r) => sum + r.points, 0), reasons };
    });
    entries.sort((a, b) => b.points - a.points);
    return { mode: 'solo', imposterIds, word: this.s.word, entries, timedOut };
  }

  /** Takes someone who left out of the round in progress. */
  private withdraw(player: Player): void {
    const { s } = this;
    // Once the votes are on show the round is settled; `advance` deals with what follows.
    const inPlay: Phase[] = ['reveal', 'discussion', 'guessing', 'hint', 'question', 'answer', 'voting'];
    if (!player.playing || !inPlay.includes(s.phase)) return;

    const wasSpeaking = s.speakerIndex !== null;
    const index = s.turnOrder.indexOf(player.id);
    s.turnOrder = s.turnOrder.filter(id => id !== player.id);
    if (s.speakerIndex !== null && index >= 0) {
      if (index < s.speakerIndex) s.speakerIndex--;
      if (s.speakerIndex >= s.turnOrder.length) s.speakerIndex = null;
    }
    for (const voter of s.players) {
      if (voter.vote === player.id) voter.vote = null;
    }
    if (this.finishIfDecided()) return;
    if (s.phase === 'voting') this.stopClockIfAllVoted();
    if (s.phase === 'hint') this.closeHintsIfAllShared();
    if (s.phase === 'question') this.closeQuestionIfAllAnswered();
    // The last one to give a clue walked out, and there's no talking it out.
    if (s.phase === 'discussion' && wasSpeaking && s.speakerIndex === null && s.config.voteSeconds !== null) this.endClues();
  }

  /** Ends the game, or a free-for-all round, that no longer has anything to decide. */
  private finishIfDecided(): boolean {
    const active = this.active();
    const imposters = active.filter(p => p.role === 'Imposter').length;
    if (this.s.config.mode === 'solo') {
      if (active.length < MIN_PLAYERS) this.finish(null);
      else if (imposters === 0) this.deal(); // The only imposter walked out: replay the round.
      else return false;
    } else if (imposters === 0) this.finish('civilians');
    else if (imposters >= active.length - imposters) this.finish('imposters');
    else return false;
    return true;
  }

  private finish(winner: FinalView['winner'], timedOut = false): void {
    const ranked = this.present().filter(p => p.playing).sort((a, b) => b.score - a.score);
    this.s.final = {
      winner,
      timedOut,
      word: this.s.word,
      imposterIds: this.s.players.filter(p => p.playing && p.role === 'Imposter').map(p => p.id),
      standings: this.s.config.mode === 'solo'
        ? ranked.map(p => ({
            playerId: p.id,
            score: p.score,
            place: ranked.findIndex(other => other.score === p.score) + 1,
          }))
        : [],
    };
    this.enter('gameover');
  }

  private returnToLobby(): void {
    const { s } = this;
    s.players = this.present();
    for (const player of s.players) {
      Object.assign(player, { playing: false, alive: false, role: null, vote: null, wordGuess: null, hint: null, hintShared: false, badHints: 0, choice: null, score: 0 });
    }
    s.turnOrder = [];
    s.verdict = null;
    s.final = null;
    s.question = null;
    s.results = [];
    s.round = 0;
    this.enter('lobby');
  }
}
