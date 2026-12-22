// npm run screenshots: builds the game and takes the README pictures, for each character and mode, into docs/screenshots/,
// plus the repo's social preview card (social-preview.png, shown when the repo link is shared; upload it in GitHub's Settings).
// Each picture is a fixed scene (an animal, a board, scores), so running it again after a change gives the same picture with the new look.
// The game brings its own fonts, so the layout is the same on every system. Letters are smoothed a little differently on each:
// the pictures in the repo come from a Mac, so make new ones there too if you can.
// Uses headless Chrome through tests/lib.mjs, like npm test. No dependencies.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, serve, chrome, wait, until } from '../tests/lib.mjs';

const OUT = join(root, 'docs/screenshots');
const W = 1280, H = 800;

// file: the picture in docs/screenshots/; nightmare: the mode; theme: the character; grid: the board, row by row (0 = empty);
// score, best, moves: the numbers shown. There is one picture per character and mode: Numbers (what a new player starts with,
// FIRST in js/game.js) and Bunnies, in Dream and in Nightmare. Every board shows the top levels: the King (2048), the Diamond (4096) and the Moon (8192).
// who: the "Who's playing?" window over the board, with that group chosen (who.png).
const DREAM = { score: 61204, best: 61204, moves: 1893, grid: [2, 4, 8, 16, 2048, 1024, 512, 32, 4096, 256, 128, 8192, 2, 4, 2, 8] };
const NIGHT = { score: 52880, best: 64120, moves: 1712, grid: [0, 2, 4, 0, 2048, 8, 0, 16, 4096, 1024, 8192, 0, 4, 32, 512, 0] };
const SCENES = [
  { file: 'dream-numbers.png', nightmare: false, theme: 'numbers', ...DREAM },
  { file: 'dream-bunny.png', nightmare: false, theme: 'bunny', ...DREAM },
  { file: 'nightmare-numbers.png', nightmare: true, theme: 'numbers', ...NIGHT },
  { file: 'nightmare-bunny.png', nightmare: true, theme: 'bunny', ...NIGHT },
  { file: 'who.png', nightmare: false, theme: 'bunny', ...DREAM, who: 'kid' },
];

// The social preview card: the title and the idea on the left, a board of mixed characters on the right, drawn by the game itself.
// Its text names the top levels from TOPS, so it follows a new level.
// Each tile is [character, level]; top levels (above 10) show the King, the Diamond and the Moon.
const CARD = { file: 'social-preview.png', w: 1280, h: 640, theme: 'bunny',
  tiles: [['numbers', 3], ['bunny', 6], ['fox', 11], ['butterfly', 8], ['numbers', 12], ['elephant', 5], ['bear', 13], ['turtle', 7], ['bunny', 12]] };
async function card() {
  const p = await br.tab({ w: CARD.w, h: CARD.h });
  await p.open(srv.url);
  await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner', 5000).then(() => p.ev("document.getElementById('cs-no').click()"), () => {});
  await p.ev(`(()=>{setMode(false);setTheme('${CARD.theme}');stopSolve();
    const tops=TOPS.map(t=>'the '+t.name).join(', ').replace(/, (?=[^,]*$)/,' and ');
    const tiles=${JSON.stringify(CARD.tiles)}.map(([a,lv])=>'<div class="sc-t" style="background:'+T[a].pal[lv-1][3]+'">'+bfT(a,lv)+'</div>').join('');
    const c=document.createElement('div');c.id='social';c.innerHTML=\`<style>
      #social{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;gap:56px;padding:0 72px;background:linear-gradient(135deg,var(--bg1),var(--bg2))}
      #social .sc-l{flex:1}
      #social h1{margin:0 0 18px;font-size:92px;line-height:1;color:var(--text)}#social h1 b{color:var(--acc)}
      #social .sc-a{margin:0 0 22px;font-size:34px;font-weight:bold;color:var(--text)}
      #social .sc-b{margin:0;font-size:26px;line-height:1.4;color:var(--mut)}
      #social .sc-g{display:grid;grid-template-columns:repeat(3,150px);gap:12px;padding:14px;border-radius:26px;background:var(--panel)}
      #social .sc-t{width:150px;height:150px;border-radius:18px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(43,58,85,.12)}
    </style><div class="sc-l"><h1><b>Sleepy</b> 2048</h1><p class="sc-a">A calm, kid-friendly sliding puzzle</p>
    <p class="sc-b">Match two of the same to grow a bigger one. Collect a sticker for every new look, up to \${tops}!</p></div>
    <div class="sc-g">\${tiles}</div>\`;document.body.appendChild(c);document.activeElement.blur()})()`);
  await p.ev(wait(1200));
  const r = await p.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, CARD.file), Buffer.from(r.result.data, 'base64'));
  if (p.errs.length) throw Error(`page errors in ${CARD.file}: ${p.errs.join()}`);
  console.log(`Saved docs/screenshots/${CARD.file} (${CARD.w}x${CARD.h})`);
  p.close();
}

execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });
mkdirSync(OUT, { recursive: true });
const srv = await serve(), br = await chrome();
try {
  for (const s of SCENES) {
    const p = await br.tab({ w: W, h: H, who: !!s.who });
    await p.open(srv.url);
    // a new player is asked who is playing: close it for now, so the banner can be answered (it opens again below for who.png)
    if (s.who) await p.ev("document.getElementById('who').close()");
    // no saving, so nothing from an earlier run shows up. The banner asks only on the first visit, a moment after the page loads.
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner', 5000).then(() => p.ev("document.getElementById('cs-no').click()"), () => {});
    // then the mode, the animal and the board
    await p.ev(`(()=>{setMode(${s.nightmare});setTheme('${s.theme}');stopSolve();load(${JSON.stringify(s.grid)});
      score=${s.score};best=${s.best};moves=${s.moves};topLv=Math.max(...flat().map(v=>lg(v)));hist=[{m:flat(),score,moves,topLv}];over=false;
      stkNew=0;stkBadge();document.getElementById('msg').classList.remove('show');document.getElementById('toast').classList.remove('show');
      document.activeElement.blur();ui()})()`);
    if (s.who) await p.ev(`(()=>{useWho('${s.who}');setTheme('${s.theme}');askWho();document.activeElement.blur()})()`);
    // let the tiles appear and the Nightmare decorations come in
    await p.ev(wait(1800));
    const r = await p.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, s.file), Buffer.from(r.result.data, 'base64'));
    if (p.errs.length) throw Error(`page errors in ${s.file}: ${p.errs.join()}`);
    console.log(`Saved docs/screenshots/${s.file} (${W}x${H})`);
    p.close();
  }
  await card();
} finally { await br.close(); await srv.close(); }
