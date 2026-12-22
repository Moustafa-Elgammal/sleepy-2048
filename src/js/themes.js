/* Sleepy 2048 - the shared parts for characters.
 * Every character has its own file in src/animals/, which calls addAnimal({...}) (see docs/adding-an-animal.md).
 * There is no list to keep up to date: the build writes animals/list.json, and animalsReady loads every file in it.
 * Here: drawing helpers the animal files can use (sparkles, crown, bow, eyes), shared gradients,
 * addAnimal() and the functions the game uses to draw a level.
 * The top levels (King, Diamond...) and the number of levels (OWN, TOPS, LV, topOf) are in top-levels.js, loaded before this file,
 * and the languages (LANGS, lang, tx) in i18n.js. An animal's words in other languages are in the language files (lang/*.js).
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
// The top levels are added to each animal: their colors from top(t), their names from TOPS (or from names(lv) when it is a function).
// names may go past OWN to give a top level the animal's own name (the butterfly's King is 'Golden').
// RAW keeps each file's own (English) words, so words() can write them again in another language.
const T={},RAW={};
const cap=s=>s&&s[0].toUpperCase()+s.slice(1);
function addAnimal(a){RAW[a.id]=a;
  T[a.id]={order:100,size:lv=>Math.min(68+lv*2.8,98),...a,pal:[...a.pal,...TOPS.map(t=>a.top(t))],vars:{ov:a.vars.bg1+'eb',...a.vars}};
  words(a.id);
  // in an animal's css, & stands for its own class
  if(a.css)document.head.insertAdjacentHTML('beforeend',`<style>${a.css.replaceAll('&','.bf-'+a.id)}</style>`)}
// An animal's words in the chosen language: its entry in the language file (animals:{id:{...}}), or its own English words when there is none.
// look(name,one) puts a level's name and the animal together: "Rosy bunny" (look(lv) here). A language may change the order (Arabic puts the animal first).
// A language names the top levels in tops; when its word changes with the animal (Arabic: masculine, feminine), it gives a list and the animal its form.
// label(lv) is how the ladder and the sticker book name a level: the name alone ("Rosy"), or the look in languages where a name can't stand alone.
// {goal} in sub becomes the goal's name, like "moon bear", in the goal's color (a top level's ink and night colors, else the animal's accent).
// The goal is goalLv (top-levels.js), which depends on who is playing, so animalWords() runs again when it changes.
function words(id){const a=RAW[id],L=LANGS[lang]||{},w=lang!=='en'&&L.animals&&L.animals[id],s=w||a,
    join=w&&L.look||((n,o)=>(n+' '+o).trim()),
    top=t=>{const n=w?L.tops?.[t.name]:null;return n==null?t.name:Array.isArray(n)?n[w.form|0]??n[0]:n},
    ns=s.names||a.names,
    names=typeof ns==='function'?Array.from({length:LV},(_,i)=>String(ns(i+1))):[...ns,...TOPS.slice(ns.length-OWN).map(top)],
    one=s.one??a.one,many=s.many||a.many,on=w?lang:'en',g=topOf(goalLv),
    at=lv=>Math.min(Math.max(lv,1),LV),look=lv=>join(names[at(lv)-1],one),goal=look(goalLv);
  Object.assign(T[id],{one,many,names,look,label:lv=>w&&L.bare===false?look(lv):names[at(lv)-1],title:s.title||cap(one),
    sub:(s.sub||tx('animal.sub',{many:many.toLowerCase(),one},on)).replace('{goal}',`<b class="goal" style="${g?`--ink:${g.ink};--night:${g.night}`:'--ink:var(--accd);--night:var(--acc)'}">${goal.toLowerCase()}</b>`),
    win:s.win||tx('animal.win',{goal:cap(goal)},on)})}
// writes every animal's words again, after the language changes
function animalWords(){for(const id in RAW)words(id)}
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
