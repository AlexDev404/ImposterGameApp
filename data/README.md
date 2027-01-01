# Game data

Everything the games pick from. Edit these files to add your own.

| File | What it is | Source and license |
| --- | --- | --- |
| `words.json` | Secret words, by category and then by level: `easy`, `medium` or `hard` | Mostly hand-picked from [pq-words](https://github.com/Pandaqi/pq-words) by Pandaqi, MIT |
| `questions/original.json` | Quiz questions written for this game | Same as the rest of this project |
| `questions/open-trivia-qa.json` | Quiz questions, hand-picked, corrected and reworded | [OpenTriviaQA](https://github.com/uberspot/OpenTriviaQA) by uberspot and contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `questions/open-trivia-db.json` | Quiz questions, hand-picked and tidied up | [Open Trivia Database](https://opentdb.com) by PIXELTAIL GAMES LLC and contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `music.json` | For each loop in `public/music`: the song, its exact length in seconds, how many beats that is, and its volume | [Credits](../public/licenses.txt) |

The two Open Trivia files are changed versions of the originals, and stay under CC BY-SA 4.0. If you share a version of them, credit the sources and keep that license.

A question looks like this:

```json
{"question": "What is the capital of Australia?", "answer": "Canberra", "wrong": ["Sydney", "Melbourne", "Perth"], "category": "geography", "level": "medium"}
```

- `wrong` needs exactly three answers, all different from the right one.
- `category` is one of `general`, `geography`, `history`, `science`, `arts`, `screen`, `music` or `sports`. Names and new categories go in `shared/categories.ts`.
- `level` is `easy`, `medium` or `hard`. The host picks which categories and levels to play, so each mix needs at least 9 questions.
- Keep questions within 90 characters and answers within 30, so that they fit on a phone. `npm test` checks all of this.
- The browser never loads the questions, so nobody can look up the answers there.
