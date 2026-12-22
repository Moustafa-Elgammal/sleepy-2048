// Asking about saving again (a new VERSION in storage.js) never erases progress: "Allow saving" brings the old data back,
// merged with this visit; "No thanks" deletes it; a first-time player is not changed.
import { browserTest, wait, until } from './lib.mjs';

const J = JSON.stringify;
const DREAM = [2, 4, 8, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2], NIGHT = [32, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 2];
// what a player saved under an older privacy text: stickers, both bests, a Dream and a Nightmare game and settings
const seed = (v, settings) => `(()=>{localStorage.clear();const S=(k,x)=>localStorage.setItem('sleepy2048.'+k,JSON.stringify(x));
  S('consent',{save:true,v:${v},at:'2026-01-01T00:00:00.000Z'});S('settings',${J(settings)});
  S('stickers',{numbers:3,bunny:15,fox:3});S('best',5000);S('best-nightmare',3000);
  S('game',{v:1,grid:${J(DREAM)},score:1200,moves:150,topLv:4,won:false,nightmare:false,hist:[]});
  S('game-nightmare',{v:1,grid:${J(NIGHT)},score:800,moves:90,topLv:6,won:false,nightmare:true,hist:[]})})()`;
const state = `({theme,nightmare,lang,soundOn,moves,score,best,grid:flat(),stk:JSON.stringify(stk),pick:document.querySelector('#pick .on')?.dataset.t,
  shownBest:document.getElementById('best').textContent,shownMoves:document.getElementById('moves').textContent,got:document.querySelectorAll('#evo .mini.got').length,topLv,
  saved:{stk:JSON.stringify(Store.get('stickers')),best:Store.get('best'),bestN:Store.get('best-nightmare'),game:Store.get('game')?.moves,gameN:Store.get('game-nightmare')?.moves,
  settings:Store.get('settings')}})`;
const other = `(()=>{document.querySelector('#mode button:not(.on)').click();return {nightmare,moves,score,best,grid:flat()}})()`;

