'use strict';
/* ---------- звук: всё синтезируется, файлов не нужно ---------- */
let ac=null;
function tone(f,t,type='square',vol=.06,to,when=0){
  if(S.mute)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,n);
    if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);
    g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}
}
/* шорох и удары: короткий кусочек шума через фильтр, частота едет от f к to */
let nbuf=null;
function noiseBuf(){if(nbuf)return nbuf;const n=ac.sampleRate*2;nbuf=ac.createBuffer(1,n,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return nbuf}
function shh(type,f,to,t,vol,when=0,q=.8){
  if(S.mute)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+when;s.buffer=noiseBuf();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);b.frequency.exponentialRampToValueAtTime(to,n+t);
    g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(vol,n+Math.min(.012,t*.2));g.gain.exponentialRampToValueAtTime(.0008,n+t);
    s.connect(b);b.connect(g);g.connect(ac.destination);s.start(n,Math.random()*1.2);s.stop(n+t+.02)}catch(e){}
}
const sfx={
  coin:()=>tone(900,.12,'square',.04,1500),
  gem:()=>{tone(700,.1,'triangle',.1);tone(1400,.25,'triangle',.1,0,.09)},
  launch:()=>tone(150,.5,'sawtooth',.08,800),
  hit:()=>tone(160,.25,'sawtooth',.12,50),
  jump:()=>tone(300,.35,'sine',.1,900),
  /* посадка в снег: глухое «пуф» и хруст */
  land:()=>{tone(125,.2,'sine',.2,42);shh('lowpass',1500,220,.3,.34);shh('bandpass',2600,1400,.16,.12,.03)},
  crunch:()=>{shh('bandpass',1900,900,.12,.2);tone(140,.09,'sine',.08,70)},
  /* кувырком по снегу: удар и ещё три шлепка всё тише */
  fall:()=>{[0,.2,.37,.51].forEach((w,i)=>{const k=1-i*.22;tone(150-i*18,.17,'sine',.26*k,42,w);shh('lowpass',1700-i*250,260,.24,.36*k,w)});shh('bandpass',2400,700,.75,.12,.1);tone(620,.5,'triangle',.05,150,.04)},
  /* дерево: стук, а с ёлки ещё сыплется снег */
  wood:pine=>{tone(230,.1,'square',.13,95);tone(410,.07,'triangle',.18,190);tone(180,.13,'triangle',.16,80,.09);shh('bandpass',1100,500,.09,.3);if(pine)shh('highpass',2600,4200,.55,.12,.1)},
  stone:()=>{tone(95,.24,'sine',.3,38);tone(1250,.05,'square',.05,600);shh('bandpass',2100,700,.08,.32);shh('lowpass',900,200,.3,.22,.04)},
  smash:()=>{shh('bandpass',1500,380,.34,.42);shh('highpass',3000,1800,.2,.1,.05);tone(170,.16,'sine',.2,60)},
  splash:()=>{shh('bandpass',700,2600,.18,.32);shh('lowpass',2600,500,.5,.24,.1);[0,.11,.19,.3].forEach((w,i)=>tone(260+i*70,.1,'sine',.12,520+i*90,.12+w))},
  brake:()=>shh('bandpass',900+Math.random()*500,500,.16,.13),
  shield:()=>{tone(880,.5,'triangle',.11,870);tone(1320,.4,'sine',.07,1310,.02);tone(150,.12,'sine',.16,60)},
  alarm:()=>{for(let i=0;i<4;i++)tone(i%2?620:880,.17,'square',.07,i%2?600:860,i*.18)},
  bleat:()=>{for(let i=0;i<5;i++)tone(i%2?480:410,.09,'sawtooth',.06,0,i*.07)},
  eagle:()=>{tone(1900,.35,'sawtooth',.03,900);tone(1700,.3,'sawtooth',.02,800,.4)},
  voice:()=>{if(S.hero==='goat'){for(let i=0;i<5;i++)tone(i%2?430:370,.09,'sawtooth',.07,0,i*.075)}else if(S.hero==='bars'){tone(620,.16,'triangle',.1,900);tone(880,.3,'triangle',.09,430,.15)}else if(S.hero==='bear'){tone(130,.5,'sawtooth',.13,75);tone(98,.45,'square',.05,60,.05)}else if(S.hero==='bruno'){for(const w of[0,.2]){tone(260,.13,'sawtooth',.12,150,w);shh('lowpass',900,300,.12,.2,w)}}else tone(520,.2,'triangle',.1,260)}};
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.1,0,i*.11));

let wind=null,hiss=null,howl=null,beat=0,nextNote=0;
function noise(type,freq){const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=b;src.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;
  src.connect(f);f.connect(g);g.connect(ac.destination);src.start();return{f,g}}
function audioStart(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();if(!wind){wind=noise('lowpass',400);hiss=noise('bandpass',1500);hiss.f.Q.value=.6;howl=noise('bandpass',520);howl.f.Q.value=5}}catch(e){}}
addEventListener('pointerdown',audioStart);addEventListener('pointerup',audioStart); /* iPhone разрешает звук, когда палец отпустили */
const TUNE=[523,0,659,0,784,0,659,0,698,0,880,0,784,0,0,0,587,0,698,0,880,0,698,0,784,0,659,0,523,0,0,0];
/* v — скорость, carve — как резко поворачивают, kind — участок: на льду звук тонкий, на мосту глухой */
/* перед обвалом музыка почти пропадает */
let HUSH=0;const setHush=v=>{HUSH=v};
function ambience(running,v,air,carve=0,kind=''){
  if(!ac||!wind)return;const n=ac.currentTime;
  wind.g.gain.setTargetAtTime(S.mute||!running?0:Math.min(.18,v*.0024+(air?.05:0)),n,.2);wind.f.frequency.setTargetAtTime(250+v*16+(air?250:0),n,.2);
  const ice=kind==='ice'||kind==='lake',wood=kind==='bridge',cut=Math.min(1,carve/16);
  /* скрип снега под санками: громкость всё время дрожит, поэтому слышно хруст, а не ровное шипение */
  hiss.g.gain.setTargetAtTime(S.mute||!running||air||v<4?0:(Math.min(.085,.012+v*.0019)+cut*.07)*(ice?.6:1)*(.45+Math.random()*1.1),n,.018);
  hiss.f.frequency.setTargetAtTime((ice?3600:wood?420:1150)+v*14+cut*900,n,.06);
  howl.g.gain.setTargetAtTime(S.mute||!running?0:Math.max(WX.gust,WX.face)*.55,n,.25);howl.f.frequency.setTargetAtTime(380+Math.max(WX.gust,WX.face*1.3)*420,n,.3);
  if(!S.music||S.mute){nextNote=0;return}
  if(nextNote<n)nextNote=n+.05;
  while(nextNote<n+.25){const f=TUNE[beat%32],bass=[131,175,147,196][(beat>>3)%4];
    const play=(hz,len,type,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(vol*(HUSH?.12:1),nextNote);
      g.gain.exponentialRampToValueAtTime(.001,nextNote+len);o.connect(g);g.connect(ac.destination);o.start(nextNote);o.stop(nextNote+len)};
    if(f){play(f,.45,'triangle',.028);play(f*2,.25,'sine',.01)}if(beat%4===0)play(bass,.4,'sine',.045);
    beat++;nextNote+=running?.14:.19}
}
