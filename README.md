# LINKWORDS — Chain the compounds

A word game where **every answer must complete TWO compound words at once**.
The first and last words of a chain are given; you fill the middle words so that
every neighbouring pair is a real compound word.

## How to play

1. A round is a chain of words, for example:
   `STAR — FISH — TANK — TOP — HAT` (STARFISH, FISHTANK, TANKTOP, TOPHAT).
2. Click a blank word (or use Tab / arrow keys) and type your guess.
   Press **Enter** to submit.
3. A guess is judged against **both neighbours at once**:
   - **Both sides link** → the word locks in (green) and you score.
   - **One side links** → one link turns green, but the word stays editable —
     you can still fix the other side or swap the word out.
   - **Neither side links** → the guess **breaks one of your 3 chain links**.
     Three breaks and the chain snaps.
4. Locking a word can lock its neighbours too: when a word's two links both turn
   green, it locks automatically, even if you placed it earlier.
5. Press **H** for a one-line definition clue for the selected word (−15 points).
   A clue never blocks progress — it costs points, not the puzzle.
6. There are 3 rounds (chains of 5, 6 and 7 words), 120 seconds per round.
   Score: 100 points per locked word, +25 first-try bonus, +2 per second left
   (max +150 per round), ×streak multiplier on locks.

## Controls

- Type letters to fill the selected word
- **Enter** — submit the word
- **Tab** / arrow keys — move between blanks
- **Backspace** — delete a letter
- **H** — definition hint (−15 points)
- **Esc** — pause / resume
- Mouse: click a tile to select it; click the buttons

## The wordplay

- 17 hand-built chains (8 of length 5, 5 of length 6, 4 of length 7) — every
  adjacent pair is a real compound word (STARFISH, FISHTANK, SEASHORE, …).
- Alternate answers exist on purpose: the dictionary also contains ~100 extra
  compound pairs, so a word that links one side but not the other is a real
  near-miss, not a typo — and a chain can sometimes be solved more than one way.
- A fresh chain is dealt each round from a seeded shuffle, so every game is
  different. `?seed=N` fixes the deal; `?shot=start|play|hint|end` jumps to a
  staged scene (used for the screenshots).

## Why this is not a Wordle clone

1. **Compound-chain wordplay** — the puzzle is chaining compounds, not guessing
   letters or anagrams.
2. **Two-sided link feedback** — partial credit per side; a word locks only when
   both links are green, and single-link words stay editable, so dead ends are
   recoverable instead of fatal.
3. **Hints as definitions with a cost** — a clue costs points but never blocks
   progress.
4. **Chain lives as breaking links** — a wrong guess that links neither side
   breaks one of 3 links; three breaks snap the chain. Streak multiplier and
   time bonus reward clean, fast play.

## Files

- `game/index.html` — page shell
- `game/src/main.js` — boot, screens, clock
- `game/src/chain.js` — pure game logic (no DOM)
- `game/src/chains.js` — the 17 chains, clues and the compound dictionary
- `game/src/config.js` — scoring and timing constants
- `game/src/random.js` — seeded RNG
- `game/src/render.js` — DOM rendering
- `game/src/input.js` — keyboard + mouse input
- `game/src/shots.js` — deterministic staged scenes for screenshots
- `game/src/style.css` — warm paper + ink styling, system fonts only

The game is fully self-contained: no network requests, no external assets,
no build step. Open `game/index.html` in a browser (or any static server)
and play.
