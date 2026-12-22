/* Sleepy 2048 - game state, board rendering and UI wiring.
 * Depends on: top-levels.js (LV), themes.js (T, animals, theme, bf, bfT, TH, nm, $) with the files in src/animals/, engine.js (sim, idx, lg, adversary, solveMove),
 * audio.js (voice, popSnd, start/stopMusic, soundOn, musicOn), storage.js (Store).
 * Load order is set in index.html.
 */
'use strict';
let grid,els,score=0,moves=0,over=false,won=false,nid=1,nightmare=false,best=0,hist=[],topLv=1;
// Auto play makes one move every AUTO milliseconds: slow enough to watch each move
const AUTO=500;
let solving=false,solveT=null;
// stickers: per animal id, a number whose bits are the levels earned (bit 0 = level 1). stkNew counts the ones not seen in the book yet.
let stk={},stkNew=0,goalNew=false;
const flat=()=>grid.map(t=>t?t.v:0);
// a drawing inside something that already has a name: screen readers skip the drawing itself
const hid=svg=>svg.replace('<svg ','<svg aria-hidden="true" ');
const msgShown=()=>$('msg').classList.contains('show');
// tells screen readers about a change, politely: messages that come close together are read as one
function say(s){const e=$('say');say.q=(say.q?say.q+' ':'')+s;e.textContent='';clearTimeout(say.t);say.t=setTimeout(()=>{e.textContent=say.q;say.q=''},100)}

// ---------- saving (only when the player agreed, see storage.js) ----------
function saveSettings(){Store.set('settings',{theme,sound:soundOn,music:musicOn,nightmare})}
// Dream and Nightmare each keep their own game and best score. Switching modes puts one game away and brings the other back.
// The game put away also stays in memory (away), so switching back works when saving is off.
const GK=n=>n?'game-nightmare':'game',BK=n=>n?'best-nightmare':'best';
let away={};
const snap=()=>({v:1,grid:flat(),score,moves,topLv,won,nightmare,hist:hist.slice()});
function saveGame(){if(!grid)return;Store.set(BK(nightmare),best);Store.set(GK(nightmare),{...snap(),hist:hist.slice(-20)})}
function saveAway(){const n=!nightmare,a=away[n];if(a){Store.set(BK(n),a.best);Store.set(GK(n),{...a.g,hist:a.g.hist.slice(-20)})}}
function savedGame(n){const g=Store.get(GK(n),null);return g&&g.v===1&&validGrid(g.grid)&&g.grid.some(Boolean)&&!!g.nightmare===n?g:null}
function saveStickers(){Store.set('stickers',stk)}
function validStickers(o){const r={};if(o&&typeof o==='object')for(const k in o)if(Number.isInteger(o[k])&&o[k]>0&&o[k]<2**LV)r[k]=o[k];return r}
function validGrid(a){return Array.isArray(a)&&a.length===16&&a.every(v=>v===0||(Number.isInteger(v)&&v>=2&&v<=131072&&(v&(v-1))===0))}

// ---------- auto play ----------
function stopSolve(){solving=false;clearTimeout(solveT);const b=$('solve');b.textContent='Auto play';b.classList.remove('p')}
function solveStep(){if(!solving)return;if(over||msgShown()){stopSolve();return}const d=solveMove(flat());if(d<0){stopSolve();return}move(d);solveT=setTimeout(solveStep,AUTO)}

// ---------- board ----------
function mk(r,c,v,cls){const t={id:nid++,r,c,v};const e=document.createElement('div');e.className='t '+(cls||'');e.innerHTML='<div aria-hidden="true"></div>';$('inner').appendChild(e);els[t.id]=e;paint(t);return t}
function paint(t){const e=els[t.id];e.style.transform=`translate(${t.c*100}%,${t.r*100}%)`;const d=e.firstChild;
  if(d.dataset.v!=t.v){const lv=Math.min(lg(t.v),LV);d.dataset.v=t.v;d.innerHTML=bf(lv);d.style.background=TH().pal[lv-1][3];
    const label=(nm(lv)+' '+TH().one).trim();d.title=label;e.setAttribute('role','img');e.setAttribute('aria-label',label);
    d.firstChild.style.setProperty('--d',(-Math.random()*2).toFixed(2)+'s')}}
