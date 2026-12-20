# Sleepy 2048

A calm, kid-friendly sliding puzzle. Pick a character (butterflies, bunnies, elephants, bears, foxes, squirrels, turtles or plain numbers), slide the tiles, and match two of the same to grow a bigger one, all the way to a golden one.

- Animated characters, each with its own sound when a new level appears (tap any tile to hear it)
- Sleepy background music with its own on/off switch, separate from the game sounds
- **Normal** mode for kids, **Nightmare** mode where the computer places every new tile in the worst spot
- Undo, Hint and Auto play
- Installable on phones and desktops (Progressive Web App) and playable offline
- Remembers progress and settings on the device, only after the player agrees in the consent layer

Plain HTML, CSS and JavaScript: no frameworks, no dependencies, no external requests.

## Run locally

Requires Node.js 20 or newer.

```bash
npm run dev      # builds into dist/ and serves it at http://localhost:8080
npm run check    # syntax, manifest and file-reference checks (also run in CI)
npm run build    # builds dist/ only
```

Opening `src/index.html` directly from disk also works for quick play, but offline mode and installing need `npm run dev` (service workers require http://localhost or https).

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repository, go to **Settings > Pages > Build and deployment** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`: it checks, builds and publishes the site. Pull requests are checked and built but not published.

The site uses relative paths, so it works at `https://<user>.github.io/<repo>/` as well as on a custom domain.

## Installing on a phone

- **Android (Chrome):** tap **Install app** at the bottom of the game, or use the browser menu, then **Install app**.
- **iPhone / iPad (Safari):** tap Share, then **Add to Home Screen**. The game's **Install app** button shows these steps.

After a new deploy, players see a small "A new version is ready" message with a **Refresh** button.

## Privacy

Nothing leaves the browser. On the first visit a consent layer asks whether progress may be saved. If the player agrees, the board, scores and settings are kept in `localStorage` under keys starting with `sleepy2048.`. If they decline, nothing is saved except the choice itself. **Privacy & storage** at the bottom of the page lets them change their mind or delete saved data. No cookies are used.

## Project structure

```
src/                     the website (copied to dist/ by the build)
  index.html             page markup, consent layer and dialogs
  manifest.webmanifest   PWA manifest
  sw.js                  service worker (offline cache, update flow)
  css/base.css           layout, colors, UI
  css/animations.css     all animations (tiles and characters)
  js/storage.js          consent-aware localStorage wrapper
  js/themes.js           characters: colors, names, SVG drawings per level
  js/engine.js           board logic, Nightmare adversary, Hint/Auto play solver
  js/audio.js            sound effects and sleepy music (Web Audio)
  js/game.js             game state, rendering, input, saving
  js/consent.js          consent banner and Privacy & storage dialog
  js/pwa.js              service worker registration, install button, update prompt
  assets/sounds/         real recordings (see CREDITS.md)
  assets/icons/          app icons
scripts/                 build, check and local server (Node, no dependencies)
.github/workflows/       GitHub Pages CI
```

## Credits

Made by [Moustafa Elgammal](https://github.com/Moustafa-Elgammal), built with Claude, the AI assistant from Anthropic. Sound sources and licenses are in [CREDITS.md](CREDITS.md).
