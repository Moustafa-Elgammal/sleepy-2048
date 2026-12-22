// Accessibility: button colors are easy to read for every animal in both modes, the whole game works with a keyboard,
// and screen readers get names, roles and polite announcements (checked through Chrome's accessibility tree).
import { browserTest, until, wait, NO_SW, NO_INSTALL_PROMPT } from './lib.mjs';

const J = JSON.stringify;
// a fake service worker that always has a new version waiting, to show the update bar
const SW_UPDATE = NO_INSTALL_PROMPT + "Object.defineProperty(Navigator.prototype,'serviceWorker',{get:()=>({controller:{},register:()=>Promise.resolve({waiting:{postMessage(){}},installing:null,addEventListener(){},update:()=>Promise.resolve()}),addEventListener(){}})})";
// helpers added to the page: contrast between two computed colors, and a short name for the focused element
const HELPERS = `window.__c||(window.__c=(()=>{const lum=s=>{const [r,g,b]=s.match(/[\\d.]+/g).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const who=e=>!e||e===document.body?'BODY':(e.id||e.dataset.t&&('pick:'+e.dataset.t)||e.dataset.m&&('mode:'+e.dataset.m)||e.tagName+':'+e.textContent.trim().slice(0,12));
  const rgb=h=>'rgb('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')+')';
  return {cr,who,rgb}})())`;

