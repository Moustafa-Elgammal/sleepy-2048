/* Sleepy 2048 - the shared parts for characters.
 * Every character has its own file in src/animals/, which calls addAnimal({...}) (see DEVELOPMENT.md).
 * There is no list to keep up to date: the build writes animals/list.json, and loadAnimals() loads every file in it.
 * Here: the number of levels (LV), drawing helpers the animal files can use (sparkles, crown, bow, eyes), shared gradients,
 * addAnimal() and the functions the game uses to draw a level.
 */
'use strict';
const N=4;
// the number of levels: 2 to 4096. Level 11 (2048) is the golden king, level 12 (4096) the diamond one, and making it wins
const LV=12;
const $=id=>document.getElementById(id);
// ---------- characters ----------
const OL='#3a3550';
// shared gradients: use them in pal as 'url(#rainbow)', 'url(#gold)', 'url(#diamond)' or 'url(#ocean)'
const GRAD={rainbow:['#ff8787','#ffe066 .25','#8ce99a .5','#74c0fc .75','#e599f7 1'],gold:['#fff9c4','#ffd43b .55','#f59f00 1'],diamond:['#ffffff','#c5f6fa .3','#a5d8ff .55','#e5dbff .8','#ffffff 1'],ocean:['#a5d8ff','#1c5dff 1']};
const DEFS='<defs>'+Object.entries(GRAD).map(([id,st])=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${st.map(s=>s.split(' ')).map(([c,o])=>`<stop offset="${o||0}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+'</defs>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+DEFS+'</svg>');
const sparkles=c=>`<g fill="${c}"><circle class="sp" cx="12" cy="18" r="3"/><circle class="sp" cx="90" cy="90" r="3"/><circle class="sp" cx="10" cy="86" r="2.4"/><circle class="sp" cx="90" cy="10" r="2.4"/></g>`;
// the golden crown, or with dia the diamond crown (level 12): icy, with a cut gem and a glint on each point
const crown=(dy,dx=0,dia)=>`<g transform="translate(${dx} ${dy})"><path d="M37 45l5 6 8-11 8 11 5-6-2 10H39z" fill="${dia?'url(#diamond)':'#ffd43b'}" stroke="${dia?'#1971c2':'#c77700'}" stroke-width="1.6" stroke-linejoin="round"/>${dia?'<path d="M47 47l1.4-2h3.2l1.4 2-3 4z" fill="#d0ebff" stroke="#1971c2" stroke-width="1" stroke-linejoin="round"/><g fill="#fff" stroke="#1971c2" stroke-width=".8"><circle cx="37" cy="45" r="1.5"/><circle cx="50" cy="40" r="1.7"/><circle cx="63" cy="45" r="1.5"/></g>':'<circle cx="50" cy="48" r="2" fill="#e03131"/>'}</g>`;
const bow=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-15)"><path d="M0 0L-9 -6V6ZM0 0L9 -6V6Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><circle r="2.8" fill="${c}" stroke="${OL}" stroke-width="1.4"/></g>`;
const eyes=(x1,x2,y,dark)=>`<g class="ey"><circle cx="${x1}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/><circle cx="${x2}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/>${dark?`<circle cx="${x1+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/><circle cx="${x2+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/>`:''}<circle cx="${x1+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/><circle cx="${x2+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/></g>`;

// ---------- animals ----------
// T holds every animal by id. Optional settings get their defaults here; `npm run check` verifies the rest.
const T={};
function addAnimal(a){
  const one=a.one,many=a.many.toLowerCase(),d={order:100,title:one&&one[0].toUpperCase()+one.slice(1),
    sub:`Slide the ${many}. When two of the <b>same</b> ${one} meet, they become a new, bigger one! Can you reach the <b class="dia">diamond ${one}</b>?`,
    win:`Diamond ${one}!`,size:lv=>Math.min(68+lv*2.8,98)};
  T[a.id]={...d,...a,vars:{ov:a.vars.bg1+'eb',...a.vars}};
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
// the two top levels glow: gold at 11, blue at 12 (dia)
function svgOf(th,lv){const a=T[th],sz=a.size(lv);return `<svg class="bf bf-${th}${lv>=11?' glow':''}${lv===12?' dia':''}" viewBox="0 0 100 100" style="width:${sz}%;height:${sz}%">${a.draw(lv,a.pal[lv-1])}</svg>`}
function bfT(th,lv){lv=Math.min(Math.max(lv,1),LV);const k=th+lv;return BF[k]||(BF[k]=svgOf(th,lv))}
const bf=lv=>bfT(theme,lv);
const TH=()=>T[theme];
const nm=lv=>TH().names[Math.min(Math.max(lv,1),LV)-1];
