// Updates and offline play, with the real service worker: a new version is found and offered, the game keeps running
// the old one until the player taps Refresh, the saved game survives, the old cache is deleted, and it works offline.
// The site is served under /sleepy-2048/ like on GitHub Pages, from a copy of dist/ (version A) and then a changed copy (version B).
import { readFileSync, writeFileSync, rmSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { reporter, serve, chrome, copyDist, until, wait } from './lib.mjs';

const t = reporter(), ok = t.ok;
const A = copyDist('verA'), B = copyDist('verB');
const verA = readFileSync(join(A, 'index.html'), 'utf8').match(/id="ver"[^>]*>([^<]+)/)[1], verB = verA + 'b';
for (const f of ['sw.js', 'index.html']) writeFileSync(join(B, f), readFileSync(join(B, f), 'utf8').replaceAll(verA, verB));
appendFileSync(join(B, 'js/game.js'), '\nwindow.__B=1;'); // marks version B's code, to tell it from a stale copy

// browsers may keep files for 10 minutes: the worker must still get fresh ones
const srv = await serve(A, { prefix: '/sleepy-2048', cache: 'max-age=600' }), br = await chrome(), U = srv.url;
try {
  const p = await br.tab({ w: 390, h: 844, stub: null });
  let loads = 0; p.on((d) => { if (d.method === 'Page.frameNavigated' && !d.params.frame.parentId && d.params.frame.url.startsWith('http')) loads++; });
  const state = () => p.ev("({v:document.getElementById('ver').textContent,b:!!window.__B,offer:!document.getElementById('update').hidden})");
  // waits for a fresh page after f (a navigation, a reload or a tap that reloads)
  const go = async (f) => { await p.ev('window.__old=1').catch(() => {}); await f(); await until(() => p.ev("!window.__old&&document.readyState==='complete'&&typeof spook==='function'"), 'the page to load'); };

  await go(() => p.send('Page.navigate', { url: U }));
  await until(() => p.ev('!!navigator.serviceWorker.controller'), 'the service worker to take over'); await p.ev(wait(700));
  let s = await state();
  ok('the first visit shows version A', s.v === verA, s.v);
  ok('the first visit does not reload itself', loads === 1, `${loads} loads`);
  await p.ev("document.getElementById('cs-yes').click()");
  await p.ev('(()=>{for(let i=0;i<8;i++)move(i%2?3:0)})()');
  // a move is saved twice (after the join, then with the new tile), so wait until the moves have settled and the save matches the screen
  await p.ev(wait(800));
  const saved = await until(() => p.ev("(()=>{const g=Store.get('game',null),s=JSON.stringify([flat(),score,moves]);return g&&g.moves>0&&JSON.stringify([g.grid,g.score,g.moves])===s?s:''})()"), 'the game to be saved');
  await go(() => p.send('Page.reload')); s = await state();
  ok('no update message when nothing is new', !s.offer && s.v === verA, JSON.stringify(s));

  srv.setDir(B);
  // pretend the player comes back after two minutes (the game looks for updates then)
  await p.ev("(()=>{const n=Date.now;Date.now=()=>n()+120000;document.dispatchEvent(new Event('visibilitychange'))})()");
  await until(async () => (await state()).offer, 'the update message');
  s = await state();
  ok('coming back to the game finds version B and offers it, still running A', s.v === verA && !s.b, JSON.stringify(s));
  await go(() => p.send('Page.reload')); s = await state();
  ok('reopening before Refresh: the page and code are both still A', s.v === verA && !s.b, JSON.stringify(s));
  await until(async () => (await state()).offer, 'the update message after reopening');
  ok('the update message shows again after reopening', true);

  const before = loads;
  await go(() => p.ev("document.getElementById('update-go').click()")); await p.ev(wait(700)); s = await state();
  ok('Refresh: the page and code are version B', s.v === verB && s.b, JSON.stringify(s));
  ok('Refresh reloads exactly once', loads - before === 1, `${loads - before} loads`);
  ok('the update message is gone', !s.offer);
  const after = await p.ev("(()=>{const g=Store.get('game');return JSON.stringify([g.grid,g.score,g.moves])})()"), shown = await p.ev('JSON.stringify([flat(),score,moves])');
  ok('the saved game survives the update and is on screen', after === saved && shown === saved, `${saved} / ${after} / ${shown}`);
  const keys = await p.ev('caches.keys()');
  ok("the old version's files are deleted", keys.length === 1 && keys[0].endsWith(verB), keys.join());

  await srv.close();
  await go(() => p.send('Page.reload')); s = await state();
  ok('it works offline', s.v === verB && s.b, JSON.stringify(s));
  await go(() => p.send('Page.navigate', { url: U + 'index.html?from=home-screen' }));
  ok('a link to index.html works offline', (await state()).v === verB);
  ok('no page errors', !p.errs.length, p.errs.join());
  p.close();
} catch (e) { ok('test ran to the end', false, e.stack); }
finally { await br.close(); await srv.close().catch(() => {}); rmSync(A, { recursive: true, force: true }); rmSync(B, { recursive: true, force: true }); t.done(); }
