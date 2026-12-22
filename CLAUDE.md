# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Sleepy 2048: a calm, kid-friendly sliding-tile puzzle (match two of the same tile to grow a bigger one). Players pick an animal (or plain numbers); every tile is an animated, original SVG drawing. It has animal sounds, generative sleepy music, Dream and Nightmare modes, Undo, Hint, Auto play and a Bedtime timer. It is a Progressive Web App deployed to GitHub Pages.

## Hard rules

- **Plain HTML, CSS and JavaScript only.** No frameworks, bundlers, TypeScript or npm dependencies. `package.json` only holds scripts that use Node built-ins.
- **No external requests.** No CDNs, remote web fonts, analytics or remote images/sounds. Fonts ship in `src/assets/fonts/` (free license, listed in CREDITS.md with the license file beside it; `check` enforces the listing). Everything must load from the site itself so it works offline. `npm run check` fails on external URLs. The only exception is a plain `<a href="https://...">` link that the player taps.
- **Respect consent.** All saving goes through `Store` in `src/js/storage.js`. Never call `localStorage`, `sessionStorage`, `indexedDB` or `document.cookie` directly from other files. `Store.set` silently does nothing until the player allows saving.
- **Original art only.** Characters are drawn in code in `src/animals/`. Do not add copyrighted or trademarked characters, or lookalikes of them.
- **Sounds need a free license.** Recordings in `src/assets/sounds/` must be CC0 or public domain (or CC-BY with credit). Add every new file to `CREDITS.md`, and give it a `credit` in its animal file (or, for Nightmare effects, a line in the `#credits` dialog).
- Keep it kid-friendly: big touch targets, simple words, nothing scary in Dream mode. Nightmare can be spooky (ghosts, bats, glowing eyes) but never gory.
- **Every word goes through the languages.** Never write words for the player straight into HTML or JS. A page text gets a `data-i18n` key (`data-i18n-label` for `aria-label`, `data-i18n-title` for `title`) in `index.html`; a message from the code is `tx('key',{...})` with its English in `src/lang/en.js`. Then add it to every other file in `src/lang/`: `npm run check` fails on a missing or extra key, a wrong `{placeholder}` or an extra tag. `docs/adding-a-language.md` is the guide.
- **Easy to read and use for everyone.** Words need a WCAG contrast of 4.5:1 (big title text 3:1). Every animal's `acc` and `ok` carry white button text, so each needs 4.5:1 with `#fff`; `accd`/`okd` stay darker. `bg1`/`bg2` must give `--mut` 4.5:1. `npm run check` enforces these for animals. Every control works with Tab, Enter/Space and Escape, shows the `:focus-visible` ring, and has a name for screen readers.

## Commands

```bash
npm run check   # must pass before committing (CI runs it too)
npm run build   # checks animals, src/ -> dist/, writes animals/list.json and preload links, stamps sw.js with a version and the offline file list
npm run dev     # build + serve dist/ at http://localhost:8080 (PORT env var to change)
npm run preview # serve the existing dist/ without rebuilding
npm test        # build, then play the game in headless Chrome (tests/*.test.mjs); `npm test -- stickers` runs one file
npm run test:linux # npm test on Linux in Docker, like CI (catches font width failures); `npm run test:linux -- i18n` runs one file
npm run screenshots # build, then retake the README pictures (docs/screenshots/{dream,nightmare}-{numbers,bunny}.png) from fixed scenes
```

Uses Node 26 (`.nvmrc`, which CI reads too); Node 22 is the oldest that works (`engines` in `package.json`), because `npm test` uses the built-in WebSocket. `npm test` also needs Google Chrome. There is no linter. `check` verifies that every JS file parses (`node --check`), the manifest has its required fields and icons, every local `src`/`href` in `index.html` exists, no `src`/`href`/`url(`/`fetch(` points to `http(s)://` (links written as `<a href="https://..."` are allowed), every animal file passes `scripts/animals.mjs`, every language file passes `scripts/langs.mjs`, and every file in `src/assets/sounds/` is named in CREDITS.md. Always play through `npm run dev`: opened from disk, `src/index.html` can't load `animals/list.json`, so it shows "No animals found".

## Architecture

Classic `defer` scripts (not ES modules) in strict mode that share top-level `const`/`let`/`function` globals. The JS is written in a dense, compact style (many one-line functions, short names); match it rather than reformatting whole files. `.editorconfig`: 2 spaces, LF. Load order in `src/index.html` matters:

