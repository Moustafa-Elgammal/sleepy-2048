// Normal and Nightmare keep separate games: switching modes brings back where you left off, with its own best score,
// after a reload too, and (in memory) when saving is off. Games saved before this change still come back.
import { browserTest, until } from './lib.mjs';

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
    ok('switching back to Normal brings back its board, score, moves and best score', await p.ev(STATE) === normal, J({ normal, now: await p.ev(STATE) }));
    ok('and its Undo steps', await p.ev("!document.getElementById('undo').disabled&&hist.length===2"));
    await p.ev(mode(1));
    ok('switching to Nightmare again brings back the Nightmare game', await p.ev(STATE) === night, J({ night, now: await p.ev(STATE) }));
    const keys = await p.ev("({g:Store.get('game').moves,gn:Store.get('game-nightmare').moves,b:Store.get('best'),bn:Store.get('best-nightmare')})");
    ok('each mode is saved under its own keys', keys.g === 2 && keys.gn === 1 && keys.b === 20 && keys.bn === 4, J(keys));

    await p.open(url);
    ok('a reload in Nightmare restores the Nightmare game', await p.ev('nightmare') && await p.ev(STATE) === night);
    await p.ev(mode(0));
    ok('after a reload, switching to Normal restores the saved Normal game', await p.ev(STATE) === normal && await p.ev('hist.length') === 2);

    // a game saved before each mode had its own place: the one 'game' key held a Nightmare game
    await p.ev(`(()=>{const g=Store.get('game-nightmare');localStorage.removeItem('sleepy2048.game-nightmare');localStorage.removeItem('sleepy2048.best-nightmare');
      Store.set('game',g);Store.set('settings',{...Store.get('settings'),nightmare:false})})()`);
    await p.open(url);
    ok('an older saved Nightmare game does not show in Normal', !(await p.ev('nightmare')) && await p.ev('moves') === 0);
    await p.ev(mode(1));
    const old = await p.ev('({moves,score,best})');
    ok('switching to Nightmare brings the older saved game back', old.moves === 1 && old.score === 4 && old.best === 4, J(old));
    ok('no page errors (saving on)', !p.errs.length, p.errs.join());
    p.close();
  }

  // ---- with saving off, switching still keeps both games for this visit
  {
    const p = await tab({ w: 390, h: 844 }); await p.open(url); await p.ev('localStorage.clear()'); await p.open(url);
    ok('the first visit asks before saving', await until(() => p.ev("!document.getElementById('consent').hidden"), 'the banner', 5000).catch(() => false));
    await p.ev("document.getElementById('cs-no').click()");
    const normal = await p.ev(play(A));
    await p.ev(mode(1)); await p.ev(play(C)); await p.ev(mode(0));
    ok('with No thanks, switching back to Normal still brings back its game', await p.ev(STATE) === normal, J({ normal, now: await p.ev(STATE) }));
    ok('with No thanks, nothing but the choice is stored', J(await p.ev('Object.keys(localStorage).sort()')) === '["sleepy2048.consent"]', J(await p.ev('Object.keys(localStorage)')));
    ok('no page errors (saving off)', !p.errs.length, p.errs.join());
    p.close();
  }
});
