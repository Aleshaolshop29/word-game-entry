// LINKWORDS — chains.js
// One clear job: the game's wordbook. Every chain below is a sequence of common
// words where each neighbouring pair is a real compound word or phrase: STAR + FISH
// is STARFISH, FISH + TANK is FISHTANK, and so on. The player never has to match
// the chain written here — any chain whose neighbours all link is a win — but these
// are the chains a game deals, and the clues below define their middle words.
//
// A link between two words is real when the pair appears in CHAINS (as neighbours)
// or in EXTRA_PAIRS. The set is deliberately small and hand-checked: a guess either
// links or it does not, and the game never has to guess whether a word is real.

/** The chains a game deals, grouped by length: round 1 takes a 5-chain, round 2 a 6-chain, round 3 a 7-chain. */
export const CHAINS = {
  5: [
    ['STAR', 'FISH', 'TANK', 'TOP', 'HAT'],
    ['FIRE', 'FLY', 'TRAP', 'DOOR', 'BELL'],
    ['BOOK', 'WORM', 'HOLE', 'PUNCH', 'CARD'],
    ['MOON', 'LIGHT', 'HOUSE', 'BOAT', 'YARD'],
    ['KEY', 'BOARD', 'WALK', 'WAY', 'SIDE'],
    ['SNOW', 'BALL', 'PARK', 'BENCH', 'MARK'],
    ['BUTTER', 'FLY', 'TRAP', 'DOOR', 'STEP'],
    ['SAND', 'BOX', 'CAR', 'WASH', 'ROOM'],
  ],
  6: [
    ['TEA', 'CUP', 'CAKE', 'WALK', 'OUT', 'BACK'],
    ['FOOT', 'BALL', 'PARK', 'WAY', 'SIDE', 'SHOW'],
    ['HAND', 'SHAKE', 'DOWN', 'TOWN', 'HALL', 'WAY'],
    ['FIRE', 'WORK', 'SHOP', 'LIFT', 'OFF', 'LINE'],
    ['WATER', 'FALL', 'OUT', 'BACK', 'YARD', 'STICK'],
  ],
  7: [
    ['POP', 'CORN', 'FIELD', 'GOAL', 'POST', 'CARD', 'BOARD'],
    ['CLOCK', 'WORK', 'SHOP', 'LIFT', 'OFF', 'LINE', 'UP'],
    ['BIRTH', 'DAY', 'LIGHT', 'HOUSE', 'BOAT', 'YARD', 'STICK'],
    ['SEA', 'SHORE', 'LINE', 'UP', 'TOWN', 'HALL', 'WAY'],
  ],
};

