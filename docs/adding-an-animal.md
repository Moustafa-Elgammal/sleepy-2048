# Adding an animal

Every animal in Sleepy 2048 is one file in `src/animals/`. To add an animal, you add a file. There is no list to update: the build finds every file in that folder and the game loads them all.

This guide builds a cat from start to finish. For running the game and the project rules, see the [developer guide](../DEVELOPMENT.md). For how levels, the goal and stickers work, see [Game mechanics](game-mechanics.md).

## The short version

1. Create `src/animals/cat.js`. Start from the example below, or copy an animal that is close to yours.
2. Add its words to `animals` in every language file in `src/lang/` except English, which uses the animal file's own words. See [Translations](#translations).
3. Run `npm run check`. If something is missing, it names the file and says what to fix.
4. Run `npm run dev`, open http://localhost:8080 and pick your animal.
5. Run `npm run screenshots` to update the README pictures (the picker shows every animal).
6. Commit the files and the pictures. GitHub runs the same check before publishing, so a broken animal never reaches players.

If your animal has a real recording, you also add the MP3 and a line in [CREDITS.md](../CREDITS.md). See [Sound](#sound).

## A complete example

This file works as it is. Save it as `src/animals/cat.js` and the game gets a ninth animal.

```js
/* Cats. Ears twitch, nose sniffs, and the head tilts. */
'use strict';
addAnimal({
 id:'cat',one:'cat',many:'Cats',
 vars:{bg1:'#fff5f0',bg2:'#f0f4ff',panel:'#f2c9b8',cell:'#fbe5dc',acc:'#ca4773',accd:'#a32a55',ok:'#198663',okd:'#0d6047'},
 names:['Socks','Ginger','Peaches','Smoky','Mittens','Cocoa','Midnight','Lilac','Bluebell','Rainbow'],
 // one color set per level: [fur, inner ear and cheeks, accessory, tile]
 pal:[['#f4f4f4','#ffc9d6','#ff8fab','#fffaf7'],['#f4a259','#ffd8c2','#4dabf7','#fff3ea'],['#ffc4a8','#ff9fb2','#7c5cff','#fff1ec'],['#a7adba','#f5b6c8','#ffd43b','#f2f4f8'],['#e9d5b5','#f7b2a6','#20c997','#fbf5ec'],['#8a5a3c','#e8a98f','#ff6b6b','#f6ede6'],['#4b4458','#e2a3bd','#63e6be','#efedf4'],['#cdb8ff','#ffb8d9','#ff6fae','#f5f0ff'],['#9cc8f2','#ffc0d6','#ffd43b','#eef6ff'],['url(#rainbow)','#ffc0d6','#ffffff','#fdf2ff']],
 // the top levels (King, Diamond...) take their colors from the level
 top:t=>[t.coat,t.blush,t.spark,t.tile],
 draw(lv,[fur,pink,acc],t){const dark=lv===7;
  const ear=(x1,x2,x3,cls)=>`<g class="${cls}"><path d="M${x1} 48L${x2} 16L${x3} 40Z" fill="${fur}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x1+(x2-x1)*.3} 42L${x2} 24L${x3-(x3-x2)*.35} 39Z" fill="${pink}"/></g>`;
  let extra='';
  if(lv>=3&&!t)extra+=bow(68,38,acc);
  if(lv>=8)extra+=sparkles(t?t.spark:lv===10?'#da77f2':acc);
  if(t)extra+=crown(-17,0,t);
  return `<g class="hd">${ear(22,26,46,'el')}${ear(78,74,54,'er')}<circle cx="50" cy="58" r="29" fill="${fur}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="34" cy="66" rx="5" ry="3.2" fill="${pink}" opacity=".85"/><ellipse cx="66" cy="66" rx="5" ry="3.2" fill="${pink}" opacity=".85"/>${eyes(39,61,54,dark)}<path class="ns" d="M46.5 63h7l-3.5 3.5z" fill="#ff8fab" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M50 66.5v2.5M50 69q-3 3-6 .5M50 69q3 3 6 .5" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M18 62l13 2M18 69l13-1M82 62l-13 2M82 69l-13-1" stroke="${dark?'#e9e4f2':OL}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>${extra}</g>`},
 css:`
  &{animation:wobble 3s ease-in-out infinite}
  & .hd{transform-box:view-box;transform-origin:50px 80px;animation:tilt 4s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .el{transform-box:view-box;transform-origin:32px 44px;animation:earL 2s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .er{transform-box:view-box;transform-origin:68px 44px;animation:earR 2.5s ease-in-out infinite;animation-delay:var(--d,0s)}
  @keyframes tilt{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-8deg)}85%{transform:rotate(3deg)}}`,
 // a short meow that slides up and back down
 voice(t,p){tone('triangle',t,.45,.18,[[0,520*p],[.12,820*p],[.42,480*p]]);tone('sine',t,.4,.08,[[0,1040*p],[.12,1640*p],[.38,960*p]])}
});
```

## Needed

These are the options every animal must have. `npm run check` tells you if one is missing.

| Option | What it is |
| --- | --- |
| `id` | The file name without `.js`, like `'cat'` for `cat.js`. Small letters and dashes only, like `'polar-bear'`. |
| `one` | The name of one animal, like `'cat'`. Used in "New: Mittens cat!" and "Your biggest was Mittens the cat." |
| `many` | The label in the character picker, like `'Cats'`. 12 letters at most. |
| `vars` | The page colors while this animal is chosen. All are hex colors, like `'#ca4773'`. See [Colors](#colors). |
| `names` | 10 names, one for each of the animal's own levels, from the smallest up. Each must be different. The top levels are named for you. See [Levels](#levels). |
| `pal` | 10 color sets, one for each of the animal's own levels. See [Colors](#colors). |
| `top(t)` | The color set for a top level, made from the level's colors `t`. See [Levels](#levels). |
| `draw(lv,colors,t)` | Returns the drawing for level `lv`. `t` is the top level, or `null` for the animal's own levels. See [Drawing](#drawing). |
| a sound | A made-up `voice`, a recording (`sound` and `credit`), or both. See [Sound](#sound). |

## Optional

Leave these out and the game uses the default.

| Option | Default | What it is |
| --- | --- | --- |
| `title` | `one` with a capital letter | The title, as in "Cat 2048" and "Cat ladder" |
| `sub` | "Slide the cats. When two of the **same** cat meet, they become a new, bigger one! Can you reach the {goal}?" | The short text beside the board and in How to play. It may use `<b>`. Write `{goal}` where the goal goes: the game puts in its name, like "**diamond cat**", so the text stays right when a level is added. |
| `win` | The goal's name, like "Moon cat!" | The heading when a player makes the goal and wins. Leave it out, so it always names the goal. |
| `order` | 100 | The place in the picker, smallest first. Numbers is first at 0, and the current animals use 10 to 90. Animals with the same number are sorted by id. |
| `size` | `lv=>Math.min(68+lv*2.8,98)` | How much of the tile the drawing fills, in percent (30 to 100), so animals grow with their level |
| `css` | none | Animations. See [Moves](#moves). |
| `vars.ov` | `bg1`, slightly see-through | The color behind the "No more moves" and win messages |

## Colors

**Page colors (`vars`)** change the whole page while the animal is chosen:

| Color | Where it shows |
| --- | --- |
| `bg1`, `bg2` | The page background, from top to bottom |
| `panel` | The board around the squares, and button shadows |
| `cell` | The empty squares |
| `acc`, `accd` | Main buttons (New game, the chosen picker card), the title word, and their shadow |
| `ok`, `okd` | The Hint, Sound and Music buttons and their shadow |

Nightmare mode replaces these with its own dark colors, so you don't need night versions.

**Easy to read.** Buttons in `acc` and `ok` have white words, so both colors must be dark enough: a contrast of at least **4.5 to 1** with white (the WCAG AA rule for normal text). `accd` and `okd` are the button shadows, so keep them darker still. `bg1` and `bg2` must stay light, so the small grey words on the page are easy to read (4.5 to 1), and the title word in `acc` needs 3 to 1 on them. `npm run check` measures all of this and tells you the number. To fix a color, keep its hue and make it darker (or lighter, for a background) until the check passes. Any contrast checker in a browser shows the same numbers.

**Level colors (`pal`)** are 10 lists of colors, one for each of the animal's own levels. Your `draw` function receives that level's list, so you choose what each position means. Write it in a comment, like `// [fur, inner ear and cheeks, accessory, tile]`. The 4th color is always the tile background, because the game uses it too.

