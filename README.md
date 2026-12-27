# Sleepy 2048

A calm, kid-friendly sliding puzzle with animated animals, real animal sounds and sleepy music.

**[Play it now](https://elgx.me/sleepy-2048/)** in your browser. It's free, with no ads and no sign-up.

| | Dream | Nightmare |
| --- | --- | --- |
| **Numbers** | ![Dream mode with Numbers: colored number tiles from 2 up to a gold 2048, a blue 4096 and a lavender 8192](docs/screenshots/dream-numbers.png) | ![Nightmare mode with Numbers: number tiles with a gold 2048 and a blue 4096 on a dark board with ghosts, a bat, a full moon and glowing eyes](docs/screenshots/nightmare-numbers.png) |
| **Bunnies** | ![Dream mode with bunnies: colorful bunnies on a light green board, with the King bunny in a gold crown, the Diamond bunny in a diamond crown and the Moon bunny in a crown with a crescent moon](docs/screenshots/dream-bunny.png) | ![Nightmare mode with bunnies: the King and Diamond bunnies on a dark board with ghosts, a bat, a full moon and glowing eyes](docs/screenshots/nightmare-bunny.png) |

## How to play

Swipe the board, drag it with the mouse, or use the arrow keys to slide all the tiles. When two of the same meet, they join into a new, bigger one.

- **Every animal grows through 13 levels:** ten looks of its own (2 to 1024), then three that wear a crown: the **King** (2048), the **Diamond** (4096) and the **Moon** (8192).
- **Pick who is playing** for a goal that's just right: a little one plays to 256, a kid to 1024, a big kid to the King and a grown-up to the Moon. After a win, kids can take on the next goal with the same board.
- **Little ones, kids and big kids get cheered on**, with a "Well done!" for each new tile and an "Almost there!" just before their goal.

  <img src="docs/screenshots/who.png" width="640" alt="The Who's playing? window over the bunny board: four big buttons, Little one (ages about 3 to 5, goal Lilac bunny), Kid (about 6 to 9, goal Rainbow bunny, chosen), Big kid (10 and up, goal King bunny) and Grown-up (the full challenge, goal Moon bunny), each with its goal's picture">

- **The game is over** when no move is left. Undo takes moves back.

The full rules are in [Game mechanics](docs/game-mechanics.md).

## Features

### Characters

- **Ten to choose from:** plain numbers, butterflies, bunnies, elephants, bears, foxes, squirrels, turtles, cows or fish
- **New players start with plain numbers,** the first in the list. Pick an animal any time to play with it instead.
- **Thirteen looks each:** ten of its own, then the King, the Diamond and the Moon, all animated and drawn just for this game
- **Switch any time**, even in the middle of a game

### Sounds and music

- **Every character has its own sound:** tap a tile to hear it
- **Sleepy music** that is made live as you play, so it never repeats exactly
- **Separate buttons** for sound and music

### Two modes

- **Dream** is gentle and made for kids
- **Nightmare** is for grown-ups: the computer puts every new tile in the worst spot and every move goes the other way (up slides down, left slides right), with ghosts, bats, glowing eyes and spooky sounds
- **Each mode keeps its own game** and best score, so switching takes you back to where you left off

### Stickers

- **One sticker for every look:** 13 for each animal, King, Diamond and Moon included
- **Earn one** the first time you make that look with that animal. Auto play doesn't earn stickers.
- **A sticker book** shows every sticker you have, and dark shapes for the ones still to find. Nightmare has its own stickers, on spooky cards, on its own page of the book.
- **Collect a whole row:** find every sticker of an animal for a burst of stars, a happy tune and a ribbon in the book. A new level adds a sticker to find.

### A little help

- **Hint** shows a good move
- **Undo** takes a move back
- **Auto play** lets the game play itself
- **Bedtime:** a grown-up taps the moon and picks 10, 15 or 20 minutes. When the time is up, the music fades and the game says good night.

### Play anywhere

- **English, Arabic, French and German:** the game starts in your browser's language, and the globe button at the bottom switches it any time. Arabic reads right to left.

- **Fits any screen:** phones, tablets and computers, with no scrolling
- **Works offline** after the first visit
- **Installs like an app:** tap **Install app** at the bottom of the game
- **Easy updates:** the game tells you when a new version is ready

### Private by design

- **You decide** whether the game saves your progress, best score and settings
- **Everything stays on your device:** no tracking and no ads

## For developers

Want to run the game yourself or change it? See the [developer guide](DEVELOPMENT.md).

How does the game work, exactly? [Game mechanics](docs/game-mechanics.md) defines every rule: levels, the goal, stickers, modes and saving.

Want to add an animal? Each one is a single file. [Adding an animal](docs/adding-an-animal.md) shows you how, with a complete example.

Want to add a language? Each one is a single file in `src/lang/`. [Adding a language](docs/adding-a-language.md) shows you how.

Want to add a level? The top levels (King, Diamond...) are one list in `src/js/top-levels.js`, shared by every animal. [Adding a level](docs/adding-a-level.md) shows you how.

To suggest a change, see [Contributing](CONTRIBUTING.md).

## Credits

Made by [Moustafa Elgammal](https://github.com/Moustafa-Elgammal). Built with Claude, the AI assistant from Anthropic.

Made with love for my daughters, Karma and Karmen. The cute animals were their idea, and Dream mode is just for them: a soft and sleepy place to play before bedtime. ♥

Sound sources and licenses are in [CREDITS.md](CREDITS.md).

## License

The code and drawings are free to use under the [MIT License](LICENSE). The sound recordings keep their own licenses, listed in [CREDITS.md](CREDITS.md).
