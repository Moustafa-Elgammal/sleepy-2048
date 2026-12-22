/* Sleepy 2048 - sounds and music (Web Audio API, no libraries).
 * - voice(theme, level): the character's sound when a new level appears or a tile is tapped.
 *   Each animal file in src/animals/ has a recording (sound), a synthesized voice(t,p,L) built from tone() and burst(), or both.
 * - Sleepy music: an original, generative lullaby (soft pad + music-box notes + echo).
 *   It has its own on/off switch and its own output bus, separate from the sound effects.
 * - Nightmare mode (global `nightmare` from game.js): spook() effects, character voices pitched down,
 *   and the music switches to a minor key with a slow heartbeat.
 * - fadeMusic(sec): the bedtime timer in game.js fades the music out gently.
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
// Nightmare only, played by spook():
const NIGHT={owl:'assets/sounds/owl.mp3',wolf:'assets/sounds/wolf.mp3',creak:'assets/sounds/creak.mp3',crow:'assets/sounds/crow.mp3'};
function loadSample(url){if(!BUF[url])BUF[url]=fetch(url).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).catch(()=>null);return BUF[url]}
// alt: what to play instead if the recording cannot be loaded (e.g. opened from disk)
function playSample(url,t,rate,peak=.9,alt){loadSample(url).then(b=>{if(!b){if(alt)alt(AC.currentTime+.02);return}const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=peak;s.buffer=b;s.playbackRate.value=rate;s.connect(g);g.connect(MG);s.start(Math.max(t,AC.currentTime))})}
function voice(th,lv){if(!soundOn||!ac())return;const t=AC.currentTime+.02,L=Math.min(lv,LV),dn=nightmare?.7:1;
 const A=T[th],syn=A.voice&&(at=>A.voice(at,(1.15-(L-1)*.03)*dn,L));
 if(A.sound)playSample(A.sound,t,(1.12-(L-1)*.026)*dn,.9,syn);else if(syn)syn(t);
 if(lv>OWN)fanfare(t+1.2)}
function fanfare(t){[523,659,784,1046].forEach((f,i)=>tone('triangle',t+i*.12,i===3?.6:.2,.18,[[0,f]]))}
// a new sticker: two soft, bright notes after the animal's own sound
function stickerSnd(){if(!soundOn||!ac())return;const t=AC.currentTime+.45;tone('triangle',t,.25,.1,[[0,1318.5]]);tone('triangle',t+.12,.5,.1,[[0,1760]]);tone('sine',t+.12,.6,.04,[[0,3520]])}
// a whole sticker row: a soft music-box run up, then a bright chord. wait (seconds) lets the other sounds of the move finish first
function cheerSnd(wait=.9){if(!soundOn||!ac())return;const t=AC.currentTime+wait;[784,880,1046.5,1318.5,1568].forEach((f,i)=>tone('triangle',t+i*.09,.3,.08,[[0,f]]));
 [1046.5,1318.5,1568,2093].forEach((f,i)=>tone('sine',t+.48,1.3,i<3?.05:.025,[[0,f]],null,.02))}
function popSnd(lv){if(nightmare){spook('merge',lv);return}if(!soundOn||!ac())return;const t=AC.currentTime+.01;tone('sine',t,.08,.09,[[0,420+lv*40],[.06,700+lv*50]])}
// ---------- nightmare effects (synthesized, plus a few real recordings) ----------
// a wobbly ghost wail: a sine that glides around with a fast vibrato
function wail(t,dur,f0,f1,f2,peak){const o=AC.createOscillator(),lfo=AC.createOscillator(),dep=AC.createGain(),g=AC.createGain();
 o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.4);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
 lfo.frequency.value=6.5;dep.gain.value=f1*.035;lfo.connect(dep);dep.connect(o.frequency);
 env(g,t,dur*.25,peak,dur);o.connect(g);g.connect(MG);o.start(t);lfo.start(t);o.stop(t+dur+.05);lfo.stop(t+dur+.05)}
// kind: 'start' (Nightmare begins), 'drop' (the computer places a tile), 'merge' (two tiles join), 'over' (game lost)
function spook(kind,lv=1){if(!soundOn||!ac())return;const t=AC.currentTime+.02;
 if(kind==='start'){wail(t,1.8,520,980,330,.14);wail(t+.15,1.6,400,760,250,.07);tone('sawtooth',t,1.6,.05,[[0,55],[1.5,41]],null,.3);burst(t,1.4,.12,500,.8,'lowpass',120);playSample(NIGHT.creak,t,.85,.5);playSample(NIGHT.owl,t+2.2,.9,.45)}
 else if(kind==='drop'){burst(t,.35,.16,1200,1.4,'bandpass',220);tone('sine',t,.32,.14,[[0,95],[.3,48]]);
  // now and then something calls from far away
  if(Math.random()<.07)playSample(Math.random()<.5?NIGHT.owl:NIGHT.crow,t+.25,.85,.25)}
 else if(kind==='merge'){const f=300+Math.min(lv,LV)*22;tone('triangle',t,.7,.07,[[0,f]]);tone('triangle',t,.7,.05,[[0,f*1.0595]]);tone('sine',t,.5,.04,[[0,f*1.414]])}
 else if(kind==='over'){for(const[m,pk]of[[1,.22],[2.76,.08],[5.4,.04]])tone('sine',t,3,pk,[[0,98*m],[3,93*m]],null,.005);burst(t,2,.1,160,.7,'lowpass',60);wail(t+.4,2.2,300,240,120,.05);playSample(NIGHT.wolf,t+.5,.9,.5)}}

// ---------- sleepy music: original, made live, never repeats exactly ----------
let musicOn=true,musicT=null,MUS=null,nextBar=0,barN=0;
const BEAT=60/52,PROG=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],ROOT=[130.8,110,87.3,98];
const PENTA=[523.3,587.3,659.3,784,880,1046.5];
// Nightmare music: A minor chords that end on a tense E major, a harmonic minor melody and a heartbeat
const PROG_N=[[220,261.6,329.6],[174.6,207.7,261.6],[146.8,174.6,220],[164.8,207.7,246.9]],ROOT_N=[110,87.3,73.4,82.4];
const SCALE_N=[440,493.9,523.3,587.3,659.3,698.5,830.6,880];
function musicBus(){if(MUS)return MUS;const c=AC,out=c.createGain(),lp=c.createBiquadFilter(),dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();
 out.gain.value=0;lp.type='lowpass';lp.frequency.value=1600;dl.delayTime.value=BEAT*.75;fb.gain.value=.35;wet.gain.value=.35;
 lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(out);out.connect(c.destination);
 return MUS={out,in:lp}}
function mNote(type,f,t,dur,peak,a){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(MUS.in);o.start(t);o.stop(t+dur+.1)}
function bar(t){const k=barN%4,dk=nightmare,ch=(dk?PROG_N:PROG)[k],MEL=dk?SCALE_N:PENTA;
 for(const f of ch){mNote('sine',f,t,BEAT*4.6,.05,1.2);mNote('triangle',f*(dk?1.012:1.003),t,BEAT*4.6,.018,1.4)}
 mNote('sine',(dk?ROOT_N:ROOT)[k],t,BEAT*3.8,.09,.3);
 if(dk)for(const b of[0,2])for(const o of[0,.3]){mNote('sine',52,t+b*BEAT+o,.35,o?.09:.14,.01);mNote('triangle',78,t+b*BEAT+o,.25,o?.035:.05,.01)}
 // gentle music-box melody: a few soft notes per bar, chosen fresh each time
 let last=-1;for(let b=0;b<4;b++){if(Math.random()<(b===0?.9:.55)){let n;do n=Math.floor(Math.random()*MEL.length);while(n===last);last=n;
  const tt=t+b*BEAT+(Math.random()<.25?BEAT/2:0);mNote('sine',MEL[n],tt,2.2,.07,.01);mNote('sine',MEL[n]*(dk?2.02:2),tt,.9,.012,.01)}}
 barN++}
function musicTick(){if(!musicOn||!AC)return;while(nextBar<AC.currentTime+1.5){bar(nextBar);nextBar+=BEAT*4}}
function startMusic(){if(!ac())return;musicBus();const t=AC.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(MUS.out.gain.value,t);MUS.out.gain.linearRampToValueAtTime(.5,t+2.5);
 if(nextBar<t)nextBar=t+.1;clearInterval(musicT);musicT=setInterval(musicTick,250);musicTick()}
function stopMusic(){clearInterval(musicT);musicT=null;if(!AC||!MUS)return;const t=AC.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(MUS.out.gain.value,t);MUS.out.gain.linearRampToValueAtTime(0,t+1.2);nextBar=0}
// bedtime (js/game.js): the music fades out slowly over sec seconds, then stops. Music turns off, so the next tap doesn't start it again
function fadeMusic(sec){musicOn=false;musicBtn();clearTimeout(fadeMusic.t);if(!AC||!MUS){clearInterval(musicT);musicT=null;return}
 const t=AC.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(MUS.out.gain.value,t);MUS.out.gain.linearRampToValueAtTime(0,t+sec);
 fadeMusic.t=setTimeout(()=>{if(!musicOn){clearInterval(musicT);musicT=null;nextBar=0}},sec*1000)}
function togBtn(b,on){b.classList.toggle('g',on);b.setAttribute('aria-pressed',on);b.title=b.getAttribute('aria-label')+tx('colon')+' '+tx(on?'on':'off')}
function musicBtn(){togBtn($('mus'),musicOn)}
function soundBtn(){togBtn($('snd'),soundOn)}
