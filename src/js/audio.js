/* Sleepy 2048 - sounds and music (Web Audio API, no libraries).
 * - voice(theme, level): the character's sound when a new level appears or a tile is tapped.
 *   Elephant, bear and bunny use real recordings from assets/sounds; the others are synthesized.
 * - Sleepy music: an original, generative lullaby (soft pad + music-box notes + echo).
 *   It has its own on/off switch and its own output bus, separate from the sound effects.
 * Browsers only allow audio after a user gesture, so the AudioContext is created lazily by ac().
 */
'use strict';
// Unlock audio on the first interaction (required by mobile browsers).
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{if(soundOn||musicOn)ac();if(musicOn&&!musicT)startMusic()},{passive:true}));

// ---------- sound effects ----------
let AC=null,MG=null,soundOn=true;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();MG=AC.createGain();MG.gain.value=.55;MG.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
function env(g,t,a,peak,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
function tone(type,t,dur,peak,freqs,dest,a=.01){const c=AC,o=c.createOscillator(),g=c.createGain();o.type=type;
 o.frequency.setValueAtTime(freqs[0][1],t);for(const[dt,f]of freqs.slice(1))o.frequency.exponentialRampToValueAtTime(f,t+dt);
 env(g,t,a,peak,dur);o.connect(g);g.connect(dest||MG);o.start(t);o.stop(t+dur+.05);return o}
const BUF={};
function noiseBuf(){if(noiseBuf.b)return noiseBuf.b;const n=AC.sampleRate,b=AC.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf.b=b}
function burst(t,dur,peak,f,q,type='bandpass',fEnd){const s=AC.createBufferSource();s.buffer=noiseBuf();const bp=AC.createBiquadFilter();bp.type=type;bp.frequency.setValueAtTime(f,t);if(fEnd)bp.frequency.exponentialRampToValueAtTime(fEnd,t+dur);bp.Q.value=q;const g=AC.createGain();env(g,t,.004,peak,dur);s.connect(bp);bp.connect(g);g.connect(MG);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
// Real recordings live in assets/sounds (credits in CREDITS.md). Loaded once, then reused.
const SAMPLES={elephant:'assets/sounds/elephant.mp3',bear:'assets/sounds/bear.mp3',bunny:'assets/sounds/bunny.mp3'};
function loadSample(th){if(!BUF[th])BUF[th]=fetch(SAMPLES[th]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).catch(()=>null);return BUF[th]}
function playSample(th,t,rate){loadSample(th).then(b=>{if(!b)return;const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=.9;s.buffer=b;s.playbackRate.value=rate;s.connect(g);g.connect(MG);s.start(Math.max(t,AC.currentTime))})}
const VOICE={
 // butterflies are silent in nature: a soft flutter of wings
 butterfly(t,p){for(let k=0;k<7;k++)burst(t+k*.075,.06,.22,1300*p+k*40,1.2,'bandpass')},
 // fox: short sharp barks
 fox(t,p){for(const k of[0,.32]){burst(t+k,.14,.5,900*p,2.5,'bandpass',650*p);tone('sawtooth',t+k,.13,.12,[[0,620*p],[.04,760*p],[.13,430*p]])}},
 // squirrel: fast chattering clicks
 // turtles are nearly silent: a gentle water bloop
 turtle(t,p){tone('sine',t,.18,.3,[[0,300*p],[.15,900*p]]);tone('sine',t+.2,.14,.2,[[0,420*p],[.12,1100*p]]);burst(t+.02,.12,.08,1800,1,'lowpass')},
 // numbers: a do-re-mi note that rises with each level
 numbers(t,p,L){const f=[523,587,659,698,784,880,988,1047,1175,1319,1568][L-1];tone('triangle',t,.35,.22,[[0,f]]);tone('sine',t+.08,.4,.12,[[0,f*1.5]])},
 squirrel(t,p){for(let k=0;k<12;k++){burst(t+k*.045,.03,.35,3200*p,4,'bandpass');if(k%3===0)tone('sine',t+k*.045,.03,.06,[[0,2600*p],[.025,3300*p]],null,.003)}}};
function voice(th,lv){if(!soundOn||!ac())return;const t=AC.currentTime+.02,L=Math.min(lv,11);
 if(SAMPLES[th])playSample(th,t,1.12-(L-1)*.026);else VOICE[th](t,1.15-(L-1)*.03,L);
 if(lv>=11)fanfare(t+1.2)}
function fanfare(t){[523,659,784,1046].forEach((f,i)=>tone('triangle',t+i*.12,i===3?.6:.2,.18,[[0,f]]))}
function popSnd(lv){if(!soundOn||!ac())return;const t=AC.currentTime+.01;tone('sine',t,.08,.09,[[0,420+lv*40],[.06,700+lv*50]])}
// ---------- sleepy music: original, made live, never repeats exactly ----------
let musicOn=true,musicT=null,MUS=null,nextBar=0,barN=0;
const BEAT=60/52,PROG=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],ROOT=[130.8,110,87.3,98];
const PENTA=[523.3,587.3,659.3,784,880,1046.5];
function musicBus(){if(MUS)return MUS;const c=AC,out=c.createGain(),lp=c.createBiquadFilter(),dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();
 out.gain.value=0;lp.type='lowpass';lp.frequency.value=1600;dl.delayTime.value=BEAT*.75;fb.gain.value=.35;wet.gain.value=.35;
 lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(out);out.connect(c.destination);
 return MUS={out,in:lp}}
function mNote(type,f,t,dur,peak,a){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(MUS.in);o.start(t);o.stop(t+dur+.1)}
function bar(t){const k=barN%4,ch=PROG[k];
 for(const f of ch){mNote('sine',f,t,BEAT*4.6,.05,1.2);mNote('triangle',f*1.003,t,BEAT*4.6,.018,1.4)}
 mNote('sine',ROOT[k],t,BEAT*3.8,.09,.3);
 // gentle music-box melody: a few soft notes per bar, chosen fresh each time
 let last=-1;for(let b=0;b<4;b++){if(Math.random()<(b===0?.9:.55)){let n;do n=Math.floor(Math.random()*PENTA.length);while(n===last);last=n;
  const tt=t+b*BEAT+(Math.random()<.25?BEAT/2:0);mNote('sine',PENTA[n],tt,2.2,.07,.01);mNote('sine',PENTA[n]*2,tt,.9,.012,.01)}}
 barN++}
function musicTick(){if(!musicOn||!AC)return;while(nextBar<AC.currentTime+1.5){bar(nextBar);nextBar+=BEAT*4}}
function startMusic(){if(!ac())return;musicBus();const t=AC.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(MUS.out.gain.value,t);MUS.out.gain.linearRampToValueAtTime(.5,t+2.5);
 if(nextBar<t)nextBar=t+.1;clearInterval(musicT);musicT=setInterval(musicTick,250);musicTick()}
function stopMusic(){clearInterval(musicT);musicT=null;if(!AC||!MUS)return;const t=AC.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(MUS.out.gain.value,t);MUS.out.gain.linearRampToValueAtTime(0,t+1.2);nextBar=0}
function togBtn(b,on){b.classList.toggle('g',on);b.setAttribute('aria-pressed',on);b.title=b.getAttribute('aria-label')+(on?': On':': Off')}
function musicBtn(){togBtn($('mus'),musicOn)}
function soundBtn(){togBtn($('snd'),soundOn)}