/** One-line definition clues, one per word that can ever be a blank. */
export const CLUES = {
  BACK: 'The opposite of front',
  BALL: 'You throw it or kick it in a game',
  BENCH: 'A long seat in a park',
  BIRTH: 'The day you were born',
  BOARD: 'A flat piece of wood',
  BOAT: 'It floats on water',
  BOOK: 'You read it',
  BOX: 'A container with a lid',
  BUTTER: 'You spread it on toast',
  CAKE: 'A sweet treat with candles',
  CAR: 'It has four wheels and an engine',
  CARD: 'You write a greeting on it',
  CLOCK: 'It tells the time',
  CORN: 'A yellow vegetable on a cob',
  CUP: 'You drink tea from it',
  DAY: '24 hours',
  DOOR: 'You open it to enter a room',
  DOWN: 'The opposite of up',
  FALL: 'To drop down',
  FIELD: 'Open land where crops grow',
  FIRE: 'It burns and gives off heat',
  FISH: 'An animal that swims',
  FLOWER: 'It grows in a garden and smells sweet',
  FLY: 'An insect with wings',
  FOOT: 'You stand on it',
  GOAL: 'What a striker aims at',
  HALL: 'A large room for gatherings',
  HAND: 'It holds a pen',
  HAT: 'You wear it on your head',
  HOLE: 'An empty space in something',
  HOUSE: 'A place where people live',
  KEY: 'It opens a lock',
  LIGHT: 'What a lamp gives off',
  LINE: 'A long thin mark',
  LIFT: 'To raise something up',
  MARK: 'A spot or a sign',
  MOON: 'It shines at night',
  OFF: 'Not on',
  OUT: 'The opposite of in',
  PARK: 'A green place to play',
  POP: 'A quick burst of sound',
  POST: 'A tall pole in the ground',
  PUNCH: 'A tool that makes holes in paper',
  ROOM: 'One part of a house',
  SAND: 'Tiny grains on a beach',
  SEA: 'A large body of salt water',
  SHAKE: 'To move quickly back and forth',
  SHORE: 'The land by the sea',
  SHOP: 'A small store',
  SIDE: 'The edge of something',
  SNOW: 'White flakes that fall in winter',
  STAR: 'It twinkles in the night sky',
  STEP: 'One move of your foot',
  STICK: 'A thin piece of wood',
  TANK: 'A glass box where pet fish live',
  TEA: 'A hot drink in a cup',
  TOP: 'The highest point of something',
  TOWN: 'A small city',
  TRAP: 'A device that catches something',
  UP: 'The opposite of down',
  WALK: 'To move on foot',
  WASH: 'To clean with water',
  WATER: 'You drink it when thirsty',
  WAY: 'A road or path',
  WORK: 'A job you do',
  WORM: 'A small creature that lives in soil',
  YARD: 'The ground around a house',
};

/**
 * Extra real compounds beyond the chains, so a good guess from another chain still
 * links: each pair [A, B] means A+B is a real compound word. The chains' own
 * neighbours are added to this set automatically by buildPairSet.
 */
