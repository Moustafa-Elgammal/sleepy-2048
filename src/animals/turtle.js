/* Turtles. Head peeks in and out, and the legs paddle.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'turtle',order:70,one:'turtle',many:'Turtles',
 vars:{bg1:'#e8f8f3',bg2:'#eef5ff',panel:'#a8dcc8',cell:'#d6f1e6',acc:'#03866f',accd:'#036251',ok:'#a76901',okd:'#7e4e02',ov:'rgba(232,248,243,.92)'},
 names:['Sprout','Mocha','Splash','Sunny','Coral','Wave','Plum','Moss','Sky','Rainbow','King','Diamond'],
 // one color set per level: [shell, shell pattern, skin, tile, accessory]
 pal:[['#6cc070','#b5e8a8','#b9e59a','#f0faf0','#ff8fab'],['#b08850','#e3c99a','#c9dc9a','#f9f3e8','#4dabf7'],['#3fb8af','#a8ece6','#b9e59a','#e8f9f7','#ff6b6b'],['#f4a940','#ffe0a3','#c3e59a','#fff6e6','#7c5cff'],['#f78fb3','#ffd6e6','#bde5a6','#fff0f6','#20c997'],['#4f8ff7','#b8d3ff','#b9e59a','#edf3ff','#ffd43b'],['#9b6fe0','#dccbff','#c3e5a6','#f4f0ff','#ff8fab'],['#2f8f5b','#9fdcb6','#b9e59a','#eaf7ef','#ffd43b'],['#7cc6f2','#d4efff','#c9ebb0','#eef8ff','#ff6fae'],['url(#rainbow)','#ffffff','#c9ebb0','#fdf2ff','#ffffff'],['url(#gold)','#fff3c4','#d8eeb0','#fff8d6','#e03131'],['url(#diamond)','#ffffff','#c9ebb0','#e6f4ff','#4dabf7']],
 size:lv=>Math.min(70+lv*2.6,98),
 draw(lv,[sh,pt,sk,,a]){let acc='';
  if(lv>=3&&lv<11)acc+=bow(50,31,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="24" cy="62" r="1.8"/><circle cx="76" cy="62" r="1.8"/><circle cx="50" cy="66" r="1.8"/></g>`;
  if(lv>=11)acc+=crown(-26,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  const leg=(x,c)=>`<g class="${c}"><ellipse cx="${x}" cy="75" rx="7.5" ry="6" fill="${sk}" stroke="${OL}" stroke-width="2.2"/></g>`;
  return `${extra}${leg(28,'lg1')}${leg(66,'lg2')}<path d="M14 69l-6 3 7 2z" fill="${sk}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><g class="hd"><ellipse cx="78" cy="63" rx="7" ry="6" fill="${sk}" stroke="${OL}" stroke-width="2.2"/><circle cx="86" cy="56" r="11" fill="${sk}" stroke="${OL}" stroke-width="2.4"/><g class="ey"><circle cx="89" cy="53" r="3" fill="${OL}"/><circle cx="90" cy="52" r="1" fill="#fff"/></g><ellipse cx="88" cy="60" rx="3" ry="1.8" fill="#ffb3c7" opacity=".85"/><path d="M90.5 58.5q2.5 2 5-.6" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g><path d="M15 70Q17 29 50 27Q83 29 85 70Z" fill="${sh}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><g fill="${pt}" opacity=".9"><path d="M50 40l9 5v10l-9 5-9-5V45z"/><ellipse cx="30" cy="58" rx="6.5" ry="6"/><ellipse cx="70" cy="58" rx="6.5" ry="6"/><ellipse cx="34" cy="41" rx="5.5" ry="4.5"/><ellipse cx="66" cy="41" rx="5.5" ry="4.5"/></g><rect x="13" y="67" width="74" height="8" rx="4" fill="${pt}" stroke="${OL}" stroke-width="2.2"/>${acc}`},
 css:`
  &{animation:wobble 3.4s ease-in-out infinite}
  & .hd{animation:peek 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .lg1,& .lg2{transform-box:fill-box;transform-origin:center top;animation:paddle .9s ease-in-out infinite}
  & .lg2{animation-delay:-.45s}`,
 // turtles are nearly silent: a gentle water bloop
 voice(t,p){tone('sine',t,.18,.3,[[0,300*p],[.15,900*p]]);tone('sine',t+.2,.14,.2,[[0,420*p],[.12,1100*p]]);burst(t+.02,.12,.08,1800,1,'lowpass')}
});
