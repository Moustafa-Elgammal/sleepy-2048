// Who's playing: the first-visit window, each group's goal (WHO in top-levels.js), the win at that goal and the offer of the next one,
// "Well done!" and "Almost there!" toasts, How to play, saving, players from before the question, Arabic and French, and phone sizes.
import { browserTest, wait } from './lib.mjs';

const J = JSON.stringify;
// puts two tiles of value v side by side and slides them together (left), then waits for the toast or the win screen
const slide = (v) => `load([${v},${v},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(500)};`;
const state = `({who,goal:goalLv,won,open:document.getElementById('who').open,msg:document.getElementById('msg').classList.contains('show'),
  mt:document.getElementById('mt').textContent,ms:document.getElementById('ms').textContent,next:document.getElementById('next-who'),
  nextText:document.getElementById('next-who').textContent,nextShown:document.getElementById('next-who').style.display!=='none',
  focus:document.activeElement?.id,tt:document.getElementById('tt').textContent,sub:document.getElementById('sub').textContent,
  said:document.getElementById('say').textContent,saved:Store.get('settings',{}).who})`;
const get = (p) => p.ev(`(()=>{const s=${state};delete s.next;return s})()`);

await browserTest(async ({ ok, url, tab }) => {
  // ---- a new player
  {
    const p = await tab({ w: 390, h: 844, who: true }); await p.open(url);
    const w = await p.ev(`({open:document.getElementById('who').open,n:document.querySelectorAll('#who-list button').length,
      names:[...document.querySelectorAll('#who-list button')].map(b=>[...b.querySelectorAll('b,small')].map(e=>e.textContent).join(' ')),pressed:document.querySelector('#who-list [aria-pressed=true]')?.dataset.w,
      pics:document.querySelectorAll('#who-list .who-pic svg').length,hidden:[...document.querySelectorAll('.who-pic')].every(e=>e.getAttribute('aria-hidden')==='true'),
      inView:[...document.querySelectorAll('#who-list button')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.height>=48}),
      focus:document.activeElement?.closest('#who-list')!==null,goal:goalLv,lv:LV,levels:WHO.map(x=>x.lv)})`);
    ok('a new player is asked who is playing, with four big buttons and their goals', w.open && w.n === 4 && w.pics === 4 && w.hidden && w.inView && w.focus
      && J(w.names) === J(['Little one About 3 to 5 Goal: 256', 'Kid About 6 to 9 Goal: 1024', 'Big kid 10 and up Goal: 2048', `Grown-up The full challenge Goal: ${2 ** w.lv}`]), J(w));
    ok('until they pick, the goal is the grown-ups\' (the last level)', w.goal === w.lv && w.pressed === 'grown', J(w));
    await p.ev("document.getElementById('cs-yes').click()");
    await p.ev(`(async()=>{document.querySelector('#who-list [data-w=little]').click();await ${wait(300)}})()`);
    let s = await get(p);
    ok('picking Little one closes the window, sets the goal to 256 and says so', !s.open && s.who === 'little' && s.goal === 8 && s.said === 'Little one. Goal: 256' && s.saved === 'little', J(s));
    ok('the text beside the board asks for the new goal', /Can you make 256\?$/.test(s.sub), s.sub);

    await p.ev(`(async()=>{${slide(16)}})()`); s = await get(p);
    ok('little ones hear "Well done!" (or another cheer) with each new tile', /^(Well done!|Great job!|Super!|Yay!|Wow!) New sticker: 32!$/.test(s.tt), s.tt);
    await p.ev(`(async()=>{await ${wait(1800)};${slide(64)}})()`); s = await get(p);
    ok('one level before the goal: "Almost there!"', s.tt === 'Almost there! Next: 256!' && !s.msg, J(s));
    await p.ev(`(async()=>{await ${wait(2400)};${slide(128)}})()`); s = await get(p);
    ok('making 256 wins for a little one', s.msg && s.won && s.mt === '256!' && s.ms.startsWith('You did it! Amazing!'), J(s));
    ok('the win offers the next goal, and Play again and Keep going stay', s.nextShown && s.nextText === 'Next goal: 1024' && s.ms.endsWith('Ready for a bigger challenge?') && s.focus === 'next-who', J(s));
    await p.ev(`(async()=>{document.getElementById('next-who').click();await ${wait(300)}})()`); s = await get(p);
    ok('Next goal makes them a Kid and keeps the same board, with 1024 still to win', s.who === 'kid' && s.goal === 10 && !s.won && !s.msg && s.saved === 'kid'
      && await p.ev('flat()[0]') === 256 && s.said === 'Kid. Goal: 1024', J(s));
    await p.ev(`(async()=>{load([512,512,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(500)}})()`); s = await get(p);
    ok('a kid wins at 1024 and is offered the King next', s.msg && s.mt === '1024!' && s.nextText === 'Next goal: 2048', J(s));
    await p.ev("document.getElementById('next-who').click()"); s = await get(p);
    ok('then they are a Big kid', s.who === 'big' && s.goal === 11, J(s));
    await p.ev(`(async()=>{load([1024,1024,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(500)};document.getElementById('next-who').click()})()`);
    await p.ev(`(async()=>{const l=LV;load([2**(l-1),2**(l-1),0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;move(0);await ${wait(500)}})()`); s = await get(p);
    ok('a grown-up wins at the last level, with no next goal (Keep going instead)', s.who === 'grown' && s.msg && !s.nextShown && s.focus === 'cont', J(s));
    await p.ev("document.getElementById('cont').click()");
    await p.ev(`(async()=>{await ${wait(2400)};${slide(8)}})()`); s = await get(p);
    ok('grown-ups get the plain toasts, as before', s.tt === 'New sticker: 16!', s.tt);

    // How to play: the same buttons, and changing the goal keeps the game
    await p.ev("(()=>{load([128,64,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;document.getElementById('open-help').click()})()");
    const h = await p.ev(`({n:document.querySelectorAll('#who-help button').length,pressed:document.querySelector('#who-help [aria-pressed=true]')?.dataset.w,title:document.getElementById('hp-who').textContent})`);
    ok('How to play shows who is playing, with the grown-up pressed', h.n === 4 && h.pressed === 'grown' && h.title === "Who's playing?", J(h));
    await p.ev("document.querySelector('#who-help [data-w=kid]').click()"); s = await get(p);
    ok('changing it in How to play keeps the window open and the board, and moves the pressed button', s.who === 'kid' && s.goal === 10 && await p.ev("document.getElementById('help').open&&document.querySelector('#who-help [aria-pressed=true]').dataset.w==='kid'&&flat()[0]===128"), J(s));
    ok('How to play names the new goal', await p.ev("document.getElementById('help-sub').textContent").then((t) => /Can you make 1024\?$/.test(t)));
    ok('How to play says to make the new goal to win', await p.ev("document.getElementById('help-top').textContent").then((t) => /Make 1024 to win/.test(t)), await p.ev("document.getElementById('help-top').textContent"));
    await p.ev("document.querySelector('#who-help [data-w=little]').click()"); s = await get(p);
    ok('a goal the board has already passed counts as won: no surprise win screen', s.who === 'little' && s.won && !s.msg, J(s));
    await p.ev("document.getElementById('help-close').click()");

    // saved: not asked again
    await p.open(url); s = await get(p);
    ok('after a reload the choice is kept and not asked again', !s.open && s.who === 'little' && s.goal === 8, J(s));
    ok('no page errors (new player)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- a player from before the question, a dismissed window, and saving off
  {
    const p = await tab({ w: 390, h: 844, who: true });
    await p.open(url);
    // saved settings from before the question: no who
    await p.ev("(()=>{document.getElementById('who').close();Store.setConsent(true);Store.set('settings',{theme:'bear',sound:true,music:true,nightmare:false,lang:'en'})})()");
    await p.open(url);
    let s = await get(p);
    ok('a returning player with no answer saved is asked once', s.open && await p.ev('theme') === 'bear', J(s));
    await p.key('Escape'); s = await get(p);
    ok('Escape closes it, and the goal stays the grown-ups\'', !s.open && s.who === '' && s.goal === await p.ev('LV'), J(s));
    await p.open(url); s = await get(p);
    ok('a dismissed window comes back on the next visit', s.open, J(s));
    await p.ev("document.querySelector('#who-list [data-w=big]').click()");
    await p.open(url); s = await get(p);
    ok('then it is saved with the other settings', !s.open && s.who === 'big' && await p.ev("Store.get('settings').theme") === 'bear', J(s));
    await p.ev("(()=>{Store.setConsent(false)})()");
    await p.open(url); s = await get(p);
    ok('with saving off, nothing is kept, so it asks on each visit', s.open && s.who === '', J(s));
    ok('no page errors (returning player)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- Arabic and French, and the window on small screens
  for (const [lang, title, little, goal, next] of [['ar', 'من يلعب؟', 'طفل صغير', 'الهدف: 256', 'الهدف التالي: 1024'], ['fr', 'Qui joue\u00a0?', 'Tout-petit', 'Objectif\u00a0: 256', 'Objectif suivant\u00a0: 1024']]) {
    const p = await tab({ w: 390, h: 844, who: true }); await p.open(url);
    await p.ev(`setLanguage('${lang}')`);
    await p.ev("(()=>{document.getElementById('who').close();askWho()})()");
    const w = await p.ev(`({title:document.getElementById('who-title').textContent,b:[...document.querySelector('#who-list button').querySelectorAll('b,small')].map(e=>e.textContent).join(' ')})`);
    ok(`${lang}: the window and its buttons are translated`, w.title === title && w.b.startsWith(little) && w.b.endsWith(goal), J(w));
    await p.ev("document.querySelector('#who-list [data-w=little]').click()");
    await p.ev(`(async()=>{${slide(128)}})()`);
    const s = await get(p);
    ok(`${lang}: the win offers the next goal`, s.msg && s.nextText === next, J(s));
    ok(`no page errors (${lang})`, !p.errs.length, p.errs.join());
    p.close();
  }
  // the win screen with Next goal fits the board on a small phone, even with a long German heading
  for (const lang of ['en', 'ar', 'de', 'fr']) {
    const p = await tab({ w: 320, h: 568 }); await p.open(url);
    if (lang !== 'en') await p.ev(`setLanguage('${lang}')`);
    const r = await p.ev(`(async()=>{useWho('kid');setTheme('turtle');load([512,512,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(900)};
      const m=document.getElementById('msg'),h=document.getElementById('mt');
      return {shown:m.classList.contains('show'),fits:m.scrollHeight<=m.clientHeight,wide:h.scrollWidth<=m.clientWidth,next:document.getElementById('next-who').getBoundingClientRect().height,mt:h.textContent}})()`);
    ok(`320x568 ${lang}: the win screen and Next goal fit the board`, r.shown && r.fits && r.wide && r.next >= 32, J(r));
    p.close();
  }
  for (const [w, h] of [[320, 568], [844, 390], [1280, 800]]) for (const lang of ['en', 'ar']) {
    const p = await tab({ w, h, who: true }); await p.open(url);
    if (lang !== 'en') await p.ev(`setLanguage('${lang}')`);
    await p.ev("(()=>{document.getElementById('who').close();askWho()})()");
    const r = await p.ev(`(()=>{const d=document.getElementById('who'),bs=[...d.querySelectorAll('#who-list button')];
      return {fits:d.scrollWidth<=d.clientWidth,reach:bs.every(b=>{b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),
        tall:bs.every(b=>b.getBoundingClientRect().height>=48),page:document.documentElement.scrollWidth<=innerWidth}})()`);
    ok(`${w}x${h} ${lang}: the window fits, with every button big and reachable`, r.fits && r.reach && r.tall && r.page, J(r));
    await p.shot(`who-${w}x${h}-${lang}`);
    p.close();
  }
});
