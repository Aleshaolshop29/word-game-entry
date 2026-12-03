// LINKWORDS — shots.js
// One clear job: the screenshot scenes behind ?shot=start|play|hint|end. Each one
// plays the real rules forward through ChainGame.submitGuess, so the frame is what
// a short game really looks like — never a mock. The chains are fixed here (the
// how-to example and two longer chains), so the same seed always gives the same
// frame, and the play scene shows the game mid-round: locked words with their
// compounds, a tentative word, typed letters and live feedback.

import { ChainGame } from './chain.js';
import { EXAMPLE_CHAIN } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND_DONE, SCREEN_TITLE } from './render.js';

/** The chains the shots stage, one per round, in round order. */
const SHOT_CHAINS = [
  EXAMPLE_CHAIN,
  ['FOOT', 'BALL', 'PARK', 'WAY', 'SIDE', 'SHOW'],
  ['SEA', 'SHORE', 'LINE', 'UP', 'TOWN', 'HALL', 'WAY'],
];

/** Fill the blank at `index` with its true word, through the real submit path. */
function fill(game, index) {
  game.submitGuess(index, game.chain[index]);
}

/**
 * Stage the named scene and return the game in that state, the screen to draw and
 * the best score to show. Any other name stages the title screen.
 */
export function stageShot(name) {
  if (name === 'play') {
    const game = new ChainGame(SHOT_CHAINS);
    game.startRound(2);
    fill(game, 1); // SHORE: left link green, right pending.
    fill(game, 5); // HALL: right link green, left pending.
    fill(game, 3); // UP: both neighbours empty, placed with no link yet.
    fill(game, 2); // LINE: locks, and the rejudge locks SHORE beside it.
    game.selected = 4;
    game.typed[4] = 'TO';
    return { game, screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'hint') {
    const game = new ChainGame(SHOT_CHAINS);
    fill(game, 1); // FISH: left link green, right pending.
    game.revealHint(2); // The clue for TANK, at the hint cost.
    game.selected = 2;
    game.typed[2] = 'T';
    return { game, screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    const game = new ChainGame(SHOT_CHAINS);
    for (let round = 0; round < SHOT_CHAINS.length; round += 1) {
      for (let index = game.chain.length - 2; index >= 1; index -= 1) fill(game, index);
      if (game.status === 'roundDone') game.nextRound();
    }
    return { game, screen: SCREEN_OVER, best: game.score };
  }
  if (name === 'round') {
    const game = new ChainGame(SHOT_CHAINS);
    for (let index = game.chain.length - 2; index >= 1; index -= 1) fill(game, index);
    return { game, screen: SCREEN_ROUND_DONE, best: 0 };
  }
  const game = new ChainGame(SHOT_CHAINS);
  return { game, screen: SCREEN_TITLE, best: 0 };
}
