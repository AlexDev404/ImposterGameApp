# Imposter Party

🔄 **Original repository by @kas021:** [https://github.com/kas021/ImposterGameApp](https://github.com/kas021/ImposterGameApp)

### *The Ultimate Offline Party Game*

**Pass the phone. Find the imposter. Don't get voted out.**

<img src="docs/screenshots/tv-votes.webp" alt="The TV display showing who voted for whom" width="800">
</div>

---

## What is Imposter?

Imposter is a thrilling social deduction game for playing in person, on one phone or many, perfect for groups of friends and family. Players secretly receive a role: either a **Civilian** who gets a secret word, or an **Imposter** who is left in the dark. The goal? Civilians must work together to identify and vote out the imposters, while the imposters must blend in and survive.

There are two ways to play in person:

* **Pass the Phone:** one device, fully offline. Perfect for road trips and waiting in line.
* **Party Room:** everyone joins from their own phone, the host moves the game along, and an optional TV shows the turns, the votes and the verdicts.

## 📱 iOS App Update

The iOS app has been sent for review to Apple! The app works amazingly on the phone with a great UI. An IPA file will be provided for anyone who wants to sideload it, and the link to the App Store page will be released once the app has been uploaded and published. Thanks!


## Key Features

* **Fully Offline:** Pass the Phone needs no connection. Party Rooms only need a shared wifi.
* **One Device or Many:** Pass one phone around, or let everyone use their own.
* **TV Display:** Put the votes and verdicts on the big screen.
* **Flexible Player Count:** Works with groups of 3-12 players.
* **Clean, Modern Interface:** Beautiful design optimized for mobile.
* **Quick Setup:** Start a game in seconds with customizable settings.
* **Word Pool:** Starts with over 1,300 words in three levels, Easy, Medium and Hard, and eight categories such as Animals or Food & drink, to play separately or mixed. They're mostly hand-picked from [pq-words](https://github.com/Pandaqi/pq-words) (MIT). Add your own or remove any.
* **Rigged Quiz:** A trivia game where one of you knows every answer, and is lying.
* **Themes:** Light, Dark or matching your device, plus Midnight, Forest, Sunset, Terminal and Bubblegum.
* **Strategic Gameplay:** Bluffing, deduction, and social interaction at its best.

<p align="center">
  <img src="docs/screenshots/themes.webp" alt="The home screen in each theme" width="100%">
</p>

## How to Play (Pass the Phone)

1. **Setup:** Choose the number of players and imposters
2. **Pass the Phone:** Each player views their role secretly
3. **Discussion Round:** Players ask questions and share clues about the secret word
4. **Vote:** Identify and vote out suspected imposters

## Party Room

Clues are given out loud, so nobody types anything. Phones are for your secret card and your vote.

1. One person taps **Party Room → Start a new room**. They're the host, and they play too.
2. Everyone else scans the QR code, or opens the address and enters the four-letter code. 3 to 12 players.
3. The host picks a mode and taps through the game: cards, clues, discussion, vote, votes revealed, verdict. Nothing is on a timer unless you pick *No talking* (below) or the quiz.

<p align="center">
  <img src="docs/screenshots/phone-home.webp" alt="Home screen with Party Room and Pass the Phone" width="24%">
  <img src="docs/screenshots/phone-lobby.webp" alt="Lobby with a QR code and the game mode" width="24%">
  <img src="docs/screenshots/phone-clue.webp" alt="The host's phone during a player's clue" width="24%">
  <img src="docs/screenshots/phone-voting.webp" alt="Voting for a player" width="24%">
</p>

If someone's phone locks or reloads, they get their seat back. If the host drops off, anyone can take over.

**No talking.** For a faster game, the host can turn off *Talk it out before voting* in the lobby. The clues then lead straight to a vote with a timer of 10 to 90 seconds. If a civilian hasn't voted when it runs out, the imposters win: the game in a team vote, or the round in a free-for-all, where they get away and accusations earn nothing. If only an imposter hasn't voted, the vote counts without them.

### TV display (optional)

Open the same address on a TV, or on a laptop you cast from, choose **Use this screen as the TV** and enter the room code. It shows whose clue it is, who has guessed or voted so far, who voted for whom, and whether the vote got it right. It never shows the word, a role or a vote before the host reveals them.

The TV also plays music that follows the game, and sounds for joining, voting and winning. The speaker button at the top right turns them off, and the TV remembers that. The button next to it sets how loud the music and the effects are, and so does the same button on the host's phone. Browsers keep a page silent until someone uses it, so after a reload you may have to click once. Phones only make a click when you press a button, which you can turn off in Settings.

| | |
| --- | --- |
| ![Lobby with a QR code and everyone who has joined](docs/screenshots/tv-lobby.webp) | ![Whose turn it is to give a clue](docs/screenshots/tv-clue.webp) |
| **Join** by scanning the QR code | **Clues**, one player at a time |
| ![Who has voted so far](docs/screenshots/tv-voting.webp) | ![The verdict on the player voted out](docs/screenshots/tv-verdict.webp) |
| **Voting** progress, without giving votes away | **Verdict**: did the group get it right? |

### Modes

**Team vote.** Civilians work together. The player with the most votes is out; ties and skips spare everyone. Civilians win when the last imposter is out, imposters win once they match the civilians in number.

**Free-for-all.** Everyone plays for themselves and nobody is voted out. Every round has a new word and new imposters. After the clues, everyone races to tap the word in a list of six (first tap is final, and the imposter has to guess), then accuses someone in secret. Most points after the last round wins.

| You are | You get points for | Points |
| --- | --- | --- |
| Anyone | Accusing an imposter | +2 |
| Anyone | Being the only one who did | +1 |
| A civilian | Each player who accuses you | +1, up to 3 |
| An imposter | Being accused by fewer than half of the others | +3 |
| An imposter | Picking the secret word | +2 |
| Anyone | Being the first to tap the secret word | +1, or +2 for an imposter |

| | |
| --- | --- |
| ![Everyone is guessing the word](docs/screenshots/tv-guessing.webp) | ![Scores after a round, with what earned them](docs/screenshots/tv-scores.webp) |
| **Guessing** the word | **Scores** after every round |

**Rigged quiz.** A Kahoot-style quiz with a traitor, inspired by [an old Kahoot clone](https://github.com/AlexDev404/kahoot_clone). Everyone is on one team except the imposter, who sees the right answer to every question and wants the others to miss it.

1. A question comes up with four answers, and every phone gets a private hint: one answer it's *not*. Tap to share it, and all the hints go up on the TV together.
2. Most hints are right, but a few are duds, and nobody can tell if theirs is. The imposter makes theirs up. So even someone who knows the answer has to convince a room that has reasons to doubt them.
3. Argue about who to believe, then tap your answer before time runs out (10 to 90 seconds). The first tap is final.
4. If the right answer gets more taps than any other, the civilians score a point. Otherwise, ties included, the imposters do.
5. Everyone sees who picked what, and whose hint was wrong. Once is bad luck; three times is suspicious.
6. After 3 to 9 questions, vote on who rigged it. Catching an imposter is worth 2 points to the civilians; missing is worth 2 to the imposters. Most points wins.

The host picks how hard the questions are (easy, medium, hard or any mix) and what they're about, such as music, geography or film and TV.

| | |
| --- | --- |
| ![A quiz question with four answers, and who ruled out which](docs/screenshots/tv-question.webp) | ![The right answer, who picked what, whose hint was wrong, and the score](docs/screenshots/tv-answer.webp) |
| **Question**, with everyone's hints | **Answer**, and who picked what |

## Local Development Setup

### Prerequisites

- Node.js 22.12+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/AlexDev404/ImposterGameApp.git

# Navigate to the project directory
cd ImposterGameApp

# Install dependencies
npm install
```

### Running the App

```bash
# Start the development server, party rooms included
npm run dev
```

Open `http://localhost:3000`. Phones on the same wifi use this computer's network address, which the lobby shows and puts in the QR code.

```bash
npm test            # Game rules and API
npm run typecheck
```

### How it's put together

React 19, Tailwind CSS 4 and [shadcn/ui](https://ui.shadcn.com) in the browser; [Hono](https://hono.dev) on the server. Party rooms separate commands from queries (CQRS):

| Path | Role |
| --- | --- |
| `shared/commands.ts` | Everything a browser may ask for, validated with Zod |
| `server/application/partyRooms.ts` | Command handlers, and who may send what |
| `server/domain/room.ts` | Write model: the rules of the game |
| `data` | The words and quiz questions, as JSON. [Add your own](data/README.md) |
| `public/music`, `public/sounds`, `lib/music.ts` | Music loops and sound effects, and when the TV plays which |
| `server/application/queries.ts` | Read model: what each phone or TV may see |
| `server/app.ts` | HTTP: commands are `POST`ed, views are streamed back as server-sent events |
| `screens/room`, `screens/display` | The phone and TV screens |

## Building for Production

```bash
# Build the app, then serve it together with the party-room API
npm run build
npm run serve       # PORT=8080 npm run serve to change the port
```

### Deploying to Fly.io

`Dockerfile` and `fly.toml` put the website and the API on one machine. To host your own copy, change `app` and `primary_region` in `fly.toml`, then:

```bash
fly apps create <your-app-name>   # First time only
fly deploy --ha=false             # Exactly one machine; ends any games in progress
```

The machine is suspended while nobody is connected and wakes up on the next visit, with its rooms intact.

Rooms are kept in memory, so run a single server process. On a static host without the server, only Pass the Phone works.

## License

This project is available for personal and educational use. The words and many of the quiz questions come from open collections with their own licenses, listed in [`data/README.md`](data/README.md). The music and sound effects are from [Pixabay](https://pixabay.com), under its own license; see [the credits](public/licenses.txt).

## Developer

Created by [kas021](https://github.com/kas021)

---

<div align="center">

**Ready to find the imposter?**

Star this repo if you're excited for the release!

</div>
