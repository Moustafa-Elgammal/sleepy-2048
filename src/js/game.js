/* Sleepy 2048 - game state, board rendering and UI wiring.
 * Depends on: top-levels.js (LV), i18n.js (tx, list, setLang, LANGS, lang), themes.js (T, animals, theme, bf, bfT, TH, nm, $) with the files in src/animals/, engine.js (sim, idx, lg, adversary, solveMove),
 * audio.js (voice, popSnd, stickerSnd, cheerSnd, start/stopMusic, fadeMusic, soundOn, musicOn), storage.js (Store).
 * Load order is set in index.html.
 */
'use strict';
let grid,els,score=0,moves=0,over=false,won=false,nid=1,nightmare=false,best=0,hist=[],topLv=1;
// Auto play makes one move every AUTO milliseconds: slow enough to watch each move
const AUTO=500;
let solving=false,solveT=null;
// stickers: per animal id, a number whose bits are the levels earned (bit 0 = level 1). stkNew counts the ones not seen in the book yet.
// rowNew: the animal whose whole row the winning move completed, named on the win screen
// Dream (stk) and Nightmare (stkN) each keep their own: stkOf() gives the current mode's. stkNew counts both together
let stk={},stkNew=0,goalNew=false,rowNew='';
let stkN={};
const stkOf=(n=nightmare)=>n?stkN:stk;
const flat=()=>grid.map(t=>t?t.v:0);
// a drawing inside something that already has a name: screen readers skip the drawing itself
const hid=svg=>svg.replace('<svg ','<svg aria-hidden="true" ');
const msgShown=()=>$('msg').classList.contains('show');
// tells screen readers about a change, politely: messages that come close together are read as one
function say(s){const e=$('say');say.q=(say.q?say.q+' ':'')+s;e.textContent='';clearTimeout(say.t);say.t=setTimeout(()=>{e.textContent=say.q;say.q=''},100)}

// ---------- saving (only when the player agreed, see storage.js) ----------
function saveSettings(){Store.set('settings',{theme,sound:soundOn,music:musicOn,nightmare,lang,who})}
// Dream and Nightmare each keep their own game and best score. Switching modes puts one game away and brings the other back.
// The game put away also stays in memory (away), so switching back works when saving is off.
const GK=n=>n?'game-nightmare':'game',BK=n=>n?'best-nightmare':'best';
let away={};
const snap=()=>({v:1,grid:flat(),score,moves,topLv,won,nightmare,hist:hist.slice()});
function saveGame(){if(!grid)return;Store.set(BK(nightmare),best);Store.set(GK(nightmare),{...snap(),hist:hist.slice(-20)})}
function saveAway(){const n=!nightmare,a=away[n];if(a){Store.set(BK(n),a.best);Store.set(GK(n),{...a.g,hist:a.g.hist.slice(-20)})}}
function savedGame(n){const g=Store.get(GK(n),null);return g&&g.v===1&&validGrid(g.grid)&&g.grid.some(Boolean)&&!!g.nightmare===n?g:null}
// before each mode had its own save, 'game' held the last game of either mode: give a Nightmare one its own place
function oldNight(){const o=Store.get('game',null);if(o&&o.nightmare&&!Store.get(GK(true),null))Store.set(GK(true),o)}
const SK=n=>n?'stickers-nightmare':'stickers';
function saveStickers(){for(const n of[false,true])Store.set(SK(n),stkOf(n))}
function validStickers(o){const r={};if(o&&typeof o==='object')for(const k in o)if(Number.isInteger(o[k])&&o[k]>0&&o[k]<2**LV)r[k]=o[k];return r}
function validGrid(a){return Array.isArray(a)&&a.length===16&&a.every(v=>v===0||(Number.isInteger(v)&&v>=2&&v<=131072&&(v&(v-1))===0))}

// ---------- auto play ----------
function stopSolve(){solving=false;clearTimeout(solveT);const b=$('solve');b.textContent=tx('solve');b.classList.remove('p')}
function solveStep(){if(!solving)return;if(over||msgShown()){stopSolve();return}const d=solveMove(flat());if(d<0){stopSolve();return}move(d);solveT=setTimeout(solveStep,AUTO)}

