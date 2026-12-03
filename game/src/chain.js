// LINKWORDS — chain.js
// One clear job: the rules of the game, with no screen and no input in it, so the
// same code can be played by a person, by the screenshot autopilot and by a test.
// A round is one chain of words: the first and last are given, the middle words
// are blank. A guess is judged against BOTH neighbours: it links the left side when
// it makes a real compound with the word on the left, and the right side when it
// makes one with the word on the right. A word locks only when both its links are
// green; a word with one green link stays put but can still be changed, so a player
// can work in from either end and back out of a dead end. A guess that links
// neither side it could be judged on breaks one of the chain's links (lives).

import {
  CHAINS, CLUES, buildPairSet,
} from './chains.js';
import {
  FIRST_TRY_BONUS, HINT_COST, LINKS, POINTS_PER_WORD, ROUND_LENGTHS,
  ROUND_SECONDS, TIME_BONUS_CAP, TIME_BONUS_PER_SECOND,
} from './config.js';
import { pickOne } from './random.js';

/** The pair set is built once: every real link in the game's wordbook. */
const PAIRS = buildPairSet();

/** A link's state: 'locked' (green), 'open' (grey, judged and wrong), 'pending' (grey, neighbour empty). */
export const LINK_LOCKED = 'locked';
export const LINK_OPEN = 'open';
export const LINK_PENDING = 'pending';

/** Deal one chain per round length, in round order, with the given random source. */
export function dealChains(random) {
  return ROUND_LENGTHS.map((length) => pickOne(random, CHAINS[length]));
}

/**
 * One game of LINKWORDS. `chains` are the dealt chains; the game never reads the
 * clock itself — the caller ticks it with real seconds, so tests and screenshots
 * drive the same code the player does.
 */
export class ChainGame {
  constructor(chains) {
    this.chains = chains;
    this.round = 0;
    this.score = 0;
    this.bestStreak = 0;
    this.streak = 0;
    this.wordsFound = 0;
    this.roundsWon = 0;
    this.status = 'playing';
    this.startRound(0);
  }

  /** Begin round `index` with a fresh chain, full clock and the score kept. */
  startRound(index) {
    this.round = index;
    this.chain = this.chains[index];
    this.words = this.chain.map((word, i) => (i === 0 || i === this.chain.length - 1 ? word : null));
    this.locked = this.chain.map(() => false);
    this.attempts = this.chain.map(() => 0);
    this.hintShown = this.chain.map(() => false);
    this.typed = this.chain.map(() => '');
    this.selected = 1;
    this.linksLeft = LINKS;
    this.secondsLeft = ROUND_SECONDS;
    this.roundScore = 0;
    this.feedback = '';
    this.lastBreak = false;
  }

  /** The clue for the blank at `index`, or '' for a given word. */
  clue(index) {
    if (index === 0 || index === this.chain.length - 1) return '';
    return CLUES[this.chain[index]] ?? '';
  }

  /** True when the word at `index` is a blank the player may fill. */
  isBlank(index) {
    return index > 0 && index < this.chain.length - 1;
  }

  /** The link between the word at `index` and its left neighbour, from the current words. */
  linkLeft(index) {
    const left = this.words[index - 1];
    const word = this.words[index];
    if (word === null || left === null) return LINK_PENDING;
    return PAIRS.has(`${left}+${word}`) ? LINK_LOCKED : LINK_OPEN;
  }

  /** The link between the word at `index` and its right neighbour, from the current words. */
  linkRight(index) {
    const word = this.words[index];
    const right = this.words[index + 1];
    if (word === null || right === null) return LINK_PENDING;
    return PAIRS.has(`${word}+${right}`) ? LINK_LOCKED : LINK_OPEN;
  }

  /** Re-judge every placed word: a word locks when both its links are green. */
  rejudge() {
    for (let i = 1; i + 1 < this.chain.length; i += 1) {
      if (this.words[i] !== null && !this.locked[i]
        && this.linkLeft(i) === LINK_LOCKED && this.linkRight(i) === LINK_LOCKED) {
        this.lockWord(i);
      }
    }
  }