function board(){const inn=$('inner');inn.innerHTML='';for(let i=0;i<16;i++){const b=document.createElement('div');b.className='bg';b.style.transform=`translate(${(i%4)*100}%,${Math.floor(i/4)*100}%)`;b.innerHTML='<i></i>';inn.appendChild(b)}els={}}
function load(vals){board();grid=Array(16).fill(null);vals.forEach((v,i)=>{if(v)grid[i]=mk(Math.floor(i/4),i%4,v)})}
function init(){stopSolve();board();
  grid=Array(16).fill(null);score=0;moves=0;over=false;won=false;hist=[];topLv=1;goalNew=false;
  for(let k=0;k<2;k++)spawn(true);earn(1);ui();$('msg').classList.remove('show');saveGame()}
function resume(g){stopSolve();load(g.grid);score=+g.score||0;moves=+g.moves||0;topLv=Math.max(1,...g.grid.map(v=>lg(v)));over=false;goalNew=false;
  // a game marked as won with no tile at the goal (the goal is the last top level) can win again
  won=!!g.won&&topLv>=LV;
  hist=Array.isArray(g.hist)?g.hist.filter(h=>h&&validGrid(h.m)):[];$('msg').classList.remove('show');$('hint').classList.remove('show');
  earn(1);ui();if(![0,1,2,3].some(k=>sim(flat(),k)))end(false)}
function switchMode(n){away[nightmare]={g:snap(),best};saveGame();setMode(n);
  const g=away[n]?away[n].g:savedGame(n);best=Math.max(away[n]?away[n].best:+Store.get(BK(n),0)||0,g?+g.score||0:0);g?resume(g):init()}
function spawn(rand){const m=flat();let i,v;const emp=[];m.forEach((x,k)=>{if(!x)emp.push(k)});if(!emp.length)return;
  if(rand||!nightmare){i=emp[Math.random()*emp.length|0];v=nightmare&&Math.random()>=.9?4:2}
  else{[i,v]=adversary(m);spook('drop')}
  grid[i]=mk(Math.floor(i/4),i%4,v,'new')}
function evo(){const e=$('evo');if(e.dataset.b!==theme){let h='';for(let lv=1;lv<=LV;lv++)h+=(lv>1?'<i aria-hidden="true">›</i>':'')+`<span class="mini" role="img" title="${nm(lv)}">${hid(bf(lv))}</span>`;e.innerHTML=h;e.dataset.b=theme}
  e.querySelectorAll('.mini').forEach((s,k)=>{s.classList.toggle('got',k<topLv);s.setAttribute('aria-label',nm(k+1)+(k<topLv?'':', not made yet'))})}
function ui(){$('score').textContent=score;$('best').textContent=best;$('moves').textContent=moves;$('undo').disabled=!hist.length;$('mundo').style.display=hist.length?'':'none';evo()}
function toast(lv,sticker){$('tbf').innerHTML=bf(lv);$('tt').textContent=(sticker?'New sticker: ':'New: ')+nm(lv)+(TH().one?' '+TH().one:'')+'!';say($('tt').textContent);const t=$('toast');t.classList.toggle('stk',!!sticker);t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),sticker?2200:1600)}

// ---------- stickers: making a level of an animal for the first time puts its sticker in the book (Auto play doesn't earn them) ----------
function earn(lv){if(solving||!T[theme])return false;const b=1<<(lv-1),m=stk[theme]|0;if(m&b)return false;
  stk[theme]=m|b;stkNew++;stkBadge();saveStickers();return true}
function stkBadge(){const b=$('stk-badge');b.textContent=stkNew;b.hidden=!stkNew;$('open-stickers').setAttribute('aria-label','Stickers'+(stkNew?`, ${stkNew} new`:''))}
const stkCount=k=>{let n=0;for(let m=stk[k]|0;m;m&=m-1)n++;return n};
function stickerBook(){const ks=animals(),order=[theme,...ks.filter(k=>k!==theme)],all=ks.reduce((n,k)=>n+stkCount(k),0);
  $('st-sum').textContent=`You have ${all} of ${ks.length*LV} stickers. Make a new animal to get its sticker!`;
  $('st-book').innerHTML=order.map(k=>`<section class="st-row"><h3>${T[k].many} <small>${stkCount(k)} of ${LV}</small></h3><div class="st-grid">${
    Array.from({length:LV},(_,i)=>i+1).map(lv=>{const got=(stk[k]|0)&(1<<(lv-1)),n=T[k].names[lv-1];return `<span class="st${got?' got':''}" role="img" aria-label="${got?n:`Sticker ${lv}, not found yet`}" title="${got?n:'Not found yet'}">${hid(bfT(k,lv))}</span>`}).join('')}</div></section>`).join('');
  stkNew=0;stkBadge()}