await browserTest(async ({ ok, url, tab }) => {
  const p = await tab({ w: 390, h: 844 }); await p.open(url);
  const V = await p.ev('Store.version');
  // reloads with the older consent and waits for the banner
  const again = async (settings) => {
    await p.ev(seed(V - 1, settings)); await p.open(url);
    return until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false);
  };

  // (a) Allow without moving: everything comes back
  {
    ok('an older privacy text asks again', await again({ theme: 'bunny', sound: false, music: true, nightmare: true, lang: 'ar' }));
    const s0 = await p.ev(state);
    ok('while asking, the game starts fresh and the old data stays', s0.moves === 0 && s0.best === 0 && s0.stk === '{"numbers":1}' && s0.theme === 'numbers' &&
      await p.ev("JSON.parse(localStorage.getItem('sleepy2048.stickers')).bunny===15&&JSON.parse(localStorage.getItem('sleepy2048.game')).moves===150"), J(s0));
    await p.ev("document.getElementById('cs-yes').click()"); await p.ev(wait(300));
    const s = await p.ev(state);
    ok('Allow brings back the saved settings: animal, sound, mode, language', s.theme === 'bunny' && s.pick === 'bunny' && s.soundOn === false && s.nightmare === true && s.lang === 'ar' &&
      await p.ev("document.documentElement.dir==='rtl'&&document.body.classList.contains('hard')"), J(s));
    ok('Allow brings back the saved game of the saved mode, its best and the ladder', s.moves === 90 && s.score === 800 && s.best === 3000 && J(s.grid) === J(NIGHT) &&
      s.shownBest === '3000' && s.shownMoves === '90' && s.topLv === 6 && s.got === 6, J(s));
    ok('Allow brings back the stickers, with the ones from this visit', s.stk === '{"numbers":3,"bunny":15,"fox":3}' && s.saved.stk === s.stk, J(s));
    ok('the merged data is saved', s.saved.best === 5000 && s.saved.bestN === 3000 && s.saved.game === 150 && s.saved.gameN === 90 && s.saved.settings.theme === 'bunny', J(s.saved));
    const d = await p.ev(other);
    ok('the other mode\'s saved game comes back too', !d.nightmare && d.moves === 150 && d.score === 1200 && d.best === 5000 && J(d.grid) === J(DREAM), J(d));
    await p.open(url);
    ok('after a reload, it is all still there without asking', await p.ev("document.getElementById('consent').hidden&&moves===150&&stk.bunny===15&&theme==='bunny'"));
  }

  // (b) play first (a new sticker and a new best), then Allow
  {
    ok('asked again (b)', await again({ theme: 'bunny', sound: true, music: true, nightmare: true, lang: 'en' }));
    const before = await p.ev(`(async()=>{load([4,4,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);score=7000;best=7000;move(0);await ${wait(300)};
      return {grid:flat(),score,moves,stk:JSON.stringify(stk)}})()`);
    ok('playing earned a new sticker', before.stk === '{"numbers":5}' && before.moves === 1, J(before));
    await p.ev("document.getElementById('cs-yes').click()"); await p.ev(wait(300));
    const s = await p.ev(state);
    ok('old stickers plus the new one', s.stk === '{"numbers":7,"bunny":15,"fox":3}' && s.saved.stk === s.stk, J(s));
    ok('the game being played stays, in its mode, with the larger best', !s.nightmare && s.moves === 1 && s.score === before.score && J(s.grid) === J(before.grid) &&
      s.best === before.score && s.saved.best === before.score && s.saved.game === 1, J(s));
    ok('settings the player did not change come back', s.theme === 'bunny' && s.saved.settings.theme === 'bunny' && s.saved.settings.nightmare === false, J(s));
    ok('the other mode\'s saved game is kept', s.saved.gameN === 90 && s.saved.bestN === 3000, J(s.saved));
    const n = await p.ev(other);
    ok('switching to it brings it back', n.nightmare && n.moves === 90 && n.best === 3000 && J(n.grid) === J(NIGHT), J(n));
  }

  // the same from the Privacy & storage window, after changing the animal
  {
    ok('asked again (window)', await again({ theme: 'bunny', sound: true, music: true, nightmare: false, lang: 'en' }));
    await p.ev("(()=>{setTheme('fox');document.getElementById('open-privacy').click();const t=document.getElementById('pv-save');t.checked=true;t.dispatchEvent(new Event('change'));document.getElementById('pv-close').click()})()");
    await p.ev(wait(300));
    const s = await p.ev(state);
    ok('Allow in Privacy & storage brings back the game; an animal chosen in this visit stays', s.moves === 150 && s.best === 5000 && s.theme === 'fox' && s.stk === '{"numbers":3,"fox":3,"bunny":15}', J(s));
  }

  // (c) No thanks deletes the old data, as before
  {
    ok('asked again (c)', await again({ theme: 'bunny', sound: true, music: true, nightmare: true, lang: 'en' }));
    await p.ev("document.getElementById('cs-no').click()"); await p.ev(wait(300));
    ok('No thanks deletes the saved data and keeps the fresh game', J(await p.ev('Object.keys(localStorage)')) === '["sleepy2048.consent"]' &&
      await p.ev("moves===0&&best===0&&theme==='numbers'&&JSON.stringify(stk)==='{\"numbers\":1}'"), J(await p.ev('Object.keys(localStorage)')));
  }

  // (d) a first-time player: Allow saves this visit as it is
  {
    await p.ev('localStorage.clear()'); await p.open(url);
    ok('a first visit asks', await until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false));
    const before = await p.ev(`(async()=>{setTheme('cow');load([2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);move(0);await ${wait(300)};
      return JSON.stringify([flat(),score,moves,best,stk,theme,nightmare,lang])})()`);
    await p.ev("document.getElementById('cs-yes').click()"); await p.ev(wait(300));
    ok('Allow keeps everything as it was', await p.ev('JSON.stringify([flat(),score,moves,best,stk,theme,nightmare,lang])') === before, before);
    ok('and saves it', await p.ev("Store.get('game').moves===1&&Store.get('settings').theme==='cow'&&JSON.stringify(Store.get('stickers'))===JSON.stringify(stk)&&Store.get('best')===best&&Store.get('game-nightmare',null)===null"));
  }
  ok('no page errors (consent)', !p.errs.length, p.errs.join());
  p.close();
});
