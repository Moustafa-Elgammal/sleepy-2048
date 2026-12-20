# Developer guide

How to run, change and publish Sleepy 2048. For what the game does, see the [README](README.md).

The game is plain HTML, CSS and JavaScript, with no frameworks and no dependencies. There is nothing to install except [Node.js](https://nodejs.org/) 20 or newer, which runs the small build scripts.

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
| `npm run check` | Checks JavaScript syntax, the manifest, missing files and external URLs. Run it before every commit. |
| `npm run build` | Builds `dist/` only |
| `npm run preview` | Serves the existing `dist/` without rebuilding |

`npm run dev` does not watch for changes, so run it again after editing. You can also open `src/index.html` straight from disk for a quick look, but recordings, offline mode and installing need `npm run dev`.

## Rules

- **No frameworks or npm dependencies.**
- **Nothing loads from other sites.** No CDNs, web fonts, analytics or remote files, so the game works offline. Links that a player taps are fine.
- **Ask before saving.** All saving goes through `Store` in `src/js/storage.js`, which does nothing until the player agrees.
- **Original art only.** No copyrighted characters or lookalikes.
- **Free sounds only.** Recordings must be CC0, public domain, or CC-BY with credit.
- **Kid-friendly.** Big buttons, simple words, and nothing scary in Normal mode. Nightmare can be spooky, but never gory.

## Project structure

```
src/                     the website (copied to dist/ by the build)
  index.html             page, dialogs and Nightmare decorations
  manifest.webmanifest   app name, icons and colors for installing
  sw.js                  service worker (offline files and updates)
  css/base.css           layout and colors
  css/animations.css     all animations
  js/storage.js          saving, only with the player's consent
  js/themes.js           characters: colors, names and drawings
  js/engine.js           board logic, Nightmare opponent, Hint and Auto play
  js/audio.js            sound effects and music
  js/game.js             game state, drawing the board, input, saving
  js/consent.js          consent banner and Privacy & storage dialog
  js/pwa.js              install button and update message
  assets/sounds/         recordings
  assets/icons/          app icons
docs/screenshots/        pictures for the README (not part of the site)
scripts/                 build, check and local server
.github/workflows/       checks and publishes the site
```

The scripts are classic `defer` scripts that share global names, so their order in `index.html` matters. The code style is compact. Please match it instead of reformatting whole files.

## Add a character

1. In `src/js/themes.js`, add an entry to `T`. Copy an existing character and change its `key` (one unused letter), names, colors and `svg(lv)` drawing. It needs 11 names, 11 color sets and 11 looks.
2. If the drawing uses the shared gradients, add its `key` to the list in `DEFS`.
3. Add its animations to `src/css/animations.css` under `.bf-<key>`.
4. Give it a sound in `src/js/audio.js`: a recording in `SAMPLES` or a synthesized one in `VOICE`.
5. Check the character picker on a small phone. It fits 8 in a row, so a ninth starts a second row and leaves less room for the board.

## Add a recording

1. Check the license on the recording's own page.
2. Trim it to about a second and save it as a small mono MP3 in `src/assets/sounds/`.
3. Add it to `SAMPLES` in `src/js/audio.js`.
4. Credit it in [CREDITS.md](CREDITS.md) and in the Credits dialog in `src/index.html`.

## Change what is saved

- If you change the shape of the saved game, raise its `v` number in `src/js/game.js` and handle older saves in `start()`.
- If you change what is saved or why, update the consent text in `src/index.html` and raise `VERSION` in `src/js/storage.js`, so players are asked again.

## Test your changes

There are no automated tests of the game itself. Run `npm run check`, then `npm run dev`, and try:

- arrow keys on a computer and swipes on a phone
- small phone (360x640), tall phone (390x844), sideways phone (844x390) and desktop sizes: the whole game should fit without scrolling the page
- Normal and Nightmare modes, Hint, Undo and Auto play
- tapping tiles to hear them, and the Sound and Music buttons
- a first visit with **No thanks** (nothing is saved except that choice) and with **Allow saving** (a reload brings the board back)
- offline: load the game once, turn off the network in the browser's developer tools, then reload

## Publish

Every push to `main` runs `.github/workflows/deploy.yml`, which checks, builds and publishes the site to GitHub Pages. Pull requests are checked and built, but not published.

To publish your own copy, open **Settings > Pages** in your repository and set **Source** to **GitHub Actions**. Turn on **Enforce HTTPS** too, because offline mode and installing need it. All paths are relative, so the site works on any address.

### How updates reach players

Each build gets its own version, shown at the bottom of **How to play**. The game looks for a new version when it loads, when the player comes back to it, and every hour. It downloads the new files in the background, then shows "A new version is ready". The player stays on the old version until they tap **Refresh**.