// ---------- board ----------
function mk(r,c,v,cls){const t={id:nid++,r,c,v};const e=document.createElement('div');e.className='t '+(cls||'');e.innerHTML='<div aria-hidden="true"></div>';$('inner').appendChild(e);els[t.id]=e;paint(t);return t}
function paint(t){const e=els[t.id];e.style.transform=`translate(${t.c*100}%,${t.r*100}%)`;const d=e.firstChild;
  if(d.dataset.v!=t.v){const lv=Math.min(lg(t.v),LV);d.dataset.v=t.v;d.innerHTML=bf(lv);d.style.background=TH().pal[lv-1][3];
    const label=TH().look(lv);d.title=label;e.setAttribute('role','img');e.setAttribute('aria-label',label);
    d.firstChild.style.setProperty('--d',(-Math.random()*2).toFixed(2)+'s')}}
function board(){const inn=$('inner');inn.innerHTML='';for(let i=0;i<16;i++){const b=document.createElement('div');b.className='bg';b.style.transform=`translate(${(i%4)*100}%,${Math.floor(i/4)*100}%)`;b.innerHTML='<i></i>';inn.appendChild(b)}els={}}
function load(vals){board();grid=Array(16).fill(null);vals.forEach((v,i)=>{if(v)grid[i]=mk(Math.floor(i/4),i%4,v)})}
function init(){stopSolve();board();
  grid=Array(16).fill(null);score=0;moves=0;over=false;won=false;hist=[];topLv=1;goalNew=false;rowNew='';
  for(let k=0;k<2;k++)spawn(true);earn1();ui();$('msg').classList.remove('show');saveGame()}
function resume(g){stopSolve();load(g.grid);score=+g.score||0;moves=+g.moves||0;topLv=Math.max(1,...g.grid.map(v=>lg(v)));over=false;goalNew=false;rowNew='';
  // a game marked as won with no tile at this player's goal (a higher goal, or a new top level) can win again
  won=!!g.won&&topLv>=goalLv;
  hist=Array.isArray(g.hist)?g.hist.filter(h=>h&&validGrid(h.m)):[];$('msg').classList.remove('show');$('hint').classList.remove('show');
  earn1();ui();if(![0,1,2,3].some(k=>sim(flat(),k)))end(false)}
function switchMode(n){away[nightmare]={g:snap(),best};saveGame();setMode(n);
  const g=away[n]?away[n].g:savedGame(n);best=Math.max(away[n]?away[n].best:+Store.get(BK(n),0)||0,g?+g.score||0:0);g?resume(g):init()}
function spawn(rand){const m=flat();let i,v;const emp=[];m.forEach((x,k)=>{if(!x)emp.push(k)});if(!emp.length)return;
  if(rand||!nightmare){i=emp[Math.random()*emp.length|0];v=nightmare&&Math.random()>=.9?4:2}
  else{[i,v]=adversary(m);spook('drop')}
  grid[i]=mk(Math.floor(i/4),i%4,v,'new')}
function evo(){const e=$('evo');if(e.dataset.b!==theme+lang){let h='';for(let lv=1;lv<=LV;lv++)h+=(lv>1?'<i aria-hidden="true">›</i>':'')+`<span class="mini" role="img" title="${TH().label(lv)}">${hid(bf(lv))}</span>`;e.innerHTML=h;e.dataset.b=theme+lang}
  e.querySelectorAll('.mini').forEach((s,k)=>{s.classList.toggle('got',k<topLv);const n=TH().label(k+1);s.setAttribute('aria-label',k<topLv?n:tx('ladder.missing',{name:n}))})}
function ui(){$('score').textContent=score;$('best').textContent=best;$('moves').textContent=moves;$('undo').disabled=!hist.length;$('mundo').style.display=hist.length?'':'none';evo()}
// the words about an animal's level that a text may use: {name} "Rosy", {one} "bunny", {look} "Rosy bunny", {many} "Bunnies", {title} "Bunny"
const aw=(lv,k=theme)=>{const a=T[k];return {name:a.names[Math.min(Math.max(lv,1),LV)-1],one:a.one,look:a.look(lv),many:a.many,title:a.title}};
// little ones, kids and big kids hear a "Well done!" with it, and "Almost there!" one level before their goal
function toast(lv,sticker){let s=sticker?stx('toast.sticker',aw(lv)):tx('toast.new',aw(lv));
  if(who&&who!=='grown'){const p=tx('praise').split('|');s=lv===goalLv-1?tx('toast.almost',{goal:TH().look(goalLv)}):p[Math.random()*p.length|0]+' '+s}
  $('tbf').innerHTML=bf(lv);$('tbf').dataset.c=card(lv);$('tt').textContent=s;say($('tt').textContent);const t=$('toast');t.classList.toggle('stk',!!sticker);t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),sticker?2200:1600)}

