// Bedtime: a grown-up picks a time, the moon at the bottom shows the minutes left, and when they are up Auto play stops,
// the music fades, the game is saved and a calm Good night window shows. "5 more minutes" starts again, Good night and Escape
// turn the timer off. It counts real time, works in Nightmare and in Arabic, fits every screen, and stores nothing new.
import { browserTest, wait, until, NO_SW, NO_INSTALL_PROMPT } from './lib.mjs';

const J = JSON.stringify;
const ARABIC = NO_SW + ";Object.defineProperty(Navigator.prototype,'languages',{get:()=>['ar-EG','ar','en']});Object.defineProperty(Navigator.prototype,'language',{get:()=>'ar-EG'})";
const said = (p) => p.ev(`(async()=>{await ${wait(250)};return document.getElementById('say').textContent})()`);
// the moon button: what it shows, its name, and whether it is on
const MOON = "(()=>{const b=document.getElementById('open-bedtime');return {text:document.getElementById('bed-now').textContent,badge:document.getElementById('bed-n').textContent,label:b.getAttribute('aria-label'),on:b.classList.contains('on')}})()";
// the Bedtime window's buttons: their words and which one is pressed
const LIST = "[...document.querySelectorAll('#bed-list button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''))";
const GOODNIGHT = `({open:document.getElementById('goodnight').open,title:document.getElementById('gn-title').textContent,text:document.getElementById('gn-text').textContent,
  focus:document.activeElement.id,sleepy:document.body.classList.contains('sleepy'),solving,timer:bedEnd})`;
const keys = "Object.keys(localStorage).sort().join()";
const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390], [1280, 800]];

