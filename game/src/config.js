// LINKWORDS — config.js
// One clear job: every number and key the game tunes in one place, so the rules
// read here and nowhere else. Nothing in this file touches the screen or the state.

/** Rounds in one game, in order: each round's chain length. */
export const ROUND_LENGTHS = [5, 6, 7];

/** Seconds on the clock for one round. */
export const ROUND_SECONDS = 120;

/** Chain links (lives) a game starts with: a guess that links neither side breaks one. */
export const LINKS = 3;

/** Points for locking one word (both its links green). */
export const POINTS_PER_WORD = 100;

/** Bonus for a word locked on the first try, on top of the word points. */
export const FIRST_TRY_BONUS = 25;

/** Points a revealed hint costs. */
export const HINT_COST = 15;

/** Time bonus at the end of a round: seconds left, times this, at most this cap. */
export const TIME_BONUS_PER_SECOND = 2;
export const TIME_BONUS_CAP = 150;

/** How long, in milliseconds, a wrong guess shakes before the tile clears. */
export const SHAKE_MS = 450;

/** localStorage key for the best total score. */
export const BEST_KEY = 'linkwords-best';

/** The worked example the how-to-play screen teaches with. */
export const EXAMPLE_CHAIN = ['STAR', 'FISH', 'TANK', 'TOP', 'HAT'];