// ---------- stickers: making a level of an animal for the first time puts its sticker in the book (Auto play doesn't earn them) ----------
// a text about a sticker, which has its own words in Nightmare
const stx=(k,v,n=nightmare)=>tx(n?k+'.nightmare':k,v);
function earn(lv){if(solving||!T[theme])return false;const b=1<<(lv-1),s=stkOf(),m=s[theme]|0;if(m&b)return false;
  s[theme]=m|b;stkNew++;stkBadge();saveStickers();return true}
// the smallest sticker, from starting a game or choosing an animal
const earn1=()=>{if(earn(1)&&full(theme))cheer(true)};
// a row is complete with every level's sticker, 1 to LV. A level added later makes it incomplete again until its sticker is found
const full=(k,n=nightmare)=>(stkOf(n)[k]|0)===2**LV-1;
// a ribbon, drawn here: on the celebration, the win screen and complete rows in the sticker book
const RIB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5 4.6 21.5l3.3-1.3 1.6 3.1 3-8.4z" fill="#e03170"/><path d="M16 12.5l3.4 9-3.3-1.3-1.6 3.1-3-8.4z" fill="#c2255c"/><circle cx="12" cy="9.5" r="8" fill="#f5a800"/><circle cx="12" cy="9.5" r="6" fill="#ffd43b"/><path d="M12 5.4l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 11.6 9.5 13l.6-2.8L8 8.3l2.8-.3z" fill="#fff"/></svg>';
const rowText=(k,n=nightmare)=>stx(T[k].one?'cheer':'cheer.number',aw(LV,k),n);
// the move that finds an animal's last sticker: stars burst over the board, with a happy sound.
// txt: a card with the ribbon says it too (and say() reads it). When the same move wins, the win screen says it instead (see endText).
// cheer.k: the row on the card (animal, mode), to write it again when the language changes
function cheer(txt,wait){const c=$('cheer');if(txt){cheer.k=[theme,nightmare];$('ct').textContent=rowText(theme);say($('ct').textContent)}
  c.classList.toggle('txt',!!txt);c.classList.remove('show');void c.offsetWidth;c.classList.add('show');clearTimeout(cheer.t);cheer.t=setTimeout(()=>c.classList.remove('show'),3600);cheerSnd(wait)}
