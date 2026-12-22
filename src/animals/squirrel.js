/* Squirrels. Bushy tail swishes. It holds an acorn.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'squirrel',order:60,one:'squirrel',many:'Squirrels',
 vars:{bg1:'#f4f8e8',bg2:'#fff1e4',panel:'#d9c99c',cell:'#efe6c9',acc:'#d54406',accd:'#a43404',ok:'#518402',okd:'#3b6202',ov:'rgba(244,248,232,.92)'},
 sub:'Slide the squirrels. When two of the <b>same</b> squirrel share an acorn, they become a new, bigger one! Can you reach the <b class="dia">diamond squirrel</b>?',
 names:['Nutmeg','Dusty','Ginger','Blossom','Minty','Hazelnut','Shadow','Lilac','Skippy','Rainbow','King','Diamond'],
 // one color set per level: [fur, inner ear/tail stripe, accessory, tile]
 pal:[['#e0a96d','#f7dcb8','#ff8fab','#fbf3e6'],['#b5bcc7','#e9edf2','#ff6b6b','#f3f5f8'],['#e8743c','#ffd3b8','#4dabf7','#fff0e8'],['#ffb8d1','#ffe3ee','#7c5cff','#fff0f6'],['#a8e6c9','#e3f8ee','#ff6fae','#edfbf3'],['#8f5e3e','#e6c2a6','#ffd43b','#f6eee6'],['#5f5670','#d9d3e3','#63e6be','#efedf4'],['#cdb8ff','#f1eaff','#ff6fae','#f5f0ff'],['#9fd0ff','#e8f4ff','#ffd43b','#eef7ff'],['url(#rainbow)','#fff0f8','#ffffff','#fdf2ff'],['url(#gold)','#fff6d6','#e03131','#fff8d6'],['url(#diamond)','#f6f0ff','#4dabf7','#e6f4ff']],
 draw(lv,[f,p,a]){const dark=lv===7;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(28,49,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="84" cy="44" r="1.8"/><circle cx="88" cy="56" r="1.8"/><circle cx="84" cy="68" r="1.8"/></g>`;
  if(lv>=11)acc+=crown(-14,-6,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="tl"><path d="M58 86C92 88 99 52 87 32C79 18 60 18 60 32C60 42 74 42 76 54C78 68 66 78 58 86Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M67 29C73 25 81 29 84 38C89 54 84 70 71 79" stroke="${p}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".8"/></g><g transform="rotate(-18 31 40)"><ellipse cx="31" cy="40" rx="6.5" ry="10.5" fill="${f}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="31" cy="42" rx="3" ry="6" fill="${p}"/></g><g transform="rotate(18 57 40)"><ellipse cx="57" cy="40" rx="6.5" ry="10.5" fill="${f}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="57" cy="42" rx="3" ry="6" fill="${p}"/></g><ellipse cx="44" cy="62" rx="23" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="44" cy="71" rx="12.5" ry="8.5" fill="#fff3e0" opacity=".92"/><ellipse cx="29" cy="67" rx="4.2" ry="2.8" fill="#ffb3c7" opacity=".85"/><ellipse cx="59" cy="67" rx="4.2" ry="2.8" fill="#ffb3c7" opacity=".85"/>${eyes(36,52,58,dark)}<ellipse class="ns" cx="44" cy="66" rx="3.2" ry="2.3" fill="#ff8fab" stroke="${OL}" stroke-width="1.2"/><path d="M44 68.3v2.4" stroke="${OL}" stroke-width="1.4" stroke-linecap="round"/><path d="M41.6 70.7h4.8v4.6q0 1-1 1h-2.8q-1 0-1-1z" fill="#fff" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M44 70.7v5.6" stroke="${OL}" stroke-width=".9"/><g transform="translate(19 82) rotate(-12)"><ellipse cx="0" cy="3" rx="6" ry="7" fill="#c98b4a" stroke="${OL}" stroke-width="1.5"/><path d="M-7.5 -.5Q0 -9 7.5 -.5Z" fill="#7a4e2a" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 -5.5v-3.5" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/></g>${acc}`},
 css:`
  &{animation:hop 2.4s ease-in-out infinite}
  & .tl{transform-box:view-box;transform-origin:60px 84px;animation:swish 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 sound:'assets/sounds/squirrel.mp3',
 credit:'National Park Service sound library, public domain',
 // played if the recording cannot load: fast chattering clicks
 voice(t,p){for(let k=0;k<12;k++){burst(t+k*.045,.03,.35,3200*p,4,'bandpass');if(k%3===0)tone('sine',t+k*.045,.03,.06,[[0,2600*p],[.025,3300*p]],null,.003)}}
});
