// The sticker book's two pages, Dream and Nightmare: the page it opens on, counts and ribbons of its own for each, the switch
// (keyboard, focus, pressed state, never the game's mode), the spooky cards, the toast's card, words in every language and fit.
// Progress is set directly in stk (Dream) and stkN (Nightmare); earning and saving are tested elsewhere.
import { browserTest, sleep, wait } from './lib.mjs';

const J = JSON.stringify;
const open = "document.getElementById('open-stickers').click()", close = "document.getElementById('stickers-close').click()";
const page = (n) => `document.querySelector('#st-mode [data-m="${n ? 1 : 0}"]').click()`;
const HELPERS = `window.__c=(()=>{const lum=s=>{const [r,g,b]=s.match(/[\\d.]+/g).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  return (a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}})();0`;
// what the book shows now
const book = `(()=>{const $=id=>document.getElementById(id),on=[...document.querySelectorAll('#st-mode button')];
  return {pressed:on.map(b=>b.getAttribute('aria-pressed')).join(),words:on.map(b=>b.textContent.trim()).join(),sum:$('st-sum').textContent,night:$('st-book').classList.contains('night'),
    cells:document.querySelectorAll('.st').length,got:document.querySelectorAll('.st.got').length,cards:document.querySelectorAll('.st[data-c]').length,
    h3:document.querySelector('.st-row h3').textContent,done:[...document.querySelectorAll('.st-row')].filter(e=>e.querySelector('.done')).map(e=>e.querySelector('h3').firstChild.textContent.trim()).join(),
    named:[...document.querySelectorAll('.st')].every(e=>e.getAttribute('role')==='img'&&e.getAttribute('aria-label')&&e.querySelector('svg').getAttribute('aria-hidden')==='true')}})()`;

