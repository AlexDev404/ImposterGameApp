import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUESTION_CATEGORIES } from '../shared/categories';
import { MAX_QUESTIONS, maxImposters, pickImposters } from '../shared/rules';
import { LEVELS } from '../shared/levels';
import { QUESTIONS } from '../server/domain/questions';
import { GameError } from '../server/domain/room';
import { Table, WORDS, seeded } from './helpers';

const started = (size: number, config = {}, seed = 1) => {
  const table = new Table(size, config, seed);
  table.room.start(WORDS);
  return table;
};

const outcome = (table: Table) => {
  const { verdict } = table.view();
  return verdict?.mode === 'classic' ? verdict.outcome : null;
};

test('pickImposters favours players who were imposter less often', () => {
  const random = seeded(3);
  const counts = [0, 0];
  for (let i = 0; i < 2000; i++) counts[pickImposters([9, 0], 1, random)[0]]++;
  assert.ok(counts[1] > counts[0] * 5, `${counts}`);
  assert.ok(counts[0] > 0, 'everyone keeps a chance');
  assert.deepEqual(pickImposters([0, 0, 0], 3, random), [0, 1, 2]);
});

test('a game needs three players, and imposters never start in the majority', () => {
  const two = new Table(2);
  assert.throws(() => two.room.start(WORDS), GameError);
  for (let size = 3; size <= 12; size++) {
    const table = started(size, { imposterCount: 5 });
    assert.equal(table.imposters.length, maxImposters(size));
    assert.ok(table.imposters.length < table.civilians.length);
  }
});

test('the host moves through the phases by hand and a double tap skips nothing', () => {
  const table = started(4);
  assert.equal(table.phase, 'reveal');
  const { step } = table.room.state;
  table.room.advance(step);
  table.room.advance(step);
  assert.equal(table.phase, 'discussion');

  const first = table.view().speakerId;
  for (let i = 0; i < 4; i++) table.room.nextSpeaker(table.room.state.step);
  assert.equal(table.view().speakerId, null, 'the floor opens after the last clue');
  table.room.startClueRound(table.room.state.step);
  assert.equal(table.view().speakerId, first);
  assert.equal(table.view().clueRound, 2);
});

test('classic: voting out the only imposter wins it for the civilians', () => {
  const table = started(5);
  const [imposter] = table.imposters;
  table.advanceTo('voting');
  table.vote(Object.fromEntries(table.civilians.map(id => [id, imposter])));
  table.next();
  assert.equal(table.view().verdict, null, 'the votes are shown before the verdict');
  assert.equal(table.view().votes!.filter(v => v.target === imposter).length, 4);
  table.next();
  assert.deepEqual(table.view().verdict, {
    mode: 'classic', outcome: 'caught', ejectedId: imposter, impostersLeft: 0,
  });
  table.next();
  assert.equal(table.view().final!.winner, 'civilians');
  table.next();
  assert.equal(table.phase, 'lobby');
});

test('classic: wrong votes cost civilians until the imposters reach parity', () => {
  const table = started(5);
  const voteOut = (target: string) => {
    table.advanceTo('voting');
    const voters = table.view().turnOrder.filter(id => id !== target);
    table.vote(Object.fromEntries(voters.map(id => [id, target])));
    table.next();
    table.next();
    table.next();
  };
  const [first, second, third] = table.civilians;
  voteOut(first);
  assert.equal(table.phase, 'discussion');
  assert.equal(table.room.state.round, 2);
  assert.ok(!table.view().turnOrder.includes(first));

  table.advanceTo('voting');
  table.room.castVote(first, second);
  assert.equal(table.view(first).you!.vote, null, 'ejected players have no vote');
  assert.throws(() => table.room.castVote(second, first), GameError);

  voteOut(second);
  voteOut(third);
  assert.equal(table.view().final!.winner, 'imposters');
});

test('classic: ties and skips eject nobody', () => {
  const table = started(4);
  const [a, b, c, d] = table.ids;
  table.advanceTo('voting');
  table.vote({ [a]: b, [b]: a });
  table.advanceTo('verdict');
  assert.equal(outcome(table), 'tie');

  table.advanceTo('voting');
  table.vote({ [a]: 'skip', [b]: 'skip', [c]: a });
  table.advanceTo('verdict');
  assert.equal(outcome(table), 'skipped');

  table.advanceTo('voting');
  assert.ok(table.view().players.every(p => !p.done), 'votes are cleared between rounds');
  table.advanceTo('verdict');
  assert.equal(outcome(table), 'skipped');
  assert.ok(table.view().players.find(p => p.id === d)!.alive);
});

