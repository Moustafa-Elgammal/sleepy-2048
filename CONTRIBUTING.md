# Contributing

Thank you for helping with Sleepy 2048! New animals, fixes and ideas are all welcome.

## Before you start

- Read the [developer guide](DEVELOPMENT.md), especially its rules: no frameworks or dependencies, nothing loaded from other sites, original art, free sounds, and kid-friendly.
- To add an animal, follow [Adding an animal](docs/adding-an-animal.md). It's usually one file.
- To add a language, follow [Adding a language](docs/adding-a-language.md). It's one file in `src/lang/`.
- To add a level, follow [Adding a level](docs/adding-a-level.md). It's one entry in `src/js/top-levels.js`.
- [Game mechanics](docs/game-mechanics.md) defines how the game works. If your change changes a rule, update it there too.
- For a bigger change, open an issue first, so we can agree on it before you put in the work.

## Making a change

1. Fork the repository and create a branch.
2. Make your change, matching the compact style of the code around it. Words the player sees go through the language files, never straight into the code (see [Adding a language](docs/adding-a-language.md#when-you-add-other-things)).
3. Run `npm run check` and `npm test`. Both must pass. If you changed the layout, the words or the fonts, also run `npm run test:linux` (it needs Docker). It runs the tests on Linux, like GitHub does, where the fonts are different.
4. Run `npm run dev` and try your change, using the checklist in [Test your changes](DEVELOPMENT.md#test-your-changes).
5. If your change shows on the page, run `npm run screenshots` (on a Mac if you can) to update the README pictures, and commit them.
6. Open a pull request. Say what you changed and why, and add a screenshot if it changes how the game looks.

GitHub checks, builds and tests every pull request automatically. Only changes merged into `main` are published to the live game.

## Art and sounds

- Draw everything yourself in code. Don't copy or imitate characters from films, games, toys or brands.
- Recordings must be CC0, public domain, or CC-BY. Put a `credit` in the animal file and a row in [CREDITS.md](CREDITS.md) with a link to the source.
- Keep Dream mode gentle. Nightmare mode can be spooky, but never gory.

## License

By contributing, you agree that your code and drawings are shared under the project's [MIT License](LICENSE). Recordings keep their own licenses, listed in CREDITS.md.
