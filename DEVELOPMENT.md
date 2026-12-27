# Developer guide

How to run, change and publish Sleepy 2048. For what the game does, see the [README](README.md); for its exact rules, see [Game mechanics](docs/game-mechanics.md). To add an animal, see [Adding an animal](docs/adding-an-animal.md), and to add a level, [Adding a level](docs/adding-a-level.md).

The game is plain HTML, CSS and JavaScript, with no frameworks and no dependencies. There is nothing to install except [Node.js](https://nodejs.org/) 26 (the version in `.nvmrc`; 22 or newer works), which runs the small build scripts and tests.

## Quick start

```bash
git clone https://github.com/Moustafa-Elgammal/sleepy-2048.git
cd sleepy-2048
npm run dev
```

Then open http://localhost:8080.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the site into `dist/` and serves it. Set `PORT` to use another port. |
| `npm run check` | Checks JavaScript syntax, the manifest, missing files, external URLs, every animal file (including that its colors are easy to read), and that every recording is in CREDITS.md. Run it before every commit. |
| `npm run build` | Checks the animals and builds `dist/` only |
| `npm run preview` | Serves the existing `dist/` without rebuilding |
| `npm run screenshots` | Builds the site and takes the README pictures again (Numbers and Bunnies, in both modes, and the "Who's playing?" window) and the repo's social preview card, into `docs/screenshots/`. Needs Google Chrome (see [Update the README pictures](#update-the-readme-pictures)). |
| `npm test` | Builds the site and plays it in headless Chrome: stickers, saving, layout on 5 screen sizes, the keyboard, screen readers, updates and offline play. Needs Google Chrome. `npm test -- stickers` runs only the files with that word in their name. |
| `npm run test:linux` | Runs `npm test` on Linux in Docker, like GitHub does, to catch Linux-only failures before you push. Needs Docker. `npm run test:linux -- i18n` runs one file. See [On Linux](#on-linux). |

`npm run dev` does not watch for changes, so stop it and run it again after editing. Always play through `npm run dev`: opened straight from disk, `src/index.html` can't find the animals and says "No animals found".

## Rules

- **No frameworks or npm dependencies.**
- **Nothing loads from other sites.** No CDNs, remote web fonts, analytics or remote files, so the game works offline. The game's fonts come with it, in `src/assets/fonts/`. Links that a player taps are fine.
- **Ask before saving.** All saving goes through `Store` in `src/js/storage.js`, which does nothing until the player agrees.
- **Original art only.** No copyrighted characters or lookalikes.
- **Free sounds only.** Recordings must be CC0, public domain, or CC-BY with credit.
- **Kid-friendly.** Big buttons, simple words, and nothing scary in Dream mode. Nightmare can be spooky, but never gory.
- **Easy to read and use.** Text needs a contrast of at least 4.5 to 1 (WCAG AA). White words sit on each animal's `acc` and `ok`, so `npm run check` measures them. Everything works with a keyboard and has a name for screen readers.

## Project structure

```
src/                     the website (copied to dist/ by the build)
  index.html             page, dialogs and Nightmare decorations
  manifest.webmanifest   app name, icons and colors for installing
  sw.js                  service worker (offline files and updates)
  css/base.css           layout and colors
  css/animations.css     all animations
  animals/               one file per animal: names, colors, drawing, moves and sound
  lang/                  one file per language: en.js (the game's English messages), ar.js, fr.js...
  js/storage.js          saving, only with the player's consent
  js/i18n.js             languages: tx() gives a text in the chosen language, addLang(), setLang()
  js/top-levels.js       the top levels (King, Diamond...), the same for every animal: add a level here
  js/themes.js           shared drawing helpers, addAnimal() and loading the animals
  js/engine.js           board logic, Nightmare opponent, Hint and Auto play
  js/audio.js            sound effects and music
  js/game.js             game state, drawing the board, input, saving
  js/consent.js          consent banner and Privacy & storage dialog
  js/pwa.js              install button and update message
  assets/sounds/         recordings
  assets/fonts/          the game's fonts (Comic Neue for Latin letters, Baloo Bhaijaan 2 for Arabic) and their licenses
  assets/icons/          app icons
docs/                    guides and README pictures (not part of the site)
  screenshots/           the README pictures, made by npm run screenshots
  game-mechanics.md      the rules: levels, the goal, stickers, modes, saving
  adding-an-animal.md    how to add an animal
  adding-a-level.md      how to add a top level
  adding-a-language.md   how to add a language
tests/                   npm test: one file per area, helpers in lib.mjs
scripts/
  build.mjs              builds dist/ (see How it works)
  check.mjs              npm run check
  animals.mjs            finds and checks the animal files, used by both
  langs.mjs              finds and checks the language files, used by both
  serve.mjs              the local server
  test.mjs               npm test
  test-linux.mjs         npm run test:linux
  linux/Dockerfile       the Linux test image
  screenshots.mjs        npm run screenshots
.github/workflows/       checks, tests and publishes the site
```

The code style is compact. Please match it instead of reformatting whole files.

## How it works

**The page.** The scripts are classic `defer` scripts, not modules, and they share global names. They run in the order of `index.html`: `storage.js`, `i18n.js`, the language files, `top-levels.js`, `themes.js`, `engine.js`, `audio.js`, `game.js`, `consent.js`, then `pwa.js`. Each one may use what the earlier ones define.

**The levels.** Level `lv` is the tile 2 to the power `lv`. Levels 1 to `OWN` (10) are each animal's own looks. The levels above are the **top levels**, the same for every animal, listed in `TOPS` in `top-levels.js`: King (2048), Diamond (4096), then Moon (8192). The last one is the goal, and making it wins. `LV` is the number of levels. The game, the checks and the tests all read these from `top-levels.js`, so no other file counts levels. Stickers are saved by level number, so levels are only ever added at the end of `TOPS`.

**The animals.** `themes.js` reads `animals/list.json` and adds a script for every animal file in it. Each file calls `addAnimal({...})`, which fills in the defaults, adds the top levels (their names from `TOPS`, their colors from the animal's `top(t)`), and stores the animal in `T`. `game.js` waits for all of them (`animalsReady`), then builds the picker and the Credits window, and restores the saved game. So that a first visit doesn't wait for the list and then for the animals, the build adds preload links for both to `dist/index.html`, and the browser downloads them together with the page.

**The languages.** English is written in two places: the page's own words in `index.html`, each marked with a key (`data-i18n="new"`), and the messages the game writes while it runs, in `lang/en.js`. Every other language is a file in `lang/` that calls `addLang({...})` with a translation for every key, and its words for every animal and top level. The game writes every text with `tx('key', {...})`, which looks in the chosen language, then in English. `setLanguage()` in `game.js` rewrites the page, the animals' words and every open text at once. Right-to-left languages set `dir="rtl"` on the page; the board keeps its real directions.

**The build** (`npm run build` or `npm run dev`):

1. checks every animal file and every language file, and stops if one has a problem
2. copies `src/` to `dist/`
3. writes `dist/animals/list.json` with every file in `src/animals/`, and adds a preload link for the list and for every animal file to `dist/index.html`
4. gives this build a version: the commit and the time, like `3b0ac030-mxwaf9cx`
5. writes the version and the list of every file into `dist/sw.js`, so the game can work offline, and shows the version in How to play

Nothing generated is saved in `src/`, so `dist/` is never committed.

## Add an animal

Every animal is one file in `src/animals/`, and adding one means adding a file:

1. Create `src/animals/cat.js`, starting from the example in the guide or from an animal that is close to yours.
2. Run `npm run check`. It draws every level, tries the sound, and says exactly what is missing.
3. Run `npm run dev` and play with it.

**[Adding an animal](docs/adding-an-animal.md)** is the full guide. It has a complete example that works as it is, every option, the drawing helpers and moves, sounds, and what to do when the check says no.

## Add a level

Each animal draws its own levels 1 to 10 (2 to 1024). The levels above, King (2048), Diamond (4096) and Moon (8192), are the same for every animal and live in one file, `src/js/top-levels.js`. The last one is the grown-ups' goal. The other players' goals are in `WHO`, in the same file.

1. Add an entry at the end of `TOPS` in `src/js/top-levels.js`, with its name and colors.
2. Run `npm run check` and `npm test`, then `npm run dev` and look at it on every animal.

No animal file changes: every animal, the stickers, the ladder, the win and the texts follow. **[Adding a level](docs/adding-a-level.md)** is the full guide, with an example.

## Add a language

Every language is one file in `src/lang/`, named by its code, like `fr.js`:

1. Copy `src/lang/ar.js`, change `code`, `name` and `dir`, and translate every text and animal.
2. Run `npm run check`. It lists every missing text with its English words.
3. Run `npm run dev`, pick it in the Language window, and play.

When you add words the player sees anywhere else, give them a key: `data-i18n` in `index.html`, or `tx('key')` in the code with the English in `src/lang/en.js`. Then add them to every language. **[Adding a language](docs/adding-a-language.md)** is the full guide.

## Add a recording

1. Check the license on the recording's own page. It must be CC0, public domain, or CC-BY with credit.
2. Trim it to about a second and save it as a small mono MP3 in `src/assets/sounds/`.
3. For an animal, set `sound:'assets/sounds/cat.mp3'` and `credit` in its file. The Credits window shows the credit automatically. For a Nightmare effect, add it to `NIGHT` in `src/js/audio.js` and its credit to the Credits dialog in `src/index.html`.
4. List it in [CREDITS.md](CREDITS.md) with its source, author and license.

## Change what is saved

- If you change the shape of the saved game, raise its `v` number in `src/js/game.js` and handle older saves in `start()`.
- If you change what is saved or why, update the consent text in `src/index.html` and its translations.
- Raise `VERSION` in `src/js/storage.js` when players must agree again, to a new kind of data or a new reason. It is safe. Players are asked again, and until they answer the game starts fresh, but their old data stays in the browser. "No thanks" deletes it. "Allow saving" brings it back and merges it with what they did meanwhile (`welcomeBack()` in `src/js/game.js`):
  - Stickers: all of them, old and new.
  - Best scores: the larger one, for each mode.
  - Games: in each mode, a game played in this visit (one with moves) stays. Otherwise the saved game comes back.
  - Settings: a setting the player changed in this visit stays. The others come back as saved. The mode also stays if the player has made a move in it.
- A new setting beside the others, like the language, only needs adding to the list in the Privacy text. It doesn't need a new `VERSION`.

## Update the README pictures

The four pictures at the top of the README show Numbers and Bunnies, each in Dream and in Nightmare (`docs/screenshots/dream-numbers.png`, `dream-bunny.png`, `nightmare-numbers.png` and `nightmare-bunny.png`). A fifth, `who.png`, shows the "Who's playing?" window under How to play. They are made by a command, not by hand:

```bash
npm run screenshots
```

It builds the site, opens it in headless Chrome at 1280x800, sets up a fixed scene for each picture (a mode, a character, a board and its scores) and saves the pictures. The same scene gives the same picture, so only what you changed shows up as a difference.

- **Run it whenever a change shows on the page:** a new or changed animal, a new level, new colors, new buttons or new words beside the board. Commit the new pictures with the change.
- **Any system works.** The game brings its own fonts, so the layout and the letters are the same on a Mac and on Linux. Each system smooths letters a little differently, though. The pictures in the repo are made on a Mac: make yours there too if you can, so only your change shows up as a difference.
- **To change a scene** (the character, the board or the scores), edit `SCENES` at the top of `scripts/screenshots.mjs`. Each board should show the top levels, so the pictures show what the game is about.
- **To add a picture**, add a scene there and a line for it in the README.

The same command also makes `docs/screenshots/social-preview.png` (1280x640), the picture shown when someone shares the repo's link. Its text and tiles are set in `CARD` in the same script. GitHub can't take it from the repo, so after it changes, upload it in the repo's **Settings > General > Social preview**.

## Test your changes

Run `npm run check` and `npm test`. The tests play the game in a hidden Chrome window and print `PASS` or `FAIL` for each check, with the details of any failure. Screenshots of what they saw are saved in `test-results/`.

| Test file | What it checks |
| --- | --- |
| `animals` | The animal check accepts the example cat and catches each mistake in the guide; a new top level passes for every animal, and a broken one is caught |
| `i18n` | An Arabic, French or German browser starts in its language, every text is translated, the animals' words (masculine and feminine), the Language window, the saved choice, right to left with the board's real directions, and every language fits the screen |
| `langs` | The language check accepts the game's languages and catches each mistake in the guide |
| `stickers` | Earning stickers, the sticker book, the goal's win and sticker, a complete row's celebration and ribbon, and what is saved with and without consent |
| `consent` | Asked again after a new privacy text: "Allow saving" brings back the old stickers, best scores, games and settings, before or after playing; "No thanks" deletes them; a first-time player is not changed |
| `nightmare-stickers` | Nightmare's own stickers: earning, a complete row, saving, merging and deleting, apart from Dream's |
| `sticker-book` | The book's Dream and Nightmare pages, the switch, the spooky cards, and the fit in every language |
| `levels` | A made-up level added to `top-levels.js` works on every animal, becomes the goal, makes a complete row incomplete again, and fits the sticker book and the phone ladder |
| `modes` | Dream and Nightmare each keep their own game and best score, after a reload and with saving off; Nightmare's reversed keys, WASD, swipes and mouse drags |
| `layout` | The game fits one screen on 5 sizes in both modes, buttons are big enough to tap, a ninth animal keeps the board size, every sound plays |
| `a11y` | Easy-to-read colors for every animal, the keyboard, and what screen readers get |
| `windows` | Closing windows with Close, Escape or a tap outside |
| `who` | Who is playing: the first-visit window, each group's goal and win, Next goal after a win, the cheers and "Almost there!", How to play, saving, players from before the question, Arabic and French, and the window on small screens |
| `bedtime` | The bedtime timer: choosing a time, the time left, Good night when it ends (Auto play stops, the music fades, the game is saved), 5 more minutes, Arabic, Nightmare, every screen size, and nothing stored |
| `update` | A new version is offered and installed, the saved game is kept, and the game works offline |
| `disk` | Opened from disk, the page says "No animals found" |

If you change how something works, change its test too. A new file in `tests/` named `<something>.test.mjs` runs automatically; copy an existing one to start. The tests also run on GitHub for every pull request and push to `main`, and a failing test stops the site from being published.

### On Linux

GitHub runs the tests on Linux. Linux has other fonts than a Mac, so words can be wider there, and a test can fail only on GitHub. `npm run test:linux` runs the same tests on Linux in Docker on your computer. Run it before you push a change to the layout, the words or the fonts.

- **It needs Docker.** On a Mac, install Docker Desktop and start it (`open -a Docker`). The script says so if Docker is missing or not running.
- **The first run builds an image.** It takes a minute or two. Later runs reuse it and take about a minute. The image is built again only when `scripts/linux/Dockerfile` or `.nvmrc` changes.
- **It is like a GitHub machine.** The container gets 4 processors, like GitHub's, so the tests run 2 files at a time, as they do there. Set `TEST_JOBS` to change that.
- **The image** has the Node version from `.nvmrc`, Chromium and the fonts of a GitHub Ubuntu machine. It uses Chromium, not Google Chrome: Google Chrome only exists for Intel chips, and on an Apple Silicon Mac it ran almost three times slower.
- **Your files stay as they are.** The tests run on a copy of your folder, including changes you have not committed. Your `dist/` is not touched.
- **Screenshots** from Linux are saved in `test-results/linux/`.

The tests can't hold a real phone or listen like a person, so also run `npm run dev` and try:

- arrow keys and mouse drags on a computer, and swipes on a phone
- small phone (360x640), tall phone (390x844), sideways phone (844x390) and desktop sizes: the whole game should fit without scrolling the page
- Dream and Nightmare modes, Hint, Undo and Auto play
- every language: pick it in the Language window, play, and open every window. Arabic should read right to left, with nothing cut off
- the keyboard only: Tab through every button (each shows a ring), press Enter or Space, and close every window with Escape. Focus should go back to the button that opened it.
- a screen reader, or the Accessibility pane in the browser's developer tools: buttons have names, and new stickers, hints and the end of a game are read out
- every animal in the picker, including its ladder of every look
- tapping tiles to hear them, and the Sound and Music buttons
- a first visit with **No thanks** (nothing is saved except that choice) and with **Allow saving** (a reload brings the board back)
- offline: load the game once, turn off the network in the browser's developer tools, then reload

## Publish

Every push to `main` runs `.github/workflows/deploy.yml`, which checks, builds and publishes the site to GitHub Pages. Pull requests are checked and built, but not published. It also runs `npm test`, and the site is published only when every test passes.

To publish your own copy, open **Settings > Pages** in your repository and set **Source** to **GitHub Actions**. Turn on **Enforce HTTPS** too, because offline mode and installing need it. All paths are relative, so the site works on any address.

### How updates reach players

Each build gets its own version, shown at the bottom of **How to play**. The game looks for a new version when it loads, when the player comes back to it, and every hour. It downloads the new files in the background, then shows "A new version is ready". The player stays on the old version until they tap **Refresh**.
