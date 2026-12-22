/* Butterflies. Wings flap, dots on the wings grow with each level.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'butterfly',order:10,one:'butterfly',many:'Butterflies',
 vars:{bg1:'#e9f7ff',bg2:'#fff4fb',panel:'#b9e1f5',cell:'#dcf1fb',acc:'#d5367f',accd:'#ad0760',ok:'#018851',okd:'#046139',ov:'rgba(233,247,255,.9)'},
 sub:'Slide the butterflies. When two of the <b>same</b> butterfly touch, they become a new, bigger one! Can you grow the {goal}?',
 // the 11th name renames the first top level (King) for butterflies; the levels above it keep their names from TOPS
 names:['Sunny','Peachy','Rosie','Sky','Leafy','Violet','Ruby','Splash','Blue Star','Rainbow','Golden'],
 // one color set per level: [wing, edge, spots, tile]
 pal:[['#ffe066','#f4a100','#fff6c7','#fffbea'],['#ffb347','#e8590c','#fff0d9','#fff3e4'],['#ff8cc6','#d6336c','#ffe3f1','#ffeef6'],['#74c0fc','#1971c2','#e7f5ff','#eaf6ff'],['#8ce99a','#2f9e44','#ebfbee','#edfbef'],['#b197fc','#6741d9','#f3f0ff','#f3efff'],['#ff6b6b','#c92a2a','#ffe3e3','#fff0f0'],['#3bc9db','#0b7285','#ffffff','#e6fbfd'],['url(#ocean)','#1c3fa8','#ffffff','#e7efff'],['url(#rainbow)','#7048e8','#ffffff','#fdf2ff']],
 // the top levels (King, Diamond...) take their colors from TOPS in js/top-levels.js
 top:t=>[t.coat,t.deep,t.pale,t.tile],
 size:lv=>Math.min(64+lv*3.2,98),
 draw(lv,[w,e,s],t){let sp=`<circle cx="76" cy="32" r="6" fill="${s}"/>`;
  if(lv>=3)sp+=`<circle cx="68" cy="73" r="4.5" fill="${s}"/>`;
  if(lv>=5)sp+=`<circle cx="86" cy="25" r="3.2" fill="${e}"/>`;
  if(lv>=7)sp+=`<circle cx="62" cy="40" r="3" fill="${s}"/><circle cx="76" cy="81" r="2.6" fill="${e}"/>`;
  const wing=`<path d="M50 48C58 16 96 8 93 34C91 51 66 55 50 52Z" fill="${w}" stroke="${e}" stroke-width="3" stroke-linejoin="round"/><path d="M50 55C64 53 88 61 79 83C71 95 54 79 50 59Z" fill="${w}" stroke="${e}" stroke-width="3" stroke-linejoin="round"/>${sp}`;
  let extra='';
  if(lv>=10)extra=sparkles(t?t.spark:'#da77f2');
  if(t)extra+=crown(-18,0,t);
  return `${extra}<g class="w">${wing}</g><g transform="matrix(-1 0 0 1 100 0)"><g class="w">${wing}</g></g><path d="M48 41Q42 27 35 23M52 41Q58 27 65 23" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="35" cy="23" r="2.8" fill="${OL}"/><circle cx="65" cy="23" r="2.8" fill="${OL}"/><ellipse cx="50" cy="58" rx="4.2" ry="15" fill="${OL}"/><circle cx="50" cy="41" r="5.5" fill="${OL}"/><g class="ey"><circle cx="48" cy="40" r="1.4" fill="#fff"/><circle cx="52.4" cy="40" r="1.4" fill="#fff"/></g><path d="M47.8 43.6q2.2 1.8 4.4 0" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/>`},
 css:`
  &{animation:bob 2.6s ease-in-out infinite}
  & .w{transform-box:view-box;transform-origin:50px 50px;animation:flap .8s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 // butterflies are silent in nature: a soft flutter of wings
 voice(t,p){for(let k=0;k<7;k++)burst(t+k*.075,.06,.22,1300*p+k*40,1.2,'bandpass')}
});
