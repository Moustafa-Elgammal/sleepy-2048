/* Sleepy 2048 - the top levels: the biggest tiles, the same for every animal.
 *
 * Level lv is the tile 2**lv. Every animal draws its own looks for levels 1 to OWN (2 to 1024), in its file in src/animals/.
 * The levels above are listed here, in TOPS, one entry each, from the smallest up: King (2048), Diamond (4096), then Moon (8192).
 * The last one is the goal: making it wins the game.
 *
 * To add a level: add an entry at the end of TOPS. If it needs a new color fade, add it to TOP_GRAD; for a new jewel on
 * its crown, add it to GEMS. That's all: every animal draws it, and the stickers, ladder, win, texts and checks follow.
 * The guide, with an example: docs/adding-a-level.md. Then run npm run check and npm test.
 *
 * Never remove or reorder levels: stickers are saved by level number.
 * Loaded before themes.js, which draws them.
 */
'use strict';
// how many levels each animal draws itself
const OWN = 10;

// Each entry: its name and its colors. Each animal's top(t) picks the colors it needs from these:
//  name   the level's name, as in "Diamond bear"         coat   the animal's main color, usually a fade from TOP_GRAD, like 'url(#gold)'
//  solid  a plain color like the coat (Numbers tile)    tile   the tile behind the drawing (keep it light)
//  pale   light details: spots, stripes, inner ears     blush  cheeks and inner ears
//  mid    a middle shade, like fins                     deep   dark edges, like wing edges and the crown's outline
//  spark  the sparkles                                  glow   the glow around the drawing
//  crown  the crown's color                             gem    the jewel on the crown, a name in GEMS
//  ink    the goal's name in the help text and the Numbers text, on the light pages (4.5:1, npm run check measures it)
//  night  the goal's name in Nightmare (4.5:1 on the night page)
const TOPS = [
  {
    name: 'King',
    coat: 'url(#gold)',
    solid: '#ffd43b',
    tile: '#fff8d6',
    pale: '#fff3c4',
    blush: '#ffc9a0',
    mid: '#fab005',
    deep: '#c77700',
    spark: '#ffb300',
    glow: '#ffd54f',
    crown: '#ffd43b',
    gem: 'ruby',
    ink: '#7a4b00',
    night: '#ffd43b'
  },
  {
    name: 'Diamond',
    coat: 'url(#diamond)',
    solid: '#d0ebff',
    tile: '#e6f4ff',
    pale: '#ffffff',
    blush: '#ffc0d6',
    mid: '#74c0fc',
    deep: '#1971c2',
    spark: '#339af0',
    glow: '#74c0fc',
    crown: 'url(#diamond)',
    gem: 'diamond',
    ink: '#1864ab',
    night: '#74c0fc'
  },
  {
    name: 'Moon',
    coat: 'url(#moon)',
    solid: '#e5dbff',
    tile: '#f3f0ff',
    pale: '#fffbe6',
    blush: '#ffc9e9',
    mid: '#b197fc',
    deep: '#5f3dc4',
    spark: '#9775fa',
    glow: '#b197fc',
    crown: 'url(#moon)',
    gem: 'moon',
    ink: '#5f3dc4',
    night: '#b197fc'
  },
];

// color fades for the top levels, used as 'url(#name)'. Each is a list of colors from corner to corner, each with where it sits (0 to 1).
// themes.js adds them to the shared gradients (GRAD), so animals can use them too.
const TOP_GRAD = {
  gold: ['#fff9c4', '#ffd43b .55', '#f59f00 1'],
  diamond: ['#ffffff', '#c5f6fa .3', '#a5d8ff .55', '#e5dbff .8', '#ffffff 1'],
  moon: ['#fffbe6', '#fff3bf .3', '#e5dbff .7', '#d0bfff 1'],
};

// jewels for the crown (gem in TOPS), drawn on the crown at the middle of a 100x100 square: a ruby, a cut diamond with a glint on each point,
// or a golden crescent moon with a little star on each point.
// Each gets its level's entry t, so it can use the level's colors.
const GEMS = {
  ruby: () => '<circle cx="50" cy="48" r="2" fill="#e03131"/>',
  diamond: t => `<path d="M47 47l1.4-2h3.2l1.4 2-3 4z" fill="${t.solid}" stroke="${t.deep}" stroke-width="1" stroke-linejoin="round"/><g fill="#fff" stroke="${t.deep}" stroke-width=".8"><circle cx="37" cy="45" r="1.5"/><circle cx="50" cy="40" r="1.7"/><circle cx="63" cy="45" r="1.5"/></g>`,
  moon: t => `<path d="M53.5 44.3a4.5 4.5 0 1 0 0 6.4a3.6 3.6 0 1 1 0-6.4z" fill="#ffd43b" stroke="${t.deep}" stroke-width=".8" stroke-linejoin="round"/><g fill="#fff3bf" stroke="${t.deep}" stroke-width=".7">${[[37,45,1.5],[50,40,1.7],[63,45,1.5]].map(([x,y,r])=>{const a=+(r*.4).toFixed(2),b=+(r*.9).toFixed(2);return `<path d="M${x} ${+(y-r*1.3).toFixed(2)}l${a} ${b} ${b} ${a}-${b} ${a}-${a} ${b}-${a}-${b}-${b}-${a} ${b}-${a}z"/>`}).join('')}</g>`,
};

// ---------- worked out from the lists above: nothing to change here ----------
// the number of levels; the last one is the goal
const LV = OWN + TOPS.length;
// the TOPS entry for a level, or null for an animal's own levels
const topOf = lv => lv > OWN && lv <= LV ? TOPS[lv - OWN - 1] : null;

// ---------- who's playing: each group plays to its own goal, the level that wins ----------
// Little ones play to 256, kids to 1024 (each animal's last own look), big kids to the King (2048) and grown-ups to the last level,
// so a new top level raises only the grown-ups' goal. Stickers are the same for everyone. js/game.js asks who is playing and sets goalLv.
const WHO = [{ id: 'little', lv: OWN - 2 }, { id: 'kid', lv: OWN }, { id: 'big', lv: OWN + 1 }, { id: 'grown', lv: LV }];
// the level that wins this game: the grown-ups' goal until the player picks who is playing
let goalLv = LV;