await browserTest(async ({ ok, url, tab }) => {
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev("document.getElementById('cs-no').click()"); await p.ev(HELPERS);
    const { LV, n } = await p.ev('({LV,n:animals().length})'), all = 2 ** LV - 1;
    // Dream: 3 bunnies and every fox. Nightmare: 2 bunnies, every bear and every cow
    await p.ev(`setTheme('bunny');stk={bunny:7,fox:${all}};stkN={bunny:5,bear:${all},cow:${all}}`);
    await p.ev(open); let b = await p.ev(book);
    ok('playing Dream, the book opens on the Dream page', b.pressed === 'true,false' && !b.night && b.words === 'Dream,Nightmare', J(b));
    ok('the Dream page has its own counts, ribbon and plain cards', b.sum === `You have ${3 + LV} of ${n * LV} stickers. Make a new animal to get its sticker! 1 of ${n} animals complete.` &&
      b.h3 === `Bunnies 3 of ${LV}` && b.got === 3 + LV && b.done === 'Foxes' && b.cards === 0 && b.cells === n * LV, J(b));

    const game = "JSON.stringify([nightmare,document.body.classList.contains('hard'),flat(),score,moves,document.querySelector('#mode .on').dataset.m])", g0 = await p.ev(game);
    await p.ev(page(true)); b = await p.ev(book);
    ok('the Nightmare page has its own counts, ribbons and cards', b.pressed === 'false,true' && b.night && b.cards === n * LV && b.cells === n * LV &&
      b.sum === `You have ${2 + 2 * LV} of ${n * LV} Nightmare stickers. Make a new animal in Nightmare mode to get its sticker! 2 of ${n} animals complete.` &&
      b.h3 === `Bunnies 2 of ${LV}` && b.got === 2 + 2 * LV && b.done === 'Bears,Cows', J(b));
    ok('turning the page changes neither the mode nor the game', await p.ev(game) === g0 && await p.ev(`JSON.stringify([stk.bunny,stkN.bunny])`) === '[7,5]', await p.ev(game));
    const names = await p.ev("[...document.querySelectorAll('.st-row:first-child .st')].slice(0,3).map(e=>e.getAttribute('aria-label')).join()");
    ok('stickers keep their names', b.named && names === 'Snowy,Sticker 2, not found yet,Peach', names);

    // the scenes load from the site, and there is one file per scene
    const scenes = await p.ev(`(async()=>{const u=[...new Set([...document.querySelectorAll('.st.got')].map(e=>getComputedStyle(e).backgroundImage.match(/url\\("(.+?)"\\)/)?.[1]))];
      const r=await Promise.all(u.map(async s=>{const i=new Image();i.src=s;try{await i.decode();return i.width>0}catch(e){return false}}));return {u,ok:r.every(Boolean)}})()`);
    ok('the cards share five scenes, and every one loads', scenes.u.length === 5 && scenes.ok, J(scenes));
    const looks = `JSON.stringify([...document.querySelectorAll('.st-row:first-child .st')].map(e=>{const c=getComputedStyle(e),s=getComputedStyle(e.querySelector('svg'));return [c.backgroundImage,c.backgroundColor,c.boxShadow,s.filter,s.opacity,s.scale]}))`;
    const inDream = await p.ev(looks); await p.shot('sticker-book-night-from-dream');
    await p.ev(`${close};setMode(true);${open}`); b = await p.ev(book);
    ok('playing Nightmare, the book opens on the Nightmare page', b.night && b.pressed === 'false,true', J(b));
    ok('the cards look the same opened from Dream or Nightmare', await p.ev(looks) === inDream);
    await p.shot('sticker-book-night');
    await p.ev(page(false)); b = await p.ev(book);
    ok('the Dream page opens from Nightmare too, and the game stays in Nightmare', !b.night && b.done === 'Foxes' && await p.ev("nightmare&&document.body.classList.contains('hard')"), J(b));
    await p.ev(`${close};${open}`);
    ok('opened again, the book is back on the page of the mode being played', (await p.ev(book)).night);
    await p.ev(`stkNew=3;stkBadge();${page(false)}`);
    ok('looking at the book clears the badge', await p.ev("document.getElementById('stk-badge').hidden&&stkNew===0"));
    const card7 = await p.ev(`(()=>{stkN.bunny=127;stickerBook(true);return getComputedStyle(document.querySelectorAll('.st-row:first-child .st')[6]).backgroundImage})()`);
    await p.ev(close);

    // the toast's card, in Nightmare only
    const tb = "getComputedStyle(document.getElementById('tbf'))";
    await p.ev('toast(7,true)'); await sleep(700); const same = await p.ev(`${tb}.backgroundImage`);
    await p.shot('sticker-book-toast');
    ok('in Nightmare the new sticker toast shows the same card as the book', same === card7 && /url/.test(same), same);
    await p.ev('toast(7)'); ok('a plain toast has no card', await p.ev(`${tb}.backgroundImage`) === 'none');
    await p.ev('setMode(false);toast(7,true)'); ok('the Dream sticker toast stays white', await p.ev(`${tb}.backgroundImage==='none'&&${tb}.backgroundColor==='rgb(255, 255, 255)'`));

    // words on the switch and under it, every animal, both modes and both pages (4.5:1)
    const low = await p.ev(`(()=>{const g=e=>getComputedStyle(e),out=[];for(const n of [false,true]){setMode(n);for(const id of animals()){setTheme(id);for(const q of [false,true]){stickerBook(q);
      const card=g(document.getElementById('stickers')).backgroundColor,sw=g(document.getElementById('st-mode')).backgroundColor;
      for(const b of document.querySelectorAll('#st-mode button')){const c=__c(g(b).color,b.classList.contains('on')?g(b).backgroundColor:sw);if(c<4.5)out.push([n,id,q,b.dataset.m,c])}
      for(const s of ['#st-sum','.st-row h3','.st-row small']){const c=__c(g(document.querySelector(s)).color,card);if(c<4.5)out.push([n,id,q,s,c])}}}}setMode(false);return out})()`);
    ok('words on the switch and in the book are easy to read (4.5:1)', !low.length, J(low));
    ok('no page errors (pages)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- keyboard: Tab reaches the switch, Enter and Space turn the page, focus and its ring stay
  {
    const p = await tab({ w: 1280, h: 800 }); await p.open(url); await p.ev("document.getElementById('cs-no')?.click()"); await p.ev(HELPERS);
    await p.ev("document.getElementById('open-stickers').focus()"); await p.key('Enter'); await sleep(100);
    const at = `(()=>{const e=document.activeElement,c=getComputedStyle(e);return {id:e.id||e.parentElement.id+e.dataset.m,pressed:e.getAttribute('aria-pressed'),ring:e.matches(':focus-visible')&&c.outlineStyle==='solid'&&parseFloat(c.outlineWidth)>=3,night:document.getElementById('st-book').classList.contains('night'),mode:nightmare,contrast:__c(c.outlineColor,getComputedStyle(document.getElementById('stickers')).backgroundColor)}})()`;
    const first = await p.ev(at); await p.key('Tab'); const d = await p.ev(at); await p.key('Tab'); const n = await p.ev(at);
    ok('Tab goes from Close to Dream, then Nightmare, with a ring', first.id === 'stickers-close' && d.id === 'st-mode0' && n.id === 'st-mode1' && [d, n].every((x) => x.ring && x.contrast >= 3), J([first, d, n]));
    await p.ev("document.getElementById('stickers').scrollTop=300");
    await p.key('Enter'); let s = await p.ev(at);
    ok('Enter turns to Nightmare and keeps the focus', s.id === 'st-mode1' && s.pressed === 'true' && s.night && s.ring && !s.mode, J(s));
    ok('the new page starts at its top', await p.ev("document.getElementById('stickers').scrollTop") === 0);
    await p.key('Tab', true); await p.key(' '); s = await p.ev(at);
    ok('Space turns back to Dream and keeps the focus', s.id === 'st-mode0' && s.pressed === 'true' && !s.night && s.ring, J(s));
    await p.send('Accessibility.enable');
    const nodes = (await p.send('Accessibility.getFullAXTree')).result.nodes.filter((x) => !x.ignored);
    ok('screen readers hear a named group with two toggle buttons', nodes.some((x) => x.role?.value === 'group' && x.name?.value === 'Sticker pages') &&
      ['Dream', 'Nightmare'].every((w) => nodes.some((x) => x.role?.value === 'button' && x.name?.value === w && x.properties?.some((q) => q.name === 'pressed'))));
    await p.key('Escape'); await sleep(100);
    ok('Escape closes the book and focus returns to the star', await p.ev("!document.getElementById('stickers').open&&document.activeElement.id==='open-stickers'"));
    ok('no page errors (keyboard)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- fit: both pages, four sizes, every language, in both modes; the switch and Close stay at the top while the book scrolls
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1280, 800]]) {
    const p = await tab({ w, h }); await p.open(url); await p.ev("document.getElementById('cs-no')?.click()");
    await p.ev("document.fonts.ready.then(()=>0)");
    for (const l of ['en', 'ar', 'fr', 'de']) {
      const bad = [];
      for (const mode of [false, true]) for (const night of [false, true]) {
        await p.ev(`setLanguage('${l}');setMode(${mode});for(const k of animals())stk[k]=stkN[k]=2**LV-1;${open};${page(night)}`); await p.ev(wait(60));
        const g = await p.ev(`(()=>{const $=id=>document.getElementById(id),d=$('stickers');d.scrollTop=1e5;const r=e=>e.getBoundingClientRect(),D=r(d),c=r($('stickers-close')),m=r($('st-mode')),t=r($('st-title')),bs=[...$('st-mode').querySelectorAll('button')],B=bs.map(r),rtl=document.documentElement.dir==='rtl';
          const inside=x=>x.left>=D.left&&x.right<=D.right&&x.top>=D.top&&x.bottom<=D.bottom,o={
            screen:D.top>=0&&D.bottom<=innerHeight&&D.left>=0&&D.right<=innerWidth,wide:d.scrollWidth<=d.clientWidth,scrolled:d.scrollTop>0,bar:[c,m,t,...B].every(inside),
            close:c.top-D.top<40&&(rtl?c.left-D.left:D.right-c.right)<40,row:Math.abs(B[0].top-B[1].top)<1&&m.top>=c.bottom,order:rtl?B[0].left>B[1].left:B[0].left<B[1].left,
            size:B.every(b=>b.height>=32&&b.width>=44),words:bs.every(b=>b.scrollWidth<=b.clientWidth),hit:bs.every((b,i)=>b.contains(document.elementFromPoint(B[i].x+B[i].width/2,B[i].y+B[i].height/2))),
            sticker:r(document.querySelector('.st')).width>=34,title:t.right<=c.left+1||t.left>=c.right-1};
          return Object.keys(o).filter(k=>!o[k])})()`);
        if (g.length) bad.push([mode ? 'Nightmare' : 'Dream', night ? 'night page' : 'dream page', ...g]);
        if (night && mode && l === 'ar') { await p.ev("document.getElementById('stickers').scrollTop=0"); await p.shot(`sticker-book-ar-${w}x${h}`); }
        await p.ev(close);
      }
      ok(`${w}x${h} ${l}: both pages fit, with Close and the switch at the top while it scrolls`, !bad.length, J(bad));
    }
    if (w === 390) {
      const s = await p.ev(`(()=>{setLanguage('ar');setMode(false);stkN={bear:3};${open};${page(true)};const o={sum:document.getElementById('st-sum').textContent,words:document.getElementById('st-mode').textContent.replace(/\\s/g,''),label:document.getElementById('st-mode').getAttribute('aria-label'),n:animals().length*LV};${close};return o})()`);
      ok('Arabic: the switch, its name and the Nightmare summary', s.sum.startsWith(`ملصقات الكابوس: 2 من ${s.n}.`) && s.words === 'حلمكابوس' && s.label === 'صفحات الملصقات', J(s));
    }
    ok(`${w}x${h}: no page errors`, !p.errs.length, p.errs.join());
    p.close();
  }
});
