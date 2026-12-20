# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Sleepy 2048: a calm, kid-friendly sliding-tile puzzle (match two of the same tile to grow a bigger one). Players pick a character theme; every tile is an animated, original SVG drawing. It has animal sounds, generative sleepy music, Normal and Nightmare modes, Undo, Hint and Auto play. It is a Progressive Web App deployed to GitHub Pages.

## Hard rules

- **Plain HTML, CSS and JavaScript only.** No frameworks, bundlers, TypeScript or npm dependencies. `package.json` only holds scripts that use Node built-ins.
- **No external requests.** No CDNs, web fonts, analytics or remote images/sounds. Everything must load from the site itself so it works offline. `npm run check` fails on external URLs. The only exception is a plain `<a href="https://...">` link that the player taps.
- **Respect consent.** All saving goes through `Store` in `src/js/storage.js`. Never call `localStorage`, `sessionStorage`, `indexedDB` or `document.cookie` directly from other files. `Store.set` silently does nothing until the player allows saving.
- **Original art only.** Characters are drawn in code in `src/js/themes.js`. Do not add copyrighted or trademarked characters, or lookalikes of them.
- **Sounds need a free license.** Recordings in `src/assets/sounds/` must be CC0 or public domain (or CC-BY with credit). Add every new file to `CREDITS.md` and to the `#credits` dialog.
- Keep it kid-friendly: big touch targets, simple words, nothing scary in Normal mode. Nightmare can be spooky (ghosts, bats, glowing eyes) but never gory.

## Commands

```bash
npm run check   # must pass before committing (CI runs it too)
npm run build   # src/ -> dist/, stamps sw.js with a version and the offline file list
npm run dev     # build + serve dist/ at http://localhost:8080 (PORT env var to change)
npm run preview # serve the existing dist/ without rebuilding
```

Requires Node 20+. There is no test runner and no linter. `check` only verifies that every JS file parses (`node --check`), the manifest has its required fields and icons, every local `src`/`href` in `index.html` exists, and no `src`/`href`/`url(`/`fetch(` points to `http(s)://` (links written as `<a href="https://..."` are allowed). Opening `src/index.html` from disk works for quick play, but the service worker needs `npm run dev`.

## Architecture

Classic `defer` scripts (not ES modules) in strict mode that share top-level `const`/`let`/`function` globals. The JS is written in a dense, compact style (many one-line functions, short names); match it rather than reformatting whole files. `.editorconfig`: 2 spaces, LF. Load order in `src/index.html` matters:

1. `storage.js` - `Store` (consent-aware storage). `Store.setConsent` fires `consentchange` on `window`. The `datacleared` event comes from the delete button in `consent.js`, not from `Store.clear()`.
2. `themes.js` - `$`, `N`, the `T` object of themes, `theme`, `bf(level)`, `bfT(theme, level)`, `TH()`, `nm(level)`.
3. `engine.js` - pure logic on flat 16-cell arrays: `sim`, `idx`, `lg`, `evalB`, `adversary` (Nightmare), `solveMove` (minimax with alpha-beta, used by Hint and Auto play). Reads the global `nightmare`.
4. `audio.js` - `ac()` creates the AudioContext lazily after a user gesture; `voice(theme, level)`, `popSnd`, music `startMusic`/`stopMusic`. Music has its own output bus, separate from effects.
5. `game.js` - state (`grid`, `score`, `moves`, `topLv`, `hist`...), rendering, input, saving, and the start-up restore.
6. `consent.js` - consent banner + Privacy & storage dialog.
7. `pwa.js` - service worker registration, install button (and iOS steps), "new version" prompt.

Layout (`src/css/base.css`): `#app` is a CSS grid exactly one screen tall (`100dvh`). `.stage` is a size container and `#board` is `min(100cqw,100cqh,760px)`, so the board is the largest square that fits, up to 760px. Phones use a stacked layout where `.side` is `display:contents`. Wide or landscape screens (`min-width:600px` and `min-aspect-ratio:5/4`) switch to three columns: `.side.left` (characters, ladder), the board in the middle, `.side.right` (scores, controls, footer). The How to play text lives in the `#help` dialog, and the author, AI and sound credits and the link to the code in the `#credits` dialog.