Colors are hex. You can also use the shared gradients `url(#rainbow)` and `url(#ocean)`. The other animals use rainbow at level 10.

## Levels

Level `lv` is the tile 2 to the power `lv`: level 1 is 2, level 10 is 1024. Those 10 levels are the animal's own. The levels above them are the **top levels**. They are the same for every animal and are listed once, in `TOPS` in [`src/js/top-levels.js`](../src/js/top-levels.js): King (2048) and Diamond (4096). The last one is the goal: making it wins. A level added there (see [Adding a level](adding-a-level.md)) reaches every animal without any change to its file.

So an animal only says how a top level looks on it:

- **Names.** Each top level brings its own name, so tiles say "King cat", "Diamond cat" and "Moon cat". To rename one for your animal, add names after the 10th: the butterfly's 11th name, `'Golden'`, makes its King the "Golden butterfly". `names` can also be a function of the level, like Numbers' `names:lv=>2**lv`.
- **Colors.** `top(t)` returns the color set for top level `t`, in the same order as your `pal` sets. Pick from the level's colors (these are the ones animals use; every field is described in `top-levels.js`):

| Color | What it is | King | Diamond | Moon |
| --- | --- | --- | --- | --- |
| `t.coat` | The main color, like fur | gold | diamond | moonlight (cream to lavender) |
| `t.tile` | The tile background | pale yellow | pale blue | pale lavender |
| `t.pale` | Light details: spots, stripes, inner ears | cream | white | cream |
| `t.blush` | Cheeks and inner ears | peach | pink | pink |
| `t.mid` | A middle shade, like fins | yellow | blue | lavender |
| `t.deep` | Dark edges, like wing edges | dark orange | dark blue | dark violet |
| `t.spark` | Sparkles | orange | blue | violet |
| `t.solid` | A plain color like the coat, for flat looks | yellow | pale blue | pale lavender |
| `t.ink` | Dark words, like the Numbers text | brown | dark blue | dark violet |

  For example `top:t=>[t.coat,t.blush,t.spark,t.tile]` for `[fur, cheeks, accessory, tile]`.
