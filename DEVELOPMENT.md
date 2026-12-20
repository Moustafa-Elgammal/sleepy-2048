# Developer guide

How to run, change and publish Sleepy 2048. For what the game does, see the [README](README.md). To add an animal, see [Adding an animal](docs/adding-an-animal.md).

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
| `npm test` | Builds the site and plays it in headless Chrome: stickers, saving, layout on 5 screen sizes, the keyboard, screen readers, updates and offline play. Needs Google Chrome. `npm test -- stickers` runs only the files with that word in their name. |

`npm run dev` does not watch for changes, so stop it and run it again after editing. Always play through `npm run dev`: opened straight from disk, `src/index.html` can't find the animals and says "No animals found".

## Rules

- **No frameworks or npm dependencies.**
- **Nothing loads from other sites.** No CDNs, web fonts, analytics or remote files, so the game works offline. Links that a player taps are fine.
- **Ask before saving.** All saving goes through `Store` in `src/js/storage.js`, which does nothing until the player agrees.
- **Original art only.** No copyrighted characters or lookalikes.
- **Free sounds only.** Recordings must be CC0, public domain, or CC-BY with credit.
- **Kid-friendly.** Big buttons, simple words, and nothing scary in Normal mode. Nightmare can be spooky, but never gory.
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
  js/storage.js          saving, only with the player's consent
  js/themes.js           shared drawing helpers, addAnimal() and loading the animals
  js/engine.js           board logic, Nightmare opponent, Hint and Auto play
  js/audio.js            sound effects and music
  js/game.js             game state, drawing the board, input, saving
  js/consent.js          consent banner and Privacy & storage dialog
  js/pwa.js              install button and update message
  assets/sounds/         recordings
  assets/icons/          app icons
docs/                    guides and README pictures (not part of the site)
tests/                   npm test: one file per area, helpers in lib.mjs
scripts/
  build.mjs              builds dist/ (see How it works)
  check.mjs              npm run check
  animals.mjs            finds and checks the animal files, used by both
  serve.mjs              the local server
  test.mjs               npm test
.github/workflows/       checks, tests and publishes the site
```

The code style is compact. Please match it instead of reformatting whole files.

## How it works

**The page.** The scripts are classic `defer` scripts, not modules, and they share global names. They run in the order of `index.html`: `storage.js`, `themes.js`, `engine.js`, `audio.js`, `game.js`, `consent.js`, then `pwa.js`. Each one may use what the earlier ones define.

**The animals.** `themes.js` reads `animals/list.json` and adds a script for every animal file in it. Each file calls `addAnimal({...})`, which fills in the defaults and stores the animal in `T`. `game.js` waits for all of them (`animalsReady`), then builds the picker and the Credits window, and restores the saved game. So that a first visit doesn't wait for the list and then for the animals, the build adds preload links for both to `dist/index.html`, and the browser downloads them together with the page.

**The build** (`npm run build` or `npm run dev`):

1. checks every animal file and stops if one has a problem
2. copies `src/` to `dist/`
3. writes `dist/animals/list.json` with every file in `src/animals/`, and adds a preload link for the list and for every animal file to `dist/index.html`
4. gives this build a version: the commit and the time, like `3b0ac030-mxwaf9cx`
5. writes the version and the list of every file into `dist/sw.js`, so the game can work offline, and shows the version in How to play

Nothing generated is saved in `src/`, so `dist/` is never committed.

## Add an animal

Every animal is one file in `src/animals/`, and adding one means adding a file:

1. Create `src/animals/cat.js`, starting from the example in the guide or from an animal that is close to yours.
2. Run `npm run check`. It draws all 11 looks, tries the sound, and says exactly what is missing.
3. Run `npm run dev` and play with it.

**[Adding an animal](docs/adding-an-animal.md)** is the full guide. It has a complete example that works as it is, every option, the drawing helpers and moves, sounds, and what to do when the check says no.

## Add a recording

1. Check the license on the recording's own page. It must be CC0, public domain, or CC-BY with credit.
2. Trim it to about a second and save it as a small mono MP3 in `src/assets/sounds/`.
3. For an animal, set `sound:'assets/sounds/cat.mp3'` and `credit` in its file. The Credits window shows the credit automatically. For a Nightmare effect, add it to `NIGHT` in `src/js/audio.js` and its credit to the Credits dialog in `src/index.html`.
4. List it in [CREDITS.md](CREDITS.md) with its source, author and license.

## Change what is saved

- If you change the shape of the saved game, raise its `v` number in `src/js/game.js` and handle older saves in `start()`.
- If you change what is saved or why, update the consent text in `src/index.html` and raise `VERSION` in `src/js/storage.js`, so players are asked again.

## Test your changes

Run `npm run check` and `npm test`. The tests play the game in a hidden Chrome window and print `PASS` or `FAIL` for each check, with the details of any failure. Screenshots of what they saw are saved in `test-results/`.

| Test file | What it checks |
| --- | --- |
| `animals` | The animal check accepts the example cat and catches each mistake in the guide |
| `stickers` | Earning stickers, the sticker book, the golden sticker, and what is saved with and without consent |
| `modes` | Normal and Nightmare each keep their own game and best score, after a reload and with saving off; Nightmare's reversed keys, WASD and swipes |
| `layout` | The game fits one screen on 5 sizes in both modes, buttons are big enough to tap, a ninth animal keeps the board size, every sound plays |
| `a11y` | Easy-to-read colors for every animal, the keyboard, and what screen readers get |
| `windows` | Closing windows with Close, Escape or a tap outside |
| `update` | A new version is offered and installed, the saved game is kept, and the game works offline |
| `disk` | Opened from disk, the page says "No animals found" |

If you change how something works, change its test too. A new file in `tests/` named `<something>.test.mjs` runs automatically; copy an existing one to start. The tests also run on GitHub for every pull request and push to `main`, and a failing test stops the site from being published.

The tests can't hold a real phone or listen like a person, so also run `npm run dev` and try:

- arrow keys on a computer and swipes on a phone
- small phone (360x640), tall phone (390x844), sideways phone (844x390) and desktop sizes: the whole game should fit without scrolling the page
- Normal and Nightmare modes, Hint, Undo and Auto play
- the keyboard only: Tab through every button (each shows a ring), press Enter or Space, and close every window with Escape. Focus should go back to the button that opened it.
- a screen reader, or the Accessibility pane in the browser's developer tools: buttons have names, and new stickers, hints and the end of a game are read out
- every animal in the picker, including the ladder of 11 looks
- tapping tiles to hear them, and the Sound and Music buttons
- a first visit with **No thanks** (nothing is saved except that choice) and with **Allow saving** (a reload brings the board back)
- offline: load the game once, turn off the network in the browser's developer tools, then reload

## Publish

Every push to `main` runs `.github/workflows/deploy.yml`, which checks, builds and publishes the site to GitHub Pages. Pull requests are checked and built, but not published. It also runs `npm test`, and the site is published only when every test passes.

To publish your own copy, open **Settings > Pages** in your repository and set **Source** to **GitHub Actions**. Turn on **Enforce HTTPS** too, because offline mode and installing need it. All paths are relative, so the site works on any address.

### How updates reach players

Each build gets its own version, shown at the bottom of **How to play**. The game looks for a new version when it loads, when the player comes back to it, and every hour. It downloads the new files in the background, then shows "A new version is ready". The player stays on the old version until they tap **Refresh**.
