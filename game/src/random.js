// LINKWORDS — random.js
// One clear job: a tiny seeded random number generator, so a game played with
// ?seed=N always deals the same chains in the same order, and screenshots of the
// same seed always show the same frame. No wall clock, no Math.random here.

/**
 * Mulberry32: a small, fast, deterministic generator. `seed` is any 32-bit integer.
 * Returns a function that yields a float in [0, 1) on every call.
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one element of `items` with `random`, without changing the array. */
export function pickOne(random, items) {
  return items[Math.floor(random() * items.length)];
}