test('solo: points reward sharp eyes, decoys, getaways and stolen words', () => {
  const table = started(6, { mode: 'solo' });
  const [imposter] = table.imposters;
  const [a, b, c, d, e] = table.civilians;
  table.advanceTo('guessing');
  table.room.guessWord(imposter, table.room.state.word);
  table.room.guessWord(a, table.room.state.word);
  table.room.guessWord(b, 'not on the list');
  assert.deepEqual(table.view().players.filter(p => p.done).map(p => p.id).sort(), [imposter, a].sort());
  table.next();
  table.vote({ [a]: imposter, [b]: c, [c]: d, [d]: c, [e]: c, [imposter]: c });
  table.advanceTo('verdict');

  const verdict = table.view().verdict!;
  assert.ok(verdict.mode === 'solo');
  const points = Object.fromEntries(verdict.entries.map(entry => [entry.playerId, entry.points]));
  assert.deepEqual(points, {
    [a]: 3, // Sharp eye and lone wolf. Second to the word, so nothing for that.
    [b]: 0,
    [c]: 3, // Accused four times, capped at three.
    [d]: 1,
    [e]: 0,
    [imposter]: 7, // Getaway, heist and fastest.
  });
});

test('solo: only the first right tap is fastest, and a first tap is final', () => {
  const table = started(5, { mode: 'solo' });
  const [imposter] = table.imposters;
  const [a, b, c] = table.civilians;
  const { word, wordChoices } = table.room.state;
  table.advanceTo('guessing');
  table.room.guessWord(imposter, wordChoices.find(choice => choice !== word)!);
  table.room.guessWord(imposter, word);
  for (const id of [a, b, c]) table.room.guessWord(id, word);
  table.advanceTo('verdict');
  const verdict = table.view().verdict!;
  assert.ok(verdict.mode === 'solo');
  const reasons = (id: string) => verdict.entries.find(e => e.playerId === id)!.reasons;
  assert.deepEqual(reasons(a), [{ reason: 'fastest', points: 1 }]);
  assert.deepEqual(reasons(b), []);
  assert.deepEqual(reasons(imposter).map(r => r.reason), ['getaway']);

  table.advanceTo('guessing');
  table.advanceTo('verdict');
  const next = table.view().verdict!;
  assert.ok(next.mode === 'solo');
  assert.ok(next.entries.every(e => e.reasons.every(r => r.reason !== 'fastest')), 'nobody is fastest if nobody taps');
});

test('solo: an imposter accused by half the others does not get away', () => {
  const table = started(5, { mode: 'solo' });
  const [imposter] = table.imposters;
  const [a, b] = table.civilians;
  table.advanceTo('voting');
  table.vote({ [a]: imposter, [b]: imposter });
  table.advanceTo('verdict');
  const verdict = table.view().verdict!;
  assert.ok(verdict.mode === 'solo');
  assert.equal(verdict.entries.find(entry => entry.playerId === imposter)!.points, 0);
  assert.equal(verdict.entries.find(entry => entry.playerId === a)!.points, 2, 'no lone wolf bonus');
});

test('solo: scores carry over, everyone stays in, and ties share a place', () => {
  const table = started(4, { mode: 'solo', rounds: 2 });
  const words = [table.room.state.word];
  table.advanceTo('scores');
  const afterOne = table.view().players.map(p => p.score);
  assert.equal(Math.max(...afterOne), 3, 'an unaccused imposter gets away');
  table.next();
  assert.equal(table.phase, 'reveal');
  words.push(table.room.state.word);
  assert.notEqual(words[0], words[1]);
  assert.ok(table.view().players.every(p => p.alive));
  table.advanceTo('gameover');
  const { standings } = table.view().final!;
  assert.equal(standings.length, 4);
  for (const row of standings) {
    assert.equal(row.place, standings.filter(other => other.score > row.score).length + 1);
  }
});

