// Layout: the game fits one screen with no page scrolling on phones, sideways phones and desktops, in both modes,
// with buttons big enough to tap. With more than 8 animals the phone picker is a row that swipes sideways, and adding
// one more animal keeps the board's size. Also: every animal's sound plays, and Credits lists the recordings in picker order.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { root, browserTest, serve, copyDist, wait } from './lib.mjs';

const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390], [1280, 800]];
// the smallest board we accept (px). On a Mac with Comic Sans the boards are 243, 336, 366, 374 and 602.
// Linux (and Android) have no Comic Sans and use wider fonts: the links at the bottom shrink a little to stay on one row (fitFoot),
// but other rows are taller, and the boards are smaller. A control row that wraps again costs about 50px, which these catch.
const MIN_BOARD = { '320x568': 200, '360x640': 270, '390x844': 340, '844x390': 330, '1280x800': 540 };
const J = JSON.stringify;

const GEO = `(()=>{const d=document.documentElement,r=e=>e.getBoundingClientRect(),p=document.getElementById('pick'),bs=[...p.querySelectorAll('button')],q=r(p),
  s=document.getElementById('open-stickers'),sq=r(s),rows=sel=>new Set([...document.querySelectorAll(sel)].map(e=>Math.round(r(e).top))).size,on=p.querySelector('.on'),o=on&&r(on);
  return{fit:d.scrollHeight<=innerHeight&&d.scrollWidth<=innerWidth,sh:d.scrollHeight,board:Math.round(r(document.getElementById('board')).width),
    setRows:rows('.bar-set>*'),pickRows:rows('#pick button'),pickScrolls:p.scrollWidth>p.clientWidth+1,n:bs.length,
    smallest:Math.round(Math.min(...[...bs,...document.querySelectorAll('.bar-main button,.bar-set button')].filter(b=>b.offsetParent).map(b=>Math.min(r(b).width,r(b).height)))),
    star:Math.round(Math.min(sq.width,sq.height)),starHit:document.elementFromPoint(sq.x+sq.width/2,sq.y+sq.height/2)?.closest('#open-stickers')===s,
    footer:Math.round(r(document.getElementById('open-credits')).bottom),chosenVisible:!!o&&o.left>=q.left-1&&o.right<=q.right+1&&o.width>20}})()`;
// switching modes animates for a moment: wait (up to 1.5 s) for the page to settle before measuring
const SETTLE = 'new Promise(r=>{const t=Date.now(),f=()=>document.documentElement.scrollHeight<=innerHeight||Date.now()-t>1500?r():requestAnimationFrame(f);f()})';

