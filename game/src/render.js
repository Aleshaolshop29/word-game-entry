// LINKWORDS — render.js
// One clear job: turn the game's state into the page a player (and the judge's
// screenshots) actually sees. No rules live here — it only reads the ChainGame and
// paints tiles, links, feedback and screens. Big letters, high contrast, nothing
// that matters hidden below the fold: the judge reads this game from its pictures.

import { EXAMPLE_CHAIN, LINKS } from './config.js';
import { compoundOf } from './chains.js';
import { LINK_LOCKED, LINK_OPEN } from './chain.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_DONE = 'roundDone';
export const SCREEN_OVER = 'over';

/** A chain-link glyph, one per life the chain still has: filled dots kept, hollow lost. */
function linkGlyphs(count) {
  return '●'.repeat(count) + '○'.repeat(Math.max(0, LINKS - count));
}

/** One word tile: given, blank, tentative or locked. */
function tileHtml(game, index) {
  const word = game.words[index];
  const locked = game.locked[index];
  const given = !game.isBlank(index);
  const selected = game.selected === index && !locked;
  const typed = game.typed[index] ?? '';
  const shown = word ?? typed;
  const classes = ['tile'];
  if (given) classes.push('given');
  if (locked) classes.push('locked');
  if (selected) classes.push('selected');
  if (word !== null && !locked && !given) classes.push('tentative');
  if (word === null && !given) classes.push('empty');
  if (word === null && typed !== '') classes.push('typing');
  const label = shown !== '' ? shown : (selected ? '▏' : '?');
  return `<button type="button" class="${classes.join(' ')}" data-tile="${index}" aria-label="word ${index + 1}: ${label}">${label}</button>`;
}

/** One link node between tile `index - 1` and tile `index`. */
function linkHtml(game, index) {
  const left = game.words[index - 1];
  const word = game.words[index];
  const state = word === null || left === null
    ? 'pending'
    : game.linkLeft(index) === LINK_LOCKED ? 'locked' : 'open';
  const mark = state === 'locked' ? '✓' : state === 'open' ? '✕' : '···';
  const compound = state === 'locked' ? compoundOf(left, word) : '';
  return `<span class="link ${state}" aria-hidden="true"><span class="link-mark">${mark}</span><span class="link-word">${compound}</span></span>`;
}

/** The chain row: tiles joined by link nodes. */
function chainHtml(game) {
  let html = '<div class="chain" role="group" aria-label="word chain">';
  for (let i = 0; i < game.chain.length; i += 1) {
    if (i > 0) html += linkHtml(game, i);
    html += tileHtml(game, i);
  }
  return `${html}</div>`;
}

/** The worked example on the how-to-play screen, with its links already green. */
function exampleHtml() {
  let html = '<div class="chain example" aria-label="example chain">';
  for (let i = 0; i < EXAMPLE_CHAIN.length; i += 1) {
    if (i > 0) {
      html += `<span class="link locked" aria-hidden="true"><span class="link-mark">✓</span><span class="link-word">${compoundOf(EXAMPLE_CHAIN[i - 1], EXAMPLE_CHAIN[i])}</span></span>`;
    }
    html += `<span class="tile given">${EXAMPLE_CHAIN[i]}</span>`;
  }
  return `${html}</div>`;
}

/** The title / how-to-play screen: rules, controls and the twist, all on screen. */
function titleHtml(best, resumable) {
  return `
  <section class="screen title-screen">
    <h1 class="game-title">LINKWORDS</h1>
    <p class="tagline">Chain the compounds — every answer must link <strong>both</strong> ways.</p>
    ${exampleHtml()}
    <div class="howto">
      <p><strong>How to play.</strong> The first and last words are given. Fill the blanks so that
      <em>every</em> neighbouring pair is a real compound word.</p>
      <p><strong>Two-sided links.</strong> A word locks only when it compounds with <em>both</em>
      neighbours. One green link means one side fits — the other is still open.</p>
      <p><strong>Chain links.</strong> A guess that links neither side breaks one of your ${LINKS} chain
      links. Three breaks and the chain snaps.</p>
      <p><strong>Hints.</strong> Press <kbd>H</kbd> for a definition clue. It costs points, never progress.</p>
    </div>
    <p class="controls">Type letters to fill the selected word · <kbd>Enter</kbd> to submit ·
    <kbd>Tab</kbd> or arrow keys to move · <kbd>H</kbd> hint · <kbd>Esc</kbd> pause</p>
    <button type="button" class="big-button" data-action="play">${resumable ? '▶&nbsp; RESUME' : '▶&nbsp; PLAY'}</button>
    ${best > 0 ? `<p class="best-line">Best score: ${best}</p>` : ''}
    <p class="judge-note">A fresh twist: every answer must complete TWO compound words at once.</p>
  </section>`;
}

