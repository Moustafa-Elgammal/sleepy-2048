// Adding a level: one more entry in TOPS (js/top-levels.js) is all it takes. A made-up Star level is added to a copy of the build,
// and the game is played: every animal draws it, the ladder and sticker book grow, the texts name it, and it becomes the goal.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { browserTest, serve, copyDist, wait } from './lib.mjs';

const J = JSON.stringify;
const STAR = "{name:'Star',coat:'url(#ocean)',solid:'#e5dbff',tile:'#f3f0ff',pale:'#ffffff',blush:'#ffc0d6',mid:'#b197fc',deep:'#6741d9',spark:'#9775fa',glow:'#b197fc',crown:'#e5dbff',gem:'diamond',ink:'#5f3dc4',night:'#b197fc'},";

await browserTest(async ({ ok, tab }) => {
  const dir = copyDist('level'), file = join(dir, 'js/top-levels.js'), levels = readFileSync(file, 'utf8');
  const changed = levels.replace(/(const\s+TOPS\s*=\s*\[[\s\S]*?\n)\];/, `$1 ${STAR}\n];`);
  ok('the test can add a level to TOPS', changed !== levels);
  writeFileSync(file, changed);
  const srv = await serve(dir);
  try {
    const p = await tab({ w: 1280, h: 800 }); await p.open(srv.url); await p.ev("document.getElementById('cs-no').click()"); await p.ev(wait(300));
    const lv = await p.ev('({LV,real:OWN+TOPS.length,goal:TOPS[TOPS.length-1].name})');
    ok('one entry in TOPS adds a level, and it is the goal', lv.LV === lv.real && lv.goal === 'Star', J(lv));

    const looks = await p.ev(`(()=>{const out=[];for(const k of animals()){const svgs=[];for(let lv=1;lv<=LV;lv++){const s=bfT(k,lv);
        if(/undefined|NaN|null/.test(s))out.push(k+' '+lv+' has a missing value');svgs.push(s.replace(/^<svg[^>]*>/,''))}
      if(new Set(svgs).size!==LV)out.push(k+': two levels look the same');if(T[k].names.length!==LV)out.push(k+': '+T[k].names.length+' names')}return out})()`);
    ok('every animal draws the new level, different from the others', !looks.length, looks.join('; '));
    const bear = await p.ev(`(()=>{setTheme('bear');const s=bfT('bear',LV);return {name:T.bear.names[LV-1],butterfly:T.butterfly.names[LV-1],numbers:T.numbers.names[LV-1],
      win:T.bear.win,numWin:T.numbers.win,sub:document.getElementById('sub').innerHTML,help:document.getElementById('help-top').textContent,glow:/--glow:#b197fc/.test(s),ladder:document.querySelectorAll('#evo .mini').length}})()`);
    ok('the new level is named for every animal, and Numbers shows its number', bear.name === 'Star' && bear.butterfly === 'Star' && bear.numbers === String(2 ** lv.LV), J(bear));
    ok('the win heading and the text beside the board name the new goal', bear.win === 'Star bear!' && bear.numWin === `${2 ** lv.LV}!` && /<b class="goal"[^>]*>star bear<\/b>/.test(bear.sub), J(bear));
    ok('How to play names every top level and the new goal', bear.help === 'The biggest ones are King bear, Diamond bear and Star bear. Make the Star bear to win, then keep going if you like!', J(bear));
    const num = await p.ev("(()=>{setTheme('numbers');const h=document.getElementById('help-top').textContent;setTheme('bear');return h})()");
    ok('How to play in Numbers names the numbers', num === `The biggest ones are 2048, 4096 and ${2 ** lv.LV}. Make <b>${2 ** lv.LV}</b> to win, then keep going if you like!`.replace(/<\/?b>/g, ''), num);
    ok('the new level glows in its own color, and the ladder shows it', bear.glow && bear.ladder === lv.LV, J(bear));

    // the old goal is now a sticker on the way; the new one wins
    const old = 2 ** (lv.LV - 2), goal = 2 ** (lv.LV - 1);
    let r = await p.ev(`(async()=>{load([${old},${old},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(700)};
      return {msg:document.getElementById('msg').classList.contains('show'),tt:document.getElementById('tt').textContent,want:'New sticker: '+T.bear.names[LV-2]+' bear!'}})()`);
    ok('making the old goal no longer wins, and earns its sticker', !r.msg && r.tt === r.want, J(r));
    await p.ev(wait(2400));
    r = await p.ev(`(async()=>{load([${goal},${goal},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(700)};
      return {mt:document.getElementById('mt').textContent,ms:document.getElementById('ms').textContent,stk:stk.bear}})()`);
    ok('making the new goal wins with its sticker', r.mt === 'Star bear!' && r.ms === 'You did it! Amazing! The star sticker is in your book!' && (r.stk & goal) > 0, J(r));
    await p.shot('levels-star-bear');
    await p.ev("document.getElementById('cont').click();document.getElementById('open-stickers').click()");
    const b = await p.ev("({cells:document.querySelectorAll('.st-row:first-child .st').length,star:!!document.querySelector('.st-row:first-child .st.got[aria-label=\"Star\"]')})");
    ok('the sticker book has the new sticker', b.cells === lv.LV && b.star, J(b));
    await p.shot('levels-star-stickers');
    ok('no page errors (new level)', !p.errs.length, p.errs.join());
    p.close();
    // phones show the ladder in one row (on tall screens): one more look must still fit
    for (const [w, h] of [[360, 800], [390, 844]]) {
      const q = await tab({ w, h }); await q.open(srv.url); await q.ev("document.getElementById('cs-no').click()"); await q.ev(wait(300));
      const g = await q.ev("(()=>{const e=document.getElementById('evo'),r=e.getBoundingClientRect();return {shown:r.height>0,sw:e.scrollWidth,cw:e.clientWidth,right:Math.round(r.right),vw:innerWidth,doc:document.documentElement.scrollWidth}})()");
      ok(`${q.n}: the ladder with the new level fits on the phone`, g.shown && g.sw <= g.cw && g.right <= g.vw && g.doc <= g.vw, J(g));
      if (w === 360) await q.shot('levels-star-ladder-360x800');
      q.close();
    }
  } finally { await srv.close(); rmSync(dir, { recursive: true, force: true }); }
});
