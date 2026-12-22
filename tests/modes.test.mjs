// Dream and Nightmare keep separate games: switching modes brings back where you left off, with its own best score,
// after a reload too, and (in memory) when saving is off. Games saved before this change still come back.
import { browserTest, until, wait } from './lib.mjs';

const J = JSON.stringify;
const STATE = 'JSON.stringify([flat(),score,moves,best])';
// puts the tiles down, slides left, and waits for the new tile (the game is saved right after it appears)
const play = (cells) => `(async()=>{load([${cells}]);over=false;move(0);
  for(let i=0;i<100&&!document.querySelector('#inner .t.new');i++)await new Promise(r=>setTimeout(r,20));return ${STATE}})()`;
const mode = (n) => `document.querySelector('#mode [data-m="${n ? 1 : 0}"]').click()`;
const A = '2,2,4,0, 0,0,0,0, 0,0,0,0, 0,0,0,2', B = '8,8,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2', C = '2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,4';

await browserTest(async ({ ok, url, tab }) => {
  // ---- with saving allowed
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    await p.ev("document.getElementById('cs-yes').click()");
    await p.ev(play(A)); const normal = await p.ev(play(B));
    await p.ev(mode(1));
    const fresh = await p.ev('({nightmare,moves,score,best})');
    ok('Nightmare starts its own game with its own best score', fresh.nightmare && fresh.moves === 0 && fresh.score === 0 && fresh.best === 0, J(fresh));
    const night = await p.ev(play(C));
    await p.ev(mode(0));
    ok('switching back to Dream brings back its board, score, moves and best score', await p.ev(STATE) === normal, J({ normal, now: await p.ev(STATE) }));
    ok('and its Undo steps', await p.ev("!document.getElementById('undo').disabled&&hist.length===2"));
    await p.ev(mode(1));
    ok('switching to Nightmare again brings back the Nightmare game', await p.ev(STATE) === night, J({ night, now: await p.ev(STATE) }));
    const keys = await p.ev("({g:Store.get('game').moves,gn:Store.get('game-nightmare').moves,b:Store.get('best'),bn:Store.get('best-nightmare')})");
    ok('each mode is saved under its own keys', keys.g === 2 && keys.gn === 1 && keys.b === 20 && keys.bn === 4, J(keys));

    await p.open(url);
    ok('a reload in Nightmare restores the Nightmare game', await p.ev('nightmare') && await p.ev(STATE) === night);
    await p.ev(mode(0));
    ok('after a reload, switching to Dream restores the saved Dream game', await p.ev(STATE) === normal && await p.ev('hist.length') === 2);

    // a game saved before each mode had its own place: the one 'game' key held a Nightmare game
    await p.ev(`(()=>{const g=Store.get('game-nightmare');localStorage.removeItem('sleepy2048.game-nightmare');localStorage.removeItem('sleepy2048.best-nightmare');
      Store.set('game',g);Store.set('settings',{...Store.get('settings'),nightmare:false})})()`);
    await p.open(url);
    ok('an older saved Nightmare game does not show in Dream', !(await p.ev('nightmare')) && await p.ev('moves') === 0);
    await p.ev(mode(1));
    const old = await p.ev('({moves,score,best})');
    ok('switching to Nightmare brings the older saved game back', old.moves === 1 && old.score === 4 && old.best === 4, J(old));
    ok('no page errors (saving on)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- Nightmare reverses the player's keys, WASD, swipes and mouse drags (Dream doesn't); Hint names the key to press
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url);
    // one tile in a corner: only the reversed direction can move it, so the wrong way changes nothing
    const put = (cells) => p.ev(`(()=>{stopSolve();load([${cells}]);over=false;moves=0;hist=[];document.getElementById('msg').classList.remove('show')})()`);
    const after = () => p.ev(`(async()=>{for(let i=0;i<50&&!document.querySelector('#inner .t.new');i++)await new Promise(r=>setTimeout(r,20));return {moves,m:flat()}})()`);
    const swipe = (dx, dy) => p.ev(`(()=>{const b=document.getElementById('board'),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,
      t=(cx,cy)=>new Touch({identifier:1,target:b,clientX:cx,clientY:cy});
      b.dispatchEvent(new TouchEvent('touchstart',{touches:[t(x,y)],bubbles:true}));b.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(x+${dx},y+${dy})],bubbles:true}))})()`);
    // a real mouse drag from the middle of the board (dx, dy from there); a tile's sound is counted in __v
    const drag = async (dx, dy) => { const c = await p.ev("(()=>{const r=document.getElementById('board').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
      const m = (type, x, y, buttons) => p.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 });
      await m('mousePressed', c.x, c.y, 1); for (let i = 1; i <= 4; i++) await m('mouseMoved', c.x + dx * i / 4, c.y + dy * i / 4, 1); await m('mouseReleased', c.x + dx, c.y + dy, 0); };
    await p.ev("window.__v=0;const __voice=voice;voice=(...a)=>{__v++;return __voice(...a)}");
    const TL = '2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0', BR = '0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,2';
    let r;
    await p.ev(mode(0)); // the part above left Nightmare saved as the mode
    await put(TL); await p.key('ArrowRight'); r = await after();
    ok('Dream: the right arrow slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    await p.ev(mode(1));
    await put(TL); await p.key('ArrowLeft'); r = await after();
    ok('Nightmare: the left arrow slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await p.key('ArrowUp'); r = await after();
    ok('Nightmare: the up arrow slides the tiles down', r.moves === 1 && r.m[12] === 2, J(r));
    await put(BR); await p.key('d'); r = await after();
    ok('Nightmare: D slides the tiles left', r.moves === 1 && r.m[12] === 2, J(r));
    await put(BR); await p.key('s'); r = await after();
    ok('Nightmare: S slides the tiles up', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await swipe(-80, 0); r = await after();
    ok('Nightmare: a swipe to the left slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    await put(BR); await swipe(0, 80); r = await after();
    ok('Nightmare: a swipe down slides the tiles up', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await drag(-80, 0); r = await after();
    ok('Nightmare: a mouse drag to the left slides the tiles right', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await drag(0, -80); r = await after();
    ok('Nightmare: a mouse drag up slides the tiles down', r.moves === 1 && r.m[12] === 2, J(r));
    await put('2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0');
    r = await p.ev("(()=>{document.getElementById('hintb').click();const d=solveMove(flat());return {d,arrow:document.getElementById('hint').textContent,said:say.q}})()");
    const want = ['right', 'left', 'down', 'up'][r.d];
    ok('Nightmare: Hint shows and says the key to press, the opposite of where the tiles go', r.arrow === '→←↓↑'[r.d] && r.said === 'Hint: press ' + want, J(r));
    ok('Nightmare: the board tells screen readers the controls are reversed', /reversed/.test(await p.ev("document.getElementById('board').getAttribute('aria-label')")));
    await p.ev(mode(0));
    await put(TL); await swipe(80, 0); r = await after();
    ok('back in Dream, a swipe to the right slides the tiles right again', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await p.ev('__v=0'); await drag(80, 0); r = await after();
    ok('Dream: a mouse drag to the right slides the tiles right, and plays no tile sound', r.moves === 1 && r.m[3] === 2 && await p.ev('__v') === 0, J(r));
    await put(BR); await drag(0, -80); r = await after();
    ok('Dream: a mouse drag up slides the tiles up', r.moves === 1 && r.m[3] === 2, J(r));
    await put(TL); await drag(10, 5); await p.ev(wait(150));
    ok('Dream: a tiny mouse drag is not a move', await p.ev('moves') === 0);
    await p.ev('__v=0'); const tc = await p.ev("(()=>{const r=document.querySelector('#inner .t').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
    for (const type of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: tc.x, y: tc.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 });
    await p.ev(wait(150));
    ok('Dream: a mouse click on a tile still plays its sound and moves nothing', await p.ev('__v') === 1 && await p.ev('moves') === 0, await p.ev('__v'));
    ok('no page errors (controls)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- with saving off, switching still keeps both games for this visit
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    ok('the first visit asks before saving', await until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false));
    await p.ev("document.getElementById('cs-no').click()");
    const normal = await p.ev(play(A));
    await p.ev(mode(1)); await p.ev(play(C)); await p.ev(mode(0));
    ok('with No thanks, switching back to Dream still brings back its game', await p.ev(STATE) === normal, J({ normal, now: await p.ev(STATE) }));
    ok('with No thanks, nothing but the choice is stored', J(await p.ev('Object.keys(localStorage).sort()')) === '["sleepy2048.consent"]', J(await p.ev('Object.keys(localStorage)')));
    ok('no page errors (saving off)', !p.errs.length, p.errs.join());
    p.close();
  }
});