await browserTest(async ({ ok, url, tab }) => {
  // ---- choosing a time, the time left, and the end of it, with saving allowed
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev("document.getElementById('cs-yes').click()");
    await p.ev('(()=>{load([2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0]);over=false;move(0)})()'); await p.ev(wait(300));
    const before = await p.ev(keys);
    let r = await p.ev(MOON);
    ok('the moon button is named Bedtime and no timer runs', r.label === 'Bedtime' && !r.on && r.badge === '' && await p.ev('bedEnd') === 0, J(r));

    await p.ev("(()=>{const b=document.getElementById('open-bedtime');b.focus();b.click()})()");
    r = await p.ev(`({open:document.getElementById('bedtime').open,list:${LIST},small:Math.min(...[...document.querySelectorAll('#bed-list button')].map(b=>b.getBoundingClientRect().height))})`);
    ok('the Bedtime window offers Off, 10, 15 and 20 minutes, with Off chosen', r.open && J(r.list) === J(['Off*', '10 min', '15 min', '20 min']), J(r));
    ok('the times are big buttons (44px or more)', r.small >= 44, r.small);
    await p.ev("document.querySelector('#bed-list [data-b=\"15\"]').click()");
    r = await p.ev(`({open:document.getElementById('bedtime').open,focus:document.activeElement.id,moon:${MOON},left:bedLeft()})`);
    ok('choosing 15 minutes closes the window and the moon shows the time left', !r.open && r.focus === 'open-bedtime' && r.moon.text === '15 min' && r.moon.badge === '15' && r.moon.on, J(r));
    ok('the moon\'s name says it: "Bedtime in 15 minutes"', r.moon.label === 'Bedtime in 15 minutes' && r.left > 14.9 * 60000 && r.left <= 15 * 60000, J(r));
    ok('the choice is announced', await said(p) === 'Bedtime in 15 minutes');
    await p.ev("document.getElementById('open-bedtime').click()");
    r = await p.ev(`({list:${LIST},left:document.getElementById('bed-left').textContent})`);
    ok('opened again, 15 minutes is chosen and the time left is written', J(r.list) === J(['Off', '10 min', '15 min*', '20 min']) && r.left === 'Bedtime in 15 minutes', J(r));
    await p.key('Escape'); await p.ev(wait(100));
    ok('Escape closes the Bedtime window and the timer keeps going', await p.ev("!document.getElementById('bedtime').open&&bedEnd>0"));

    // real time: a tab in the background for 4 minutes shows 11 minutes left as soon as it comes back
    await p.ev("(()=>{const now=Date.now;window.__now=now;Date.now=()=>now()+4*60000;document.dispatchEvent(new Event('visibilitychange'))})()");
    r = await p.ev(MOON);
    ok('it counts real time: 4 minutes later it says 11 minutes', r.text === '11 min' && r.label === 'Bedtime in 11 minutes', J(r));
    await p.ev('Date.now=window.__now');

    // a short timer ends: Auto play stops, the music fades, the game is saved, and Good night shows
    await p.ev("musicOn=true;musicBtn();startMusic()"); await p.ev(wait(2700));
    await p.ev("document.getElementById('solve').click()"); await p.ev(wait(100));
    ok('(before) Auto play and the music are on', await p.ev("solving&&!!musicT&&MUS.out.gain.value>.4"));
    await p.ev('bedtime(400)');
    await until(() => p.ev("document.getElementById('goodnight').open"), 'the Good night window', 3000);
    const g0 = await p.ev('MUS.out.gain.value');
    r = await p.ev(GOODNIGHT);
    ok('when the time is up, the Good night window shows', r.open && r.title === 'Good night!' && r.sleepy, J(r));
    ok('it says the game is saved, because saving is allowed', r.text === 'Time to sleep. Your game is saved. Sweet dreams!', r.text);
    ok('focus is on Good night', r.focus === 'gn-ok', r.focus);
    ok('Auto play stopped and the timer is off', !r.solving && r.timer === 0 && await p.ev("document.getElementById('solve').textContent") === 'Auto play', J(r));
    ok('the game was saved the normal way', await p.ev("JSON.stringify(Store.get('game').grid)===JSON.stringify(flat())"));
    ok('Good night is announced', await said(p) === 'Good night! Time to sleep. Your game is saved. Sweet dreams!');
    await p.ev(wait(1200));
    r = await p.ev(`({musicOn,pressed:document.getElementById('mus').getAttribute('aria-pressed'),g:MUS.out.gain.value})`);
    ok('the music fades out slowly, and the Music button shows it is off', !r.musicOn && r.pressed === 'false' && r.g < g0 && r.g > 0.05, J({ g0, ...r }));
    const m = await p.ev('JSON.stringify(flat())'); await p.key('ArrowLeft'); await p.key('ArrowUp'); await p.ev(wait(200));
    ok('arrow keys don\'t move tiles while Good night is open', await p.ev('JSON.stringify(flat())') === m);
    await p.ev(wait(4200));
    r = await p.ev('({g:MUS.out.gain.value,musicT})');
    ok('after a few seconds the music has stopped', r.g < 0.01 && r.musicT === null, J(r));
    await p.tap(5, 5); await p.ev(wait(200));
    ok('a tap outside closes Good night, and it doesn\'t start the music again', await p.ev("!document.getElementById('goodnight').open&&!document.body.classList.contains('sleepy')&&!musicOn&&musicT===null"));

    // 5 more minutes
    await p.ev('bedtime(200)'); await until(() => p.ev("document.getElementById('goodnight').open"), 'Good night', 3000);
    await p.ev("document.getElementById('gn-more').click()");
    r = await p.ev(`({open:document.getElementById('goodnight').open,sleepy:document.body.classList.contains('sleepy'),moon:${MOON},left:bedLeft()})`);
    ok('"5 more minutes" closes the window and starts 5 minutes', !r.open && !r.sleepy && r.moon.text === '5 min' && r.moon.label === 'Bedtime in 5 minutes' && r.left > 4.9 * 60000, J(r));
    ok('the 5 minutes are announced', (await said(p)).endsWith('Bedtime in 5 minutes'));
    // and those 5 minutes end too, here after the tab comes back from the background
    await p.ev("(()=>{const now=window.__now;Date.now=()=>now()+6*60000;document.dispatchEvent(new Event('visibilitychange'))})()");
    ok('5 minutes later (the tab was in the background), Good night shows again', await p.ev("document.getElementById('goodnight').open"));
    await p.ev('Date.now=window.__now');

    // Good night closes and the timer is off
    await p.ev("document.getElementById('gn-ok').click()");
    r = await p.ev(`({open:document.getElementById('goodnight').open,sleepy:document.body.classList.contains('sleepy'),moon:${MOON},timer:bedEnd})`);
    ok('Good night closes the window and the timer is off', !r.open && !r.sleepy && r.timer === 0 && r.moon.label === 'Bedtime' && !r.moon.on, J(r));
    await p.ev("document.getElementById('open-bedtime').click()");
    r = await p.ev(`({list:${LIST},left:document.getElementById('bed-left').textContent})`);
    ok('the Bedtime window shows Off again', r.list[0] === 'Off*' && r.left === 'The bedtime timer is off.', J(r));
    await p.ev("document.querySelector('#bed-list [data-b=\"0\"]').click()");
    ok('choosing Off is announced', (await said(p)).endsWith('The bedtime timer is off.'));

    // Escape on Good night works like Good night
    await p.ev('bedtime(200)'); await until(() => p.ev("document.getElementById('goodnight').open"), 'Good night', 3000);
    await p.key('Escape'); await p.ev(wait(150));
    ok('Escape closes Good night and the timer is off', await p.ev("!document.getElementById('goodnight').open&&!document.body.classList.contains('sleepy')&&bedEnd===0"));

    // nothing new is stored: the same keys as before, and none of them is about bedtime
    await p.ev('bedtime(600000,10)'); await p.ev(wait(100));
    const after = await p.ev(keys);
    ok('nothing about bedtime is stored', after === before && !/bed/i.test(after) && !/bed/i.test(await p.ev("Object.values(localStorage).join()")), J({ before, after }));
    await p.open(url);
    ok('after a reload no timer runs (it is for this visit only)', await p.ev('bedEnd===0&&!document.getElementById("open-bedtime").classList.contains("on")'));
    await p.shot('bedtime-390x844');
    ok('no page errors', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- with saving off, Good night doesn't say the game is saved; Nightmare stays gentle
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev("document.getElementById('cs-no').click()");
    await p.ev("document.querySelector('#mode [data-m=\"1\"]').click()"); await p.ev(wait(300));
    await p.ev('bedtime(200)'); await until(() => p.ev("document.getElementById('goodnight').open"), 'Good night', 3000);
    const r = await p.ev(`(()=>{const g=${GOODNIGHT},v=id=>getComputedStyle(document.getElementById(id)).display;return {...g,spooky:v('spooky'),bats:v('bats')}})()`);
    ok('with saving off, Good night only says it is time to sleep', r.text === 'Time to sleep. Sweet dreams!', r.text);
    ok('in Nightmare the ghosts and bats go away behind Good night', r.spooky === 'none' && r.bats === 'none', J(r));
    await p.shot('bedtime-goodnight-nightmare-390x844');
    ok('with saving off, only the choice is stored', await p.ev(keys) === 'sleepy2048.consent', await p.ev(keys));
    await p.ev("document.getElementById('gn-ok').click()");
    ok('after Good night the Nightmare decorations come back', await p.ev("getComputedStyle(document.getElementById('spooky')).display") === 'block');
    ok('no page errors (saving off, Nightmare)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- Arabic: every word is translated, right to left
  {
    const p = await tab({ w: 390, h: 844, stub: ARABIC }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    await until(() => p.ev("!document.getElementById('consent').hidden"), 'the consent banner'); await p.ev("document.getElementById('cs-yes').click()"); await p.ev(wait(300));
    let r = await p.ev(`(()=>{document.getElementById('open-bedtime').click();return {dir:document.documentElement.dir,title:document.getElementById('bt-title').textContent,list:${LIST},left:document.getElementById('bed-left').textContent,moon:${MOON}}})()`);
    ok('Arabic: the Bedtime window is in Arabic, right to left', r.dir === 'rtl' && r.title === 'وقت النوم' && J(r.list) === J(['إيقاف*', '10 دقائق', '15 دقيقة', '20 دقيقة']) && r.left === 'مؤقّت النوم متوقف.' && r.moon.label === 'وقت النوم', J(r));
    await p.ev("document.querySelector('#bed-list [data-b=\"10\"]').click()");
    r = await p.ev(MOON);
    ok('Arabic: the moon says the time left', r.text === '10 دقائق' && r.label === 'وقت النوم بعد 10 دقائق', J(r));
    ok('Arabic: the choice is announced', await said(p) === 'وقت النوم بعد 10 دقائق');
    await p.ev('bedtime(200)'); await until(() => p.ev("document.getElementById('goodnight').open"), 'Good night', 3000);
    r = await p.ev(`({...${GOODNIGHT},ok:document.getElementById('gn-ok').textContent,more:document.getElementById('gn-more').textContent})`);
    ok('Arabic: Good night is in Arabic', r.title === 'ليلة سعيدة!' && r.text === 'حان وقت النوم. لعبتك محفوظة. أحلامًا سعيدة!' && r.ok === 'ليلة سعيدة' && r.more === '5 دقائق أخرى' && r.focus === 'gn-ok', J(r));
    ok('Arabic: Good night is announced', await said(p) === 'ليلة سعيدة! حان وقت النوم. لعبتك محفوظة. أحلامًا سعيدة!');
    await p.shot('bedtime-goodnight-ar-390x844');
    await p.ev("document.getElementById('gn-more').click()");
    ok('Arabic: 5 more minutes', (await p.ev(MOON)).label === 'وقت النوم بعد 5 دقائق');
    ok('no page errors (Arabic)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- the moon with a timer running fits every screen, in both languages and both modes: the board keeps its size,
  // and the links at the bottom stay on one row on phones
  for (const [w, h] of SIZES) {
    const p = await tab({ w, h, stub: NO_INSTALL_PROMPT + NO_SW }); await p.open(url);
    const geo = "(()=>{const f=[...document.querySelectorAll('footer button:not([hidden])')].map(b=>{const r=b.getBoundingClientRect();return Math.round((r.top+r.bottom)/8)}),m=document.getElementById('open-bedtime').getBoundingClientRect();return {board:Math.round(document.getElementById('board').getBoundingClientRect().width),rows:new Set(f).size,moon:Math.round(Math.min(m.width,m.height)),fit:document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth}})()";
    for (const l of ['en', 'ar']) for (const night of [false, true]) {
      await p.ev(`setLanguage('${l}');setMode(${night});bedtime(0)`); await p.ev(wait(250));
      const off = await p.ev(geo);
      await p.ev('bedtime(12*60000-500,15)'); await p.ev(wait(250));
      const on = await p.ev(geo), n = `${w}x${h} ${l}${night ? ' Nightmare' : ''}`;
      ok(`${n}: with the timer running the page fits and the board keeps its size`, on.fit && Math.abs(on.board - off.board) <= 1, J({ off, on }));
      if (w < 600) ok(`${n}: the links at the bottom stay on one row`, off.rows === 1 && on.rows === 1, J({ off, on }));
      ok(`${n}: the moon is big enough to tap (24px or more)`, on.moon >= 24, on.moon);
    }
    await p.shot(`bedtime-moon-${w}x${h}`);
    await p.ev('bedtime(0)');
    ok(`${w}x${h}: no page errors`, !p.errs.length, p.errs.join());
    p.close();
  }
});
