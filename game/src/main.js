// LINKWORDS — main.js
// Boot and the one loop: input is wired once, the game moves between four
// screens (title, play, round done, over), and the round clock ticks only while
// the play screen is up, so leaving for the how-to screen pauses the game.
//
// ?seed=N fixes the chains a game deals. ?shot=start|play|hint|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { BEST_KEY } from './config.js';
import { createRandom, pickOne } from './random.js';
import { dealChains, ChainGame } from './chain.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND_DONE, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById('app');
const renderer = createRenderer(app);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name);
  let painted = 0;
  function paint() {
    renderer.draw(scene.game, scene.screen, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let game = new ChainGame(dealChains(createRandom(seed)));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let paused = false;
  let lastSecond = -1;

  function refresh() {
    renderer.draw(game, screen, best, paused);
  }

  function startFresh() {
    game = new ChainGame(dealChains(createRandom(seed)));
    screen = SCREEN_PLAY;
    paused = false;
    lastSecond = -1;
    refresh();
  }

  function resume() {
    screen = SCREEN_PLAY;
    paused = false;
    refresh();
  }

  function endCheck() {
    if (game.status === 'won' || game.status === 'gameOver') {
      screen = SCREEN_OVER;
      if (game.score > best) {
        best = game.score;
        saveBest(best);
      }
    } else if (game.status === 'roundDone') {
      screen = SCREEN_ROUND_DONE;
    }
  }

  function moveSelection(direction) {
    const blanks = [];
    for (let i = 1; i + 1 < game.chain.length; i += 1) {
      if (!game.locked[i]) blanks.push(i);
    }
    if (blanks.length === 0) return;
    const at = blanks.indexOf(game.selected);
    const next = blanks[(at + direction + blanks.length) % blanks.length];
    game.selected = next;
    refresh();
  }

  function submitTyped() {
    const index = game.selected;
    const typed = game.typed[index];
    if (typed === '' || game.locked[index]) return;
    game.submitGuess(index, typed);
    endCheck();
    refresh();
  }

  createInput(app, {
    onLetter(letter) {
      if (screen !== SCREEN_PLAY || game.status !== 'playing') return;
      const index = game.selected;
      if (game.locked[index]) return;
      if (game.typed[index].length >= 8) return;
      game.typed[index] += letter.toUpperCase();
      refresh();
    },
    onBackspace() {
      if (screen !== SCREEN_PLAY) return;
      const index = game.selected;
      game.typed[index] = game.typed[index].slice(0, -1);
      refresh();
    },
    onEnter() {
      if (screen === SCREEN_TITLE) {
        if (paused) resume();
        else startFresh();
      } else if (screen === SCREEN_ROUND_DONE) {
        game.nextRound();
        screen = SCREEN_PLAY;
        lastSecond = -1;
        refresh();
      } else if (screen === SCREEN_OVER) {
        startFresh();
      } else if (screen === SCREEN_PLAY) {
        submitTyped();
      }
    },
    onMove(direction) {
      if (screen === SCREEN_PLAY) moveSelection(direction);
    },
    onHint() {
      if (screen !== SCREEN_PLAY || game.status !== 'playing') return;
      game.revealHint(game.selected);
      refresh();
    },
    onClear() {
      if (screen !== SCREEN_PLAY) return;
      game.clearBlank(game.selected);
      refresh();
    },
    onHowto() {
      if (screen === SCREEN_PLAY) {
        paused = true;
        screen = SCREEN_TITLE;
        refresh();
      }
    },
    onPlay() {
      if (screen === SCREEN_TITLE) {
        if (paused) resume();
        else startFresh();
      } else if (screen === SCREEN_OVER) {
        startFresh();
      }
    },
    onNext() {
      if (screen === SCREEN_ROUND_DONE) {
        game.nextRound();
        screen = SCREEN_PLAY;
        lastSecond = -1;
        refresh();
      }
    },
    onEscape() {
      if (screen === SCREEN_PLAY) {
        paused = true;
        screen = SCREEN_TITLE;
        refresh();
      } else if (screen === SCREEN_TITLE && paused) {
        resume();
      }
    },
    onSelect(index) {
      if (screen !== SCREEN_PLAY) return;
      if (game.isBlank(index) && !game.locked[index]) {
        game.selected = index;
        refresh();
      }
    },
  });

  // The round clock: a quarter-second heartbeat that spends real time only while
  // the play screen is up, and repaints when the shown second changes.
  window.setInterval(() => {
    if (screen !== SCREEN_PLAY || game.status !== 'playing') return;
    game.tick(0.25);
    const shown = Math.ceil(game.secondsLeft);
    if (shown !== lastSecond) {
      lastSecond = shown;
      endCheck();
      refresh();
    } else if (game.status !== 'playing') {
      endCheck();
      refresh();
    }
  }, 250);

  refresh();
}

if (shot) runShot(shot);
else runGame();