- **Drawing.** `draw` gets `t` as its third value, and `null` for your own levels. Draw the crown with `crown(dy,dx,t)` and the sparkles in `t.spark`, and leave out what a top level doesn't wear, like the bow (`if(lv>=3&&!t)`). Don't test for level numbers like `lv===11`: they change when a level is added.

## Drawing

`draw(lv,colors,t)` returns SVG shapes as text, drawn on a 100 by 100 square. The game puts them inside the `<svg>` for you. Use plain shapes like `<circle>`, `<ellipse>`, `<path>`, `<rect>` and `<g>`. Scripts, images and links are not allowed.

These helpers keep the animals looking like one family:

| Helper | What it draws |
| --- | --- |
| `OL` | The dark outline color. Use it for strokes. |
| `eyes(x1,x2,y,dark)` | Two eyes that blink, at `(x1,y)` and `(x2,y)`. Set `dark` to `true` on a dark-colored level, so the eyes are white with dark pupils. |
| `bow(x,y,color)` | A small bow centered at `(x,y)` |
| `sparkles(color)` | Four twinkling dots in the corners |
| `crown(dy,dx,t)` | The crown of top level `t`, moved down by `dy` and right by `dx` (both can be negative) |

Most animals follow the same pattern, so players can see the levels grow:

- a new color each level, and the drawing gets a little bigger (`size`)
- a bow from level 3, and small dots from level 5
- sparkles from level 8
- rainbow at level 10, then every top level in its coat with its crown