export const EXTRA_PAIRS = [
  ['STAR', 'DUST'], ['STAR', 'LIGHT'], ['STAR', 'SHIP'], ['STAR', 'BOARD'],
  ['FISH', 'BOWL'], ['FISH', 'HOOK'], ['FISH', 'NET'],
  ['TOP', 'SECRET'], ['TOP', 'NOTCH'], ['HAT', 'STAND'], ['HAT', 'BAND'],
  ['FIRE', 'PLACE'], ['FIRE', 'BALL'], ['FIRE', 'HOUSE'], ['FIRE', 'PROOF'],
  ['FLY', 'SWATTER'], ['FLY', 'PAPER'],
  ['DOOR', 'MAT'], ['DOOR', 'KNOB'], ['DOOR', 'MAN'], ['DOOR', 'WAY'],
  ['BELL', 'HOP'], ['BELL', 'BOY'],
  ['BOOK', 'SHELF'], ['BOOK', 'CASE'], ['BOOK', 'MARK'], ['BOOK', 'SHOP'],
  ['PUNCH', 'LINE'], ['PUNCH', 'BOWL'], ['CARD', 'STOCK'],
  ['MOON', 'SHINE'], ['MOON', 'BEAM'], ['MOON', 'WALK'],
  ['LIGHT', 'BULB'], ['LIGHT', 'YEAR'], ['LIGHT', 'WEIGHT'],
  ['HOUSE', 'HOLD'], ['HOUSE', 'WIFE'], ['HOUSE', 'WORK'],
  ['BOAT', 'HOUSE'], ['BOAT', 'MAN'],
  ['YARD', 'SALE'], ['YARD', 'WORK'],
  ['KEY', 'RING'], ['KEY', 'HOLE'], ['KEY', 'WORD'], ['KEY', 'CHAIN'],
  ['BOARD', 'ROOM'], ['BOARD', 'GAME'],
  ['WALK', 'OVER'], ['WAY', 'BACK'],
  ['SIDE', 'KICK'], ['SIDE', 'STEP'], ['SIDE', 'LINE'], ['SIDE', 'TRACK'],
  ['SNOW', 'MAN'], ['SNOW', 'FLAKE'], ['SNOW', 'STORM'], ['SNOW', 'SHOE'],
  ['BALL', 'ROOM'], ['BALL', 'GAME'],
  ['BENCH', 'PRESS'], ['MARK', 'DOWN'], ['MARK', 'UP'],
  ['BUTTER', 'CUP'], ['BUTTER', 'MILK'], ['BUTTER', 'SCOTCH'],
  ['SAND', 'CASTLE'], ['SAND', 'PAPER'], ['SAND', 'STORM'], ['SAND', 'BAR'],
  ['BOX', 'OFFICE'], ['CAR', 'PORT'], ['CAR', 'TOON'], ['CAR', 'PET'], ['CAR', 'GO'],
  ['WASH', 'CLOTH'], ['WASH', 'BASIN'], ['ROOM', 'MATE'], ['ROOM', 'SERVICE'],
  ['TEA', 'POT'], ['TEA', 'SPOON'], ['TEA', 'TIME'], ['CUP', 'BOARD'],
  ['OUT', 'HOUSE'], ['OUT', 'CAST'], ['OUT', 'LAW'], ['OUT', 'SIDE'], ['OUT', 'FIT'],
  ['BACK', 'PACK'], ['BACK', 'BONE'], ['BACK', 'STAGE'], ['BACK', 'GROUND'],
  ['FOOT', 'PRINT'], ['FOOT', 'STEP'], ['FOOT', 'NOTE'], ['FOOT', 'PATH'],
  ['HAND', 'BAG'], ['HAND', 'MADE'], ['HAND', 'BOOK'], ['HAND', 'CUFF'],
  ['SHAKE', 'OUT'], ['DOWN', 'FALL'], ['DOWN', 'LOAD'], ['DOWN', 'POUR'], ['DOWN', 'STAIRS'],
  ['TOWN', 'SHIP'], ['HALL', 'MARK'],
  ['WORK', 'OUT'], ['WORK', 'LOAD'], ['WORK', 'PLACE'], ['WORK', 'FORCE'],
  ['SHOP', 'KEEPER'], ['OFF', 'SET'], ['OFF', 'SPRING'], ['OFF', 'BEAT'],
  ['LINE', 'BACK'], ['WATER', 'PROOF'], ['WATER', 'COLOR'], ['WATER', 'FRONT'], ['WATER', 'MELON'],
  ['FALL', 'BACK'], ['POP', 'UP'], ['POP', 'STAR'],
  ['CORN', 'BREAD'], ['CORN', 'FLAKE'], ['FIELD', 'TRIP'], ['FIELD', 'WORK'],
  ['GOAL', 'KEEPER'], ['POST', 'MAN'], ['POST', 'MARK'],
  ['CLOCK', 'WISE'], ['BIRTH', 'PLACE'], ['BIRTH', 'MARK'],
  ['DAY', 'TIME'], ['DAY', 'BREAK'], ['DAY', 'DREAM'],
  ['SEA', 'SIDE'], ['SEA', 'FOOD'], ['SEA', 'SICK'], ['SEA', 'PORT'],
  ['UP', 'TIME'], ['UP', 'ROAR'], ['UP', 'BEAT'], ['UP', 'DATE'], ['UP', 'LOAD'],
  ['UP', 'SIDE'], ['UP', 'STREAM'], ['UP', 'WARD'],
];

/**
 * The full set of real links, as "LEFT+RIGHT" strings: every neighbouring pair
 * from every chain, plus every extra pair. A guess links a side exactly when the
 * pair it makes with that neighbour is in this set.
 */
export function buildPairSet() {
  const set = new Set();
  for (const group of Object.values(CHAINS)) {
    for (const chain of group) {
      for (let i = 0; i + 1 < chain.length; i += 1) set.add(`${chain[i]}+${chain[i + 1]}`);
    }
  }
  for (const [left, right] of EXTRA_PAIRS) set.add(`${left}+${right}`);
  return set;
}

/** The compound word a link shows when it is complete, e.g. STAR+FISH shows STARFISH. */
export function compoundOf(left, right) {
  return `${left}${right}`;
}
