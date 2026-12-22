# Adding a language

Sleepy 2048 speaks English, Arabic, French and German. Every language is one file in `src/lang/`, like `src/lang/ar.js`, `src/lang/fr.js` or `src/lang/de.js`. To add a language, you add a file. There is no list to update: the build finds every file in that folder and adds it to the game.

The game starts in the language the player chose last time (when saving is allowed). Otherwise it uses the first of the browser's languages it has, or English. The globe button at the bottom of the page opens the **Language** window, which lists every language in its own words.

For how the game works, see [Game mechanics](game-mechanics.md). For running the game, see the [developer guide](../DEVELOPMENT.md).

## The short version

1. Copy `src/lang/ar.js` to `src/lang/<code>.js`, with the language's code as the name: `fr.js`, `es.js`, `pt-br.js`.
2. Change `code`, `name` and `dir`, then translate every text and every animal.
3. Run `npm run check`. It lists every text that is missing, with its English words, and anything that doesn't fit.
4. Run `npm run dev`, open the Language window and pick your language. Play a game, open every window, and win once. To get to the win quickly, type this in the browser console, then press the left arrow: `load([2048,2048,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2])`.
5. Run `npm test`.

## Where the words are

English is the source of every text, in two places:

- **The page's own words** stay in `src/index.html`. Each element with text has a key: `data-i18n="new"` on the New game button is the key `new`, and its English is the button's text. `data-i18n-label` marks an `aria-label` (what screen readers say), and `data-i18n-title` a `title` (the tooltip).
- **The words the game writes** while it runs (the sticker message, a complete row of stickers, the sticker book, the win and game over messages, hints, the On and Off of Sound and Music) are in `src/lang/en.js`.

A language file translates the keys from both places. The check tells you exactly which ones are missing, with the English words, so you never have to collect them by hand.

## The file

```js
'use strict';
addLang({
  code: 'ar',                 // the file's name, without .js
  name: 'العربية',            // the language's name in its own words: the Language window shows it
  dir: 'rtl',                 // 'rtl' for languages written right to left, like Arabic and Hebrew; leave out for 'ltr'
  look: (name, one) => (one ? one + ' ' + name : name),   // optional, see "The animals"
  bare: false,                // optional, see "The animals"
  tops: { King: ['ملك', 'ملكة'], Diamond: ['ماسي', 'ماسية'] },
  strings: {
    'new': 'لعبة جديدة',
    'toast.sticker': 'ملصق جديد: {look}!',
    // ... every key
  },
  animals: {
    bunny: { one: 'أرنب', many: 'أرانب', title: 'أرنب',
      sub: 'حرّك الأرانب. ... هل تستطيع الوصول إلى {goal}؟',
      names: ['ثلجي', 'وردي', 'خوخي', 'بندقي', 'ضبابي', 'كاكاوي', 'دخاني', 'ليلكي', 'سحابي', 'قزحي'] },
    // ... every animal
  },
});
```

| Field | What it is |
| --- | --- |
| `code` | The language code, the same as the file name. |
| `name` | The language's name in its own words, like "Français". |
| `dir` | `'rtl'` for right-to-left languages. The default is `'ltr'`. |
| `strings` | A translation for every key: `{key: text}`. |
| `tops` | A name for every top level (King, Diamond...), by its English name in `TOPS` in `src/js/top-levels.js`. |
| `animals` | The words of every animal, by its id (its file name). |
| `look` | Optional. How a level's name and the animal go together. |
| `bare` | Optional. `false` when a level's name can't stand alone. |
| `caps` | Optional. `true` when nouns keep their capital letter inside a sentence, like German. Then the game never writes an animal's name in lowercase ("Dein Ziel: Mondhase!"). |

### Texts