  /** Lock the word at `index`: score it, count it, grow the streak. */
  lockWord(index) {
    this.locked[index] = true;
    this.wordsFound += 1;
    let gained = POINTS_PER_WORD;
    if (this.attempts[index] === 1) {
      gained += FIRST_TRY_BONUS;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
    } else {
      this.streak = 0;
    }
    this.score += gained;
    this.roundScore += gained;
    this.feedback = `${this.words[index]} locks in! +${gained} points.`;
  }

  /**
   * Submit `raw` as the word for the blank at `index`. Returns what happened:
   * { ok, locked, left, right, broke } — left/right are the link states after the
   * guess, broke is true when the guess linked neither judged side and broke a link.
   */
  submitGuess(index, raw) {
    const word = raw.trim().toUpperCase();
    this.lastBreak = false;
    if (!this.isBlank(index) || this.locked[index] || word === '') {
      return { ok: false, locked: false, left: LINK_PENDING, right: LINK_PENDING, broke: false };
    }
    if (!/^[A-Z]+$/.test(word)) {
      this.feedback = 'Letters only, please.';
      return { ok: false, locked: false, left: LINK_PENDING, right: LINK_PENDING, broke: false };
    }
    this.attempts[index] += 1;
    this.words[index] = word;
    this.typed[index] = '';
    const left = this.linkLeft(index);
    const right = this.linkRight(index);
    const judged = [left, right].filter((state) => state !== LINK_PENDING);
    const linked = [left, right].filter((state) => state === LINK_LOCKED).length;
    if (judged.length > 0 && linked === 0) {
      this.linksLeft -= 1;
      this.streak = 0;
      this.lastBreak = true;
      this.feedback = `${word} links neither side. A chain link breaks!`;
      if (this.linksLeft <= 0) {
        this.status = 'gameOver';
        this.feedback = 'The chain snapped. Game over.';
      }
      return { ok: true, locked: false, left, right, broke: true };
    }
    if (left === LINK_LOCKED && right === LINK_LOCKED) {
      this.lockWord(index);
    } else if (linked === 1) {
      this.feedback = `${word} links one side. The other side is still open.`;
    } else {
      this.feedback = `${word} is placed. Fill a neighbour to test it.`;
    }
    this.rejudge();
    if (this.isRoundComplete()) this.finishRound();
    return { ok: true, locked: this.locked[index], left, right, broke: false };
  }

  /** Clear the tentative word at `index` so the player can try another. */
  clearBlank(index) {
    if (!this.isBlank(index) || this.locked[index]) return;
    this.words[index] = null;
    this.typed[index] = '';
    this.feedback = '';
  }

  /** Reveal the definition clue for the blank at `index`, at the hint cost. */
  revealHint(index) {
    if (!this.isBlank(index) || this.locked[index] || this.hintShown[index]) return false;
    this.hintShown[index] = true;
    this.score = Math.max(0, this.score - HINT_COST);
    this.roundScore = Math.max(0, this.roundScore - HINT_COST);
    this.feedback = `Hint revealed for this word (−${HINT_COST} points).`;
    return true;
  }

  /** True when every blank in this round is locked. */
  isRoundComplete() {
    for (let i = 1; i + 1 < this.chain.length; i += 1) {
      if (!this.locked[i]) return false;
    }
    return true;
  }

  /** End the round with its time bonus, then move on or finish the game. */
  finishRound() {
    const bonus = Math.min(TIME_BONUS_CAP, Math.floor(this.secondsLeft) * TIME_BONUS_PER_SECOND);
    this.score += bonus;
    this.roundScore += bonus;
    this.roundsWon += 1;
    this.feedback = `Chain complete! Time bonus +${bonus}.`;
    if (this.round + 1 >= this.chains.length) {
      this.status = 'won';
    } else {
      this.status = 'roundDone';
    }
  }

  /** Move to the next round after a completed one. */
  nextRound() {
    if (this.status !== 'roundDone') return;
    this.status = 'playing';
    this.startRound(this.round + 1);
  }

  /** Spend `seconds` of the round clock; at zero the round ends with its points kept. */
  tick(seconds) {
    if (this.status !== 'playing') return;
    this.secondsLeft = Math.max(0, this.secondsLeft - seconds);
    if (this.secondsLeft <= 0) {
      this.status = this.round + 1 >= this.chains.length ? 'gameOver' : 'roundDone';
      this.feedback = this.status === 'gameOver'
        ? 'Time ran out on the last chain. Game over.'
        : 'Time ran out on this chain. On to the next one.';
    }
  }
}
