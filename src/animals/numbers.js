/* Numbers. Plain numbers for players who prefer the classic look.
 * How to write an animal file: see "Add an animal" in DEVELOPMENT.md. */
'use strict';
addAnimal({
 id:'numbers',order:900,one:'',many:'Numbers',title:'Number',
 vars:{bg1:'#f8f5ef',bg2:'#eef2f8',panel:'#cfc6b8',cell:'#e6dfd3',acc:'#b26202',accd:'#884600',ok:'#2779c4',okd:'#0459a1',ov:'rgba(248,245,239,.92)'},
 sub:'Slide the numbers. When two of the <b>same</b> number touch, they add up into one! Can you make <b class="dia">4096</b>?',
 win:'4096!',
 names:['2','4','8','16','32','64','128','256','512','1024','2048','4096'],
 // one color set per level: [text, -, -, tile]
 pal:[['#6b5a3e',,,'#fff4d6'],['#6b5a3e',,,'#ffe3a3'],['#ffffff',,,'#ffb36b'],['#ffffff',,,'#ff9160'],['#ffffff',,,'#ff6f6f'],['#ffffff',,,'#f2588a'],['#ffffff',,,'#b07ff0'],['#ffffff',,,'#6f9ef7'],['#ffffff',,,'#36bfa5'],['#ffffff',,,'#35ad66'],['#7a4b00',,,'#ffd43b'],['#1864ab',,,'#d0ebff']],
 size:()=>100,
 draw(lv,[c,,,tile]){const s=String(2**lv),fs=[0,60,56,46,36][s.length];
  return `<rect x="3" y="3" width="94" height="94" rx="16" fill="${tile}"/>${lv===11?sparkles('#e8a400'):lv===12?sparkles('#339af0'):''}<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="${c}" style="font-family:inherit">${s}</text>`},
 // a do-re-mi note that rises with each level
 voice(t,p,L){const f=[523,587,659,698,784,880,988,1047,1175,1319,1568,1760][L-1];tone('triangle',t,.35,.22,[[0,f]]);tone('sine',t+.08,.4,.12,[[0,f*1.5]])}
});
