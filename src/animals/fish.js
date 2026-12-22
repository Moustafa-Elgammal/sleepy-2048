/* Fish. The tail swishes, the side fin paddles, bubbles rise, and it bobs as if swimming.
 * How to write an animal file: see docs/adding-an-animal.md. */
'use strict';
addAnimal({
 id:'fish',order:90,one:'fish',many:'Fish',
 vars:{bg1:'#eaf6ff',bg2:'#effcf8',panel:'#a5d8ff',cell:'#d6ecff',acc:'#1864ab',accd:'#0f4a80',ok:'#087565',okd:'#055449'},
 sub:'Slide the fish. When two of the <b>same</b> fish swim together, they become a new, bigger one! Can you reach the <b class="dia">diamond fish</b>?',
 names:['Bubbles','Goldie','Pinky','Minty','Splash','Violet','Ruby','Kelp','Ocean','Rainbow','King','Diamond'],
 // one color set per level: [body, fins, stripes, tile, accessory]
 pal:[['#ffe066','#fab005','#fff9db','#fffbe6','#ff8fab'],['#ffa94d','#f76707','#ffe8cc','#fff4e6','#4dabf7'],['#f783ac','#e64980','#ffdeeb','#fff0f6','#7c5cff'],['#63e6be','#12b886','#e6fcf5','#ebfbf5','#ffd43b'],['#74c0fc','#339af0','#e7f5ff','#eef7ff','#ff6b6b'],['#b197fc','#7950f2','#f3f0ff','#f5f2ff','#20c997'],['#ff8787','#f03e3e','#fff5f5','#fff4f4','#4dabf7'],['#8ce99a','#2f9e44','#ebfbee','#effaf1','#ff6fae'],['url(#ocean)','#1c7ed6','#d0ebff','#eaf4ff','#ffd43b'],['url(#rainbow)','#da77f2','#ffffff','#fdf2ff','#ffffff'],['url(#gold)','#fab005','#fff3c4','#fff8d6','#e03131'],['url(#diamond)','#74c0fc','#ffffff','#e6f4ff','#4dabf7']],
 size:lv=>Math.min(70+lv*2.6,98),
 draw(lv,[b,fn,st,,a]){
  let acc='';
  if(lv>=3&&lv<11)acc+=bow(57,35,a);
  if(lv>=5&&lv<11)acc+=`<g fill="${a}"><circle cx="58" cy="63" r="1.6"/><circle cx="63" cy="65.5" r="1.6"/><circle cx="31" cy="51" r="1.6"/></g>`;
  if(lv>=11)acc+=crown(-29,0,lv===12);
  const extra=lv>=8?sparkles(lv===12?'#339af0':lv===11?'#ffb300':lv===10?'#da77f2':a):'';
  return `${extra}<g class="bb"><circle cx="86" cy="38" r="3" fill="#ffffff" fill-opacity=".5" stroke="${OL}" stroke-opacity=".45" stroke-width="1.4"/><circle cx="90" cy="28" r="2" fill="#ffffff" fill-opacity=".5" stroke="${OL}" stroke-opacity=".45" stroke-width="1.2"/></g><g class="tl"><path d="M27 52L8 37Q13 52 8 67Z" fill="${fn}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/></g><path d="M37 36Q48 20 64 34Z" fill="${fn}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="50" cy="52" rx="28" ry="19" fill="${b}" stroke="${OL}" stroke-width="2.6"/><g stroke="${st}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"><path d="M36 39q-5 13 0 26"/><path d="M50 37q-6 15 0 30"/></g><g class="fn"><path d="M46 56q-8 4-6 11q7-2 10-9z" fill="${fn}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g><g class="ey"><circle cx="66" cy="47" r="4.2" fill="${OL}"/><circle cx="67.4" cy="45.6" r="1.4" fill="#fff"/></g><ellipse cx="66" cy="56" rx="3.4" ry="2" fill="#ffb3c7" opacity=".8"/><path d="M73.5 55q2.5 2 4.5-.5" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${acc}`},
 css:`
  &{animation:bob 3s ease-in-out infinite}
  & .tl{transform-box:view-box;transform-origin:27px 52px;animation:swish 1.2s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .fn{transform-box:view-box;transform-origin:47px 57px;animation:paddle 1s ease-in-out infinite;animation-delay:var(--d,0s)}
  & .bb{animation:drop 2.4s ease-out infinite;animation-delay:var(--d,0s)}`,
 sound:'assets/sounds/fish.mp3',
 credit:'"Bubble Sound Effects" by BMacZero, OpenGameArt, CC0',
 // played if the recording can't load: three little bubble pops, each a bit higher
 voice(t,p){for(let i=0;i<3;i++)tone('sine',t+i*.09,.08,.22,[[0,(420+i*90)*p],[.07,(1150+i*150)*p]]);burst(t,.05,.05,2400,6)}
});