$('cheer').insertAdjacentHTML('afterbegin',Array.from({length:14},(_,i)=>`<i style="--a:${i*360/14}deg;--f:${i%2?.7:1}"></i>`).join(''));$('cc').insertAdjacentHTML('afterbegin',RIB);
function stkBadge(){const b=$('stk-badge');b.textContent=stkNew;b.hidden=!stkNew;$('open-stickers').setAttribute('aria-label',stkNew?tx('stickers.new',{n:stkNew}):tx('stickers'))}
const stkCount=(k,n=nightmare)=>{let c=0;for(let m=stkOf(n)[k]|0;m;m&=m-1)c++;return c};
// a Nightmare sticker sits on a spooky card, one of five by its level (data-c, drawn in base.css and assets/cards/), in the book and in the toast
const card=lv=>lv%5;
// the sticker book has a page for each mode and opens on the one being played. Its switch looks like the game's, but only turns the page.
// Only the page shown is drawn
$('st-mode').innerHTML=$('mode').innerHTML;
$('st-mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{stickerBook(b.dataset.m==='1');$('stickers').scrollTop=0});
function stickerBook(night=nightmare){const ks=animals(),order=[theme,...ks.filter(k=>k!==theme)],all=ks.reduce((n,k)=>n+stkCount(k,night),0);
  $('st-mode').querySelectorAll('button').forEach(b=>{const on=(b.dataset.m==='1')===night;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('st-book').classList.toggle('night',night);
  $('st-sum').textContent=tx(night?'book.sum.night':'book.sum',{n:all,total:ks.length*LV})+' '+tx('book.done.sum',{n:ks.filter(k=>full(k,night)).length,total:ks.length});
  // a complete row gets a ribbon with words beside its name
  $('st-book').innerHTML=order.map(k=>`<section class="st-row"><h3>${T[k].many} <small>${tx('book.row',{n:stkCount(k,night),total:LV})}</small>${full(k,night)?` <b class="done">${RIB}${tx('book.done')}</b>`:''}</h3><div class="st-grid">${
    Array.from({length:LV},(_,i)=>i+1).map(lv=>{const got=(stkOf(night)[k]|0)&(1<<(lv-1)),n=T[k].label(lv);return `<span class="st${got?' got':''}"${night?` data-c="${card(lv)}"`:''} role="img" aria-label="${got?n:tx('book.missing',{lv})}" title="${got?n:tx('book.missing.short')}">${hid(bfT(k,lv))}</span>`}).join('')}</div></section>`).join('');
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
  let newTop=0,fresh=0,row=false,win=false;
  grid.forEach(t=>{if(t){paint(t);if(t.mg){els[t.id].classList.add('pop');delete t.mg;const lv=lg(t.v);if(lv<=LV&&earn(lv)){fresh=Math.max(fresh,lv);row=full(theme)}if(lv>topLv){topLv=lv;newTop=lv}if(lv>=goalLv&&!won){won=win=true;setTimeout(()=>end(true),300)}}}});
  // the win screen speaks for a winning move; past the last level there is nothing new to show
  if(!win){if(fresh>=2)toast(fresh,true);else if(newTop>=3&&newTop<=LV)toast(newTop)}
  if(win&&fresh===goalLv)goalNew=true;
  // a whole row: the win screen names it when this move wins, else a card does, after the animal's sound (and a top level's fanfare)
  if(row){if(win)rowNew=theme;else cheer(true,newTop>OWN?2.1:.9)}
  if(fresh>=2)stickerSnd();
  if(newTop>=2)voice(theme,newTop);else if(dead.length)popSnd(Math.max(...dead.map(([,l])=>lg(l.v))));
  score+=gain;moves++;if(score>best)best=score;
  setTimeout(()=>{spawn();ui();const f=flat();if(![0,1,2,3].some(k=>sim(f,k)))end(false);saveGame()},120)}
function undo(){if(!hist.length)return;stopSolve();const h=hist.pop();load(h.m);score=h.score;moves=h.moves;topLv=h.topLv;over=false;$('msg').classList.remove('show');$('hint').classList.remove('show');ui();saveGame()}
function endText(){if(!msgShown())return;
  if(over){$('mbf').innerHTML=bf(topLv);$('mt').textContent=tx(nightmare?'over.nightmare':'over');$('ms').textContent=tx(TH().one?'over.animal':'over.number',aw(topLv))}
  else{const nx=nextWho();$('mbf').innerHTML=bf(goalLv)+(rowNew?'<span class="rib">'+RIB+'</span>':'');$('mt').textContent=TH().win;
    $('ms').textContent=tx('win')+(goalNew?' '+stx('win.sticker',{...aw(goalLv),name:low(nm(goalLv))}):'')+(rowNew?' '+rowText(rowNew):'')+(nx?' '+tx('who.ready'):'');
    if(nx)$('next-who').textContent=tx('who.next',{goal:TH().look(nx.lv)})}
  fitMt()}
// a long one-word heading (German "Regenbogenschildkröte!") gets smaller until it fits the board, down to 16px
function fitMt(){const h=$('mt'),w=$('msg').clientWidth-32;h.style.fontSize='';let s=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>w&&s>16){s-=2;h.style.fontSize=s+'px'}}
function end(win){const nx=win&&nextWho();$('next-who').style.display=nx?'':'none';
  if(win){$('cont').style.display='';if(rowNew)cheer(false,1.8)}else{over=true;stopSolve();$('cont').style.display='none';if(nightmare&&AC)spook('over')}
  ui();$('msg').classList.add('show');endText();say($('mt').textContent+' '+$('ms').textContent);
  // keyboard players land on the next step: the next goal or Keep going after a win, Play again when the game is over
  $(nx?'next-who':win?'cont':'again').focus()}
const DIRS=['left','right','up','down'],ARW=['←','→','↑','↓'],NUD=['translateX(-14px)','translateX(14px)','translateY(-14px)','translateY(14px)'];
// in Nightmare the hint shows the key to press, which is the opposite of where the tiles go
function hint(){if(over)return;const d=solveMove(flat());if(d<0)return;const k=nightmare?d^1:d,h=$('hint');h.textContent=ARW[k];say(tx((nightmare?'hint.press.':'hint.go.')+DIRS[k]));h.style.setProperty('--n',NUD[k]);h.classList.remove('show');void h.offsetWidth;h.classList.add('show');clearTimeout(hint.t);hint.t=setTimeout(()=>h.classList.remove('show'),1900)}

// ---------- characters, mode, sound and music ----------
// the character a new player starts with, also used when the saved one no longer exists (the first in the picker if it is missing too)
const FIRST='numbers';
const firstTheme=()=>Object.hasOwn(T,FIRST)?FIRST:animals()[0];
function setTheme(t){if(!Object.hasOwn(T,t))t=firstTheme();theme=t;
  const th=TH(),r=document.documentElement.style;for(const k in th.vars)r.setProperty('--'+k,th.vars[k]);
  barColor();
  $('hw').textContent=th.title;$('sub').innerHTML=$('help-sub').innerHTML=th.sub;
  // How to play names the top levels and this player's goal, like "The biggest ones are King bear, Diamond bear and Moon bear. Make the Moon bear to win"
  $('help-top').innerHTML=tx('help.top',{tops:list(TOPS.map((_,i)=>'<b>'+th.look(OWN+i+1)+'</b>')),goal:th.look(goalLv),one:th.one});
  $('evot').textContent=tx('ladder',aw(1));
  document.querySelectorAll('#pick button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    // with many animals the phone picker is a row that scrolls sideways: keep the chosen one in view
    if(on){const p=$('pick'),r=b.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollLeft+=r.left-q.left-(q.width-r.width)/2}});
  // meeting an animal gives its smallest sticker; the others are earned by playing
  if(grid){earn1();load(flat());ui();endText()}
  saveSettings()}
// the browser bar color follows the page: the theme's color, or night dark in Nightmare
function barColor(){document.querySelector('meta[name="theme-color"]').setAttribute('content',nightmare?'#120a1c':TH().vars.bg1)}
function setMode(n){nightmare=n;document.body.classList.toggle('hard',n);barColor();
  $('board').setAttribute('aria-label',tx('board')+(n?' '+tx('board.reversed'):''));
  document.querySelectorAll('#mode button').forEach(x=>{const on=(x.dataset.m==='1')===n;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}

// the picker and the Credits window are built once the animal files have loaded (see start), and again when the language changes
function buildPicker(){$('pick').classList.toggle('many',animals().length>8);
$('pick').innerHTML=animals().map(k=>`<button type="button" data-t="${k}" title="${T[k].many}"><span aria-hidden="true">${bfT(k,3)}</span><em>${T[k].many}</em></button>`).join('');
document.querySelectorAll('#pick button').forEach(b=>b.onclick=()=>{setTheme(b.dataset.t);voice(b.dataset.t,3)});
// Credits window: recordings from the animal files first, then the sounds made inside the game (the recordings' own credits stay as written)
(()=>{const ul=$('snd-credits'),own=animals().filter(k=>!T[k].sound).map(k=>low(T[k].many)),li=(b,s,en)=>{const e=document.createElement('li'),h=document.createElement('b'),c=document.createElement(en?'bdi':'span');e.className='own';h.textContent=b+tx('colon');c.textContent=s;if(en)c.lang='en';e.append(h,' ',c);return e};
  ul.querySelectorAll('.own').forEach(e=>e.remove());
  ul.prepend(...animals().filter(k=>T[k].sound).map(k=>li(T[k].title,T[k].credit,true)));
  ul.append(li(cap(list([...own,tx('credits.music')])),tx('credits.inside')))})()}
// ---------- languages: the Language window has a button per language, each written in its own language ----------
function langBtn(){const b=$('open-langs'),n=LANGS[lang].name;b.hidden=langList().length<2;$('lang-now').textContent=n;$('lang-now').lang=lang;b.setAttribute('aria-label',tx('langs.button',{name:n}))}
function buildLangs(){const l=$('langs-list');l.innerHTML=langList().map(c=>`<button type="button" data-l="${c}" lang="${c}" dir="${LANGS[c].dir||'ltr'}" class="${c===lang?'on':''}" aria-pressed="${c===lang}">${LANGS[c].name}</button>`).join('');
  l.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=$('langs');d.close?d.close():d.removeAttribute('open');setLanguage(b.dataset.l)})}
// writes the whole game again in another language; the board, the game and the stickers stay as they are
// narrow phones: the links at the bottom stay on one row. Words differ in width by language, and the device's own font shows until the game's has loaded,
// so if they wrap, their words shrink half a pixel at a time, down to 9px; if even that doesn't fit, they keep their size on two rows
const foot=document.querySelector('footer');
function fitFoot(){foot.style.removeProperty('--ff');if(innerWidth>420)return;
  const bs=[...foot.querySelectorAll('button:not([hidden])')],rows=()=>new Set(bs.map(b=>{const r=b.getBoundingClientRect();return Math.round((r.top+r.bottom)/8)})).size;
  if(rows()<2)return;for(let s=parseFloat(getComputedStyle(bs[0]).fontSize)-.5;s>8.5;s-=.5){foot.style.setProperty('--ff',Math.max(s,9)+'px');if(rows()<2)return}foot.style.removeProperty('--ff')}
// again when the screen turns, the language changes, Install app shows up or a font finishes loading
addEventListener('resize',fitFoot);let footW=0;new ResizeObserver(()=>{const w=innerWidth+'/'+foot.querySelectorAll('button:not([hidden])').length+'/'+lang;if(w!==footW){footW=w;fitFoot()}}).observe(foot);
document.fonts?.addEventListener?.('loadingdone',fitFoot);
function setLanguage(c){setLang(c);animalWords();langBtn();buildPicker();setMode(nightmare);stkBadge();soundBtn();musicBtn();
  if(solving)$('solve').textContent=tx('stop');setTheme(theme);if(cheer.k)$('ct').textContent=rowText(...cheer.k);bedBtn();fitFoot();say(tx('langs.now'))}
$('inner').addEventListener('click',e=>{const t=e.target.closest('.t');if(t&&t.firstChild.dataset.v)voice(theme,lg(+t.firstChild.dataset.v))});
$('mus').onclick=()=>{musicOn=!musicOn;musicBtn();musicOn?startMusic():stopMusic();saveSettings()};
$('snd').onclick=()=>{soundOn=!soundOn;soundBtn();if(soundOn)voice(theme,1);saveSettings()};
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>{const n=b.dataset.m==='1';if(n===nightmare)return;switchMode(n);if(n)spook('start');saveSettings()});
$('again').onclick=init;$('new').onclick=init;$('undo').onclick=undo;$('mundo').onclick=undo;$('hintb').onclick=hint;
for(const id of['help','credits','stickers','langs','bedtime']){const d=$(id);
  // open at the top: the browser focuses the button at the bottom, which would scroll a long window down
  $('open-'+id).onclick=()=>{if(id==='stickers')stickerBook();if(id==='help')whoList($('who-help'));if(id==='langs')buildLangs();if(id==='bedtime')bedList();d.showModal?d.showModal():d.setAttribute('open','');d.scrollTop=0};
  $(id+'-close').onclick=()=>d.close?d.close():d.removeAttribute('open')}