test('views never leak secrets before they are due', () => {
  for (const mode of ['classic', 'solo'] as const) {
    const table = started(5, { mode });
    const [imposter] = table.imposters;
    const secretWord = table.room.state.word;
    for (let i = 0; i < 6; i++) {
      if (['verdict', 'scores', 'gameover'].includes(table.phase)) break;
      if (table.phase === 'guessing') table.room.guessWord(imposter, secretWord);

      const tv = JSON.stringify(table.view(null));
      assert.ok(!tv.includes(secretWord), `TV sees the word during ${table.phase}`);
      assert.ok(!/Imposter"|Civilian"/.test(tv), `TV sees a role during ${table.phase}`);

      const { you, ...shared } = table.view(imposter);
      assert.equal(you!.word, null);
      assert.ok(!JSON.stringify(shared).includes(secretWord));
      assert.ok(!/Imposter"|Civilian"/.test(JSON.stringify(shared)));

      if (table.phase === 'voting') {
        table.room.castVote(table.civilians[0], imposter);
        assert.equal(table.view(imposter).votes, null, 'votes stay secret while voting');
        assert.ok(table.view(null).players.find(p => p.id === table.civilians[0])!.done);
      }
      table.next();
    }
  }
});

test('people can leave at any point without stalling the game', () => {
  const order = started(6);
  order.advanceTo('discussion');
  order.room.nextSpeaker(order.room.state.step);
  order.room.nextSpeaker(order.room.state.step);
  const speaker = order.view().speakerId!;
  const before = order.view().turnOrder.slice(0, 2).find(id => order.civilians.includes(id))!;
  order.room.removePlayer(before);
  assert.equal(order.view().speakerId, speaker, 'the turn stays with whoever is speaking');

  const caught = started(5);
  caught.advanceTo('voting');
  caught.room.removePlayer(caught.imposters[0]);
  assert.equal(caught.view().final!.winner, 'civilians');

  const replay = started(5, { mode: 'solo' });
  const word = replay.room.state.word;
  replay.advanceTo('voting');
  replay.room.removePlayer(replay.imposters[0]);
  assert.equal(replay.phase, 'reveal');
  assert.equal(replay.room.state.round, 1);
  assert.notEqual(replay.room.state.word, word);

  const shown = started(5);
  const [target, voter] = shown.civilians;
  shown.advanceTo('voting');
  shown.room.castVote(voter, target);
  shown.next();
  shown.room.removePlayer(target);
  assert.ok(shown.view().players.some(p => p.id === target), 'results can still name them');
  shown.advanceTo('discussion');
  assert.ok(!shown.view().players.some(p => p.id === target));
});

test('late arrivals wait for the next deal', () => {
  const table = started(3, { mode: 'solo' });
  table.room.addPlayer('late', 'Late');
  assert.equal(table.view('late').you!.role, null);
  table.advanceTo('voting');
  assert.throws(() => table.room.castVote('p0', 'late'), GameError);
  table.advanceTo('scores');
  table.next();
  assert.ok(table.view('late').you!.role);
});

test('hosting passes on when the host leaves or drops off', () => {
  const table = started(4);
  assert.throws(() => table.room.claimHost('p2'), GameError);
  table.room.setConnected('p0', false);
  table.room.claimHost('p2');
  assert.equal(table.room.state.hostId, 'p2');
  table.room.removePlayer('p2');
  assert.equal(table.room.state.hostId, 'p1', 'skips players who are offline');
});

/** Goes through the clues to a 30 second vote. */
const timedVote = (size: number, config = {}) => {
  const table = started(size, { voteSeconds: 30, ...config });
  table.advanceTo('discussion');
  for (let i = 0; i < size; i++) table.room.nextSpeaker(table.room.state.step);
  return table;
};

test('timed: the last clue leads straight to the vote, and the host cannot cut it short', () => {
  const table = timedVote(4);
  assert.equal(table.phase, 'voting');
  table.time = 10_000;
  assert.equal(table.view().msLeft, 20_000);
  table.next();
  assert.equal(table.phase, 'voting');
  table.room.expireClock();
  assert.equal(table.phase, 'voting', 'not before time');

  assert.equal(timedVote(4, { mode: 'solo' }).phase, 'guessing');
});

test('timed: the clock stops once everyone has voted', () => {
  const table = timedVote(4);
  for (const id of table.ids) table.room.castVote(id, 'skip');
  assert.equal(table.view().msLeft, null);
  table.time = 60_000;
  table.room.expireClock();
  assert.equal(table.phase, 'voting');
  table.next();
  assert.equal(table.phase, 'votes');
});