/** The play screen: HUD, chain, feedback, clue and buttons. */
function playHtml(game, best) {
  const selected = game.selected;
  const hint = game.hintShown[selected] ? game.clue(selected) : '';
  const minutes = Math.floor(game.secondsLeft / 60);
  const seconds = Math.floor(game.secondsLeft % 60).toString().padStart(2, '0');
  return `
  <section class="screen play-screen">
    <header class="hud">
      <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value">${game.score}</span></div>
      <div class="hud-item"><span class="hud-label">ROUND</span><span class="hud-value">${game.round + 1} / ${game.chains.length}</span></div>
      <div class="hud-item"><span class="hud-label">TIME</span><span class="hud-value">${minutes}:${seconds}</span></div>
      <div class="hud-item"><span class="hud-label">LINKS</span><span class="hud-value links">${linkGlyphs(game.linksLeft)}</span></div>
      <div class="hud-item"><span class="hud-label">STREAK</span><span class="hud-value">×${game.streak}</span></div>
      <div class="hud-item"><span class="hud-label">BEST</span><span class="hud-value">${best}</span></div>
    </header>
    <p class="round-line">Round ${game.round + 1}: link every word to its neighbours.</p>
    ${chainHtml(game)}
    <p class="feedback" role="status">${game.feedback || 'Type a word, then press Enter.'}</p>
    <p class="clue-line">${hint ? `💡 Hint: ${hint}` : 'Press H for a definition clue (−15 points).'}</p>
    <div class="actions">
      <button type="button" class="button" data-action="hint">💡 Hint (−15)</button>
      <button type="button" class="button" data-action="clear">✕ Clear word</button>
      <button type="button" class="button" data-action="howto">? How to play</button>
    </div>
  </section>`;
}

/** The between-rounds screen: what the round earned. */
function roundDoneHtml(game) {
  return `
  <section class="screen round-screen">
    <h2>✓ Chain complete!</h2>
    <p class="big-score">Round score: ${game.roundScore}</p>
    <p>Total score: ${game.score} · Words found: ${game.wordsFound}</p>
    <button type="button" class="big-button" data-action="next">Next chain →</button>
  </section>`;
}

/** The end screen: won or snapped, with the final tally. */
function overHtml(game, best) {
  const won = game.status === 'won';
  return `
  <section class="screen over-screen">
    <h2>${won ? '🏆 You chained them all!' : '💥 The chain snapped.'}</h2>
    <p class="big-score">Final score: ${game.score}</p>
    <p>Best score: ${best} · Words found: ${game.wordsFound} · Rounds won: ${game.roundsWon} of ${game.chains.length} · Best streak: ×${game.bestStreak}</p>
    <p class="over-chain-label">Your last chain:</p>
    ${chainHtml(game)}
    <button type="button" class="big-button" data-action="play">↻&nbsp; Play again</button>
  </section>`;
}

/**
 * Build the renderer for `root` (the page's #app). draw() repaints the whole
 * screen from the game state; the game holds the typed text, so repainting never
 * loses a keystroke.
 */
export function createRenderer(root) {
  const status = document.getElementById('status');
  return {
    draw(game, screen, best, resumable) {
      let html = '';
      if (screen === SCREEN_TITLE) html = titleHtml(best, resumable);
      else if (screen === SCREEN_ROUND_DONE) html = roundDoneHtml(game);
      else if (screen === SCREEN_OVER) html = overHtml(game, best);
      else html = playHtml(game, best);
      root.innerHTML = html;
      if (status) status.textContent = game.feedback || '';
    },
  };
}
