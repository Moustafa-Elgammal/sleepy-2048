/* Cows. Ears flick, the bell swings, the nose sniffs, and it sways gently.
 * How to write an animal file: see docs/adding-an-animal.md. */
'use strict';
addAnimal({
 id:'cow',order:80,one:'cow',many:'Cows',
 vars:{bg1:'#f3fbea',bg2:'#eef6ff',panel:'#c5e3a5',cell:'#e4f3d4',acc:'#b8336a',accd:'#8c1f4d',ok:'#237a36',okd:'#155a25'},
 sub:'Slide the cows. When two of the <b>same</b> cow meet, they become a new, bigger one! Can you reach the <b class="dia">diamond cow</b>?',
 names:['Daisy','Buttercup','Clover','Rosie','Pebble','Mocha','Midnight','Lavender','Bluebell','Rainbow','King','Diamond'],
 // one color set per level: [fur, spots, muzzle and inner ears, tile, accessory]
 pal:[['#ffffff','#3b3b46','#ffc2d1','#f4f7f0','#ff8fab'],['#fff3d6','#b07a4f','#ffcab8','#fff8ea','#4dabf7'],['#e8b98a','#8a5a3c','#ffc9c9','#fbefe2','#7c5cff'],['#ffd1e0','#f78fb3','#ffb3c7','#fff0f6','#20c997'],['#c9ced8','#6c7385','#f5c2cf','#f2f4f8','#ffd43b'],['#9a6a46','#5e3c26','#e8b4a0','#f5ece5','#ff6b6b'],['#4b4458','#2b2633','#e2a3bd','#efedf4','#63e6be'],['#cdb8ff','#9b7be0','#ffb8d9','#f5f0ff','#ff6fae'],['#a9d4f5','#5b9bd5','#ffc0d6','#eef6ff','#ffd43b'],['url(#rainbow)','#ffffff','#ffc0d6','#fdf2ff','#ffffff'],['url(#gold)','#fff3c4','#ffc9a0','#fff8d6','#e03131'],['url(#diamond)','#c5e4ff','#ffc0d6','#e6f4ff','#4dabf7']],
 draw(lv,[f,s,m,,a]){const dark=lv===7;
  const ear=(cx,r,cls)=>`<g class="${cls}"><ellipse cx="${cx}" cy="45" rx="12" ry="6.5" transform="rotate(${r} ${cx} 45)" fill="${f}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="${cx}" cy="45" rx="7" ry="3.2" transform="rotate(${r} ${cx} 45)" fill="${m}"/></g>`;
  const horn=d=>`<path d="${d}" fill="#fff8e1" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
  let acc='';
  // a little bell from level 3 (the golden and diamond cows wear a crown instead)
  if(lv>=3&&lv<11)acc+=`<g class="bell"><path d="M44.5 92L46 85Q50 82 54 85L55.5 92Z" fill="${a}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="50" cy="93" r="1.7" fill="${OL}"/></g>`;
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="31" cy="63" r="1.6"/><circle cx="34" cy="67" r="1.6"/><circle cx="69" cy="63" r="1.6"/><circle cx="66" cy="67" r="1.6"/></g>`;
  if(lv>=11)acc+=crown(-27,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}${ear(22,-20,'el')}${ear(78,20,'er')}${horn('M37 32Q30 26 31 18Q37 24 42 29Z')}${horn('M63 32Q70 26 69 18Q63 24 58 29Z')}<ellipse cx="50" cy="55" rx="26" ry="27" fill="${f}" stroke="${OL}" stroke-width="2.6"/><g fill="${s}"><path d="M30 44q4-9 12-6q5 4 0 9q-6 4-12-3z"/><ellipse cx="66" cy="40" rx="5" ry="4"/><ellipse cx="70" cy="57" rx="3.5" ry="5"/></g>${eyes(40,60,50,dark)}<ellipse cx="50" cy="69" rx="18" ry="11" fill="${m}" stroke="${OL}" stroke-width="2.2"/><g class="ns"><ellipse cx="44" cy="67" rx="2.4" ry="3" fill="${OL}" opacity=".75"/><ellipse cx="56" cy="67" rx="2.4" ry="3" fill="${OL}" opacity=".75"/></g><path d="M45 74.5q5 4 10 0" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${acc}`},
 css:`
  &{animation:sway 3.2s ease-in-out infinite}
  & .el{transform-box:view-box;transform-origin:32px 46px;animation:earL 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .er{transform-box:view-box;transform-origin:68px 46px;animation:earR 2.9s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .bell{transform-box:view-box;transform-origin:50px 83px;animation:swish 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 // a low, friendly moo that rises a little and settles
 voice(t,p){const glide=[[0,150*p],[.14,195*p],[.5,150*p],[.7,125*p]];tone('triangle',t,.72,.2,glide);tone('sawtooth',t,.72,.05,glide);tone('sine',t,.6,.08,glide.map(([x,h])=>[x,h*2]))}
});