function move(d){if(over||msgShown())return;const m=flat();if(!sim(m,d))return;
  $('hint').classList.remove('show');
  hist.push({m,score,moves,topLv});if(hist.length>50)hist.shift();
  for(const e of Object.values(els))e.classList.remove('new','pop');
  const ng=Array(16).fill(null),dead=[];let gain=0;
  for(let i=0;i<N;i++){const out=[];for(let j=0;j<N;j++){const t=grid[idx(d,i,j)];if(!t)continue;const l=out[out.length-1];
      if(l&&l.v===t.v&&!l.mg){l.v*=2;l.mg=1;gain+=l.v;dead.push([t,l])}else out.push(t)}
    out.forEach((t,j)=>{const k=idx(d,i,j);t.r=Math.floor(k/4);t.c=k%4;ng[k]=t});
    dead.forEach(([t,l])=>{if(t.dest===undefined){t.r=l.r;t.c=l.c;t.dest=1}})}
  grid=ng;
  for(const[t]of dead){paint(t);const e=els[t.id];setTimeout(()=>e.remove(),130)}
  let newTop=0,fresh=0;
  grid.forEach(t=>{if(t){paint(t);if(t.mg){els[t.id].classList.add('pop');delete t.mg;const lv=lg(t.v);if(lv<=LV&&earn(lv))fresh=Math.max(fresh,lv);if(lv>topLv){topLv=lv;newTop=lv}if(lv===LV&&!won){won=true;setTimeout(()=>end(true),300)}}}});
  if(fresh>=2&&fresh<LV)toast(fresh,true);else if(newTop>=3&&newTop<LV)toast(newTop);
  if(fresh===LV)goalNew=true;
  if(fresh>=2)stickerSnd();
  if(newTop>=2)voice(theme,newTop);else if(dead.length)popSnd(Math.max(...dead.map(([,l])=>lg(l.v))));
  score+=gain;moves++;if(score>best)best=score;
  setTimeout(()=>{spawn();ui();const f=flat();if(![0,1,2,3].some(k=>sim(f,k)))end(false);saveGame()},120)}
function undo(){if(!hist.length)return;stopSolve();const h=hist.pop();load(h.m);score=h.score;moves=h.moves;topLv=h.topLv;over=false;$('msg').classList.remove('show');$('hint').classList.remove('show');ui();saveGame()}
function endText(){if(!msgShown())return;
  if(over){$('mbf').innerHTML=bf(topLv);$('mt').textContent=nightmare?'The nightmare got you!':'No more moves!';$('ms').textContent=TH().one?`Great try! Your biggest was ${nm(topLv)} the ${TH().one}.`:`Great try! Your biggest number was ${nm(topLv)}.`}
  else{$('mbf').innerHTML=bf(LV);$('mt').textContent=TH().win;$('ms').textContent='You did it! Amazing!'+(goalNew?` The ${nm(LV).toLowerCase()} sticker is in your book!`:'')}}
function end(win){if(win){$('cont').style.display=''}else{over=true;stopSolve();$('cont').style.display='none';if(nightmare&&AC)spook('over')}
  ui();$('msg').classList.add('show');endText();say($('mt').textContent+' '+$('ms').textContent);
  // keyboard players land on the next step: Keep going after a win, Play again when the game is over
  $(win?'cont':'again').focus()}
const DIRS=['left','right','up','down'],ARW=['←','→','↑','↓'],NUD=['translateX(-14px)','translateX(14px)','translateY(-14px)','translateY(14px)'];
// in Nightmare the hint shows the key to press, which is the opposite of where the tiles go
function hint(){if(over)return;const d=solveMove(flat());if(d<0)return;const k=nightmare?d^1:d,h=$('hint');h.textContent=ARW[k];say((nightmare?'Hint: press ':'Hint: go ')+DIRS[k]);h.style.setProperty('--n',NUD[k]);h.classList.remove('show');void h.offsetWidth;h.classList.add('show');clearTimeout(hint.t);hint.t=setTimeout(()=>h.classList.remove('show'),1900)}