// tapping outside any window closes it (the backdrop counts as the dialog itself, so check where the tap was)
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target!==d||!d.close)return;const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}));
$('cont').onclick=()=>$('msg').classList.remove('show');
$('next-who').onclick=()=>{const nx=nextWho();if(nx)setWho(nx.id);$('msg').classList.remove('show')};
$('solve').onclick=()=>{if(solving){stopSolve();return}if(over)return;solving=true;$('solve').textContent=tx('stop');$('solve').classList.add('p');solveStep()};

// ---------- who's playing: little ones, kids, big kids and grown-ups each play to their own goal (WHO and goalLv in top-levels.js) ----------
// Asked on the first visit (and once by players from before the question), changed any time in How to play, and after a win the
// next group's goal is offered. Saved with the settings. Until the player picks, the goal is the grown-ups' (the last level)
let who='';
const whoOf=id=>WHO.find(w=>w.id===id),nextWho=()=>who&&who!=='grown'?WHO[WHO.findIndex(w=>w.id===who)+1]:null;
function useWho(id){const w=whoOf(id);who=w?id:'';goalLv=w?w.lv:LV;animalWords()}
// a new goal keeps the game: one already passed counts as won (no surprise win screen), a higher one can be won
function setWho(id){if(!whoOf(id))return;useWho(id);setTheme(theme);if(!over)won=topLv>=goalLv;whoOn();saveSettings();
  say(tx('who.'+id)+'. '+tx('who.goal',{goal:TH().look(goalLv)}))}