- Keep the HTML of the English: `<b>` stays `<b>`. The check stops you from adding tags the English doesn't have.
- `{name}` in a text is filled in by the game. Use the same ones as the English. Texts about an animal may use any of its words: `{name}` (a level's name, "Rosy"), `{one}` ("bunny"), `{look}` (the two together, "Rosy bunny"), `{many}` ("Bunnies") and `{title}` ("Bunny"). This lets a language put the words in its own order.
- A text may be a function of those words, like `'help.top'` in `en.js`, when the grammar needs more than a pattern.
- Follow the language's own punctuation. French puts a space before `:`, `!`, `?` and `;`: `src/lang/fr.js` makes it a no-break space, so the sign never starts a line alone. The `colon` text is the colon after a label, like "Bunny:" in the Credits window.
- Brand and product names stay as they are: Sleepy 2048, Claude, Anthropic, GitHub, iPhone, Android, WASD.
- The sound credits in the Credits window stay in English, because they are the recordings' license details.
- Keep the words simple: the players are children.

### The animals

Each animal needs:

| Field | What it is | Example (Arabic bunny) |
| --- | --- | --- |
| `one` | The word for one animal. Leave out for Numbers. | `'أرنب'` |
| `many` | The name in the picker and the sticker book. | `'أرانب'` |
| `title` | The word beside "2048" at the top. | `'أرنب'` |
| `sub` | The text beside the board. `{goal}` becomes the goal's name. | `'... هل تستطيع الوصول إلى {goal}؟'` |
| `names` | A name for each of the animal's own 10 levels. More rename the top levels for this animal, like the butterfly's King, which is "Golden". Leave out for Numbers: the game writes the numbers. | `['ثلجي', 'وردي', ...]` |
| `form` | Optional. Which word of a top level in `tops` this animal uses (0 is the first). | `1` for feminine animals |
| `win` | Optional. The win heading. The default is the goal's name and "!". | |

A tile is named by its **look**: the level's name and the animal together. In English that is the name, then the animal ("Rosy bunny"). A language can change the order with `look`. Arabic and French put the animal first ("أرنب وردي", "lapin rose"). German makes one compound word, the name and then the animal: its `look` joins "Schnee" and "Hase" into "Schneehase", so each name and each word in `tops` is the first part of a compound ("Königs", "Diamant", "Mond").

In some languages the words change with the animal. In Arabic, the level's name is an adjective that is masculine or feminine like the animal ("دب ماسي", "بقرة ماسية"). So `tops` gives a list for each top level, `[masculine, feminine]`, and the feminine animals have `form: 1`. Their own `names` are already written in the right form. French does the same: "lapin royal", "vache royale". When a word is the same for every animal, like "de diamant", give just the word.

The ladder and the sticker book name a level by its name alone ("Rosy"). When a name can't stand alone, like an Arabic adjective, set `bare: false`, and they use the whole look instead.

## Letters

The game brings its own fonts, in `src/assets/fonts/`. So the words look the same and take the same room on every device, and the layout tests give the same sizes everywhere.

- **Latin letters** use Comic Neue, Regular and Bold (the font family "Sleepy Latin").
- **Arabic letters** use Baloo Bhaijaan 2 ("Sleepy Arabic"). Its line height is set to Comic Neue's, so Arabic takes the same room as English.

A language with Latin letters needs nothing more. French is one: `src/lang/fr.js` has no font of its own. The font has the usual Western letters and accents (the Google Fonts "latin" set). Letters outside that set, like Polish "ł", come from the device's own font, so check how they look.

For another alphabet, check how it looks on a phone and on Linux. If it takes much more room or looks very different there, add a free font for it the same way:

1. Keep only its letters, as WOFF2, so it stays small (`pyftsubset` from fonttools does this).
2. Put it in `src/assets/fonts/` with its license file (named after the font, like `OFL-comic-neue.txt`), and list it in [CREDITS.md](../CREDITS.md). The check fails until it's listed.
3. Add an `@font-face` to the top of `src/css/base.css`, with a `unicode-range` for its letters, and put its name before "Sleepy Latin" in the `font-family` of `body`. Only pages with those letters download it.
4. Give it `ascent-override` and `descent-override` that add up to 115%, Comic Neue's line height, like the Arabic one. Then its lines take the same room as English.
5. Add a line for it to the Fonts part of the Credits window (`#credits` in `src/index.html`), with a new key.

## Right to left

With `dir: 'rtl'`, the page mirrors itself: the panels swap sides, and words read from the right. Some things keep their real directions, because they are about the screen, not the words:

- **The board:** the left arrow still slides the tiles left. Nightmare still reverses them.
- **Hint's arrow:** it points the way to go or the key to press.
- **Numbers and English names**, like the version, stay left to right inside the Arabic.

New CSS should use start and end instead of left and right (`margin-inline-start`, `padding-inline`, `inset-inline-end`), so it mirrors too.

## When you add other things

- **A new text on the page:** give its element a `data-i18n` key in `index.html`, then add the key to every language. The check lists it until you do.
- **A new message from the game:** add the English to `src/lang/en.js`, write it with `tx('key', {...})` in the code, and add it to every language. Never write words for the player straight into the code.
- **A new animal:** add its words to `animals` in every language file. See [Adding an animal](adding-an-animal.md).
- **A new top level:** add its name to `tops` in every language file. See [Adding a level](adding-a-level.md).

## When the check says no

`npm run check` and the build stop with a message that names the file and the problem. Each of these mistakes is tested in `tests/langs.test.mjs`.

| What you did | What the check says |
| --- | --- |
| Left out a text | `is missing 1 text:` and the key with its English, like `'new': "New game"` |
| Misspelled a key | `unknown text "hint.go.lft"` |
| Used a `{placeholder}` the game doesn't fill in | `"book.row" uses {all}, which the game doesn't fill in here` |
| Added a tag the English doesn't have | `"pick" has <i>, which the English doesn't` |
| Left out an animal | `animals.fox is missing` |
| Left `{goal}` out of an animal's text | `animals.bunny needs sub, the text beside the board, with {goal}` |
| Gave an animal too few names | `animals.bunny needs names: 10 words, one per level` |
| Gave two levels the same name | `animals.bunny: two levels have the same name` |
| Gave words to an animal that doesn't exist | `animals.cat: there is no animal file` |
| Left out a top level | `tops needs a name for the top level "Diamond"` |
| Gave a `code` that differs from the file name | `code must be 'ar', the same as the file name` |
| Misspelled a field | `unknown field "direction"` |
| Gave a `dir` that isn't `ltr` or `rtl` | `dir must be 'ltr' or 'rtl'` |
| Broke the file's JavaScript | `does not run:` and the error |
| Put a page text in `en.js` | `"new" is already the page's own words in index.html` |
| Used one key for two different page texts | `the key "best" is used for two different texts` |
