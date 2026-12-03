// LINKWORDS — input.js
// One clear job: turn keys and clicks into the game's verbs. It knows nothing
// about the rules — it only calls the handlers main.js gives it, one per verb.

/**
 * Wire keyboard and mouse on `root` (the page's #app) and the document.
 * `handlers` names one callback per verb: onLetter, onBackspace, onEnter, onMove,
 * onHint, onClear, onHowto, onPlay, onNext, onEscape, onSelect.
 */
export function createInput(root, handlers) {
  function call(name, value) {
    if (typeof handlers[name] === 'function') handlers[name](value);
  }

  document.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= 'a' && key <= 'z' || key >= 'A' && key <= 'Z') {
      call('onLetter', key.toLowerCase());
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      call('onBackspace');
      return;
    }
    if (key === 'Enter') {
      call('onEnter');
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      call('onEnter');
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      call('onMove', event.shiftKey ? -1 : 1);
      return;
    }
    if (key === 'ArrowRight') {
      event.preventDefault();
      call('onMove', 1);
      return;
    }
    if (key === 'ArrowLeft') {
      event.preventDefault();
      call('onMove', -1);
      return;
    }
    if (key === 'h' || key === 'H') {
      call('onHint');
      return;
    }
    if (key === 'Escape') {
      call('onEscape');
    }
  });

  root.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      call('onSelect', Number.parseInt(tile.dataset.tile, 10));
      return;
    }
    const button = event.target.closest('[data-action]');
    if (button) {
      const action = button.dataset.action;
      if (action === 'play') call('onPlay');
      else if (action === 'hint') call('onHint');
      else if (action === 'clear') call('onClear');
      else if (action === 'howto') call('onHowto');
      else if (action === 'next') call('onNext');
    }
  });
}
