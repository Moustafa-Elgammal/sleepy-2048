/* Sleepy 2048 - characters.
 * Every character is an original SVG drawing built in code, one per level (1-11).
 * Each theme has: colors (vars), texts, names, a palette and svg(level).
 * Animations for these drawings live in css/animations.css (classes bf-b, bf-r, ...).
 */
'use strict';
const N=4;
const $=id=>document.getElementById(id);
// ---------- characters ----------
const OL='#3a3550';
const DEFS='<defs>'+
 '<linearGradient id="bgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5d8ff"/><stop offset="1" stop-color="#1c5dff"/></linearGradient>'+
 ['b','r','e','a','f','s','t'].map(k=>`<linearGradient id="${k}gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8787"/><stop offset=".25" stop-color="#ffe066"/><stop offset=".5" stop-color="#8ce99a"/><stop offset=".75" stop-color="#74c0fc"/><stop offset="1" stop-color="#e599f7"/></linearGradient><linearGradient id="${k}gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff9c4"/><stop offset=".55" stop-color="#ffd43b"/><stop offset="1" stop-color="#f59f00"/></linearGradient>`).join('')+
 '</defs>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute">'+DEFS+'</svg>');
const sparkles=c=>`<g fill="${c}"><circle class="sp" cx="12" cy="18" r="3"/><circle class="sp" cx="90" cy="90" r="3"/><circle class="sp" cx="10" cy="86" r="2.4"/><circle class="sp" cx="90" cy="10" r="2.4"/></g>`;
const crown=(dy,dx=0)=>`<g transform="translate(${dx} ${dy})"><path d="M37 45l5 6 8-11 8 11 5-6-2 10H39z" fill="#ffd43b" stroke="#c77700" stroke-width="1.6" stroke-linejoin="round"/><circle cx="50" cy="48" r="2" fill="#e03131"/></g>`;
const bow=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-15)"><path d="M0 0L-9 -6V6ZM0 0L9 -6V6Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><circle r="2.8" fill="${c}" stroke="${OL}" stroke-width="1.4"/></g>`;
const eyes=(x1,x2,y,dark)=>`<g class="ey"><circle cx="${x1}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/><circle cx="${x2}" cy="${y}" r="3.9" fill="${dark?'#fff':OL}"/>${dark?`<circle cx="${x1+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/><circle cx="${x2+.5}" cy="${y+.5}" r="2.4" fill="#2b2233"/>`:''}<circle cx="${x1+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/><circle cx="${x2+1.4}" cy="${y-1.5}" r="1.3" fill="#fff"/></g>`;
const wrap=(cls,lv,sz,body)=>`<svg class="bf ${cls}${lv===11?' glow':''}" viewBox="0 0 100 100" style="width:${sz}%;height:${sz}%">${body}</svg>`;

const T={
butterfly:{key:'b',one:'butterfly',many:'Butterflies',title:'Butterfly',
 vars:{bg1:'#e9f7ff',bg2:'#fff4fb',panel:'#b9e1f5',cell:'#dcf1fb',acc:'#ff5fa2',accd:'#d43c80',ok:'#2bb673',okd:'#1d8a56',ov:'rgba(233,247,255,.9)'},
 sub:'Slide the butterflies. When two of the <b>same</b> butterfly touch, they become a new, bigger one! Can you grow the <b style="color:#e0a400">golden butterfly</b>?',
 win:'Golden butterfly!',
 names:['Sunny','Peachy','Rosie','Sky','Leafy','Violet','Ruby','Splash','Blue Star','Rainbow','Golden'],
 // [wing, edge, spots, tile]
 pal:[['#ffe066','#f4a100','#fff6c7','#fffbea'],['#ffb347','#e8590c','#fff0d9','#fff3e4'],['#ff8cc6','#d6336c','#ffe3f1','#ffeef6'],['#74c0fc','#1971c2','#e7f5ff','#eaf6ff'],['#8ce99a','#2f9e44','#ebfbee','#edfbef'],['#b197fc','#6741d9','#f3f0ff','#f3efff'],['#ff6b6b','#c92a2a','#ffe3e3','#fff0f0'],['#3bc9db','#0b7285','#ffffff','#e6fbfd'],['url(#bgm)','#1c3fa8','#ffffff','#e7efff'],['url(#bgr)','#7048e8','#ffffff','#fdf2ff'],['url(#bgg)','#c77700','#fffde7','#fff8d6']],
 svg(lv){const[w,e,s]=this.pal[lv-1];
  let sp=`<circle cx="76" cy="32" r="6" fill="${s}"/>`;
  if(lv>=3)sp+=`<circle cx="68" cy="73" r="4.5" fill="${s}"/>`;
  if(lv>=5)sp+=`<circle cx="86" cy="25" r="3.2" fill="${e}"/>`;
  if(lv>=7)sp+=`<circle cx="62" cy="40" r="3" fill="${s}"/><circle cx="76" cy="81" r="2.6" fill="${e}"/>`;
  const wing=`<path d="M50 48C58 16 96 8 93 34C91 51 66 55 50 52Z" fill="${w}" stroke="${e}" stroke-width="3" stroke-linejoin="round"/><path d="M50 55C64 53 88 61 79 83C71 95 54 79 50 59Z" fill="${w}" stroke="${e}" stroke-width="3" stroke-linejoin="round"/>${sp}`;
  let extra='';
  if(lv>=10)extra=sparkles(lv===11?'#ffb300':'#da77f2');
  if(lv===11)extra+=crown(-18);
  return wrap('bf-b',lv,Math.min(64+lv*3.2,98),`${extra}<g class="w">${wing}</g><g transform="matrix(-1 0 0 1 100 0)"><g class="w">${wing}</g></g><path d="M48 41Q42 27 35 23M52 41Q58 27 65 23" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="35" cy="23" r="2.8" fill="${OL}"/><circle cx="65" cy="23" r="2.8" fill="${OL}"/><ellipse cx="50" cy="58" rx="4.2" ry="15" fill="${OL}"/><circle cx="50" cy="41" r="5.5" fill="${OL}"/><g class="ey"><circle cx="48" cy="40" r="1.4" fill="#fff"/><circle cx="52.4" cy="40" r="1.4" fill="#fff"/></g><path d="M47.8 43.6q2.2 1.8 4.4 0" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/>`)}},

bunny:{key:'r',one:'bunny',many:'Bunnies',title:'Bunny',
 vars:{bg1:'#f1fbe9',bg2:'#fff6ee',panel:'#c5e8b0',cell:'#e6f6dc',acc:'#ff7a59',accd:'#d95a3a',ok:'#3aa65a',okd:'#2a7d43',ov:'rgba(241,251,233,.92)'},
 sub:'Slide the bunnies. When two of the <b>same</b> bunny bump together, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king bunny</b>?',
 win:'Golden king bunny!',
 names:['Snowy','Rosy','Peach','Hazel','Misty','Cocoa','Shadow','Lilac','Cloud','Rainbow','King'],
 // [fur, inner ear/cheeks, accessory, tile]
 pal:[['#ffffff','#ffc9d6','#ff8fab','#fffaf5'],['#ffd3e6','#ff9fc4','#ffb347','#fff0f6'],['#ffd8b8','#ffb0a0','#ff6b6b','#fff1e8'],['#e6bf95','#f7b2a6','#4dabf7','#fbf1e6'],['#d3d8e0','#f5b6c8','#b197fc','#f2f4f8'],['#b07f5a','#f0a98f','#ffd43b','#f8eee6'],['#6e6680','#f2a7c0','#63e6be','#efedf4'],['#dccbff','#ffb8d9','#ff6fae','#f5f0ff'],['#a9d8ff','#ffc0d6','#ffd43b','#eef7ff'],['url(#rgr)','#ffc0d6','#ffffff','#fdf2ff'],['url(#rgg)','#ffc9a0','#e03131','#fff8d6']],
 svg(lv){const[f,p,a]=this.pal[lv-1],dark=lv===7;
  const ear=(cx,rot)=>`<g transform="rotate(${rot} ${cx} 44)"><ellipse cx="${cx}" cy="25" rx="9.5" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="${cx}" cy="27" rx="4.8" ry="14" fill="${p}"/></g>`;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(66,44,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="31" cy="78" r="1.6"/><circle cx="35" cy="81" r="1.6"/><circle cx="69" cy="78" r="1.6"/><circle cx="65" cy="81" r="1.6"/></g>`;
  if(lv===11)acc+=crown(0);
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return wrap('bf-r',lv,Math.min(66+lv*3,98),`${extra}<g class="el">${ear(39,-12)}</g><g class="er">${ear(61,12)}</g><ellipse cx="50" cy="67" rx="27" ry="23" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="35" cy="73" rx="5.5" ry="3.5" fill="${p}" opacity=".85"/><ellipse cx="65" cy="73" rx="5.5" ry="3.5" fill="${p}" opacity=".85"/><g class="ey"><circle cx="40" cy="63" r="4.2" fill="${dark?'#fff':OL}"/><circle cx="60" cy="63" r="4.2" fill="${dark?'#fff':OL}"/>${dark?'<circle cx="40.5" cy="63.5" r="2.5" fill="#2b2233"/><circle cx="60.5" cy="63.5" r="2.5" fill="#2b2233"/>':''}<circle cx="41.5" cy="61.5" r="1.4" fill="#fff"/><circle cx="61.5" cy="61.5" r="1.4" fill="#fff"/></g><path class="ns" d="M46.5 70h7l-3.5 3.6z" fill="#ff8fab" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M50 73.6v2.4M50 76q-3 3-6 .6M50 76q3 3 6 .6" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M19 69l11 1.5M19 76l11-2M81 69l-11 1.5M81 76l-11-2" stroke="${dark?'#e9e4f2':OL}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>${acc}`)}},

elephant:{key:'e',one:'elephant',many:'Elephants',title:'Elephant',
 vars:{bg1:'#fff7e6',bg2:'#eef4ff',panel:'#f3d9a4',cell:'#fbefd6',acc:'#7c5cff',accd:'#5b3fd6',ok:'#20a4a4',okd:'#167a7a',ov:'rgba(255,247,230,.92)'},
 sub:'Slide the elephants. When two of the <b>same</b> elephant meet, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king elephant</b>?',
 win:'Golden king elephant!',
 names:['Pebble','Puddle','Bubblegum','Minty','Lavender','Sandy','Stormy','Lagoon','Sapphire','Rainbow','King'],
 // [skin, inner ear/cheeks, accessory, tile]
 pal:[['#dfe3ea','#ffc9d6','#ff8fab','#f7f8fb'],['#c5dcff','#ffc6dc','#ffb347','#eef5ff'],['#ffcfe0','#ff9fc4','#7c5cff','#fff0f6'],['#bdeed2','#ffc6d3','#ff6b6b','#ecfbf2'],['#d9ccff','#ffc0dd','#20c997','#f4f0ff'],['#f0d9a8','#f7b2a6','#4dabf7','#fdf6e6'],['#8e99ad','#f2a7c0','#ffd43b','#eef0f5'],['#93e0dc','#ffc0d6','#ff6fae','#e8fbfa'],['#8fa8f7','#ffc0d6','#ffd43b','#eef2ff'],['url(#egr)','#ffc0d6','#ffffff','#fdf2ff'],['url(#egg)','#ffc9a0','#e03131','#fff8d6']],
 svg(lv){const[f,p,a]=this.pal[lv-1],dark=lv===7;
  const ear=(cx,ix)=>`<ellipse cx="${cx}" cy="52" rx="19" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="${ix}" cy="53" rx="11.5" ry="14" fill="${p}"/>`+(lv>=5&&lv<11?`<g fill="${a}"><circle cx="${cx+(cx<50?-6:6)}" cy="42" r="2.2"/><circle cx="${cx+(cx<50?-9:9)}" cy="52" r="1.8"/><circle cx="${cx+(cx<50?-6:6)}" cy="62" r="2.2"/></g>`:'');
  const tp='M50 62Q46 80 54 86Q62 90 64 82';
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(64,35,a);
  if(lv===11)acc+=crown(-14);
  const drops=lv>=6?`<g class="dr" fill="#74c0fc"><circle cx="68" cy="78" r="2.2"/><circle cx="72" cy="72" r="1.8"/><circle cx="74" cy="80" r="1.5"/></g>`:'';
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return wrap('bf-e',lv,Math.min(70+lv*2.6,98),`${extra}<g class="eal">${ear(27,30)}</g><g class="ear">${ear(73,70)}</g><ellipse cx="50" cy="52" rx="22" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><g class="tr"><path d="${tp}" fill="none" stroke="${OL}" stroke-width="12.5" stroke-linecap="round"/><path d="${tp}" fill="none" stroke="${f}" stroke-width="7.5" stroke-linecap="round"/><path d="M47.5 79h6M49.5 85h5" stroke="${OL}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>${drops}</g><ellipse cx="36" cy="60" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="64" cy="60" rx="5" ry="3.2" fill="${p}" opacity=".85"/><g class="ey"><circle cx="41" cy="51" r="4" fill="${dark?'#fff':OL}"/><circle cx="59" cy="51" r="4" fill="${dark?'#fff':OL}"/>${dark?'<circle cx="41.5" cy="51.5" r="2.4" fill="#2b2233"/><circle cx="59.5" cy="51.5" r="2.4" fill="#2b2233"/>':''}<circle cx="42.4" cy="49.6" r="1.3" fill="#fff"/><circle cx="60.4" cy="49.6" r="1.3" fill="#fff"/></g>${acc}`)}},
bear:{key:'a',one:'bear',many:'Bears',title:'Bear',
 vars:{bg1:'#fdf3e7',bg2:'#eef6ff',panel:'#e2c9a6',cell:'#f5e8d6',acc:'#e8590c',accd:'#b8470a',ok:'#2f9e44',okd:'#237a33',ov:'rgba(253,243,231,.92)'},
 sub:'Slide the bears. When two of the <b>same</b> bear give each other a hug, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king bear</b>?',
 win:'Golden king bear!',
 names:['Honey','Butter','Candy','Cinnamon','Ash','Cocoa','Polar','Lilac','Sky','Rainbow','King'],
 // [fur, inner ear/cheeks, accessory, tile]
 pal:[['#c8935e','#f2b8a0','#ff8fab','#fbf1e6'],['#f2d7a8','#ffb8a8','#4dabf7','#fff8ea'],['#ffc2d4','#ff94b4','#7c5cff','#fff0f5'],['#d9773f','#f7b29a','#ffd43b','#fdeee4'],['#b8bfcc','#f5b6c8','#ff6b6b','#f2f4f8'],['#7a5137','#e89d84','#63e6be','#f5ece5'],['#ffffff','#ffc9d6','#4dabf7','#eef6ff'],['#cbb8ff','#ffb8d9','#ffd43b','#f4f0ff'],['#9fd0ff','#ffc0d6','#ff6fae','#eef7ff'],['url(#agr)','#ffc0d6','#ffffff','#fdf2ff'],['url(#agg)','#ffc9a0','#e03131','#fff8d6']],
 svg(lv){const[f,p,a]=this.pal[lv-1],dark=lv===6;
  const ear=cx=>`<circle cx="${cx}" cy="37" r="11" fill="${f}" stroke="${OL}" stroke-width="2.6"/><circle cx="${cx}" cy="37" r="5.5" fill="${p}"/>`;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(70,47,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="27" cy="72" r="1.6"/><circle cx="30" cy="76" r="1.6"/><circle cx="73" cy="72" r="1.6"/><circle cx="70" cy="76" r="1.6"/></g>`;
  if(lv===11)acc+=crown(-18);
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return wrap('bf-a',lv,Math.min(68+lv*2.8,98),`${extra}<g class="bl">${ear(29)}</g><g class="br">${ear(71)}</g><ellipse cx="50" cy="60" rx="28" ry="25" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="33" cy="67" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="67" cy="67" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="50" cy="70" rx="12" ry="9" fill="#fff3e0" opacity=".92"/>${eyes(39,61,57,dark)}<ellipse class="ns" cx="50" cy="66" rx="4.6" ry="3.2" fill="${OL}"/><path d="M50 69v3M50 72q-3 3-6 .5M50 72q3 3 6 .5" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${acc}`)}},

fox:{key:'f',one:'fox',many:'Foxes',title:'Fox',
 vars:{bg1:'#fff4ec',bg2:'#f1f9ef',panel:'#ffcfa6',cell:'#ffe9d6',acc:'#ff6b2c',accd:'#d14f14',ok:'#1c9c8a',okd:'#137566',ov:'rgba(255,244,236,.92)'},
 sub:'Slide the foxes. When two of the <b>same</b> fox meet, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king fox</b>?',
 win:'Golden king fox!',
 names:['Ember','Rusty','Rosie','Sandy','Silver','Maple','Midnight','Lilac','Frost','Rainbow','King'],
 // [fur, inner ear/cheeks, accessory, tile]
 pal:[['#ffa94d','#ffe3c4','#ff8fab','#fff4e6'],['#f2643a','#ffd8c4','#4dabf7','#fff0ea'],['#ff9fc6','#ffe0ee','#7c5cff','#fff0f6'],['#f2c46d','#fff0cc','#ff6b6b','#fff8e6'],['#c3c9d6','#eef1f6','#ff8fab','#f3f5f8'],['#a0623a','#f3d2b8','#ffd43b','#f7eee6'],['#5b5266','#d9d3e3','#63e6be','#efedf4'],['#c9b3ff','#f1eaff','#ff6fae','#f5f0ff'],['#8ec5ff','#e8f4ff','#ffd43b','#eef7ff'],['url(#fgr)','#fff0f8','#ffffff','#fdf2ff'],['url(#fgg)','#fff6d6','#e03131','#fff8d6']],
 svg(lv){const[f,p,a]=this.pal[lv-1],dark=lv===7;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(64,40,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="30" cy="47" r="1.5"/><circle cx="34" cy="44" r="1.5"/><circle cx="70" cy="47" r="1.5"/><circle cx="66" cy="44" r="1.5"/></g>`;
  if(lv===11)acc+=crown(-16);
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return wrap('bf-f',lv,Math.min(68+lv*2.8,98),`${extra}<g class="fl"><path d="M24 52L26 15L48 38Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M29 43L29.5 25L41 37Z" fill="${p}"/></g><g class="fr"><path d="M76 52L74 15L52 38Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M71 43L70.5 25L59 37Z" fill="${p}"/></g><path d="M19 50Q50 26 81 50Q77 71 50 87Q23 71 19 50Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 54Q40 57 50 70Q60 57 78 54Q74 72 50 85.5Q26 72 22 54Z" fill="${p}"/><ellipse cx="33" cy="65" rx="4.5" ry="2.8" fill="#ffb3c7" opacity=".8"/><ellipse cx="67" cy="65" rx="4.5" ry="2.8" fill="#ffb3c7" opacity=".8"/>${eyes(38,62,53,dark)}<ellipse class="ns" cx="50" cy="79" rx="3.8" ry="2.8" fill="${OL}"/><path d="M50 81.6v1.8M50 83.4q-2.4 2-4.6.4M50 83.4q2.4 2 4.6.4" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>${acc}`)}},

squirrel:{key:'s',one:'squirrel',many:'Squirrels',title:'Squirrel',
 vars:{bg1:'#f4f8e8',bg2:'#fff1e4',panel:'#d9c99c',cell:'#efe6c9',acc:'#d9480f',accd:'#a8380b',ok:'#5c940d',okd:'#46710a',ov:'rgba(244,248,232,.92)'},
 sub:'Slide the squirrels. When two of the <b>same</b> squirrel share an acorn, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king squirrel</b>?',
 win:'Golden king squirrel!',
 names:['Nutmeg','Dusty','Ginger','Blossom','Minty','Hazelnut','Shadow','Lilac','Skippy','Rainbow','King'],
 // [fur, inner ear/tail stripe, accessory, tile]
 pal:[['#e0a96d','#f7dcb8','#ff8fab','#fbf3e6'],['#b5bcc7','#e9edf2','#ff6b6b','#f3f5f8'],['#e8743c','#ffd3b8','#4dabf7','#fff0e8'],['#ffb8d1','#ffe3ee','#7c5cff','#fff0f6'],['#a8e6c9','#e3f8ee','#ff6fae','#edfbf3'],['#8f5e3e','#e6c2a6','#ffd43b','#f6eee6'],['#5f5670','#d9d3e3','#63e6be','#efedf4'],['#cdb8ff','#f1eaff','#ff6fae','#f5f0ff'],['#9fd0ff','#e8f4ff','#ffd43b','#eef7ff'],['url(#sgr)','#fff0f8','#ffffff','#fdf2ff'],['url(#sgg)','#fff6d6','#e03131','#fff8d6']],
 svg(lv){const[f,p,a]=this.pal[lv-1],dark=lv===7;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(28,49,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="84" cy="44" r="1.8"/><circle cx="88" cy="56" r="1.8"/><circle cx="84" cy="68" r="1.8"/></g>`;
  if(lv===11)acc+=crown(-14,-6);
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return wrap('bf-s',lv,Math.min(68+lv*2.8,98),`${extra}<g class="tl"><path d="M58 86C92 88 99 52 87 32C79 18 60 18 60 32C60 42 74 42 76 54C78 68 66 78 58 86Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M67 29C73 25 81 29 84 38C89 54 84 70 71 79" stroke="${p}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".8"/></g><g transform="rotate(-18 31 40)"><ellipse cx="31" cy="40" rx="6.5" ry="10.5" fill="${f}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="31" cy="42" rx="3" ry="6" fill="${p}"/></g><g transform="rotate(18 57 40)"><ellipse cx="57" cy="40" rx="6.5" ry="10.5" fill="${f}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="57" cy="42" rx="3" ry="6" fill="${p}"/></g><ellipse cx="44" cy="62" rx="23" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="44" cy="71" rx="12.5" ry="8.5" fill="#fff3e0" opacity=".92"/><ellipse cx="29" cy="67" rx="4.2" ry="2.8" fill="#ffb3c7" opacity=".85"/><ellipse cx="59" cy="67" rx="4.2" ry="2.8" fill="#ffb3c7" opacity=".85"/>${eyes(36,52,58,dark)}<ellipse class="ns" cx="44" cy="66" rx="3.2" ry="2.3" fill="#ff8fab" stroke="${OL}" stroke-width="1.2"/><path d="M44 68.3v2.4" stroke="${OL}" stroke-width="1.4" stroke-linecap="round"/><path d="M41.6 70.7h4.8v4.6q0 1-1 1h-2.8q-1 0-1-1z" fill="#fff" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M44 70.7v5.6" stroke="${OL}" stroke-width=".9"/><g transform="translate(19 82) rotate(-12)"><ellipse cx="0" cy="3" rx="6" ry="7" fill="#c98b4a" stroke="${OL}" stroke-width="1.5"/><path d="M-7.5 -.5Q0 -9 7.5 -.5Z" fill="#7a4e2a" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 -5.5v-3.5" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/></g>${acc}`)}}
,
turtle:{key:'t',one:'turtle',many:'Turtles',title:'Turtle',
 vars:{bg1:'#e8f8f3',bg2:'#eef5ff',panel:'#a8dcc8',cell:'#d6f1e6',acc:'#13a085',accd:'#0d7a65',ok:'#f39c12',okd:'#c27c0e',ov:'rgba(232,248,243,.92)'},
 sub:'Slide the turtles. When two of the <b>same</b> turtle meet, they become a new, bigger one! Can you reach the <b style="color:#e0a400">golden king turtle</b>?',
 win:'Golden king turtle!',
 names:['Sprout','Mocha','Splash','Sunny','Coral','Wave','Plum','Moss','Sky','Rainbow','King'],
 // [shell, shell pattern, skin, tile, accessory]
 pal:[['#6cc070','#b5e8a8','#b9e59a','#f0faf0','#ff8fab'],['#b08850','#e3c99a','#c9dc9a','#f9f3e8','#4dabf7'],['#3fb8af','#a8ece6','#b9e59a','#e8f9f7','#ff6b6b'],['#f4a940','#ffe0a3','#c3e59a','#fff6e6','#7c5cff'],['#f78fb3','#ffd6e6','#bde5a6','#fff0f6','#20c997'],['#4f8ff7','#b8d3ff','#b9e59a','#edf3ff','#ffd43b'],['#9b6fe0','#dccbff','#c3e5a6','#f4f0ff','#ff8fab'],['#2f8f5b','#9fdcb6','#b9e59a','#eaf7ef','#ffd43b'],['#7cc6f2','#d4efff','#c9ebb0','#eef8ff','#ff6fae'],['url(#tgr)','#ffffff','#c9ebb0','#fdf2ff','#ffffff'],['url(#tgg)','#fff3c4','#d8eeb0','#fff8d6','#e03131']],
 svg(lv){const[sh,pt,sk,,a]=this.pal[lv-1];
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(50,31,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="24" cy="62" r="1.8"/><circle cx="76" cy="62" r="1.8"/><circle cx="50" cy="66" r="1.8"/></g>`;
  if(lv===11)acc+=crown(-26);
  const extra=lv>=8?sparkles(lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  const leg=(x,c)=>`<g class="${c}"><ellipse cx="${x}" cy="75" rx="7.5" ry="6" fill="${sk}" stroke="${OL}" stroke-width="2.2"/></g>`;
  return wrap('bf-t',lv,Math.min(70+lv*2.6,98),`${extra}${leg(28,'lg1')}${leg(66,'lg2')}<path d="M14 69l-6 3 7 2z" fill="${sk}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><g class="hd"><ellipse cx="78" cy="63" rx="7" ry="6" fill="${sk}" stroke="${OL}" stroke-width="2.2"/><circle cx="86" cy="56" r="11" fill="${sk}" stroke="${OL}" stroke-width="2.4"/><g class="ey"><circle cx="89" cy="53" r="3" fill="${OL}"/><circle cx="90" cy="52" r="1" fill="#fff"/></g><ellipse cx="88" cy="60" rx="3" ry="1.8" fill="#ffb3c7" opacity=".85"/><path d="M90.5 58.5q2.5 2 5-.6" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g><path d="M15 70Q17 29 50 27Q83 29 85 70Z" fill="${sh}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><g fill="${pt}" opacity=".9"><path d="M50 40l9 5v10l-9 5-9-5V45z"/><ellipse cx="30" cy="58" rx="6.5" ry="6"/><ellipse cx="70" cy="58" rx="6.5" ry="6"/><ellipse cx="34" cy="41" rx="5.5" ry="4.5"/><ellipse cx="66" cy="41" rx="5.5" ry="4.5"/></g><rect x="13" y="67" width="74" height="8" rx="4" fill="${pt}" stroke="${OL}" stroke-width="2.2"/>${acc}`)}},

numbers:{key:'n',one:'',many:'Numbers',title:'Number',
 vars:{bg1:'#f8f5ef',bg2:'#eef2f8',panel:'#cfc6b8',cell:'#e6dfd3',acc:'#f2994a',accd:'#c8732a',ok:'#4c9be8',okd:'#2f78c2',ov:'rgba(248,245,239,.92)'},
 sub:'Slide the numbers. When two of the <b>same</b> number touch, they add up into one! Can you make <b style="color:#e0a400">2048</b>?',
 win:'2048!',
 names:['2','4','8','16','32','64','128','256','512','1024','2048'],
 // [text, -, -, tile]
 pal:[['#6b5a3e',,,'#fff4d6'],['#6b5a3e',,,'#ffe3a3'],['#ffffff',,,'#ffb36b'],['#ffffff',,,'#ff9160'],['#ffffff',,,'#ff6f6f'],['#ffffff',,,'#f2588a'],['#ffffff',,,'#b07ff0'],['#ffffff',,,'#6f9ef7'],['#ffffff',,,'#36bfa5'],['#ffffff',,,'#35ad66'],['#7a4b00',,,'#ffd43b']],
 svg(lv){const[c]=this.pal[lv-1],s=String(2**lv),fs=[0,60,56,46,36][s.length];
  return `<svg class="bf bf-n${lv===11?' glow':''}" viewBox="0 0 100 100" style="width:100%;height:100%"><rect x="3" y="3" width="94" height="94" rx="16" fill="${this.pal[lv-1][3]}"/>${lv===11?sparkles('#e8a400'):''}<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="${c}" style="font-family:inherit">${s}</text></svg>`}}

};
let theme='butterfly';
const BF={};
function bfT(th,lv){lv=Math.min(Math.max(lv,1),11);const k=th+lv;return BF[k]||(BF[k]=T[th].svg(lv))}
const bf=lv=>bfT(theme,lv);
const TH=()=>T[theme];
const nm=lv=>TH().names[Math.min(Math.max(lv,1),11)-1];