`npm run check` makes sure every level draws, every level looks different, no color is missing (it would show up as "undefined"), and every tag is closed.

## Moves

Give parts of the drawing a `class`, then make them move in `css`. In `css`, `&` stands for your animal, so `& .el{...}` moves the part with `class="el"` and nothing else.

These classes move on their own, in every animal:

| Class | Move |
| --- | --- |
| `ey` | Blinks now and then (the `eyes` helper already uses it) |
| `ns` | Sniffs (the nose) |
| `sp` | Twinkles (the `sparkles` helper already uses it) |

For everything else, use the moves (`@keyframes`) in `src/css/animations.css`:

| Move | What it does | Good for |
| --- | --- | --- |
| `bob` | Floats up and tilts | the whole body |
| `hop` | Squashes and jumps | the whole body |
| `sway`, `wobble` | Rocks side to side | the whole body |
| `earL`, `earR` | A quick twitch to the left or right | ears |
| `flap` | Squeezes sideways | wings |
| `eflapL`, `eflapR` | A slow, wide flap | big ears |
| `swish` | Swings back and forth | tails |
| `trunk` | Swings slowly | trunks, long necks |
| `peek` | Slides in and out | a head |
| `paddle` | Rotates back and forth | legs, flippers |
| `drop` | Rises and fades | drops, bubbles |
| `sniff` | Grows a little | noses |

You can also add your own `@keyframes` inside `css`, like `tilt` in the example. Give it a new name: the check stops you from reusing one.

Two tips:

- To turn a part around a point, use `transform-box:view-box` and set `transform-origin` in drawing units, like `32px 44px` for the base of an ear. To turn it around its own middle, use `transform-box:fill-box;transform-origin:center`.
- Add `animation-delay:var(--d,0s)`. Every tile gets its own random delay, so tiles don't all move at the same time.

Animations stop on their own for players who turn on reduced motion on their device.

## Sound

The animal makes its sound when a player reaches a new level, taps a tile or picks the animal. An animal needs at least one of these:

**A made-up voice.** `voice(t,p,L)` is called with:

- `t`: the time to start, which you pass on to `tone` and `burst`
- `p`: a pitch factor. It is about 1.15 at level 1 and gets lower for bigger levels and in Nightmare, so multiply every pitch by it.
- `L`: the level, from 1 up to the goal

Build the sound from two helpers:

- `tone(type,t,length,volume,[[0,startHz],[time,hz],...])` plays a note. `type` is `'sine'`, `'triangle'`, `'square'` or `'sawtooth'`. The pitch glides from point to point. Keep `volume` at about 0.3 or less.
- `burst(t,length,volume,hz,q)` plays a short puff of noise, good for flutters, clicks and splashes. A higher `q` makes it sound more like a whistle.

**A recording.** Use a recording when a real animal sound exists:

1. Find one that is CC0, public domain, or CC-BY, and check the license on its own page.
2. Trim it to about a second, save it as a small mono MP3 (under 100 KB) in `src/assets/sounds/`, and keep the volume close to the other recordings.
3. In the animal file, set `sound:'assets/sounds/cat.mp3'` and `credit:'"Cat meow" by someone, OpenGameArt, CC0'`. The credit appears in the game's Credits window automatically.
4. Add a row for it in [CREDITS.md](../CREDITS.md) with a link to the source, the author and the license.

If an animal has both, the voice plays whenever the recording can't load.

## What `npm run check` makes sure of

- the file runs, calls `addAnimal` once, and has no unknown or misspelled options
- the id matches the file name, and the picker label is short and not used by another animal
- 10 names and 10 color sets, `top(t)` for the top levels, different names for every level, all page colors, and real colors everywhere
- white words are easy to read on `acc` and `ok`, and the page background is light enough for the small grey words
- every level, top levels included, draws, and the drawings work, look different, have no missing colors and no broken tags
- the animations only change this animal, use moves that exist, and move parts that are in the drawing
- a voice makes a sound at every level, and a recording exists, is an MP3 under 100 KB, has a free license in `credit` and is listed in CREDITS.md