await browserTest(async ({ ok, url, tab }) => {
  // ---- 1. contrast of the real buttons and text, every animal, both modes (4.5:1, the title 3:1)
  {
    const p = await tab({ w: 1280, h: 800, stub: NO_INSTALL_PROMPT + NO_SW }); await p.open(url); await p.ev("document.getElementById('cs-no').click()"); await p.ev(HELPERS);
    // a complete row's ribbon in the sticker book, and the celebration's card, are measured too
    const rows = await p.ev(`(()=>{const out=[],g=e=>getComputedStyle(e),b=document.getElementById('stk-badge');b.hidden=false;for(const k of animals())stk[k]=2**LV-1;stickerBook();
      document.getElementById('cheer').classList.add('txt');document.getElementById('ct').textContent='Hello';
      for(const n of [false,true]){setMode(n);for(const id of animals()){setTheme(id);soundOn=true;soundBtn();
        const done=document.querySelector('.st-row .done'),ct=document.getElementById('ct');
        const nb=document.getElementById('new'),hb=document.getElementById('hintb'),seg=document.querySelector('#mode button.on'),snd=document.getElementById('snd'),h1=document.querySelector('h1 span'),
          bg1=__c.rgb(g(document.body).getPropertyValue('--bg1').trim()),bg2=__c.rgb(g(document.body).getPropertyValue('--bg2').trim()),card=g(document.getElementById('help')).backgroundColor,
          mut=g(document.getElementById('open-help')).color,gold=document.querySelector('#sub b.gold'),pair=e=>__c.cr(g(e).color,g(e).backgroundColor),$=id=>document.getElementById(id);
        out.push({mode:n?'Nightmare':'Dream',id,'New game':pair(nb),Hint:pair(hb),'mode switch':pair(seg),Sound:pair(snd),badge:pair(b),'complete row':pair(done),'row card':__c.cr(g(ct).color,g(document.getElementById('cc')).backgroundColor),'bedtime minutes':pair($('bed-n')),
          'Good night':pair($('gn-ok')),'5 more minutes':pair($('gn-more')),'Good night words':__c.cr(g($('gn-text')).color,card),'bedtime time left':__c.cr(g($('bed-left')).color,card),
          'grey words':Math.min(__c.cr(mut,card),__c.cr(mut,bg1),__c.cr(mut,bg2)),title:Math.min(__c.cr(g(h1).color,bg1),__c.cr(g(h1).color,bg2)),
          gold:gold?Math.min(__c.cr(g(gold).color,card),__c.cr(g(gold).color,bg1),__c.cr(g(gold).color,bg2)):99})}}
      setMode(false);b.hidden=true;document.getElementById('cheer').classList.remove('txt');return out})()`);
    for (const r of rows) {
      const low = Object.entries(r).filter(([k, v]) => typeof v === 'number' && v < (k === 'title' ? 3 : 4.5)).map(([k, v]) => `${k} ${v.toFixed(2)}:1`);
      ok(`${r.mode} ${r.id}: buttons and words are easy to read`, !low.length, low.join(', '));
    }
    ok('no page errors (contrast)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- 2. keyboard: Tab order, focus rings, Enter/Space, Escape, focus coming back
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const p = await tab({ w, h, stub: NO_INSTALL_PROMPT + NO_SW }), n = `${w}x${h}`;
    await p.open(url); await p.ev('localStorage.clear()'); await p.open(url); await p.ev(HELPERS);
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev(wait(200));
    ok(`${n}: the consent banner is announced`, /Save your game/.test(await p.ev("document.getElementById('say').textContent")));
    await p.ev("document.getElementById('cs-no').focus()"); await p.key('Enter'); await p.ev(wait(350));
    ok(`${n}: No thanks by keyboard hides the banner and focuses the chosen character`, await p.ev("document.getElementById('consent').hidden&&document.activeElement===document.querySelector('#pick .on')"), await p.ev('__c.who(document.activeElement)'));

    await p.ev('document.activeElement.blur();window.getSelection().removeAllRanges()');
    const order = [], stops = [];
    for (let i = 0; i < 40; i++) {
      await p.key('Tab');
      const s = await p.ev(`(()=>{const e=document.activeElement,cs=getComputedStyle(e),r=e.getBoundingClientRect(),bg=__c.rgb(getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim());
        return {w:__c.who(e),ring:e.matches(':focus-visible')&&cs.outlineStyle==='solid'&&parseFloat(cs.outlineWidth)>=3,contrast:__c.cr(cs.outlineColor,bg),seen:r.width>0&&r.height>0}})()`);
      if (order.length && s.w === order[0]) break;
      order.push(s.w); stops.push(s);
    }
    const want = [...(await p.ev('animals()')).map((k) => 'pick:' + k), 'new', 'hintb', 'solve', 'mode:0', 'mode:1', 'snd', 'mus', 'open-stickers', 'open-help', 'open-bedtime', 'open-privacy', 'open-credits', 'open-langs'];
    const seen = order.filter((x) => x !== 'BODY' && x !== 'install'), i0 = seen.indexOf(want[0]);
    ok(`${n}: Tab goes through the page in order`, J([...seen.slice(i0), ...seen.slice(0, i0)]) === J(want), order.join(' > '));
    const noRing = stops.filter((s) => s.w !== 'BODY' && (!s.ring || !s.seen || s.contrast < 3));
    ok(`${n}: every stop shows a focus ring (3px, 3:1 against the page)`, !noRing.length, J(noRing));
    await p.ev("document.getElementById('open-help').focus()"); await p.key('Tab', true);
    ok(`${n}: Shift+Tab goes back`, await p.ev('document.activeElement.id') === 'open-stickers');

    await p.ev("document.querySelector('#pick [data-t=fox]').focus()"); await p.key('Enter');
    ok(`${n}: Enter on a character picks it`, await p.ev("theme==='fox'&&document.querySelector('#pick [data-t=fox]').getAttribute('aria-pressed')==='true'"));
    await p.ev("document.querySelector('#pick [data-t=bear]').focus()"); await p.key(' ');
    ok(`${n}: Space on a character picks it`, await p.ev("theme==='bear'"));
    const pressed = "document.getElementById('snd').getAttribute('aria-pressed')";
    await p.ev("document.getElementById('snd').focus()"); const s0 = await p.ev(pressed); await p.key(' '); const s1 = await p.ev(pressed); await p.key(' ');
    ok(`${n}: Space turns Sound off and on, and screen readers hear the state`, s0 === 'true' && s1 === 'false' && await p.ev(pressed) === 'true', s0 + s1);

    await p.ev("document.getElementById('install').hidden=false");
    for (const [btn, dlg] of [['open-help', 'help'], ['open-credits', 'credits'], ['open-stickers', 'stickers'], ['open-privacy', 'privacy'], ['install', 'install-dlg'], ['open-bedtime', 'bedtime']]) {
      await p.ev(`document.getElementById('${btn}').focus()`); await p.key('Enter'); await p.ev(wait(60));
      const opened = await p.ev(`document.getElementById('${dlg}').open&&document.getElementById('${dlg}').contains(document.activeElement)`);
      const before = await p.ev('JSON.stringify(flat())'); await p.key('ArrowLeft'); await p.key('ArrowUp'); const still = await p.ev('JSON.stringify(flat())') === before;
      await p.key('Escape'); await p.ev(wait(60)); const st = await p.ev(`({open:document.getElementById('${dlg}').open,focus:__c.who(document.activeElement)})`);
      ok(`${n}: ${dlg}: Enter opens it with focus inside, arrows don't move tiles, Escape closes it and focus returns`, opened && still && !st.open && st.focus === btn, J({ opened, still, ...st }));
    }
    await p.ev("document.getElementById('open-help').focus()"); await p.key('Enter'); await p.ev(wait(60)); await p.ev("document.getElementById('help-close').focus()"); await p.key('Enter'); await p.ev(wait(60));
    ok(`${n}: Got it closes How to play and focus returns`, await p.ev("!document.getElementById('help').open&&document.activeElement.id==='open-help'"));

    await p.ev("document.getElementById('open-stickers').focus()"); await p.key('Enter'); await p.ev(wait(80));
    const top = "document.getElementById('stickers').scrollTop";
    const can = await p.ev("(()=>{const d=document.getElementById('stickers');return d.scrollHeight>d.clientHeight})()");
    for (let i = 0; i < 4; i++) await p.key('ArrowDown');
    const down = await until(() => p.ev(top), 'the book to scroll', 3000).catch(() => 0);
    await p.key('PageDown'); const page = await p.ev(top); await p.key('ArrowUp'); const up = await p.ev(top);
    ok(`${n}: arrow and page keys scroll the sticker book`, !can || (down > 0 && page > down && up < page), J({ can, down, page, up }));
    await p.key('Escape');

    // Privacy & storage opened from the banner's More info: once the banner is gone, focus goes to the Privacy & storage button
    const fromBanner = "(()=>{const b=document.getElementById('consent');b.hidden=false;b.classList.add('show');document.getElementById('cs-more').focus()})()";
    await p.ev(fromBanner); await p.key('Enter'); await p.ev(wait(60));
    await p.ev("document.getElementById('pv-save').focus()"); await p.key(' '); await p.ev(wait(400)); await p.key('Escape');
    await until(() => p.ev("document.activeElement.id==='open-privacy'"), 'focus to come back', 3000).catch(() => {});
    const viaEscape = await p.ev('document.activeElement.id') === 'open-privacy';
    await p.ev(fromBanner); await p.key('Enter'); await p.ev(wait(60));
    await p.ev("document.getElementById('pv-save').focus()"); await p.key(' '); await p.ev(wait(400)); await p.ev("document.getElementById('pv-close').focus()"); await p.key('Enter');
    await until(() => p.ev("document.activeElement.id==='open-privacy'"), 'focus to come back', 3000).catch(() => {});
    ok(`${n}: Privacy & storage from More info: Escape and Done return focus to Privacy & storage`, viaEscape && await p.ev('document.activeElement.id') === 'open-privacy', await p.ev('__c.who(document.activeElement)'));

    await p.ev("(()=>{load([2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,4]);over=false;document.getElementById('msg').classList.remove('show');document.getElementById('new').focus()})()");
    await p.key('ArrowRight'); await p.ev(wait(200));
    ok(`${n}: arrow keys move tiles when no window is open`, await p.ev('flat()[3]===2&&moves>=1'), await p.ev('JSON.stringify(flat())'));

    await p.ev('setMode(true)'); await p.ev("document.getElementById('undo').focus()"); await p.key('Tab');
    const ring = await p.ev(`(()=>{const e=document.activeElement,cs=getComputedStyle(e);return {ring:e.matches(':focus-visible')&&cs.outlineStyle==='solid',a:__c.cr(cs.outlineColor,'rgb(18,10,28)'),b:__c.cr(cs.outlineColor,'rgb(43,13,34)')}})()`);
    ok(`${n}: in Nightmare the focus ring shows against the night page`, ring.ring && ring.a >= 3 && ring.b >= 3, J(ring));
    await p.shot(`a11y-focus-nightmare-${n}`); await p.ev('setMode(false)');
    ok(`${n}: no page errors (keyboard)`, !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- 3. screen readers: names and roles in the accessibility tree, and what is announced
  {
    const p = await tab({ w: 390, h: 844 });
    await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    // wait for the banner's own announcement to be read before making new ones (close ones are read together)
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev(wait(300)); await p.ev("document.getElementById('cs-yes').click()");
    await p.send('Accessibility.enable');
    const tree = async () => (await p.send('Accessibility.getFullAXTree')).result.nodes.filter((x) => !x.ignored);
    const role = (x) => x.role?.value, name = (x) => x.name?.value ?? '', props = (x) => Object.fromEntries((x?.properties || []).map((q) => [q.name, q.value.value]));
    const nodes = await tree(), find = (r, nm) => nodes.find((x) => role(x) === r && name(x) === nm);
    const buttons = nodes.filter((x) => role(x) === 'button');
    ok('every button has a name', buttons.every((x) => name(x).trim()), `${buttons.filter((x) => !name(x).trim()).length} without a name`);
    ok('Sound and Music are named toggle buttons', props(find('button', 'Sound')).pressed === 'true' && !!find('button', 'Music'));
    ok('the star button says how many stickers are new', !!find('button', 'Stickers, 1 new'), buttons.map(name).filter((x) => /Sticker/.test(x)).join());
    ok('the board is a named region', !!find('region', 'Game board. Use arrow keys, swipe, or drag with the mouse.'));
    const imgs = nodes.filter((x) => role(x) === 'image');
    // a new player starts with Numbers, so the tiles are named by their numbers
    const tiles = await p.ev("[...document.querySelectorAll('#inner .t')].map(e=>e.getAttribute('aria-label'))");
    ok('tiles are named images', tiles.length === 2 && tiles.every((t) => /^\d+$/.test(t) && imgs.some((x) => name(x) === t)), J({ tiles, imgs: imgs.map(name) }));
    ok('there is a polite live region for announcements', nodes.some((x) => role(x) === 'status' && props(x).live === 'polite'));
    ok('moves are not announced', !nodes.some((x) => props(x).live && /^\d+$/.test(name(x))) && await p.ev("!document.getElementById('moves').hasAttribute('aria-live')"));
    ok('characters are named and say which one is chosen', ['Butterflies', 'Bunnies', 'Numbers'].every((nm) => find('button', nm)) && props(find('button', 'Numbers')).pressed === 'true' && props(find('button', 'Butterflies')).pressed === 'false');
    ok('Dream and Nightmare say which one is on', props(find('button', 'Dream')).pressed === 'true' && props(find('button', 'Nightmare')).pressed === 'false');
    const unnamed = nodes.filter((x) => ['image', 'graphics-document', 'graphics-object', 'graphics-symbol', 'img', 'svg', 'SvgRoot'].includes(role(x)) && !name(x).trim());
    ok('drawings without a name are hidden from screen readers', !unnamed.length, unnamed.map(role).join());
    ok('the ladder names each look and says which are not made yet', imgs.filter((x) => /not made yet/.test(name(x))).length === await p.ev('LV-1'));

    const said = () => p.ev(`(async()=>{await ${wait(250)};return document.getElementById('say').textContent})()`);
    await p.ev('(()=>{load([2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,4]);over=false;move(0)})()');
    let s = await said(); ok('a new sticker is announced', s === 'New sticker: 4!', s);
    ok('the star button counts the new stickers', (await tree()).some((x) => role(x) === 'button' && name(x) === 'Stickers, 2 new'));
    await p.ev("document.getElementById('open-stickers').click()");
    ok('missing stickers say which one they are', (await tree()).some((x) => role(x) === 'image' && /^Sticker \d+, not found yet$/.test(name(x))));
    await p.ev("document.getElementById('stickers-close').click()");
    ok('after opening the book the star button has no count', await p.ev("document.getElementById('open-stickers').getAttribute('aria-label')") === 'Stickers');
    await p.ev("document.getElementById('hintb').click()"); s = await said();
    ok('a hint is announced in words', /^Hint: go (left|right|up|down)$/.test(s), s);
    await p.ev('(()=>{load([4,2,4,2, 2,4,2,4, 4,2,4,2, 16,8,32,0]);over=false;move(1)})()'); await p.ev(wait(300)); s = await said();
    ok('game over is announced and focus goes to Play again', /No more moves! Great try!/.test(s) && await p.ev('document.activeElement.id') === 'again', s);
    await p.ev("(()=>{const v=2**(LV-1);load([v,v,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;document.getElementById('msg').classList.remove('show');move(0)})()"); await p.ev(wait(600)); s = await said();
    ok('a win is announced and focus goes to Keep going', s.startsWith(await p.ev('T[theme].win') + ' You did it!') && await p.ev('document.activeElement.id') === 'cont', s);
    ok('the pop-up message and hint arrow are hidden from screen readers (say() speaks for them)', await p.ev("document.getElementById('toast').getAttribute('aria-hidden')==='true'&&document.getElementById('hint').getAttribute('aria-hidden')==='true'"));
    ok('no page errors (screen readers)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- 4. the update bar is announced
  {
    const p = await tab({ w: 390, h: 844, stub: SW_UPDATE }); await p.open(url);
    await until(() => p.ev("!document.getElementById('update').hidden"), 'the update bar', 5000).catch(() => {}); await p.ev(wait(250));
    ok('the update bar shows and is announced', await p.ev("!document.getElementById('update').hidden&&document.getElementById('say').textContent.includes('A new version is ready')"), await p.ev("document.getElementById('say').textContent"));
    ok('no page errors (update bar)', !p.errs.length, p.errs.join());
    p.close();
  }
});