test('timed: imposters win if a civilian has not voted in time', () => {
  const table = timedVote(4);
  const [imposter] = table.imposters;
  const [a, b] = table.civilians;
  table.vote({ [a]: imposter, [b]: imposter, [imposter]: a });
  table.time = 30_000;
  table.room.expireClock();
  assert.equal(table.phase, 'gameover');
  assert.equal(table.view().final!.winner, 'imposters');
  assert.ok(table.view().final!.timedOut);

  const solo = timedVote(4, { mode: 'solo' });
  const [thief] = solo.imposters;
  const [c, d] = solo.civilians;
  solo.next();
  solo.vote({ [c]: thief, [d]: thief });
  solo.time = 30_000;
  solo.room.expireClock();
  const verdict = solo.view().verdict!;
  assert.ok(verdict.mode === 'solo' && verdict.timedOut);
  assert.deepEqual(verdict.entries.filter(e => e.points > 0).map(e => [e.playerId, e.points]), [[thief, 3]]);
});

test('timed: an imposter cannot win by not voting', () => {
  const table = timedVote(4);
  const [imposter] = table.imposters;
  for (const id of table.civilians) table.room.castVote(id, imposter);
  table.time = 30_000;
  table.room.expireClock();
  assert.equal(table.phase, 'votes');
  table.next();
  assert.equal(outcome(table), 'caught');
});

test('timed: someone leaving does not stall the clues or the clock', () => {
  const clues = started(5, { voteSeconds: 30 });
  clues.advanceTo('discussion');
  for (let i = 0; i < 4; i++) clues.room.nextSpeaker(clues.room.state.step);
  const last = clues.view().speakerId!;
  clues.room.removePlayer(last);
  assert.ok(['voting', 'gameover'].includes(clues.phase));

  const vote = timedVote(5);
  const [leaver, ...rest] = vote.civilians;
  for (const id of [...rest, ...vote.imposters]) vote.room.castVote(id, 'skip');
  assert.notEqual(vote.view().msLeft, null);
  vote.room.removePlayer(leaver);
  assert.equal(vote.view().msLeft, null);
});

test('changing one setting leaves the others alone', () => {
  const { room } = new Table(3);
  room.configure({ mode: 'solo' });
  room.configure({ voteSeconds: 20 });
  assert.deepEqual(room.state.config, { mode: 'solo', imposterCount: 1, rounds: 3, voteSeconds: 20, questionSeconds: 30, questionLevels: ['medium', 'hard'], questionCategories: [] });
});

/** Everyone answers; `right` of the civilians correctly. The imposter always picks wrong. */
const answerAll = (table: Table, right: number) => {
  if (table.phase === 'hint') table.next();
  const { answer } = table.room.state.question!;
  const { step } = table.room.state;
  const wrong = (answer + 1) % 4;
  table.civilians.forEach((id, i) => table.room.answer(id, i < right ? answer : wrong, step));
  for (const id of table.imposters) table.room.answer(id, wrong, step);
};

test('quiz: the table needs the most picks on the right answer, and the vote is worth two', () => {
  const table = started(5, { mode: 'quiz', rounds: 3 });
  table.advanceTo('question');
  answerAll(table, 4);
  assert.equal(table.phase, 'answer', 'closes by itself once everyone has answered');
  table.next();
  answerAll(table, 2); // Two against three.
  table.next();
  answerAll(table, 1);
  assert.deepEqual(table.view().quiz!.results, [true, false, false]);
  assert.deepEqual(table.view().quiz!.score, { civilians: 1, imposters: 2 });

  table.next();
  assert.equal(table.phase, 'voting');
  const [imposter] = table.imposters;
  for (const id of table.civilians) table.room.castVote(id, imposter);
  table.advanceTo('gameover');
  assert.deepEqual(table.view().quiz!.score, { civilians: 3, imposters: 2 });
  assert.equal(table.view().final!.winner, 'civilians');
});

test('quiz: ties and silence go to the imposters, and first answers are final', () => {
  const table = started(4, { mode: 'quiz', questionSeconds: 20 });
  table.advanceTo('question');
  const { step, question } = table.room.state;
  const [a, b] = table.civilians;
  table.room.answer(a, question!.answer, step);
  table.room.answer(b, (question!.answer + 1) % 4, step);
  table.room.answer(b, question!.answer, step);
  table.time = 20_000;
  table.room.expireClock();
  assert.equal(table.phase, 'answer');
  assert.deepEqual(table.view().quiz!.results, [false]);
  table.advanceTo('question');
  table.room.answer(a, 0, step);
  assert.equal(table.view(a).you!.choice, null, 'a late answer does not count for the next question');
  table.time = 60_000;
  table.room.expireClock();
  assert.deepEqual(table.view().quiz!.results, [false, false]);
});

