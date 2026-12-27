# Game mechanics

How Sleepy 2048 works: the rules of play, the levels, who is playing and the goal, stickers, the two modes, the bedtime timer and saving, and where each one is set up in the code. For adding content, see [Adding an animal](adding-an-animal.md) and [Adding a level](adding-a-level.md).

## Characters

- The player picks a character: Numbers, first in the list, or one of the animals. A **new player starts with Numbers**. The game remembers the choice when saving is allowed.
- If the saved choice no longer exists, the game starts with Numbers too.
- The character changes the looks, names, sounds and page colors, never the rules.

## The board

- The board has 4 by 4 squares. A new game starts with two tiles.
- A move slides every tile as far as it goes in one direction: left, right, up or down. Arrow keys, WASD, swipes on the board and mouse drags on the board all move. A swipe or drag shorter than 24 pixels is a tap, not a move: tapping or clicking a tile plays its sound.
- Two tiles of the same level that meet join into one tile of the next level. A tile joins only once per move.
- A move that changes nothing doesn't count.
- After every move, one new tile appears on an empty square (see [Modes](#modes) for where and which).
- **Score** goes up by the value of every tile made by joining. **Moves** counts the moves. **Best** is the highest score, kept for each mode.
- **The game is over** when no move can change the board. The player can then press Play again, or Undo.

## Levels

A tile's **level** is the power of 2 it stands for: level 1 is the tile 2, level 2 is 4, level 10 is 1024. Every level has its own look, its own name and its own sticker.

There are two kinds of levels:

| Levels | Tiles | Whose look | Set up in |
| --- | --- | --- | --- |
| **Own levels**, 1 to 10 | 2 to 1024 | Each animal draws its own: its own names, colors and drawing | the animal's file in `src/animals/` |
| **Top levels**, 11 and up | 2048 and up | The same for every animal: one name and one set of colors, worn by each animal with a crown | `TOPS` in `src/js/top-levels.js` |

The top levels:

| Level | Tile | Name | Look |
| --- | --- | --- | --- |
| 11 | 2048 | King | a gold coat, a gold crown with a ruby, gold sparkles and glow |
| 12 | 4096 | Diamond | a diamond coat, a diamond crown, blue sparkles and glow |
| 13 | 8192 | Moon | a moonlight coat (cream to lavender), a crown with a golden crescent moon and little stars, lavender sparkles and glow |

A top level's name joins the animal's name: "King bear", "Diamond bear", "Moon bear". An animal may give a top level its own name: the butterfly's King is the "Golden butterfly". In Numbers, every level is named by its number.

The number of own levels is `OWN` and the number of all levels is `LV` (`OWN` plus the number of top levels). Both are in `src/js/top-levels.js`. The game, the checks and the tests read them from there.

## Who is playing and the goal

The goal depends on **who is playing**. There are four groups, listed in `WHO` in `src/js/top-levels.js`:

| Group | Ages | Goal |
| --- | --- | --- |
| Little one | about 3 to 5 | level 8, the 256 tile |
| Kid | about 6 to 9 | level 10, the 1024 tile (the animal's last own look) |
| Big kid | 10 and up | the King, 2048 |
| Grown-up | the full challenge | the last top level: the Moon, 8192 |

- **The question.** A new player is asked "Who's playing?" in a window with four big buttons. Each button shows its goal's picture in the chosen animal and names it ("Goal: Rainbow bunny"). Players who started before the question are asked once too. Escape or a tap outside closes it without a choice: the goal stays the grown-ups' and the question comes back on the next visit. With saving off, it asks on each visit.
- **Changing it.** How to play shows the same four buttons, and the choice can change any time. The game on the board stays. A goal the board has already passed counts as won, so no win screen pops up. A higher goal can be won.
- **Winning.** Making the goal **wins the game**. The win screen shows the goal's look and its name, like "Rainbow bunny!". The player can press Keep going to play on, or Play again.
- **The next goal.** When a little one, kid or big kid wins, the win screen asks "Ready for a bigger challenge?" and offers **Next goal**, like "Next goal: King bunny". It makes them the next group up and keeps the board, so they play on toward the new goal. Grown-ups already have the last goal, so they get Keep going only.
- **Cheering.** For little ones, kids and big kids, every "New" message starts with a cheer ("Well done!", "Great job!", "Super!", "Yay!" or "Wow!"). One level before their goal it says "Almost there! Next: Lilac bunny!" instead. Grown-ups get the plain messages.
- A game is won once. Tiles can keep joining past the goal. Past the last level, they wear its look and name.
- When a level is added on top, it becomes the grown-ups' goal. The other goals stay. A saved game that is marked as won but has no tile at the goal can win again.
- The text beside the board names the goal ("Can you reach the rainbow bunny?"), and so does How to play.
- **Stickers are the same for everyone:** a row is complete with every level up to the last top level, whatever the goal.

## Stickers

- Every animal has one sticker per level in each mode, so each animal has `LV` stickers in Dream and `LV` in Nightmare: 13 and 13.
- **Dream and Nightmare have their own stickers.** A sticker goes to the mode being played. Nightmare's show the same animals on spooky cards. Stickers earned before Nightmare had its own are in Dream.
- A sticker is earned the first time a join makes that level **while that animal is chosen**. The smallest sticker comes with starting a game or choosing an animal.
- **Auto play earns no stickers.** Hint and Undo don't change stickers, and Undo doesn't take one back.
- Stickers are kept for good, across games.
- A new sticker shows a "New sticker: Peachy butterfly!" message with a sticker sound. On a winning move, the goal's sticker is named on the win screen instead.
- The star button counts new stickers until the player opens the sticker book. The book has a **Dream** and a **Nightmare** page and opens on the mode being played. Turning the page doesn't change the game's mode. Each page lists the chosen animal first, then the others, with a dark shape for each sticker still to find.

### A complete row

- An animal's row is **complete** in a mode when it has every sticker of that mode, from level 1 to `LV`.
- The move that finds the last sticker **celebrates**: stars burst over the board, a card with a ribbon says "You collected every bunny sticker!" (for Numbers: "every number sticker"), and a happy tune plays. Screen readers hear it after the new sticker.
- When that move also makes the goal, the win screen says it instead, after the goal's sticker. A ribbon sits by the goal, and the stars burst over the win screen.
- It happens once. Making those levels again, or reloading the page, doesn't celebrate again. Auto play earns no stickers, so it never completes a row.
- In the sticker book, a complete row has a ribbon with "All found!" beside its name. The line at the top counts the complete animals: "2 of 10 animals complete."
- **A new level makes a complete row incomplete again**, until its sticker is found. Nothing extra is saved: it comes from the stickers.

## Messages, sounds and the ladder

- **A new biggest tile in this game** (level 2 and up) plays the animal's sound, a little lower for each bigger level. Any other join plays a soft pop. Every top level also plays a short fanfare.
- **Tapping a tile** plays its sound. Sound and Music have their own buttons.
- **"New: Rosie butterfly!"** shows when a game makes a new biggest tile from level 3 up that is not a new sticker.
- **The ladder** shows every look of the chosen animal, from the smallest to the goal. Looks up to the biggest tile in this game are lit. Wide screens show it beside the board, and tall phones below it. Short phone screens hide it to keep the board big.

## Help

- **Hint** points to a good move. It looks a few moves ahead, and it says the direction out loud for screen readers.
- **Undo** takes back a move, up to 50 in a row.
- **Auto play** makes a move every 0.5 seconds until it is stopped, or the game is over or won.
- **Switching animals** in the middle of a game keeps the board and draws it with the new animal.

## Modes

| | Dream | Nightmare |
| --- | --- | --- |
| First two tiles | 2s, on random squares | On random squares, sometimes a 4 |
| New tiles | Always the smallest (2), on a random empty square | The computer picks the square and the tile (2 or 4) that is worst for the player. The new tile gets a colored ring. |
| Controls | Normal | Reversed: up slides down, left slides right, for keys, WASD, swipes and mouse drags. Hint shows the key to press. Auto play moves normally. |
| Looks and sounds | Light colors, sleepy music | Night colors, ghosts, bats, glowing eyes, spooky sounds, lower animal voices and music in a minor key. Never gory. |

Each mode keeps **its own game, best score and stickers**. Switching modes puts the current game away and brings back the other one, or starts a new one.

## Bedtime

A grown-up can let a child play for a set time before sleep.

- The **moon** at the bottom of the page opens the **Bedtime** window. It offers **Off**, **10**, **15** and **20 minutes**. Choosing one starts the timer and closes the window.
- While the timer runs, the moon shows the minutes left: "12 min" beside it, or a small "12" on it on narrow phones. Screen readers hear "Bedtime in 12 minutes".
- The timer counts real time. It stays right when the game is in the background, and it checks again when the game comes back.
- **When the time is up:** Auto play stops, the music fades out slowly over 5 seconds and turns off, and the game is saved the normal way (only if saving is allowed). Then a calm **Good night!** window shows a moon and stars. The board dims behind it. In Nightmare the ghosts, bats and glowing eyes go away while it is open.
- The window says "Time to sleep. Your game is saved. Sweet dreams!" With saving off, it says "Time to sleep. Sweet dreams!"
- **Good night** closes the window, and the timer is off. Escape and a tap outside do the same. **5 more minutes** starts the timer again for 5 minutes.
- The timer is for this visit only. **Nothing about it is stored**: reloading the page turns it off.

The code is the bedtime part of `src/js/game.js` (`bedtime(ms)` starts it, `goodNight()` ends it) and `fadeMusic(sec)` in `src/js/audio.js`.

## Languages

The game speaks **English**, **Arabic**, **French** and **German**. It starts in the language the player chose last time (when saving is allowed). Otherwise it uses the first of the browser's languages that it has, or English. The globe button at the bottom of the page opens the **Language** window, which lists each language in its own words. A new choice changes every text at once, in the middle of a game too.

Arabic reads right to left: the page mirrors, and the panels swap sides. The board keeps its real directions: the left arrow still slides the tiles left, and Nightmare still reverses them.

The language never changes the rules. Each language is one file in `src/lang/`. The full guide: [Adding a language](adding-a-language.md).

## Saving

Nothing is saved until the player allows it. With saving allowed, the game keeps, in the browser's local storage:

- the settings: the chosen animal, who is playing, sound, music, mode and language
- each mode's game (the board, score, moves, the biggest tile, whether it is won, and the last 20 Undo steps) and best score
- each mode's stickers

With saving off, the only thing stored is the player's choice. Delete saved data in Privacy & storage removes everything, stickers too.

The bedtime timer is never stored, with saving on or off.

When the privacy text changes, the game asks again. Until the player answers, the game starts fresh, but their saved data is kept. "No thanks" deletes it. "Allow saving" brings it back and adds what they did in the meantime:

- Stickers: they keep every sticker of each mode, old and new.
- Best scores: each mode keeps the bigger one.
- Games: if they already made moves in a mode, that game stays. Otherwise the saved game of that mode comes back.
- Settings: what they changed in the meantime stays. The rest comes back as saved. If they are playing a game, they stay in its mode.

## Setting up animals and levels

**An animal** is one file in `src/animals/` that calls `addAnimal({...})`. It sets:

- its own 10 levels: 10 `names`, 10 color sets in `pal`, and a `draw(lv,colors,t)` function
- `top(t)`: the color set for each top level, picked from that level's colors, like `top:t=>[t.coat,t.blush,t.spark,t.tile]`
- its page colors, its sound and its moves

`draw` gets `t`, the top level's entry, for levels 11 and up, and `null` for its own levels. On a top level it draws the crown with `crown(dy,dx,t)` and the sparkles in `t.spark`. The full guide: [Adding an animal](adding-an-animal.md).

**The top levels** are the list `TOPS` in `src/js/top-levels.js`, from the smallest up. Each entry has a `name`, a set of colors (`coat`, `tile`, `pale`, `blush`, `mid`, `deep`, `spark`, `glow`, `solid`, `crown`), a crown jewel (`gem`, from `GEMS`), and the colors of the goal's name (`ink`, `night`). Color fades for the coats are in `TOP_GRAD`, in the same file. Adding an entry at the end adds a level and makes it the goal, for every animal at once. The full guide: [Adding a level](adding-a-level.md).

`npm run check` checks every animal and every top level: that each level draws and looks different, that names and colors are complete, and that every text is easy to read.
