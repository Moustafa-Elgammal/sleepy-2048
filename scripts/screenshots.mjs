// npm run screenshots: builds the game and takes the README pictures, for each character and mode, into docs/screenshots/.
// Each picture is a fixed scene (an animal, a board, scores), so running it again after a change gives the same picture with the new look.
// Run it on a Mac: the game's font (Comic Sans) is missing on Linux, and the pictures would look different.
// Uses headless Chrome through tests/lib.mjs, like npm test. No dependencies.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, serve, chrome, wait, until } from '../tests/lib.mjs';

const OUT = join(root, 'docs/screenshots');
const W = 1280, H = 800;

// file: the picture in docs/screenshots/; nightmare: the mode; theme: the character; grid: the board, row by row (0 = empty);
// score, best, moves: the numbers shown. There is one picture per character and mode: Numbers (what a new player starts with,
// FIRST in js/game.js) and Bunnies, in Dream and in Nightmare. Every board shows the top levels: the King (2048) and the Diamond (4096).
const DREAM = { score: 61204, best: 61204, moves: 1893, grid: [2, 4, 8, 16, 2048, 1024, 512, 32, 4096, 256, 128, 64, 2, 4, 2, 8] };
const NIGHT = { score: 52880, best: 64120, moves: 1712, grid: [0, 2, 4, 0, 2048, 8, 0, 16, 4096, 1024, 64, 0, 4, 32, 512, 0] };
const SCENES = [
  { file: 'dream-numbers.png', nightmare: false, theme: 'numbers', ...DREAM },
  { file: 'dream-bunny.png', nightmare: false, theme: 'bunny', ...DREAM },
  { file: 'nightmare-numbers.png', nightmare: true, theme: 'numbers', ...NIGHT },
  { file: 'nightmare-bunny.png', nightmare: true, theme: 'bunny', ...NIGHT },
];

execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });
mkdirSync(OUT, { recursive: true });
const srv = await serve(), br = await chrome();
try {
  for (const s of SCENES) {
    const p = await br.tab({ w: W, h: H });
    await p.open(srv.url);
    // no saving, so nothing from an earlier run shows up. The banner asks only on the first visit, a moment after the page loads.
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner', 5000).then(() => p.ev("document.getElementById('cs-no').click()"), () => {});
    // then the mode, the animal and the board
    await p.ev(`(()=>{setMode(${s.nightmare});setTheme('${s.theme}');stopSolve();load(${JSON.stringify(s.grid)});
      score=${s.score};best=${s.best};moves=${s.moves};topLv=Math.max(...flat().map(v=>lg(v)));hist=[{m:flat(),score,moves,topLv}];over=false;
      stkNew=0;stkBadge();document.getElementById('msg').classList.remove('show');document.getElementById('toast').classList.remove('show');
      document.activeElement.blur();ui()})()`);
    // let the tiles appear and the Nightmare decorations come in
    await p.ev(wait(1800));
    const r = await p.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, s.file), Buffer.from(r.result.data, 'base64'));
    if (p.errs.length) throw Error(`page errors in ${s.file}: ${p.errs.join()}`);
    console.log(`Saved docs/screenshots/${s.file} (${W}x${H})`);
    p.close();
  }
} finally { await br.close(); await srv.close(); }