// four big buttons, each with its goal's picture in the chosen animal: in the first-visit window and in How to play
function whoList(el){el.innerHTML=WHO.map(w=>`<button type="button" data-w="${w.id}"><span class="who-pic" style="background:${TH().pal[w.lv-1][3]}" aria-hidden="true">${bf(w.lv)}</span><b>${tx('who.'+w.id)}</b><small>${tx('who.'+w.id+'.age')}</small><small>${tx('who.goal',{goal:TH().look(w.lv)})}</small></button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{setWho(b.dataset.w);if(el.id==='who-list'){const d=$('who');d.close?d.close():d.removeAttribute('open')}});whoOn()}
function whoOn(){document.querySelectorAll('.who-list button').forEach(b=>{const on=b.dataset.w===(who||'grown');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
// Escape or a tap outside closes it without a choice: the goal stays the grown-ups' and the question comes back next visit
function askWho(){const d=$('who');if(document.querySelector('dialog[open]'))return;whoList($('who-list'));d.showModal?d.showModal():d.setAttribute('open','')}

// ---------- bedtime: a grown-up picks 10, 15 or 20 minutes. When they are up, Auto play stops, the music fades, the game is saved
// (the normal way, only if saving is allowed) and a calm Good night window shows. It counts real time (Date.now), so it stays right
// while the tab is in the background. Nothing about it is stored: it is for this visit only
const BED=[0,10,15,20],MIN=60000;
let bedEnd=0,bedMin=0,bedT=null;
const bedLeft=()=>bedEnd?Math.max(0,bedEnd-Date.now()):0;
// starts the timer for ms milliseconds, or turns it off with 0. min is the chosen button; tests pass a few milliseconds
function bedtime(ms,min=0){bedEnd=ms>0?Date.now()+ms:0;bedMin=bedEnd?min:0;bedCheck()}
function bedCheck(){clearTimeout(bedT);if(bedEnd&&!bedLeft()){bedEnd=bedMin=0;bedBtn();goodNight();return}bedBtn();if(bedEnd)bedT=setTimeout(bedCheck,Math.min(bedLeft(),1000))}
// the moon at the bottom shows the minutes left ("12 min", or a "12" badge on narrow phones), and its name says them ("Bedtime in 12 minutes")
function bedBtn(){const n=Math.ceil(bedLeft()/MIN),b=$('open-bedtime'),s=bedEnd?tx('bed.in',{n}):tx('bed.off');
  b.classList.toggle('on',!!bedEnd);b.setAttribute('aria-label',bedEnd?s:tx('bedtime'));b.title=s;$('bed-left').textContent=s;
  $('bed-now').textContent=bedEnd?tx('bed.min',{n}):tx('bedtime');$('bed-n').textContent=bedEnd?n:''}
// the Bedtime window: Off, 10, 15 and 20 minutes. Choosing one starts it and closes the window
function bedList(){const l=$('bed-list');l.innerHTML=BED.map(m=>`<button type="button" data-b="${m}" class="${m===bedMin?'on':''}" aria-pressed="${m===bedMin}">${m?tx('bed.min',{n:m}):tx('off')}</button>`).join('');
  l.querySelectorAll('button').forEach(b=>b.onclick=()=>{const m=+b.dataset.b;bedtime(m*MIN,m);$('bedtime').close();say(m?tx('bed.in',{n:m}):tx('bed.off'))});bedBtn()}
function goodNight(){stopSolve();fadeMusic(5);saveGame();document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  document.body.classList.add('sleepy');$('gn-text').textContent=tx(Store.allowed()?'night.saved':'night.text');
  const d=$('goodnight');d.showModal?d.showModal():d.setAttribute('open','');$('gn-ok').focus();say($('gn-title').textContent+' '+$('gn-text').textContent)}
// Good night, Escape and a tap outside close it, and the timer stays off; "5 more minutes" starts 5 minutes.
// The board wakes up when the window closes, however it closes (watched on its open attribute: Chrome doesn't always send 'close' after Escape)
const gnShut=()=>{const d=$('goodnight');d.close?d.close():d.removeAttribute('open')};
$('gn-ok').onclick=gnShut;
$('gn-more').onclick=()=>{bedtime(5*MIN,5);gnShut();say(tx('bed.in',{n:5}))};
new MutationObserver(()=>{if(!$('goodnight').open)document.body.classList.remove('sleepy')}).observe($('goodnight'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',bedCheck);
bedBtn();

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
// Allow saving brings back what was saved before (also after a new VERSION of the privacy text asked again, which hides it but keeps it),
// merged with this visit: each mode's stickers add up, each best is the larger one, a mode's game from this visit stays only if it has moves,
// and a setting stays as this visit has it only if the player changed it (the mode also when its game has moves). Then it all is saved.
// Before the animals are ready there is nothing to merge: start() reads the saved data itself.
addEventListener('consentchange',e=>{if(e.detail.save&&grid)welcomeBack()});
// the settings the game started this visit with (set at the end of start), to see which ones the player changed
let first={};
const setts=()=>({theme,sound:soundOn,music:musicOn,nightmare,lang,who});
function welcomeBack(){oldNight();
  const s=Store.get('settings',{}),c=setts(),ch=k=>c[k]!==first[k],cur=nightmare,live=snap(),th=!ch('theme')&&Object.hasOwn(T,s.theme)?s.theme:'';
  for(const n of[false,true]){const o=stkOf(n),sv=validStickers(Store.get(SK(n),{}));for(const k in sv)o[k]=(o[k]|0)|sv[k]}
  // who is playing comes back first: the saved games below win against its goal
  const wc=!ch('who')&&whoOf(s.who)&&s.who!==who;if(wc){useWho(s.who);setTheme(theme)}
  away[cur]={g:live,best};
  for(const n of[false,true]){const a=away[n],g=a&&a.g.moves>0?a.g:savedGame(n)||a?.g;
    if(g)away[n]={g,best:Math.max(+Store.get(BK(n),0)||0,a?a.best:0,+g.score||0)}}
  if(typeof s.sound==='boolean'&&!ch('sound')){soundOn=s.sound;soundBtn()}
  if(typeof s.music==='boolean'&&!ch('music')&&s.music!==musicOn){musicOn=s.music;musicBtn();musicOn?startMusic():stopMusic()}
  const n=typeof s.nightmare==='boolean'&&!ch('nightmare')&&!moves?s.nightmare:cur,a=away[n];delete away[n];
  if(n!==cur)setMode(n);
  // the saved animal is back before its game is, so the smallest sticker goes to that animal in that mode
  if(th)theme=th;
  if(a&&a.g===live){best=a.best;if(wc&&!over)won=topLv>=goalLv;ui()}else if(a){best=a.best;resume(a.g)}else{best=+Store.get(BK(n),0)||0;init()}
  if(th)setTheme(th);
  if(!ch('lang')&&LANGS[s.lang]&&s.lang!==lang)setLanguage(s.lang);
  stkBadge();saveSettings();saveGame();saveAway();saveStickers()}
addEventListener('datacleared',()=>{best=score;away={};stk={};stkN={};stkNew=0;stkBadge();ui();if(Store.allowed()){saveSettings();saveGame();saveStickers()}});

// ---------- start: wait for the animals, then restore saved progress if the player allowed saving ----------
animalsReady.then(function start(){
  if(!animals().length){$('mt').textContent='No animals found';$('ms').textContent='Start the game with npm run dev.';$('msg').classList.add('show');return}
  buildPicker();langBtn();
  const s=Store.get('settings',{});theme=firstTheme();
  soundOn=s.sound!==false;musicOn=s.music!==false;setMode(s.nightmare===true);
  stk=validStickers(Store.get(SK(false),{}));stkN=validStickers(Store.get(SK(true),{}));
  useWho(whoOf(s.who)?s.who:'');soundBtn();musicBtn();setTheme(s.theme);
  oldNight();
  const g=savedGame(nightmare);best=Math.max(+Store.get(BK(nightmare),0)||0,g?+g.score||0:0);
  g?resume(g):init();first=setts();
  // a new player, or one from before the question, picks who is playing
  if(!who)askWho();
});