It can't see what the animal looks or sounds like, so always play with it too.

## When the check says no

| The check says | What to do |
| --- | --- |
| `id must be 'cat', the same as the file name` | Make `id` and the file name the same |
| `unknown option "nmaes"` | A name is misspelled. The message lists the allowed ones. |
| `needs 10 names, one per level (found 9)` | Add the missing name. With more than 10, the extra ones rename the top levels; there can't be more names than levels. |
| `needs top(t), which gives the colors of the top levels` | Add `top`, see [Levels](#levels) |
| `sub must name the goal with {goal}` | Write `{goal}` in `sub` where the goal's name goes |
| `vars needs these page colors as hex` | Add the colors it lists, written like `'#ca4773'` |
| `vars.acc #f2994a is too light: white words on it are hard to read (contrast 2.22 to 1, needs at least 4.5 to 1)` | Pick a darker `acc` (or `ok`) with the same hue, like `'#b26202'`, and make `accd` (or `okd`) darker than that |
| `vars.bg1 ... is too dark: the small grey words on the page are hard to read` | Pick a lighter `bg1` or `bg2` |
| `pal, level 4: the 4th color is the tile background` | Every color set needs a 4th color, the tile background |
| `draw, level 7: contains "undefined"` | The drawing uses a color or number that isn't there. Check the names in `draw(lv,[...])` against your color sets. |
| `draw, level 1: returns nothing` | `draw` needs a `return` |
| `has a tag that is not closed or opened correctly` | Look for a missing `/>` or `</g>` |
| `levels 2 and 3 look exactly the same` | Each level needs a different color or detail |
| `css: ".el" must start with &` | Write `& .el` so the move only changes this animal |
| `css: no drawing has a part with class "tail"` | Add `class="tail"` to the part, or fix the spelling |
| `css: unknown animation` | Use a move from the table above, or add your own `@keyframes` |
| `voice is silent at level 1` | `voice` must call `tone` or `burst` |
| `a recording needs credit` | Add `credit` with the author, the source and a free license |
| `is not listed in CREDITS.md` | Add a row for the recording to CREDITS.md |

## Try it

Run `npm run dev`, open http://localhost:8080 and pick the new animal. Then check:

- every level: play a while, or use the ladder under the picker, which shows every look
- the moves, the sound (tap a tile) and the win heading
- Nightmare mode: the animal should still look friendly on the dark page
- the keyboard: press Tab to reach your animal in the picker and Enter to pick it
- a small phone in your browser's developer tools (360x640): with more than 8 animals, the picker becomes a row you swipe sideways

## Translations

The animal file holds the English words: `one`, `many`, `title`, `sub`, `win` and `names`. Every other language gives its own words for your animal, in `animals` in its file in `src/lang/`, by the animal's id:

```js
animals: {
  cat: { one: 'قطة', many: 'قطط', title: 'قطة', form: 1,
    sub: 'حرّك القطط. عندما تصطدم قطتان متشابهتان، تصيران قطة جديدة أكبر! هل تستطيع الوصول إلى {goal}؟',
    names: ['جوربية', 'زنجبيلية', 'خوخية', 'دخانية', 'قفازية', 'كاكاوية', 'ليلية', 'ليلكية', 'زرقاء', 'قزحية'] },
},
```

`npm run check` fails until every language has them, and says which are missing. [Adding a language](adding-a-language.md#the-animals) explains each field, like `form` for the words that change with the animal.

If you don't speak a language, ask for help in your pull request.

## Stickers

Every animal gets its own stickers automatically, one per level, top levels included, in the sticker book. There is nothing to add. They use your drawings, so make each level easy to tell apart.

## Changing or removing an animal

- Don't rename an animal's `id` once it's published. The game saves the player's choice by id, so a new id sends players back to Numbers, the character new players start with.
- To remove an animal, delete its file. If it had a recording, delete the MP3 and its row in CREDITS.md too. Players who had chosen it get Numbers.