test('quiz: only the imposter is tipped off, and the number of questions stays odd', () => {
  const table = started(4, { mode: 'quiz', rounds: 4 });
  assert.equal(table.room.state.config.rounds, 5);
  table.advanceTo('question');
  const { question } = table.room.state;
  const right = question!.choices[question!.answer];
  const [imposter] = table.imposters;
  assert.equal(table.view(imposter).you!.tipOff, right);
  for (const id of [...table.civilians, null]) {
    const view = table.view(id);
    assert.equal(view.you?.tipOff ?? null, null);
    assert.equal(view.quiz!.answer, null);
    assert.equal(view.quiz!.picks, null);
    assert.ok(!/Imposter"/.test(JSON.stringify(view)));
  }
});

test('quiz: hints appear together, and imposters make up their own', () => {
  const table = started(5, { mode: 'quiz' });
  table.advanceTo('hint');
  const { question, step } = table.room.state;
  const [imposter] = table.imposters;
  const [civilian] = table.civilians;
  assert.equal(table.view(imposter).you!.hint, null);
  const dealt = table.view(civilian).you!.hint!;
  table.room.shareHint(civilian, (dealt + 1) % 4, step);
  assert.equal(table.view(civilian).you!.hint, dealt, 'a civilian can only share the hint they were dealt');
  table.room.shareHint(imposter, question!.answer, step);
  assert.equal(table.view().quiz!.hints, null, 'nothing shows before everyone is in');
  for (const id of table.civilians) table.room.shareHint(id, 0, step);
  assert.equal(table.phase, 'question');
  const hints = table.view().quiz!.hints!;
  assert.equal(hints.length, 5);
  assert.equal(hints.find(h => h.playerId === imposter)!.choice, question!.answer);

  answerAll(table, 5);
  assert.equal(table.view().quiz!.badHints.find(h => h.playerId === imposter)!.count, 1);
});

test('quiz: a silent player gets a hint on the table too, and it is not a giveaway', () => {
  const table = started(4, { mode: 'quiz' });
  table.advanceTo('hint');
  table.time = 20_000;
  table.room.expireClock();
  assert.equal(table.phase, 'question');
  const hint = table.view().quiz!.hints!.find(h => h.playerId === table.imposters[0]);
  assert.notEqual(hint!.choice, table.room.state.question!.answer);
});

test('quiz: a few honest hints are wrong, but never most of them', () => {
  const seen = new Set<number>();
  for (let seed = 1; seed < 60; seed++) {
    const table = started(9, { mode: 'quiz' }, seed);
    table.advanceTo('hint');
    const { players, question } = table.room.state;
    seen.add(players.filter(p => p.role === 'Civilian' && p.hint === question!.answer).length);
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2]);
});

test('quiz: only asks questions of the chosen levels and categories', () => {
  const table = started(4, { mode: 'quiz', rounds: 9, questionLevels: ['easy'], questionCategories: ['music', 'geography'] });
  for (let i = 0; i < 9; i++) {
    table.advanceTo('question');
    const asked = QUESTIONS.find(q => q.question === table.room.state.question!.text);
    assert.equal(asked?.level, 'easy');
    assert.ok(['music', 'geography'].includes(asked.category));
    table.next();
  }
});

test('quiz: every mix of level and category lasts a whole game without repeats', () => {
  for (const level of LEVELS) {
    for (const category of QUESTION_CATEGORIES) {
      const { length } = QUESTIONS.filter(q => q.level === level && q.category === category);
      assert.ok(length >= MAX_QUESTIONS, `${level} ${category}: ${length}`);
    }
  }
});

test('quiz: every question is complete, unique and fits on the screen', () => {
  const seen = new Set<string>();
  for (const { question, answer, wrong, level } of QUESTIONS) {
    assert.equal(new Set([answer, ...wrong].map(a => a.toLowerCase())).size, 4, question);
    assert.equal(wrong.length, 3, question);
    assert.ok(LEVELS.includes(level), question);
    assert.ok(question.length <= 90 && [answer, ...wrong].every(a => a && a.length <= 30), question);
    assert.ok(!seen.has(question.toLowerCase()), `twice: ${question}`);
    seen.add(question.toLowerCase());
  }
});
