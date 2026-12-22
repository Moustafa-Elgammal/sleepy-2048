# Credits

Made by **Moustafa Elgammal** ([github.com/Moustafa-Elgammal](https://github.com/Moustafa-Elgammal)).

Made with love for my daughters, **Karma** and **Karmen**. The cute animals were their idea: every bunny, bear and butterfly in this game began with them. And **Dream** mode is just for them, a soft and sleepy place to play before bedtime. Sweet dreams, my loves! ♥

Built with **Claude**, the AI assistant from Anthropic. This is a generative AI driven game.

## Real recordings (in `src/assets/sounds/`)

All were trimmed, converted to mono MP3 and loudness-normalized. The owl, wolf, creak and crow play only in Nightmare mode.

The National Park Service (NPS) sound libraries state that their files are in the public domain and may be downloaded ([Yellowstone](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm), [NPS Sound Gallery](https://www.nps.gov/subjects/sound/gallery.htm)). They ask for credit to the National Park Service.

| File | Source | Author | License |
| --- | --- | --- | --- |
| `elephant.mp3` | [Elephant voice - trumpeting.ogg](https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg), Wikimedia Commons | தகவலுழவன் | CC0 |
| `bear.mp3` | [Bear Growls](https://opengameart.org/content/bear-growls), OpenGameArt (recording by the U.S. Fish & Wildlife Service) | AntumDeluge | CC0 |
| `bunny.mp3` | [Rabbit Eating](https://opengameart.org/content/rabbit-eating), OpenGameArt | Voltiment555 | CC0 |
| `fox.mp3` | [Red Fox](https://www.nps.gov/yell/learn/photosmultimedia/sounds-redfox.htm), Yellowstone National Park | NPS / Shan Burson | Public domain |
| `squirrel.mp3` | [Squirrel](https://www.nps.gov/subjects/sound/sounds-squirrel.htm), Yellowstone National Park | National Park Service | Public domain |
| `owl.mp3` | [Spotted Owl](https://www.nps.gov/subjects/sound/sounds-spotted-owl.htm), Yosemite National Park | National Park Service | Public domain |
| `wolf.mp3` | [Wolf](https://www.nps.gov/subjects/sound/sounds-wolf.htm), Denali National Park & Preserve | National Park Service | Public domain |
| `creak.mp3` | [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) (`door_01.ogg`), OpenGameArt | rubberduck | CC0 |
| `fish.mp3` | [Bubble Sound Effects](https://opengameart.org/content/bubble-sound-effects) (`bubbles-single2.wav`), OpenGameArt | BMacZero | CC0 |
| `crow.mp3` | [Crow caw](https://opengameart.org/content/crow-caw), OpenGameArt | zeroisnotnull | CC0 |

## Fonts (in `src/assets/fonts/`)

English uses the fonts already on the player's device (Comic Sans, or a rounded font where it's missing). Arabic letters come with the game, so they look the same on every device.

| File | Font | Author | License |
| --- | --- | --- | --- |
| `baloo-bhaijaan-2-arabic.woff2` | [Baloo Bhaijaan 2](https://github.com/EkType/Baloo2), from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/baloobhaijaan2) (only its Arabic letters, as WOFF2) | Ek Type (The Baloo 2 Project Authors) | [SIL Open Font License 1.1](src/assets/fonts/OFL.txt) |

## Made for this project

- All character drawings (butterflies, bunnies, elephants, bears, foxes, squirrels, turtles, cows, fish, numbers) are original SVG drawn in code (one file per animal in `src/animals/`).
- Butterfly, turtle, cow and number sounds, and most Nightmare effects, are synthesized live with the Web Audio API (`src/js/audio.js`).
- The sleepy music is an original generative lullaby, also synthesized live (`src/js/audio.js`).
- App icons (`src/assets/icons/`) are original.