Nightmare mode is the only scary part. Everything scary is gated on `body.hard` (CSS) or the global `nightmare` (JS):
- **Colors:** `body.hard` overrides the color variables, including `--card` and `--glass` used for cards and panels.
- **Animations and decorations:** in a Nightmare block in `animations.css`, plus the `#spooky` and `#bats` layers in `index.html`.
- **Sounds:** `spook(kind)` effects in `audio.js`, plus pitched-down voices and minor-key music.

Use `var(--card)` instead of `#fff` for new UI surfaces so they turn dark in Nightmare.

Levels: a tile value `v` is level `log2(v)`; levels 1-11 map to 2...2048. Every theme defines 11 looks.

### Adding a character theme

1. In `src/js/themes.js`, add an entry to `T` with `key` (one letter, unique), `one`, `many`, `title`, `vars` (page colors), `sub`, `win`, 11 `names`, an 11-entry `pal` (one color array per level; element `[3]` of each array is the tile background that `game.js` applies) and `svg(lv)` returning the drawing via `wrap('bf-<x>', lv, size, body)`.
2. If it uses gradients, add its key to the list that builds `DEFS` (gradient ids are `<key>gr` and `<key>gg`).
3. Add its animations in `src/css/animations.css` under a `.bf-<x>` block.
4. Give it a sound: a recording in `SAMPLES` or a synthesized entry in `VOICE` (both in `src/js/audio.js`).
5. The picker (`.pick` in `src/css/base.css`) shows 8 per row in the stacked phone layout, 2 on wide screens and 4 on short landscape screens. A ninth theme wraps to a second row on phones, so check that the game still fits one screen. Keep labels short.

### Saved data

`Store` keys (prefixed `sleepy2048.`): `consent`, `settings` {theme, sound, music, nightmare}, `best`, `game` {v:1, grid, score, moves, topLv, won, nightmare, hist}. Undo keeps up to 50 steps in memory but only the last 20 are saved. A saved game is restored only if its `nightmare` flag matches the saved setting. If you change the `game` shape, bump `v` and handle old data in `start()` in `game.js`. If you change what is stored or why, update the consent text in `index.html` and bump `VERSION` in `storage.js` so players are asked again.

### Service worker

`src/sw.js` has `__VERSION__` and `__ASSETS__` placeholders that only `scripts/build.mjs` fills in, so always test offline/install behaviour from `dist/` (`npm run dev`), not from `src/`. New files under `src/` are cached automatically. Everything, the page included, is served cache-first from the running version's own cache, so files of two versions never mix. `pwa.js` looks for a new version on load, when the player returns to the game and every hour. A new worker waits until the player taps "Refresh", which posts `SKIP_WAITING`; `pwa.js` then reloads on `controllerchange`. The build also writes the version into `#ver` in the How to play dialog (`dev` when run from `src/`).

## Testing checklist

There are no automated UI tests. After changes, run `npm run check`, then `npm run dev` and verify:

- tiles slide and merge with arrow keys and swipes (swipes are caught only on the board)
- the whole game fits one screen with no page scrolling: check a phone (e.g. 360x640 and 390x844), a landscape phone (844x390) and a desktop. On short landscape screens the side panels may scroll inside themselves
- each theme renders and animates; tapping a tile plays its sound; Sound and Music toggles work independently
- Normal / Nightmare switch starts a new game; Hint shows an arrow; Auto play runs and stops
- first visit shows the consent layer; with "No thanks" nothing but `sleepy2048.consent` is in localStorage; with "Allow saving" a reload restores the board
- with DevTools > Application: the manifest is valid, the service worker is active, and the game reloads while offline

## Deploy

Push to `main`. `.github/workflows/deploy.yml` runs check + build and publishes `dist/` to GitHub Pages (repo Settings > Pages > Source must be "GitHub Actions").