await browserTest(async ({ ok, url, tab }) => {
  const boards = {};
  for (const [w, h] of SIZES) {
    const p = await tab({ w, h }); await p.open(url); await p.ev("document.getElementById('cs-no').click()"); await p.ev(wait(300));
    for (const night of [false, true]) {
      await p.ev(`setMode(${night})`); await p.ev(SETTLE);
      const g = await p.ev(GEO), n = `${p.n}${night ? ' Nightmare' : ''}`;
      ok(`${n}: the page fits the screen (no scrolling)`, g.fit, J(g));
      ok(`${n}: the board is big (at least ${MIN_BOARD[p.n]}px)`, g.board >= MIN_BOARD[p.n], J(g));
      // WCAG asks for 24px; the Dream/Nightmare switch (36px tall) and the characters on a 320px phone (34px wide) are the smallest today
      ok(`${n}: every button is big enough to tap (32px or more, the star 38px)`, g.smallest >= 32 && g.star >= 38 && g.starHit, J(g));
      // on short screens the side panel may scroll inside itself: Credits must be reachable without scrolling the page
      const credits = await p.ev("(()=>{const c=document.getElementById('open-credits'),s=c.closest('.side');c.scrollIntoView({block:'nearest'});const b=c.getBoundingClientRect().bottom,page=document.documentElement.scrollTop;if(s)s.scrollTop=0;return {b:Math.round(b),page}})()");
      ok(`${n}: Credits, at the bottom, can be reached without scrolling the page`, credits.b <= h && credits.page === 0, J({ ...g, credits }));
      // with more than 8 animals the phone picker is a row that swipes sideways
      if (w < 600) ok(`${n}: Sound, Music and Stickers stay on one row, and so do the characters`, g.setRows === 1 && g.pickRows === 1 && g.pickScrolls === (g.n > 8), J(g));
      if (!night) boards[p.n] = g.board;
    }
    await p.ev('setMode(false)'); await p.shot(`layout-${p.n}`);
    if (w === 360) {
      // recordings from the animal files in picker order, then the Nightmare recordings, then the sounds made in the game
      const c = await p.ev(`(()=>{const own=[...animals().filter(k=>!T[k].sound).map(k=>T[k].many.toLowerCase()),'the sleepy music'].join(', ').replace(/, (?=[^,]*$)/,' and ');
        return {want:[...animals().filter(k=>T[k].sound).map(k=>T[k].title),'Owl and wolf','Creaky door','Crow',own[0].toUpperCase()+own.slice(1)].join('|'),
          got:[...document.querySelectorAll('#snd-credits li b')].map(b=>b.textContent.replace(/:$/,'')).join('|')}})()`);
      ok('Credits lists the recordings in picker order, then the sounds made in the game', c.got === c.want, J(c));
      const v = await p.ev("(async()=>{const out=[];for(const k of animals())for(let lv=1;lv<=LV;lv++){try{voice(k,lv)}catch(e){out.push(k+lv+': '+e.message)}}await new Promise(r=>setTimeout(r,1500));return out.join()})()");
      ok('every animal sound plays without errors', !v, v);
    }
    ok(`${p.n}: no page errors`, !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- one more animal: the cat from docs/adding-an-animal.md, added to a copy of the build
  const dir = copyDist('nine'), srv = await serve(dir);
  try {
    const cat = readFileSync(join(root, 'docs/adding-an-animal.md'), 'utf8').match(/```js\n(\/\* Cats\.[\s\S]*?)```/)[1];
    writeFileSync(join(dir, 'animals/cat.js'), cat);
    const list = JSON.parse(readFileSync(join(dir, 'animals/list.json'), 'utf8')); writeFileSync(join(dir, 'animals/list.json'), J([...list, 'cat.js']));
    for (const [w, h] of [[360, 640], [390, 844], [844, 390], [1280, 800]]) {
      const p = await tab({ w, h }); await p.open(srv.url); await p.ev("document.getElementById('cs-no').click()"); await p.ev(wait(300));
      const g = await p.ev(GEO), n = `${list.length + 1} animals ${p.n}`;
      ok(`${n}: every animal is in the picker`, g.n === list.length + 1, g.n);
      ok(`${n}: the page fits and the board is as big as without the cat`, g.fit && Math.abs(g.board - boards[p.n]) <= 1, `${g.board} vs ${boards[p.n]}`);
      ok(`${n}: buttons are still big enough to tap`, g.smallest >= 32, g.smallest);
      if (w < 600) ok(`${n}: the phone picker is one row that swipes sideways`, g.pickRows === 1 && g.pickScrolls, J(g));
      if (w === 360) {
        await p.ev("document.querySelector('#pick [data-t=cat]').click()"); await p.ev(wait(200));
        const c = await p.ev("JSON.stringify({theme,title:document.getElementById('hw').textContent,tile:document.querySelector('.t svg').className.baseVal,anim:getComputedStyle(document.querySelector('.t svg')).animationName,ladder:document.querySelectorAll('#evo .mini svg.bf-cat').length===LV})");
        ok(`${n}: choosing the cat changes the title, tiles, moves and ladder`, c === J({ theme: 'cat', title: 'Cat', tile: 'bf bf-cat', anim: 'wobble', ladder: true }), c);
        await p.open(srv.url, "document.readyState==='complete'&&!!document.querySelector('#pick button.on')");
        ok(`${n}: after reopening, the chosen cat is scrolled into view in the picker`, (await p.ev(GEO)).chosenVisible);
        await p.shot('layout-extra-animal-360x640');
      }
      ok(`${n}: no page errors`, !p.errs.length, p.errs.join());
      p.close();
    }
  } finally { await srv.close(); rmSync(dir, { recursive: true, force: true }); }
});
