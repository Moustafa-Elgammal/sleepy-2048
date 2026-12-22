# Adding a level

Every level above 1024 is a **top level**, the same for every animal: King (2048), Diamond (4096), then Moon (8192). The last one is the goal: making it wins the game. A new level goes on top, so it becomes the new goal, and every animal gets a new look and a new sticker to collect.

For how levels, the goal and stickers work, see [Game mechanics](game-mechanics.md).

All top levels live in one file, [`src/js/top-levels.js`](../src/js/top-levels.js), in the list `TOPS`. To add one, you add one entry there. No animal file changes.

## The short version

1. Add an entry at the end of `TOPS` in `src/js/top-levels.js`.
2. If it needs a new color fade, add it to `TOP_GRAD` in the same file. For a new jewel on its crown, add it to `GEMS`.
3. Give the level a name in every language: add it to `tops` in each file in `src/lang/` (see [Adding a language](adding-a-language.md#the-animals)). `npm run check` fails until you do.
4. Run `npm run check`. It names anything missing and measures the colors of the goal's name.
5. Run `npm test`, then `npm run dev`, and look at the new level on every animal (see [Try it](#try-it)).
6. Run `npm run screenshots` to update the README pictures, and commit them with the level.

## An example

This adds a Star level at 16384, with a new color fade for its coat. Both changes are in `src/js/top-levels.js`:

```js
const TOPS = [
  { name: 'King', ... },
  { name: 'Diamond', ... },
  { name: 'Moon', ... },
  {
    name: 'Star',
    coat: 'url(#star)',
    solid: '#e5dbff',
    tile: '#f3f0ff',
    pale: '#ffffff',
    blush: '#ffc0d6',
    mid: '#b197fc',
    deep: '#6741d9',
    spark: '#9775fa',
    glow: '#b197fc',
    crown: 'url(#star)',
    gem: 'diamond',
    ink: '#5f3dc4',
    night: '#b197fc'
  },
];

const TOP_GRAD = {
  gold: [...],
  diamond: [...],
  moon: [...],
  star: ['#fff3bf', '#ffc9e9 .4', '#d0bfff .75', '#a5d8ff 1'],
};
```

That's all. Players now need 16384 to win, the win heading says "Star bear!", the text beside the board asks "Can you reach the star bear?", and every animal's ladder and sticker book gain one look.

## What each entry needs

| Field | What it is |
| --- | --- |
| `name` | The level's name. Tiles say "Star bear". Animals may rename it for themselves (see [Levels](adding-an-animal.md#levels)). |
| `coat` | The animal's main color, like fur or shell. Usually a color fade from `TOP_GRAD`, written `url(#star)`. A fade lists its colors from corner to corner, each with where it sits from 0 to 1. |
| `tile` | The tile background (hex). Keep it light. |
| `pale` | Light details: spots, stripes, inner ears |
| `blush` | Cheeks and inner ears |
| `mid` | A middle shade, like fins |
| `deep` | Dark edges, like wing edges and the crown's outline |
| `spark` | The sparkles around the animal |
| `glow` | The glow around the drawing |
| `solid` | A plain color like the coat (hex), for flat looks like the Numbers tile |
| `crown` | The crown's color, or a gradient |
| `gem` | The jewel on the crown: a name in `GEMS` (`ruby`, `diamond` or `moon`) |
| `ink` | Dark words in the level's color (hex): the goal's name in the help text, and the Numbers text. It needs a contrast of 4.5 to 1 on every animal's page. |
| `night` | The goal's name in Nightmare (hex). It needs 4.5 to 1 on the night page. |

`npm run check` makes sure every field is there and is a color, the name is new, the gem exists, and `ink` and `night` are easy to read. Then it draws the new level on every animal.

## What follows by itself

- **Every animal** draws it, from its own `top(t)` colors, with the level's crown and sparkles.
- **Stickers**: one more per animal in the sticker book, earned the first time a player makes it. A row that was complete loses its ribbon until the new sticker is found. Finding it celebrates the row again.
- **The win**: the new level is the grown-ups' goal (the other groups in `WHO` keep theirs). Grown-ups with a saved game that already won keep playing and can win again at the new goal.
- **Texts**: the win heading, the `{goal}` in each animal's text beside the board, and How to play, which names every top level and the goal.
- **The ladder, Numbers** (named and colored by the level) and **sounds**: the fanfare plays for every top level.
- **The checks and tests** read the number of levels from `top-levels.js`. `tests/levels.test.mjs` adds a made-up level to a copy of the game and plays it, so a level that breaks something fails there first.

## Try it

Run `npm run dev` and open the browser's console. Make the new goal on the board:

```js
load([2**(LV-1),2**(LV-1),0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2])
```

Then press the left arrow. Check, for every animal (pick each one and look at its ladder):

- the new look is easy to tell apart from the level below
- the crown sits right and the colors work on the tile
- in Nightmare mode the animal still looks friendly
- the win heading, the text beside the board and How to play name the new level

## Think about

- **Each level doubles the tile.** 8192 is already a very long game for a child on a 4 by 4 board, and 16384 twice as long. A level past that is a goal few players will reach.
- **Don't remove or reorder levels.** Stickers are saved per level number, so a removed level would hand its stickers to the next one.
