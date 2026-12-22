/* Elephants. Ears flap and the trunk swings, with water drops from level 6.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'elephant',order:30,one:'elephant',many:'Elephants',
 vars:{bg1:'#fff7e6',bg2:'#eef4ff',panel:'#f3d9a4',cell:'#fbefd6',acc:'#7a59fc',accd:'#593cd3',ok:'#0a8485',okd:'#055d5d',ov:'rgba(255,247,230,.92)'},
 names:['Pebble','Puddle','Bubblegum','Minty','Lavender','Sandy','Stormy','Lagoon','Sapphire','Rainbow','King','Diamond'],
 // one color set per level: [skin, inner ear/cheeks, accessory, tile]
 pal:[['#dfe3ea','#ffc9d6','#ff8fab','#f7f8fb'],['#c5dcff','#ffc6dc','#ffb347','#eef5ff'],['#ffcfe0','#ff9fc4','#7c5cff','#fff0f6'],['#bdeed2','#ffc6d3','#ff6b6b','#ecfbf2'],['#d9ccff','#ffc0dd','#20c997','#f4f0ff'],['#f0d9a8','#f7b2a6','#4dabf7','#fdf6e6'],['#8e99ad','#f2a7c0','#ffd43b','#eef0f5'],['#93e0dc','#ffc0d6','#ff6fae','#e8fbfa'],['#8fa8f7','#ffc0d6','#ffd43b','#eef2ff'],['url(#rainbow)','#ffc0d6','#ffffff','#fdf2ff'],['url(#gold)','#ffc9a0','#e03131','#fff8d6'],['url(#diamond)','#ffc0d6','#4dabf7','#e6f4ff']],
 size:lv=>Math.min(70+lv*2.6,98),
 draw(lv,[f,p,a]){const dark=lv===7;
  const ear=(cx,ix)=>`<ellipse cx="${cx}" cy="52" rx="19" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><ellipse cx="${ix}" cy="53" rx="11.5" ry="14" fill="${p}"/>`+(lv>=5&&lv<11?`<g fill="${a}"><circle cx="${cx+(cx<50?-6:6)}" cy="42" r="2.2"/><circle cx="${cx+(cx<50?-9:9)}" cy="52" r="1.8"/><circle cx="${cx+(cx<50?-6:6)}" cy="62" r="2.2"/></g>`:'');
  const tp='M50 62Q46 80 54 86Q62 90 64 82';
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(64,35,a);
  if(lv>=11)acc+=crown(-14,0,lv===12);
  const drops=lv>=6?`<g class="dr" fill="#74c0fc"><circle cx="68" cy="78" r="2.2"/><circle cx="72" cy="72" r="1.8"/><circle cx="74" cy="80" r="1.5"/></g>`:'';
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="eal">${ear(27,30)}</g><g class="ear">${ear(73,70)}</g><ellipse cx="50" cy="52" rx="22" ry="21" fill="${f}" stroke="${OL}" stroke-width="2.6"/><g class="tr"><path d="${tp}" fill="none" stroke="${OL}" stroke-width="12.5" stroke-linecap="round"/><path d="${tp}" fill="none" stroke="${f}" stroke-width="7.5" stroke-linecap="round"/><path d="M47.5 79h6M49.5 85h5" stroke="${OL}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>${drops}</g><ellipse cx="36" cy="60" rx="5" ry="3.2" fill="${p}" opacity=".85"/><ellipse cx="64" cy="60" rx="5" ry="3.2" fill="${p}" opacity=".85"/><g class="ey"><circle cx="41" cy="51" r="4" fill="${dark?'#fff':OL}"/><circle cx="59" cy="51" r="4" fill="${dark?'#fff':OL}"/>${dark?'<circle cx="41.5" cy="51.5" r="2.4" fill="#2b2233"/><circle cx="59.5" cy="51.5" r="2.4" fill="#2b2233"/>':''}<circle cx="42.4" cy="49.6" r="1.3" fill="#fff"/><circle cx="60.4" cy="49.6" r="1.3" fill="#fff"/></g>${acc}`},
 css:`
  &{animation:sway 3s ease-in-out infinite}
  & .eal{transform-box:view-box;transform-origin:40px 48px;animation:eflapL 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .ear{transform-box:view-box;transform-origin:60px 48px;animation:eflapR 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .tr{transform-box:view-box;transform-origin:50px 68px;animation:trunk 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .dr circle{animation:drop 1.2s ease-out infinite}
  & .dr circle:nth-child(2){animation-delay:-.4s}& .dr circle:nth-child(3){animation-delay:-.8s}`,
 sound:'assets/sounds/elephant.mp3',
 credit:'"Elephant voice - trumpeting" by தகவலுழவன், Wikimedia Commons, CC0'
});
