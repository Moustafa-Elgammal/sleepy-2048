/* Bunnies. Ears twitch, nose sniffs, and it hops.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'bunny',order:20,one:'bunny',many:'Bunnies',
 vars:{bg1:'#f1fbe9',bg2:'#fff6ee',panel:'#c5e8b0',cell:'#e6f6dc',acc:'#cd4c2c',accd:'#aa2e07',ok:'#0c893e',okd:'#00632b',ov:'rgba(241,251,233,.92)'},
 sub:'Slide the bunnies. When two of the <b>same</b> bunny bump together, they become a new, bigger one! Can you reach the <b class="dia">diamond bunny</b>?',
 names:['Snowy','Rosy','Peach','Hazel','Misty','Cocoa','Shadow','Lilac','Cloud','Rainbow','King','Diamond'],
 // one color set per level: [fur, inner ear/cheeks, accessory, tile]
 pal:[['#ffffff','#ffc9d6','#ff8fab','#fffaf5'],['#ffd3e6','#ff9fc4','#ffb347','#fff0f6'],['#ffd8b8','#ffb0a0','#ff6b6b','#fff1e8'],['#e6bf95','#f7b2a6','#4dabf7','#fbf1e6'],['#d3d8e0','#f5b6c8','#b197fc','#f2f4f8'],['#b07f5a','#f0a98f','#ffd43b','#f8eee6'],['#6e6680','#f2a7c0','#63e6be','#efedf4'],['#dccbff','#ffb8d9','#ff6fae','#f5f0ff'],['#a9d8ff','#ffc0d6','#ffd43b','#eef7ff'],['url(#rainbow)','#ffc0d6','#ffffff','#fdf2ff'],['url(#gold)','#ffc9a0','#e03131','#fff8d6'],['url(#diamond)','#ffc0d6','#4dabf7','#e6f4ff']],
 size:lv=>Math.min(66+lv*3,98),
 draw(lv,[f,p,a]){const dark=lv===7;
  const ear=(cx,rot)=>`<g transform="rotate(${rot} ${cx} 44)"><ellipse cx="${cx}" cy="25" rx="9.5" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="${cx}" cy="27" rx="4.8" ry="14" fill="${p}"/></g>`;
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(66,44,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="31" cy="78" r="1.6"/><circle cx="35" cy="81" r="1.6"/><circle cx="69" cy="78" r="1.6"/><circle cx="65" cy="81" r="1.6"/></g>`;
  if(lv>=11)acc+=crown(0,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="el">${ear(39,-12)}</g><g class="er">${ear(61,12)}</g><ellipse cx="50" cy="67" rx="27" ry="23" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="35" cy="73" rx="5.5" ry="3.5" fill="${p}" opacity=".85"/><ellipse cx="65" cy="73" rx="5.5" ry="3.5" fill="${p}" opacity=".85"/><g class="ey"><circle cx="40" cy="63" r="4.2" fill="${dark?'#fff':OL}"/><circle cx="60" cy="63" r="4.2" fill="${dark?'#fff':OL}"/>${dark?'<circle cx="40.5" cy="63.5" r="2.5" fill="#2b2233"/><circle cx="60.5" cy="63.5" r="2.5" fill="#2b2233"/>':''}<circle cx="41.5" cy="61.5" r="1.4" fill="#fff"/><circle cx="61.5" cy="61.5" r="1.4" fill="#fff"/></g><path class="ns" d="M46.5 70h7l-3.5 3.6z" fill="#ff8fab" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M50 73.6v2.4M50 76q-3 3-6 .6M50 76q3 3 6 .6" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M19 69l11 1.5M19 76l11-2M81 69l-11 1.5M81 76l-11-2" stroke="${dark?'#e9e4f2':OL}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>${acc}`},
 css:`
  &{animation:hop 2.2s ease-in-out infinite}
  & .el{transform-box:view-box;transform-origin:40px 44px;animation:earL 1.8s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .er{transform-box:view-box;transform-origin:60px 44px;animation:earR 2.3s ease-in-out infinite;animation-delay:var(--d,0s)}`,
 sound:'assets/sounds/bunny.mp3',
 credit:'"Rabbit Eating" by Voltiment555, OpenGameArt, CC0'
});
