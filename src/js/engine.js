/* Sleepy 2048 - pure game logic (no DOM).
 * sim(): slide a flat 16-cell board in a direction (0 left, 1 right, 2 up, 3 down).
 * adversary(): Nightmare mode, picks the worst empty cell and value for the player.
 * solveMove(): minimax search used by Hint and Auto play.
 */
'use strict';
// ---------- pure simulation on flat arrays ----------
function slideLine(a){const o=[];let g=0,last=-1;for(const v of a){if(!v)continue;if(last>=0&&o[last]===v&&!o.m?.[last]){o[last]*=2;g+=o[last];(o.m=o.m||{})[last]=1;}else{o.push(v);last=o.length-1}}while(o.length<N)o.push(0);delete o.m;return[o,g]}
function idx(d,i,j){return d===0?i*N+j:d===1?i*N+(N-1-j):d===2?j*N+i:(N-1-j)*N+i}
function sim(m,d){const r=m.slice();let moved=false;for(let i=0;i<N;i++){const line=[];for(let j=0;j<N;j++)line.push(m[idx(d,i,j)]);const[o]=slideLine(line);for(let j=0;j<N;j++){const k=idx(d,i,j);r[k]=o[j];if(r[k]!==m[k])moved=true}}return moved?r:null}
const lg=v=>v?Math.log2(v):0;
function evalB(m){let empty=0,merges=0,sum=0,mono=0;const rows=[],cols=[];
 for(let i=0;i<N;i++){const row=[],col=[];for(let j=0;j<N;j++){row.push(lg(m[i*N+j]));col.push(lg(m[j*N+i]))}rows.push(row);cols.push(col)}
 for(const L of[...rows,...cols]){let prev=0,counter=0,ml=0,mr=0;
  for(let j=0;j<N;j++){const r=L[j];sum+=Math.pow(r,3.5);if(!r)empty++;else{if(prev===r)counter++;else if(counter>0){merges+=1+counter;counter=0}prev=r}}
  if(counter>0)merges+=1+counter;
  for(let j=1;j<N;j++){const a=Math.pow(L[j-1],4),b=Math.pow(L[j],4);if(a>b)ml+=a-b;else mr+=b-a}
  mono+=Math.min(ml,mr)}
 return 200000+270*(empty/2)+700*(merges/2)-47*mono-11*sum}
function playerValue(m){let b=-Infinity;for(let d=0;d<4;d++){const r=sim(m,d);if(r){const v=evalB(r);if(v>b)b=v}}return b===-Infinity?-1e9:b}
function adversary(m){let best=null,bv=Infinity;const emp=[];m.forEach((v,i)=>{if(!v)emp.push(i)});
 for(const i of emp)for(const v of[2,4]){m[i]=v;const s=playerValue(m)+Math.random()*1e-3;m[i]=0;if(s<bv){bv=s;best=[i,v]}}
 return best}

// ---------- solver (hint + auto play) ----------
function pMax(m,dep,a,b){if(!dep)return evalB(m);let best=-1e9;for(let d=0;d<4;d++){const r=sim(m,d);if(!r)continue;const v=aMin(r,dep,a,b);if(v>best)best=v;if(best>a)a=best;if(a>=b)break}return best}
function aMin(m,dep,a,b){let w=Infinity;for(let i=0;i<16;i++){if(m[i])continue;for(const v of(nightmare?[2,4]:[2])){m[i]=v;const s=pMax(m,dep-1,a,b);m[i]=0;if(s<w)w=s;if(w<b)b=w;if(a>=b)return w}}return w}
function solveMove(m){const e=m.filter(x=>!x).length,dep=e>5?2:e>2?3:4;let bd=-1,bv=-Infinity;for(let d=0;d<4;d++){const r=sim(m,d);if(!r)continue;const v=aMin(r,dep,-Infinity,Infinity);if(bd<0||v>bv){bv=v;bd=d}}return bd}