1. `storage.js` - `Store` (consent-aware storage). `Store.setConsent` fires `consentchange` on `window`. The `datacleared` event comes from the delete button in `consent.js`, not from `Store.clear()`.
2. `i18n.js` - languages: `LANGS`, `lang` (the chosen code), `tx(key,vars)` (the text in the chosen language, then English, then the page's own English in `PAGE`), `list(words)`, `addLang`, `setLang`, `applyLang` (writes `<html lang dir>` and every `data-i18n` element).
   Then `lang/*.js` - one file per language, `en.js` first; the build adds a `<script defer>` for each right after `i18n.js` (never add these to `src/index.html`). `addLang` switches as soon as a language matches better: the saved `settings.lang`, then `navigator.languages` ("ar-EG" matches "ar").
3. `top-levels.js` - the levels: `OWN` (levels each animal draws itself), `TOPS` (the top levels: King, Diamond and Moon), `TOP_GRAD` (their color fades), `GEMS` (crown jewels), and from them `LV` and `topOf(lv)`.
4. `themes.js` - `$`, `N`, drawing helpers (`crown`, `GRAD`...), `addAnimal`, the `T` object of animals, `animals()` (ids in picker order), `theme`, `bf(level)`, `bfT(theme, level)`, `TH()`, `nm(level)`.
   Then `animals/*.js` - one file per animal, loaded at runtime by `animalsReady` from the build's `animals/list.json`. The build adds `<link rel="preload">` lines for the list and every animal file to `dist/index.html` only, so a first visit downloads them with the page instead of after the scripts run (about 25% sooner on a slow phone network). The list's preload needs `crossorigin` to match `fetch()`, or the browser downloads it twice.
5. `engine.js` - pure logic on flat 16-cell arrays: `sim`, `idx`, `lg`, `evalB`, `adversary` (Nightmare), `solveMove` (minimax with alpha-beta, used by Hint and Auto play). Reads the global `nightmare`.
6. `audio.js` - `ac()` creates the AudioContext lazily after a user gesture; `voice(theme, level)` (plays the animal's `sound` or `voice`), `NIGHT` recordings, `popSnd`, music `startMusic`/`stopMusic`, and `fadeMusic(sec)` (Bedtime: a slow fade, then music off). Music has its own output bus, separate from effects.
7. `game.js` - state (`grid`, `score`, `moves`, `topLv`, `hist`...), rendering, input, saving, the Bedtime timer, and the start-up restore.
8. `consent.js` - consent banner + Privacy & storage dialog.
9. `pwa.js` - service worker registration, install button (and iOS steps), "new version" prompt.

Layout (`src/css/base.css`): `#app` is a CSS grid exactly one screen tall (`100dvh`). `.stage` is a size container and `#board` is `min(100cqw,100cqh,760px)`, so the board is the largest square that fits, up to 760px. Phones use a stacked layout where `.side` is `display:contents`. Wide or landscape screens (`min-width:600px` and `min-aspect-ratio:5/4`) switch to three columns: `.side.left` (characters, ladder), the board in the middle, `.side.right` (scores, controls, footer). The How to play text lives in the `#help` dialog, and the author, AI and sound credits and the link to the code in the `#credits` dialog. Every `<dialog>` closes on a tap outside it (one listener in `game.js`). The sticker book keeps its title and Close button in a `.dlg-top` bar that stays at the top while it scrolls; reuse it for other long windows.

Bedtime (`game.js`): the moon button `#open-bedtime` sits in the footer, next to the other grown-up links, because the phone control rows have no room left. It opens the `#bedtime` dialog (Off, 10, 15, 20 minutes, built by `bedList()`). `bedtime(ms,min)` starts the timer (0 turns it off; tests pass a few milliseconds). It counts real time against `Date.now()` (`bedEnd`), checked every second and on `visibilitychange`. `bedBtn()` writes the time left: "12 min" beside the moon, or a "12" badge (`#bed-n`) on it at 420px and less, so the footer row never gets wider. When the time is up, `goodNight()` stops Auto play, calls `fadeMusic(5)`, saves with `saveGame()`, and opens `#goodnight` with `body.sleepy` (dims the board, hides Nightmare's ghosts, bats and eyes). "5 more minutes" calls `bedtime(5*MIN,5)`. Nothing about the timer is stored.

Nightmare mode is the only scary part. Everything scary is gated on `body.hard` (CSS) or the global `nightmare` (JS):
- **Colors:** `body.hard` overrides the color variables, including `--card` and `--glass` used for cards and panels.
- **Animations and decorations:** in a Nightmare block in `animations.css`, plus the `#spooky` and `#bats` layers in `index.html`.
- **Sounds:** `spook(kind)` effects in `audio.js`, plus pitched-down voices and minor-key music.
- **Controls:** keys, WASD, swipes and mouse drags are reversed through `go(d)` in `game.js` (`d^1` swaps left/right and up/down). Auto play calls `move()` directly, and Hint shows the key to press.

Use `var(--card)` instead of `#fff` for new UI surfaces so they turn dark in Nightmare. The Nightmare `--acc` (#ff3b6b) is too light for white words, so in `body.hard` the accent buttons (`button.p`, `.seg button.on`, `.badge`) use dark text, like `button.g`.

Accessibility:
- Screen readers hear changes through `say(text)` in `game.js`, which writes to the polite `#say` live region (new sticker/level, a complete sticker row, hint direction, game over/win, consent banner, update bar). Don't add `aria-live` elsewhere, and don't announce every move.
- Decorative drawings are hidden: tiles, ladder looks and stickers are `role="img"` with an `aria-label`, and the SVG inside is `aria-hidden` (`hid()` in `game.js`). `#toast`, `#cheer` and `#hint` are `aria-hidden` because `say()` speaks for them.
- Icon-only buttons need an `aria-label`; the star's label counts new stickers (`stkBadge()`).
- Dialogs are native `<dialog>` with `showModal()`, so Escape closes them and focus returns to the opener. The arrow keys never move tiles while a dialog is open; they scroll the open dialog instead. When the game ends, focus moves to Play again (or Keep going after a win).

`docs/game-mechanics.md` defines every game rule (board, levels, goal, stickers, modes, languages, saving); keep it in step when a rule changes.

Levels: a tile value `v` is level `log2(v)`. Levels 1 to `OWN` (10, up to 1024) are each animal's own looks. The levels above are **top levels**, the same for every animal, one entry each in `TOPS` in `top-levels.js` (King 2048, Diamond 4096); `LV` = `OWN` + `TOPS.length`, and the last entry is the goal: making it wins. To add a level, add one entry at the end of `TOPS` (plus a color fade in `TOP_GRAD` or a jewel in `GEMS` in the same file if it needs one); `docs/adding-a-level.md` is the guide. Nothing else counts levels: game code uses `LV`, `topOf(lv)` and `nm(LV)`, the checker reads `OWN`/`TOPS`/`LV` from `top-levels.js`, and tests read them from the page. Never test for level numbers like `lv===11` in animal or game code. Stickers are bits per level number, so levels are only ever added on top, never removed or reordered. When the goal moves up, `resume()` lets a game saved with `won:true` but no tile at the new goal win again.

### Adding an animal

Each animal is one file, `src/animals/<id>.js`, that calls `addAnimal({...})` (defined in `themes.js`). Nothing lists them by hand: `scripts/build.mjs` writes `dist/animals/list.json` and a preload link per file into `dist/index.html` (never add these to `src/index.html`), `animalsReady` in `themes.js` fetches it and adds a script per file, and `start()` in `game.js` waits for `animalsReady` before building the picker. `scripts/animals.mjs` runs each file in a Node `vm` sandbox (with stand-ins for `document`, `fetch`, `tone` and `burst`) and checks it; `npm run check` and the build both fail on problems. `docs/adding-an-animal.md` is the full guide, with a working example, every option, the helpers, the moves and the check's messages. Keep it in step with `addAnimal` and `animals.mjs`.

- Required: `id` (= file name), `one`, `many`, `vars` (page colors), `OWN` `names` and `OWN` `pal` color sets (`[3]` is the tile background), `top(t)` (the color set for top level `t`, picked from its fields like `t.coat`, `t.blush`, `t.tile`) and `draw(lv,colors,t)`, which returns SVG shapes for a 100x100 view box (`t` is the `TOPS` entry, or `null` for own levels; top levels draw `crown(dy,dx,t)` and `sparkles(t.spark)`). `themes.js` wraps them in `<svg class="bf bf-<id>">`. `addAnimal` adds the top levels' names and colors. Names past `OWN` rename top levels for that animal (the butterfly's King is "Golden"); `names` may be a function of the level (Numbers).
- `sub` must contain `{goal}`, which becomes the goal's name ("moon bear") in a `<b class="goal">` with the goal's `ink`/`night` colors. `win` defaults to the goal's name. How to play (`#help-top`) names the top levels and the goal for the chosen animal (`setTheme` in `game.js`).
- A sound: `sound` + `credit` (recording) and/or `voice(t,p,L)` built from `tone()` and `burst()`. If a recording fails to load, `voice` is played instead.
- Optional with defaults in `addAnimal`: `title`, `sub`, `win`, `order` (picker position, smallest first; Numbers 0, the animals 10-90, default 100), `size(lv)`, `css` (`&` becomes `.bf-<id>`; reuse the keyframes in `animations.css`).
- Shared gradients are in `GRAD` in `themes.js` (`url(#rainbow)`, `url(#ocean)`), which also takes in `TOP_GRAD` (`url(#gold)`, `url(#diamond)`) from `top-levels.js`. Top levels get the `glow` class with their color in `--glow` on the `<svg>`.
- The Credits window lists animal recordings from their `credit` (built in `game.js`). Every file in `src/assets/sounds/` must also be in CREDITS.md; `check` enforces it.
- More than 8 animals: `.pick.many` turns the phone picker into one row that scrolls sideways, so the board keeps its size. Wide screens fit as many as needed.

### Languages

Each language is `src/lang/<code>.js` calling `addLang({code,name,dir,strings,tops,animals,look,bare})`; the build finds them (`langFiles` in `scripts/langs.mjs`). English is the page's own words (read into `PAGE` by `i18n.js`) plus `lang/en.js` for runtime messages; `en.js` must not repeat a page key. `RAW` in `themes.js` keeps each animal file's English words, and `words(id)` writes `one`, `many`, `names`, `look(lv)`, `label(lv)`, `title`, `sub`, `win` into `T[id]` for the current language (`animalWords()` redoes all). A language gives `animals[id]` ({one, many, title, sub with `{goal}`, names, form, win}) and `tops` (a name per `TOPS` entry, or `[masculine, feminine]` picked by the animal's `form`). `look(name,one)` sets the word order (Arabic and French: animal first); `bare:false` makes the ladder and sticker book use the whole look. Texts about an animal get `aw(lv)` in `game.js`: `{name, one, look, many, title}`. `setLanguage(code)` in `game.js` rewrites everything at once. The code writes a label's colon as `tx('colon')`, because French puts a space before it (`fr.js` adds a no-break space before `:`, `!`, `?` and `;` with `nb()`). In RTL the board stays LTR (tiles use explicit `left`/`top`), Hint's arrow and the keys keep real directions, and new CSS should use logical properties (`inset-inline-*`, `margin-inline-*`). Sound credits stay English inside `<bdi lang="en">`. The game brings its own fonts (`@font-face` at the top of `base.css`, files and their `OFL-*.txt` licenses in `src/assets/fonts/`), so every device shows the same letters at the same width: Latin letters use "Sleepy Latin" (Comic Neue Regular and Bold, Latin-only subsets, preloaded in `index.html`), and Arabic letters use "Sleepy Arabic" (Baloo Bhaijaan 2, Arabic-only subset, with ascent/descent overrides that give it Comic Neue's 1.15 line height). Comic Sans and system fonts stay in the stack only as fallbacks; arrows, the heart and the menu dots still come from them. On phones (420px and less) the Language button shows only its globe and Bedtime only its moon, and `fitFoot()` in `game.js` shrinks the footer links' words (`--ff`, down to 9px) when they would wrap, so the footer stays one row with any font or with Install app.

### Saved data

New players start with Numbers: `FIRST` in `game.js` (`firstTheme()` falls back to the first animal in the picker if that file is missing); it is also used when the saved `theme` no longer exists. Numbers is also first in the picker (`order:0`), but the picker order is a separate setting.

`Store` keys (prefixed `sleepy2048.`): `consent`, `settings` {theme, sound, music, nightmare, lang}, `best` and `best-nightmare`, `stickers` {animal id: bitmask of earned levels, bit 0 = level 1}, `game` and `game-nightmare` {v:1, grid, score, moves, topLv, won, nightmare, hist}. Stickers are earned in `earn()` in `game.js` when a merge makes a level of the current animal for the first time (level 1 when a game starts), never during Auto play. A row is complete when it has every level, 1 to `LV` (`full(k)`, from `LV`, never a fixed number), so a new level makes it incomplete again. Nothing extra is stored. The move that completes it calls `cheer()` (stars, a card, `cheerSnd()`, `say()`); when that move wins, `rowNew` adds the words to the win screen instead. The sticker book shows a ribbon (`RIB`) on complete rows and counts them. Undo keeps up to 50 steps in memory but only the last 20 are saved. Dream and Nightmare each keep their own game and best score (`GK`/`BK` in `game.js`). `switchMode()` puts the current game away (in `away`, so it also works with saving off) and brings the other one back, or starts a new game. A saved game is restored only if its `nightmare` flag matches its mode. `start()` moves a Nightmare game found under the `game` key to `game-nightmare`. If you change the `game` shape, bump `v` and handle old data in `start()` in `game.js`. If you change what is stored or why, update the consent text in `index.html` and its translations. Bump `VERSION` in `storage.js` when players must agree again to a new kind of data or a new reason. It is safe: their saved data stays in localStorage while they are asked (`Store.get` hides it), "No thanks" deletes it, and "Allow saving" (banner or Privacy & storage) runs `welcomeBack()` in `game.js`, which merges it with this visit and saves the result. The merge: stickers are OR-ed per animal; each mode's best is the larger one; each mode's game from this visit stays if it has moves, else the saved one comes back (same checks as `start()`, through `savedGame()`); a setting stays as this visit has it if the player changed it since `start()` (`first`), else the saved one comes back, and the mode also stays if the current game has moves. A first-time player has nothing saved, so Allow just saves this visit. A new setting beside the others (like `lang`) only needs the list in the Privacy text.

### Service worker

`src/sw.js` has `__VERSION__` and `__ASSETS__` placeholders that only `scripts/build.mjs` fills in, so always test offline/install behaviour from `dist/` (`npm run dev`), not from `src/`. New files under `src/` are cached automatically. Everything, including the page and the files it preloads, is served cache-first from the running version's own cache, so files of two versions never mix. `pwa.js` looks for a new version on load, when the player returns to the game and every hour. A new worker waits until the player taps "Refresh", which posts `SKIP_WAITING`; `pwa.js` then reloads on `controllerchange`. The build also writes the version into `#ver` in the How to play dialog (`dev` when run from `src/`).

## Tests

`npm test` (`scripts/test.mjs`) builds `dist/` and runs every `tests/*.test.mjs` file, up to 4 at once. Each is a plain Node script that can also run alone (`node tests/layout.test.mjs` after a build). `tests/lib.mjs` has the shared helpers: `serve()` (a static server on a free port), `chrome()` (headless Chrome over the DevTools protocol, with `tab()` giving `ev`, `open`, `key`, `tap`, `shot`), `copyDist()` and `reporter()`. Tests drive the game through its globals (`load`, `move`, `setTheme`, `setMode`, `stk`...), print `PASS`/`FAIL` lines and set the exit code. Screenshots go to `test-results/` (git-ignored).

- `animals`: the checker accepts the guide's example cat and rejects each mistake in the guide's "When the check says no" table; a new `TOPS` entry passes for every animal, and broken ones are caught (no browser)
- `stickers`: a new player starts with Numbers, earning stickers, the sticker book, the level below the goal not winning, the goal's win and sticker, saves that won at an older goal, a complete row (celebrated and announced once, on the win screen when the goal completes it, Numbers and Arabic words, the book's ribbon and count, not after a reload or in Auto play), consent and saving
- `levels`: a made-up level added to `TOPS` in a copy of the build: every animal draws it, names, texts and How to play follow, it becomes the goal, a complete row is incomplete again until its sticker is found, the sticker book and the phone ladder still work
- `consent`: an older consent `VERSION` asks again without losing anything: Allow (banner or Privacy & storage) brings back and merges stickers, bests, both games and settings, before or after playing; No thanks deletes; a first-time player is unchanged
- `modes`: Dream and Nightmare keep separate games and best scores, after a reload, with saving off, and from older saves; Nightmare reverses keys, WASD, swipes and mouse drags (a drag plays no tile sound, a click does), and Hint names the key to press
- `layout`: fits one screen at 320x568, 360x640, 390x844, 844x390 and 1280x800 in both modes; the page uses the bundled Latin font; a ninth animal (the guide's cat) keeps the board size; Credits order; every sound plays
- `a11y`: contrast for every animal and mode (the complete row's ribbon and card too), keyboard order/rings/Escape/focus return, the accessibility tree and `say()` announcements
- `windows`: sticker book Close at the top, tap outside closes windows
- `bedtime`: choosing a time, the time left on the moon and in its name, real time (a faked `Date.now` and `visibilitychange`), Good night when it ends (Auto play stopped, music fading then stopped, game saved, focus, `say()`), 5 more minutes, Good night/Escape/tap outside turn it off, saving off, Nightmare stays gentle, Arabic, fits 5 sizes in both languages and modes, nothing stored
- `update`: the real service worker: update offer, Refresh, saved game kept, old cache deleted, offline play
- `i18n`: an Arabic browser starts in Arabic (`dir=rtl`) and a French one in French, every key has an Arabic and a French text and none is left in English, animal words (animal first, masculine/feminine top levels, French le/la/l'), toasts and `say()`, the Language window (Escape, focus return, announcement), the saved choice beats the browser's, not saved without consent, the board and keys keep real directions, every language fits 5 sizes in both modes with the board as big as in English and its buttons on no more rows
- `langs`: the language checker accepts the game's languages and rejects each mistake in `docs/adding-a-language.md` (no browser)
- `disk`: `src/index.html` from disk shows "No animals found"

CI (the `test` job in `.github/workflows/deploy.yml`) runs `npm test` on Linux. The game brings its own fonts, so the sizes there are the same as on a Mac, but layout tests still check rules (fits, one row, minimum board size just under the real one, 32px buttons) rather than exact pixels.

`npm run test:linux` (`scripts/test-linux.mjs`) runs the suite on Linux in Docker, to catch Linux-only failures before a push. Its image (`scripts/linux/Dockerfile`) has Node from `.nvmrc`, Debian's Chromium (native on Apple Silicon; Google Chrome is amd64 only and was about 3 times slower under emulation) and Ubuntu-like fonts, and sets `CHROME_PATH` and `CI=true` (so `chrome()` adds `--no-sandbox`). The container gets `--cpus=4` like a GitHub runner, so `npm test` runs 2 files at once as on CI. The image is tagged with a hash of the Dockerfile and `.nvmrc`, so it is rebuilt only when they change. The repo is mounted read-only and copied inside the container, so the host's `dist/` is untouched; screenshots come back to `test-results/linux/`. When you change behaviour, update or add the matching test. A new `*.test.mjs` file in `tests/` is picked up automatically.

## Testing checklist

`npm test` covers most of this. Check by hand what it can't: real phones, Safari, a real screen reader, and how things look. After changes, run `npm run check` and `npm test`, then `npm run dev` and verify:

- tiles slide and merge with arrow keys, swipes and mouse drags (both are caught only on the board, through `swipe(dx,dy)` in `game.js`; a drag may end outside it)
- the whole game fits one screen with no page scrolling: check a phone (e.g. 360x640 and 390x844), a landscape phone (844x390) and a desktop. On short landscape screens the side panels may scroll inside themselves
- each animal renders and animates; tapping a tile plays its sound; Sound and Music toggles work independently
- Dream / Nightmare switch starts a new game; Hint shows an arrow; Auto play runs and stops
- first visit shows the consent layer; with "No thanks" nothing but `sleepy2048.consent` is in localStorage; with "Allow saving" a reload restores the board
- keyboard only: Tab reaches every control in page order with a visible ring (in both modes), Enter/Space press them, Escape closes every dialog and focus goes back to the button that opened it
- screen reader: in DevTools > Accessibility (or the accessibility tree), buttons have names, Sound/Music/characters/mode show pressed state, and `#say` gets the new sticker, hint and game over messages
- contrast: white text on New game, Hint and the chosen mode reads at 4.5:1 or more for every animal, in Dream and Nightmare
- with DevTools > Application: the manifest is valid, the service worker is active, and the game reloads while offline

## README pictures

`docs/screenshots/dream-numbers.png`, `dream-bunny.png`, `nightmare-numbers.png` and `nightmare-bunny.png` are made by `npm run screenshots` (`scripts/screenshots.mjs`), from fixed scenes (`SCENES`: mode, character, board, scores; every board shows the King, the Diamond and the Moon) at 1280x800 in headless Chrome. Rerun it after any change that shows on the page (animals, levels, colors, buttons, texts) and commit the pictures with the change. The game brings its own fonts, so it works on any system, but each system smooths letters a little differently: the committed pictures come from a Mac, so make new ones there too. It also makes `docs/screenshots/social-preview.png` (1280x640, from `CARD`), the repo's link preview; GitHub has no API for it, so the owner uploads it in Settings > General > Social preview.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` runs check + build and publishes `dist/` to GitHub Pages (repo Settings > Pages > Source must be "GitHub Actions"). Its `test` job runs `npm test`, and the deploy waits for it: if a test fails, the site is not published.