// ---------- characters, mode, sound and music ----------
// the character a new player starts with, also used when the saved one no longer exists (the first in the picker if it is missing too)
const FIRST='numbers';
const firstTheme=()=>Object.hasOwn(T,FIRST)?FIRST:animals()[0];
function setTheme(t){if(!Object.hasOwn(T,t))t=firstTheme();theme=t;
  const th=TH(),r=document.documentElement.style;for(const k in th.vars)r.setProperty('--'+k,th.vars[k]);
  barColor();
  $('hw').textContent=th.title;$('sub').innerHTML=$('help-sub').innerHTML=th.sub;
  // How to play names the top levels and the goal, like "The biggest ones are King bear and Diamond bear. Make the Diamond bear to win"
  {const n=lv=>(nm(lv)+' '+th.one).trim(),tops=TOPS.map((_,i)=>'<b>'+n(OWN+i+1)+'</b>').join(', ').replace(/, (?=[^,]*$)/,' and ');
   $('help-top').innerHTML=`The biggest ones are ${tops}. Make ${th.one?'the ':''}<b>${n(LV)}</b> to win, then keep going if you like!`}$('evot').textContent=th.title+' ladder';
  document.querySelectorAll('#pick button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    // with many animals the phone picker is a row that scrolls sideways: keep the chosen one in view
    if(on){const p=$('pick'),r=b.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollLeft+=r.left-q.left-(q.width-r.width)/2}});
  // meeting an animal gives its smallest sticker; the others are earned by playing
  if(grid){earn(1);load(flat());ui();endText()}
  saveSettings()}
// the browser bar color follows the page: the theme's color, or night dark in Nightmare
function barColor(){document.querySelector('meta[name="theme-color"]').setAttribute('content',nightmare?'#120a1c':TH().vars.bg1)}
function setMode(n){nightmare=n;document.body.classList.toggle('hard',n);barColor();
  $('board').setAttribute('aria-label','Game board. Use arrow keys, swipe, or drag with the mouse.'+(n?' In Nightmare they are reversed: up moves the tiles down, left moves them right.':''));
  document.querySelectorAll('#mode button').forEach(x=>{const on=(x.dataset.m==='1')===n;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}

// the picker and the Credits window are built once the animal files have loaded (see start)
function buildPicker(){$('pick').classList.toggle('many',animals().length>8);
$('pick').innerHTML=animals().map(k=>`<button type="button" data-t="${k}" title="${T[k].many}"><span aria-hidden="true">${bfT(k,3)}</span><em>${T[k].many}</em></button>`).join('');
document.querySelectorAll('#pick button').forEach(b=>b.onclick=()=>{setTheme(b.dataset.t);voice(b.dataset.t,3)});
// Credits window: recordings from the animal files first, then the sounds made inside the game
(()=>{const ul=$('snd-credits'),own=animals().filter(k=>!T[k].sound).map(k=>T[k].many.toLowerCase()),li=(b,s)=>{const e=document.createElement('li'),h=document.createElement('b');h.textContent=b+':';e.append(h,' '+s);return e};
  ul.prepend(...animals().filter(k=>T[k].sound).map(k=>li(T[k].title,T[k].credit)));
  const s=[...own,'the sleepy music'].join(', ').replace(/, (?=[^,]*$)/,' and ');ul.append(li(s[0].toUpperCase()+s.slice(1),'made inside the game'))})()}
$('inner').addEventListener('click',e=>{const t=e.target.closest('.t');if(t&&t.firstChild.dataset.v)voice(theme,lg(+t.firstChild.dataset.v))});
$('mus').onclick=()=>{musicOn=!musicOn;musicBtn();musicOn?startMusic():stopMusic();saveSettings()};
$('snd').onclick=()=>{soundOn=!soundOn;soundBtn();if(soundOn)voice(theme,1);saveSettings()};
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>{const n=b.dataset.m==='1';if(n===nightmare)return;switchMode(n);if(n)spook('start');saveSettings()});
$('again').onclick=init;$('new').onclick=init;$('undo').onclick=undo;$('mundo').onclick=undo;$('hintb').onclick=hint;
for(const id of['help','credits','stickers']){const d=$(id);
  // open at the top: the browser focuses the button at the bottom, which would scroll a long window down
  $('open-'+id).onclick=()=>{if(id==='stickers')stickerBook();d.showModal?d.showModal():d.setAttribute('open','');d.scrollTop=0};
  $(id+'-close').onclick=()=>d.close?d.close():d.removeAttribute('open')}
// tapping outside any window closes it (the backdrop counts as the dialog itself, so check where the tap was)
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d||!d.close)return;const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}));
$('cont').onclick=()=>$('msg').classList.remove('show');
$('solve').onclick=()=>{if(solving){stopSolve();return}if(over)return;solving=true;$('solve').textContent='Stop';$('solve').classList.add('p');solveStep()};

