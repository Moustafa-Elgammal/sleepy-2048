/* Foxes. Pointed ears twitch and it rocks gently.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'fox',order:50,one:'fox',many:'Foxes',
 vars:{bg1:'#fff4ec',bg2:'#f1f9ef',panel:'#ffcfa6',cell:'#ffe9d6',acc:'#cf4a00',accd:'#9f3702',ok:'#058575',okd:'#026053',ov:'rgba(255,244,236,.92)'},
 names:['Ember','Rusty','Rosie','Sandy','Silver','Maple','Midnight','Lilac','Frost','Rainbow','King','Diamond'],
 // one color set per level: [fur, inner ear/cheeks, accessory, tile]
 pal:[['#ffa94d','#ffe3c4','#ff8fab','#fff4e6'],['#f2643a','#ffd8c4','#4dabf7','#fff0ea'],['#ff9fc6','#ffe0ee','#7c5cff','#fff0f6'],['#f2c46d','#fff0cc','#ff6b6b','#fff8e6'],['#c3c9d6','#eef1f6','#ff8fab','#f3f5f8'],['#a0623a','#f3d2b8','#ffd43b','#f7eee6'],['#5b5266','#d9d3e3','#63e6be','#efedf4'],['#c9b3ff','#f1eaff','#ff6fae','#f5f0ff'],['#8ec5ff','#e8f4ff','#ffd43b','#eef7ff'],['url(#rainbow)','#fff0f8','#ffffff','#fdf2ff'],['url(#gold)','#fff6d6','#e03131','#fff8d6'],['url(#diamond)','#f6f0ff','#4dabf7','#e6f4ff']],
 draw(lv,[f,p,a]){const dark=lv===7;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(64,40,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="30" cy="47" r="1.5"/><circle cx="34" cy="44" r="1.5"/><circle cx="70" cy="47" r="1.5"/><circle cx="66" cy="44" r="1.5"/></g>`;
  if(lv>=11)acc+=crown(-16,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="fl"><path d="M24 52L26 15L48 38Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M29 43L29.5 25L41 37Z" fill="${p}"/></g><g class="fr"><path d="M76 52L74 15L52 38Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M71 43L70.5 25L59 37Z" fill="${p}"/></g><path d="M19 50Q50 26 81 50Q77 71 50 87Q23 71 19 50Z" fill="${f}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 54Q40 57 50 70Q60 57 78 54Q74 72 50 85.5Q26 72 22 54Z" fill="${p}"/><ellipse cx="33" cy="65" rx="4.5" ry="2.8" fill="#ffb3c7" opacity=".8"/><ellipse cx="67" cy="65" rx="4.5" ry="2.8" fill="#ffb3c7" opacity=".8"/>${eyes(38,62,53,dark)}<ellipse class="ns" cx="50" cy="79" rx="3.8" ry="2.8" fill="${OL}"/><path d="M50 81.6v1.8M50 83.4q-2.4 2-4.6.4M50 83.4q2.4 2 4.6.4" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>${acc}`},
 css:`
  &{animation:wobble 3.2s ease-in-out infinite}
  & .fl{transform-box:view-box;transform-origin:36px 46px;animation:earL 1.9s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .fr{transform-box:view-box;transform-origin:64px 46px;animation:earR 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 sound:'assets/sounds/fox.mp3',
 credit:'National Park Service sound library, public domain',
 // played if the recording cannot load: short sharp barks
 voice(t,p){for(const k of[0,.32]){burst(t+k,.14,.5,900*p,2.5,'bandpass',650*p);tone('sawtooth',t+k,.13,.12,[[0,620*p],[.04,760*p],[.13,430*p]])}}
});
