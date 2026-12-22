/* Sleepy 2048 - the shared parts for characters.
 * Every character has its own file in src/animals/, which calls addAnimal({...}) (see docs/adding-an-animal.md).
 * There is no list to keep up to date: the build writes animals/list.json, and animalsReady loads every file in it.
 * Here: drawing helpers the animal files can use (sparkles, crown, bow, eyes), shared gradients,
 * addAnimal() and the functions the game uses to draw a level.
 * The top levels (King, Diamond...) and the number of levels (OWN, TOPS, LV, topOf) are in top-levels.js, loaded just before this file.
 */
'use strict';
const N=4;
const $=id=>document.getElementById(id);
// ---------- characters ----------
const OL='#3a3550';

// shared gradients: use them in pal as 'url(#rainbow)' or 'url(#ocean)', plus the top levels' fades (TOP_GRAD in top-levels.js), like 'url(#gold)'
const GRAD={rainbow:['#ff8787','#ffe066 .25','#8ce99a .5','#74c0fc .75','#e599f7 1'],ocean:['#a5d8ff','#1c5dff 1'],...TOP_GRAD};
const DEFS='<defs>'+Object.entries(GRAD).map(([id,st])=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${st.map(s=>s.split(' ')).map(([c,o])=>`<stop offset="${o||0}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+'</defs>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+DEFS+'</svg>');
const sparkles=c=>`<g fill="${c}"><circle class="sp" cx="12" cy="18" r="3"/><circle class="sp" cx="90" cy="90" r="3"/><circle class="sp" cx="10" cy="86" r="2.4"/><circle class="sp" cx="90" cy="10" r="2.4"/></g>`;
// the crown of top level t (a TOPS entry, the first one if left out), moved down by dy and right by dx, with its jewel from GEMS
const crown=(dy,dx=0,t=TOPS[0])=>`<g transform="translate(${dx} ${dy})"><path d="M37 45l5 6 8-11 8 11 5-6-2 10H39z" fill="${t.crown}" stroke="${t.deep}" stroke-width="1.6" stroke-linejoin="round"/>${GEMS[t.gem](t)}</g>`;
const bow=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-15)"><path d="M0 0L-9 -6V6ZM0 0L9 -6V6Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><circle r="2.8" fill="${c}" stroke="${OL}" stroke-width="1.4"/></g>`;
const eyes=(x1,x2,y,dark)=>`<g class="ey"><circle cx="${x1}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/><circle cx="${x2}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/>${dark?`<circle cx="${x1+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/><circle cx="${x2+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/>`:''}<circle cx="${x1+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/><circle cx="${x2+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/></g>`;

// ---------- animals ----------
// T holds every animal by id. Optional settings get their defaults here; `npm run check` verifies the rest.
// The top levels are added to each animal here: names from TOPS (or from names(lv) when it is a function), colors from top(t).
// names may go past OWN to give a top level the animal's own name (the butterfly's King is 'Golden').
// {goal} in sub becomes the goal's name, like "diamond bear", in the goal's color.
const T={};
function addAnimal(a){
  const one=a.one,many=a.many.toLowerCase(),g=TOPS[TOPS.length-1],
    names=typeof a.names==='function'?Array.from({length:LV},(_,i)=>String(a.names(i+1))):[...a.names,...TOPS.slice(a.names.length-OWN).map(t=>t.name)],
    goal=(names[LV-1]+' '+one).trim(),
    d={order:100,title:one&&one[0].toUpperCase()+one.slice(1),
    sub:`Slide the ${many}. When two of the <b>same</b> ${one} meet, they become a new, bigger one! Can you reach the {goal}?`,
    win:goal[0].toUpperCase()+goal.slice(1)+'!',size:lv=>Math.min(68+lv*2.8,98)},
    x=T[a.id]={...d,...a,names,pal:[...a.pal,...TOPS.map(t=>a.top(t))],vars:{ov:a.vars.bg1+'eb',...a.vars}};
  x.sub=x.sub.replace('{goal}',`<b class="goal" style="--ink:${g.ink};--night:${g.night}">${goal.toLowerCase()}</b>`);
  // in an animal's css, & stands for its own class
  if(a.css)document.head.insertAdjacentHTML('beforeend',`<style>${a.css.replaceAll('&','.bf-'+a.id)}</style>`)}
// Loads every animal file named in animals/list.json (written by `npm run build`, so this needs `npm run dev`, not the file from disk).
// A file that fails to load or run is skipped, so one broken animal can't stop the game.
const animalsReady=fetch('animals/list.json').then(r=>r.json()).then(files=>Promise.all(files.map(f=>new Promise(ok=>{
  const s=document.createElement('script');s.src='animals/'+f;s.onload=s.onerror=ok;document.head.append(s)})))).catch(()=>{});
// animal ids in the order of the picker
const animals=()=>Object.keys(T).sort((a,b)=>T[a].order-T[b].order||(a<b?-1:1));
let theme='';
const BF={};
// draw gets the level, its colors and its TOPS entry (null below the top levels). The top levels glow in their own color.
function svgOf(th,lv){const a=T[th],t=topOf(lv),sz=a.size(lv);return `<svg class="bf bf-${th}${t?' glow':''}" viewBox="0 0 100 100" style="width:${sz}%;height:${sz}%${t?';--glow:'+t.glow:''}">${a.draw(lv,a.pal[lv-1],t)}</svg>`}
function bfT(th,lv){lv=Math.min(Math.max(lv,1),LV);const k=th+lv;return BF[k]||(BF[k]=svgOf(th,lv))}
const bf=lv=>bfT(theme,lv);
const TH=()=>T[theme];
const nm=lv=>TH().names[Math.min(Math.max(lv,1),LV)-1];
