// Stickers and saving: earning stickers, the sticker book, the goal (the last level in TOPS) and its sticker, and what is (and isn't) saved.
import { browserTest, wait, until } from './lib.mjs';

// puts two tiles of value v side by side and slides them together (left)
const merge = (v) => `(async()=>{load([${v},${v},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(250)};
  return {stk:stk[theme],toast:document.getElementById('toast').className,tt:document.getElementById('tt').textContent,badge:document.getElementById('stk-badge').textContent}})()`;
const J = JSON.stringify;

await browserTest(async ({ ok, url, tab }) => {
  // ---- earning stickers, on a phone
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url);
    const s0 = await p.ev("({theme,pressed:document.querySelector('#pick button[aria-pressed=true]')?.dataset.t,firstPick:document.querySelector('#pick button').dataset.t,title:document.getElementById('hw').textContent,badge:document.getElementById('stk-badge').textContent,hidden:document.getElementById('stk-badge').hidden,stk:JSON.stringify(stk)})");
    ok('a new player starts with Numbers, the first in the picker', s0.theme === 'numbers' && s0.pressed === 'numbers' && s0.firstPick === 'numbers' && s0.title === 'Number', J(s0));
    ok('the first game gives the smallest sticker and the badge shows 1', !s0.hidden && s0.badge === '1' && s0.stk === '{"numbers":1}', J(s0));
    await p.ev("document.getElementById('cs-yes').click()");
    let r = await p.ev(merge(2));
    ok('making level 2 earns its sticker with a sticker message', r.stk === 3 && /stk/.test(r.toast) && r.tt === 'New sticker: 4!' && r.badge === '2', J(r));
    await p.ev(wait(2400)); r = await p.ev(merge(4));
    ok('making level 3 earns the next one', r.stk === 7 && r.tt === 'New sticker: 8!', J(r));
    await p.ev(wait(2400)); r = await p.ev(merge(4));
    ok('making level 3 again gives no new sticker', r.stk === 7 && !/show/.test(r.toast), J(r));
    r = await p.ev(`(async()=>{solving=true;load([8,8,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);solving=false;await ${wait(250)};return stk.numbers})()`);
    ok('Auto play earns no stickers', r === 7, r);
    r = await p.ev("(()=>{setTheme('fox');return stk.fox})()");
    ok('switching animals gives only its smallest sticker', r === 1, r);
    await p.ev(merge(2));
    ok('stickers are kept per animal', J(await p.ev('stk')) === '{"numbers":7,"fox":3}', J(await p.ev('stk')));
    ok('stickers are saved', await p.ev("JSON.stringify(Store.get('stickers'))") === '{"numbers":7,"fox":3}');

    await p.ev("document.getElementById('open-stickers').click()");
    const b = await p.ev(`({sum:document.getElementById('st-sum').textContent,first:document.querySelector('.st-row h3').textContent,rows:document.querySelectorAll('.st-row').length,
      got:document.querySelectorAll('.st.got').length,cells:document.querySelectorAll('.st').length,badge:document.getElementById('stk-badge').hidden,
      label:document.querySelector('.st-row .st').getAttribute('aria-label'),missing:document.querySelector('.st-row .st:not(.got)').getAttribute('aria-label'),
      n:animals().length,lv:LV,wide:document.getElementById('stickers').scrollWidth<=document.getElementById('stickers').clientWidth})`);
    ok('sticker book: count, current animal first, earned and missing stickers',
      b.sum === `You have 5 of ${b.n * b.lv} stickers. Make a new animal to get its sticker!` && b.first === `Foxes 2 of ${b.lv}` && b.rows === b.n && b.got === 5 && b.cells === b.n * b.lv &&
      b.label === 'Ember' && b.missing === 'Sticker 3, not found yet' && b.wide, J(b));
    ok('opening the book clears the badge', b.badge);
    await p.shot('stickers-book');
    await p.ev("document.getElementById('stickers-close').click()");

    await p.open(url);
    ok('stickers come back after a reload', J(await p.ev('stk')) === '{"numbers":7,"fox":3}', J(await p.ev('stk')));
    // the level below the goal (2048) earns its sticker but doesn't win; the goal (4096) wins. Both come from TOPS.
    const LV = await p.ev('LV'), G = await p.ev('TOPS[TOPS.length-1]'), below = 2 ** (LV - 2), goal = 2 ** (LV - 1);
    r = await p.ev(`(async()=>{load([${below},${below},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(700)};
      return {msg:msgShown(),won,tt:document.getElementById('tt').textContent,want:'New sticker: '+T.fox.names[LV-2]+' fox!',stk:stk.fox}})()`);
    ok('the level below the goal earns a sticker but does not win yet', !r.msg && !r.won && r.tt === r.want && r.stk === (3 | goal / 2), J(r));
    await p.ev(wait(2400));
    r = await p.ev(`(async()=>{load([${goal},${goal},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(700)};
      const t=document.querySelector('#inner .t[aria-label="${G.name} fox"] svg');
      return {ms:document.getElementById('ms').textContent,mt:document.getElementById('mt').textContent,cls:t&&t.getAttribute('class'),glow:t&&t.style.getPropertyValue('--glow'),stk:stk.fox}})()`);
    ok(`the goal (${G.name} fox, ${goal * 2}) wins, and its sticker is announced on the win screen`, r.mt === `${G.name} fox!` && r.ms === `You did it! Amazing! The ${G.name.toLowerCase()} sticker is in your book!` &&
      r.cls === 'bf bf-fox glow' && r.glow === G.glow && r.stk === (3 | goal / 2 | goal), J(r));
    // when a level is added the goal moves up: a game saved after winning at the old goal can win again at the new one
    await p.ev(`Store.set('game',{v:1,grid:[${goal},${below},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2],score:30000,moves:900,topLv:${LV - 1},won:true,nightmare:false,hist:[]})`); await p.open(url);
    ok('a game saved after winning at an older goal can win at the new one', await p.ev('moves===900&&!won'));
    await p.ev(`Store.set('game',{v:1,grid:[${goal * 2},0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2],score:50000,moves:1200,topLv:${LV},won:true,nightmare:false,hist:[]})`); await p.open(url);
    ok('a game saved after winning at the goal does not win again', await p.ev('moves===1200&&won'));
    await p.ev("(()=>{document.getElementById('open-privacy').click();document.getElementById('pv-delete').click();document.getElementById('pv-close').click()})()");
    ok('Delete saved data removes the stickers', J(await p.ev('stk')) === '{}' && await p.ev("JSON.stringify(Store.get('stickers'))") === '{}');
    ok('no page errors (stickers)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- consent: saving only with permission
  {
    // the browser profile is shared with the part above, so start this one as a first visit
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    ok('the first visit asks before saving', await until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false));
    await p.ev("document.getElementById('cs-no').click()");
    await p.ev(`(async()=>{load([2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);move(0);await ${wait(300)}})()`);
    ok('with No thanks, only the choice itself is stored', J(await p.ev('Object.keys(localStorage).sort()')) === '["sleepy2048.consent"]' && await p.ev('stk[theme]') === 3,
      J(await p.ev('Object.keys(localStorage)')));
    await p.open(url);
    ok('with No thanks, a reload starts fresh and does not ask again', await p.ev("document.getElementById('consent').hidden&&moves===0"));

    await p.ev("localStorage.clear()"); await p.open(url);
    await p.ev("document.getElementById('cs-yes').click()");
    const before = await p.ev(`(async()=>{load([2,2,4,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);move(0);await ${wait(300)};return JSON.stringify([flat(),score,moves])})()`);
    await p.open(url);
    ok('with Allow saving, a reload restores the board, score and moves', await p.ev('JSON.stringify([flat(),score,moves])') === before, before);

    await p.ev("localStorage.setItem('sleepy2048.consent',JSON.stringify({save:true,v:1,at:'2026-01-01'}))"); await p.open(url); await p.ev(wait(900));
    ok('players who agreed to an older privacy text are asked again', await p.ev("!document.getElementById('consent').hidden"));
    ok('no page errors (consent)', !p.errs.length, p.errs.join());
    p.close();
  }
});
