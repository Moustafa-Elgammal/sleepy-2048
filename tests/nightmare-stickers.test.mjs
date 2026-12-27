// Nightmare's own stickers: the same animals, levels and rules as Dream's, but earned and saved separately (stk and stkN in game.js,
// 'stickers' and 'stickers-nightmare' in storage): level 1 per mode, a complete row per mode, the words, Auto play, reloads,
// a player from before them, the consent merge, deleting, saving off, and the words fitting a small phone.
import { browserTest, wait, until } from './lib.mjs';

const J = JSON.stringify;
// statements for an async function: two tiles of value v slide together (left, straight through move(), so Nightmare doesn't reverse it)
const slide = (v, ms = 250) => `load([${v},${v},0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2]);over=false;won=false;move(0);await ${wait(ms)};`;
const both = "JSON.stringify([stk,stkN])", saved = "JSON.stringify([Store.get('stickers',null),Store.get('stickers-nightmare',null)])";
const mode = (n) => `document.querySelector('#mode button[data-m="${n ? 1 : 0}"]').click();`;
const txt = (id) => `document.getElementById('${id}').textContent`, shown = (id) => `document.getElementById('${id}').classList.contains('show')`;
const click = (id) => `document.getElementById('${id}').click();`;
const banner = (p) => until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false);
const fresh = async (p, url) => { await p.ev('localStorage.clear()'); await p.open(url); };

