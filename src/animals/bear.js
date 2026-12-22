/* Bears. Ears wiggle and it rocks gently.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'bear',order:40,one:'bear',many:'Bears',
 vars:{bg1:'#fdf3e7',bg2:'#eef6ff',panel:'#e2c9a6',cell:'#f5e8d6',acc:'#ce4c01',accd:'#a03b03',ok:'#0c892f',okd:'#036720',ov:'rgba(253,243,231,.92)'},
 sub:'Slide the bears. When two of the <b>same</b> bear give each other a hug, they become a new, bigger one! Can you reach the <b class="dia">diamond bear</b>?',
 names:['Honey','Butter','Candy','Cinnamon','Ash','Cocoa','Polar','Lilac','Sky','Rainbow','King','Diamond'],
 // one color set per level: [fur, inner ear/cheeks, accessory, tile]
 pal:[['#c8935e','#f2b8a0','#ff8fab','#fbf1e6'],['#f2d7a8','#ffb8a8','#4dabf7','#fff8ea'],['#ffc2d4','#ff94b4','#7c5cff','#fff0f5'],['#d9773f','#f7b29a','#ffd43b','#fdeee4'],['#b8bfcc','#f5b6c8','#ff6b6b','#f2f4f8'],['#7a5137','#e89d84','#63e6be','#f5ece5'],['#ffffff','#ffc9d6','#4dabf7','#eef6ff'],['#cbb8ff','#ffb8d9','#ffd43b','#f4f0ff'],['#9fd0ff','#ffc0d6','#ff6fae','#eef7ff'],['url(#rainbow)','#ffc0d6','#ffffff','#fdf2ff'],['url(#gold)','#ffc9a0','#e03131','#fff8d6'],['url(#diamond)','#ffc0d6','#4dabf7','#e6f4ff']],
 draw(lv,[f,p,a]){const dark=lv===6;
  const ear=cx=>`<circle cx="${cx}" cy="37" r="11" fill="${f}" stroke="${OL}" stroke-width="2.6"/><circle cx="${cx}" cy="37" r="5.5" fill="${p}"/>`;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(70,47,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="27" cy="72" r="1.6"/><circle cx="30" cy="76" r="1.6"/><circle cx="73" cy="72" r="1.6"/><circle cx="70" cy="76" r="1.6"/></g>`;
  if(lv>=11)acc+=crown(-18,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="bl">${ear(29)}</g><g class="br">${ear(71)}</g><ellipse cx="50" cy="60" rx="28" ry="25" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="33" cy="67" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="67" cy="67" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="50" cy="70" rx="12" ry="9" fill="#fff3e0" opacity=".92"/>${eyes(39,61,57,dark)}<ellipse class="ns" cx="50" cy="66" rx="4.6" ry="3.2" fill="${OL}"/><path d="M50 69v3M50 72q-3 3-6 .5M50 72q3 3 6 .5" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${acc}`},
 css:`
  &{animation:wobble 2.8s ease-in-out infinite}
  & .bl{transform-box:view-box;transform-origin:34px 44px;animation:earL 2.2s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .br{transform-box:view-box;transform-origin:66px 44px;animation:earR 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 sound:'assets/sounds/bear.mp3',
 credit:'bear growls from the U.S. Fish & Wildlife Service, shared by AntumDeluge on OpenGameArt, CC0'
});