// ---------- input: keyboard anywhere, swipes and mouse drags on the board only (so the side panels can still scroll) ----------
const KM={ArrowLeft:0,a:0,ArrowRight:1,d:1,ArrowUp:2,w:2,ArrowDown:3,s:3};
// the player's keys, swipes and drags. Nightmare reverses them (0 left and 1 right, 2 up and 3 down are pairs); Auto play calls move() directly
const go=d=>move(nightmare?d^1:d);
addEventListener('keydown',e=>{const dl=document.querySelector('dialog[open]');
  // with a window open, the arrow and page keys scroll it (Chrome doesn't always, after it moves the focus into the window)
  if(dl){const y={ArrowDown:40,ArrowUp:-40,PageDown:dl.clientHeight*.9,PageUp:-dl.clientHeight*.9}[e.key];if(y&&dl.scrollHeight>dl.clientHeight){e.preventDefault();dl.scrollTop+=y}return}
  if(e.target.closest('input,textarea'))return;
  const d=KM[e.key.length===1?e.key.toLowerCase():e.key];if(d!==undefined){e.preventDefault();go(d)}});
// a swipe or a drag: the longer side picks the direction; under 24px it is a tap, not a move. Returns whether it moved
const swipe=(dx,dy)=>{if(Math.max(Math.abs(dx),Math.abs(dy))<24)return false;if(Math.abs(dx)>Math.abs(dy))go(dx<0?0:1);else go(dy<0?2:3);return true};
const bd=$('board');let sx=null,sy=null,mx=null,my=null,dragged=false;
bd.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
bd.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
bd.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;swipe(dx,dy)});
// mouse (and pen) drags: press on the board, move, let go anywhere. Touch uses the touch events above.
// preventDefault stops the drag from selecting text or dragging the drawings; the click after it still comes
bd.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button)return;e.preventDefault();mx=e.clientX;my=e.clientY;dragged=false});
addEventListener('pointerup',e=>{if(mx==null)return;dragged=swipe(e.clientX-mx,e.clientY-my);mx=null});
addEventListener('pointercancel',()=>{mx=null});
// the click that ends a drag is not a tap on a tile, so the tile doesn't play its sound
bd.addEventListener('click',e=>{if(dragged){dragged=false;e.stopPropagation()}},true);

// ---------- consent changes ----------
addEventListener('consentchange',e=>{if(e.detail.save){saveSettings();saveGame();saveAway();saveStickers()}});
addEventListener('datacleared',()=>{best=score;away={};stk={};stkNew=0;stkBadge();ui();if(Store.allowed()){saveSettings();saveGame();saveStickers()}});

// ---------- start: wait for the animals, then restore saved progress if the player allowed saving ----------
animalsReady.then(function start(){
  if(!animals().length){$('mt').textContent='No animals found';$('ms').textContent='Start the game with npm run dev.';$('msg').classList.add('show');return}
  buildPicker();
  const s=Store.get('settings',{});theme=firstTheme();
  soundOn=s.sound!==false;musicOn=s.music!==false;setMode(s.nightmare===true);
  stk=validStickers(Store.get('stickers',{}));
  soundBtn();musicBtn();setTheme(s.theme);
  // before each mode had its own save, 'game' held the last game of either mode: give a Nightmare one its own place
  const old=Store.get('game',null);if(old&&old.nightmare&&!Store.get(GK(true),null))Store.set(GK(true),old);
  const g=savedGame(nightmare);best=Math.max(+Store.get(BK(nightmare),0)||0,g?+g.score||0:0);
  g?resume(g):init();
});