await browserTest(async ({ ok, url, tab }) => {
  const p = await tab({ w: 390, h: 844 }); await p.open(url);
  const LV = await p.ev('LV'), all = 2 ** LV - 1, goal = 2 ** (LV - 1);

  // ---- separate earning, and level 1 for the right mode
  {
    await fresh(p, url); await p.ev(click('cs-yes'));
    ok('a new player has a Dream sticker and none in Nightmare', await p.ev(both) === '[{"numbers":1},{}]', await p.ev(both));
    await p.ev(`(async()=>{${slide(2)}${slide(4)}})()`);
    ok('playing in Dream earns only Dream stickers', await p.ev(both) === '[{"numbers":7},{}]', await p.ev(both));
    await p.ev(mode(true));
    ok('switching to Nightmare gives its own smallest sticker', await p.ev(both) === '[{"numbers":7},{"numbers":1}]', await p.ev(both));
    ok('the badge counts the new ones of both modes', await p.ev('stkNew') === 4 && await p.ev(txt('stk-badge')) === '4', await p.ev('stkNew'));
    let r = await p.ev(`(async()=>{${slide(2)}return {tt:${txt('tt')},cls:document.getElementById('toast').className,both:${both}}})()`);
    ok('a level already found in Dream is new in Nightmare, and the toast says Nightmare', r.tt === 'New Nightmare sticker: 4!' && /stk/.test(r.cls) && r.both === '[{"numbers":7},{"numbers":3}]', J(r));
    await p.ev("setTheme('fox')");
    ok('choosing an animal in Nightmare gives its smallest sticker there only', await p.ev(both) === '[{"numbers":7},{"numbers":3,"fox":1}]', await p.ev(both));
    await p.ev(mode(false));
    ok('switching back brings the Dream game and its smallest sticker of this animal', await p.ev(both) === '[{"numbers":7,"fox":1},{"numbers":3,"fox":1}]', await p.ev(both));
    r = await p.ev(`(async()=>{await ${wait(2300)};${slide(2)}return ${txt('tt')}})()`);
    ok('the Dream toast keeps its words', r === 'New sticker: ' + await p.ev('T.fox.look(2)') + '!', r);
    ok('stkOf, full and stkCount read the current mode, or the one asked for', J(await p.ev('[stkOf()===stk,stkOf(true)===stkN,stkCount("fox"),stkCount("fox",true),stkCount("numbers",false)]')) === '[true,true,2,1,3]');
    ok('both are saved, each under its own key', await p.ev(saved) === await p.ev(both), await p.ev(saved));
    await p.ev(mode(true)); const b = await p.ev(both); await p.open(url);
    ok('a reload brings both back, in Nightmare, with nothing new', await p.ev('nightmare') && await p.ev(both) === b && await p.ev('stkNew') === 0, await p.ev(both));
    r = await p.ev(`(async()=>{solving=true;${slide(8)}solving=false;return ${both}})()`);
    ok('Auto play earns nothing in Nightmare', r === b, r);
    await p.ev("(()=>{document.getElementById('open-privacy').click();document.getElementById('pv-delete').click();document.getElementById('pv-close').click()})()");
    ok('Delete saved data removes the stickers of both modes', await p.ev(both) === '[{},{}]' && await p.ev(saved) === '[{},{}]', await p.ev(both));
    ok('Store.clear removes both keys', await p.ev("(()=>{Store.clear();return !Object.keys(localStorage).some(k=>/stickers/.test(k))})()"));
  }

  // ---- a complete row celebrates once in each mode, with its own words
  {
    await fresh(p, url); await p.ev(click('cs-yes'));
    const cheer = `({show:${shown('cheer')},ct:${txt('ct')}})`;
    let r = await p.ev(`(async()=>{setTheme('fox');stk.fox=${all & ~16};${slide(16)}return ${cheer}})()`);
    ok('Dream: the row is complete, with the usual words', r.show && r.ct === 'You collected every fox sticker!', J(r));
    r = await p.ev(`(async()=>{await ${wait(3700)};${mode(true)}const f=[full('fox'),full('fox',false)];stkN.fox=${all & ~16};${slide(16)}return {f,...${cheer},stkN:stkN.fox}})()`);
    ok('the same row is not complete in Nightmare until its own last sticker, and then celebrates too', J(r.f) === '[false,true]' && r.show && r.stkN === all && r.ct === 'You collected every fox Nightmare sticker!', J(r));
    r = await p.ev(`(()=>{setLanguage('de');const o=[${shown('cheer')},${txt('ct')}];setLanguage('en');return o})()`);
    ok('a language change rewrites the open card', r[0] && r[1] === 'Du hast alle Albtraum-Sticker der Füchse gesammelt!', J(r));
    r = await p.ev(`(()=>{${mode(false)}setLanguage('fr');const o=${txt('ct')};setLanguage('en');${mode(true)}return o})()`);
    ok('and it keeps naming the mode the row was completed in', r === 'Tu as trouvé tous les autocollants Cauchemar des renards\u00a0!', r);
    r = await p.ev(`(async()=>{await ${wait(3700)};${slide(16)}return ${cheer}})()`);
    ok('making the level again celebrates no more', !r.show, J(r));
    // level 1 as the last sticker: choosing the animal completes the row in this mode
    r = await p.ev(`(()=>{stkN.bear=${all & ~1};setTheme('bear');return {...${cheer},dream:stk.bear|0}})()`);
    ok('the smallest sticker can complete a Nightmare row', r.show && r.ct === 'You collected every bear Nightmare sticker!' && !r.dream, J(r));
    r = await p.ev(`(async()=>{await ${wait(3700)};setTheme('cow');stkN.cow=${all & ~16};solving=true;${slide(16)}solving=false;return {...${cheer},cow:stkN.cow}})()`);
    ok('Auto play completes no Nightmare row', !r.show && r.cow === (all & ~16), J(r));

    // the win screen
    r = await p.ev(`(async()=>{setTheme('numbers');stkN.numbers=${all - goal};${slide(goal, 700)}
      const o={ms:${txt('ms')},stk:stk.numbers,stkN:stkN.numbers};for(const l of ['fr','de','ar']){setLanguage(l);o[l]=${txt('ms')}}setLanguage('en');o.back=${txt('ms')};return o})()`);
    ok('the win screen names the Nightmare sticker and the Nightmare row', r.ms === `You did it! Amazing! The ${goal * 2} Nightmare sticker is in your book! You collected every number Nightmare sticker!` && r.stkN === all && r.stk === 1, J(r));
    ok('a language change rewrites the win screen, still about Nightmare', r.back === r.ms
      && r.fr === `Tu as réussi\u00a0! Génial\u00a0! L'autocollant Cauchemar «\u00a0${goal * 2}\u00a0» est dans ton album\u00a0! Tu as trouvé tous les autocollants Cauchemar des nombres\u00a0!`
      && r.de === `Geschafft! Super! Der Albtraum-Sticker „${goal * 2}“ klebt jetzt in deinem Album! Du hast alle Albtraum-Sticker der Zahlen gesammelt!`
      && r.ar === `لقد فعلتها! رائع! ملصق ${goal * 2} من الكابوس صار في كتابك! جمعت كل ملصقات الأرقام في الكابوس!`, J(r));
    await p.ev(click('cont'));
  }

  // ---- a player from before Nightmare had stickers: everything stays in Dream, Nightmare starts empty, nothing is asked again
  const S = (k, x) => `localStorage.setItem('sleepy2048.${k}',${J(J(x))});`;
  const night = { v: 1, grid: [32, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 2], score: 800, moves: 90, topLv: 6, won: false, nightmare: true, hist: [] };
  const seed = (v, sets, more = '') => `(()=>{localStorage.clear();${S('consent', { save: true, v, at: '2026-01-01T00:00:00.000Z' })}${S('settings', sets)}${S('stickers', { numbers: 3, bunny: 15 })}${more}})()`;
  const V = await p.ev('Store.version');
  {
    await p.ev(seed(V, { theme: 'bunny', nightmare: false })); await p.open(url);
    ok('an old player keeps every sticker in Dream, and Nightmare is empty', await p.ev(both) === '[{"numbers":3,"bunny":15},{}]' && await p.ev('stkNew===0&&Store.decided()'), await p.ev(both));
    await p.ev(seed(V, { theme: 'bunny', nightmare: true }, S('game', night))); await p.open(url);
    ok('starting in a saved Nightmare game gives the smallest sticker to Nightmare', await p.ev('moves') === 90 && await p.ev(both) === '[{"numbers":3,"bunny":15},{"bunny":1}]', await p.ev(both));
    await p.ev(seed(V, { theme: 'bunny', nightmare: false }, S('stickers-nightmare', { bunny: 5, fox: -1, cow: 'x', bear: 2 ** 20 }))); await p.open(url);
    ok('broken saved values are left out', await p.ev('JSON.stringify(stkN)') === '{"bunny":5}', await p.ev('JSON.stringify(stkN)'));
  }

  // ---- the consent merge: both modes' stickers add up, and the smallest one goes to the right animal in the right mode
  {
    const nk = S('stickers-nightmare', { bunny: 7, cow: 9 });
    await p.ev(seed(V - 1, { theme: 'bunny', nightmare: false }, nk)); await p.open(url); await banner(p);
    ok('while asking, both start fresh', await p.ev(both) === '[{"numbers":1},{}]', await p.ev(both));
    await p.ev(`(async()=>{${mode(true)}setTheme('cow');${slide(2)}${click('cs-yes')}await ${wait(300)}})()`);
    let r = await p.ev('[stk,stkN]');
    ok('Allow adds up the stickers of each mode', J(r) === '[{"numbers":3,"bunny":15},{"numbers":1,"cow":11,"bunny":7}]' && await p.ev(saved) === J(r), J(r));
    await p.ev(seed(V - 1, { theme: 'fox', nightmare: true }, S('game-nightmare', night))); await p.open(url); await banner(p);
    await p.ev(`(async()=>{${click('cs-yes')}await ${wait(300)}})()`);
    r = await p.ev('[stk,stkN,nightmare,theme,moves]');
    ok('Allow that brings back a Nightmare game gives the smallest sticker only to the saved animal, in Nightmare', J(r) === '[{"numbers":3,"bunny":15},{"fox":1},true,"fox",90]', J(r));
    await p.ev(seed(V - 1, { theme: 'fox', nightmare: true }, nk)); await p.open(url); await banner(p);
    await p.ev(`(async()=>{${click('cs-no')}await ${wait(300)}})()`);
    ok('No thanks deletes both', J(await p.ev('Object.keys(localStorage)')) === '["sleepy2048.consent"]', J(await p.ev('Object.keys(localStorage)')));
  }

  // ---- saving off: Nightmare stickers work for this visit and nothing is stored
  {
    const r = await p.ev(`(async()=>{${mode(true)}${slide(2)}${mode(false)}${mode(true)}return {both:${both},keys:Object.keys(localStorage)}})()`);
    ok('saving off: both are kept for the visit, nothing is stored', r.both === '[{"numbers":1},{"numbers":3}]' && J(r.keys) === '["sleepy2048.consent"]', J(r));
    await p.open(url);
    ok('and a reload starts fresh', await p.ev(both) === '[{"numbers":1},{}]', await p.ev(both));
  }
  ok('no page errors', !p.errs.length, p.errs.join());
  p.close();

  // ---- the longest words on a small phone: a cheer and a sticker toast, and the win screen with sticker, row and Next goal
  for (const lang of ['en', 'ar', 'fr', 'de']) {
    const q = await tab({ w: 320, h: 568 }); await q.open(url);
    const r = await q.ev(`(async()=>{setLanguage('${lang}');useWho('kid');${mode(true)}setTheme('turtle');await document.fonts.ready;${slide(256, 500)}
      const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,h:r.height}},t=document.getElementById('toast'),bd=box(document.getElementById('board'));
      toast(8,true);await ${wait(400)};const o={bd,toast:box(t),tt:${txt('tt')},clip:t.scrollWidth>t.clientWidth||t.scrollHeight>t.clientHeight};return o})()`);
    ok(`320x568 ${lang}: the Nightmare sticker toast fits the screen`, r.toast.l >= 0 && r.toast.r <= 320 && r.toast.t >= 0 && r.toast.h <= 70 && !r.clip, J(r));
    await q.shot(`nightmare-toast-${lang}`);
    const w = await q.ev(`(async()=>{await ${wait(2300)};stkN.turtle=${all}&~512;${slide(512, 900)}const m=document.getElementById('msg'),h=document.getElementById('mt');
      return {shown:msgShown(),sh:m.scrollHeight,ch:m.clientHeight,wide:h.scrollWidth<=m.clientWidth,next:document.getElementById('next-who').getBoundingClientRect().height,ms:${txt('ms')}}})()`);
    ok(`320x568 ${lang}: the Nightmare win screen with its sticker, a whole row and Next goal fits the board`, w.shown && w.sh <= w.ch && w.wide && w.next >= 32, J(w));
    await q.shot(`nightmare-win-${lang}`);
    ok(`no page errors (${lang})`, !q.errs.length, q.errs.join());
    q.close();
  }
});
