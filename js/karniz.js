'use strict';
/* ---------- ОБВАЛ на Белом гребне (первая глава Монблана) ----------
   Дорога под карнизом уже лежит внизу (участок brk в terrain.js), а сверху стоит снежная корка из плит.
   Что будет в заезде, решает pickFall() в terrain.js: real — рушится и гонится лавина, fake — только треснуло, none — тишина ---------- */
const COL={st:'',t:0};
const colG=new THREE.Group();scene.add(colG);
const ROW_=26,COLN=4,crust=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),ROW_*COLN);crust.frustumCulled=false;crust.receiveShadow=true;crust.count=0;colG.add(crust);
const crackG=new THREE.Group();colG.add(crackG);const CR_N=26;
for(let i=0;i<CR_N;i++){const m=new THREE.Mesh(G.box,new THREE.MeshBasicMaterial({color:i%5===4?0x3f86c0:0x17395c}));m.visible=false;crackG.add(m)}
const colWhole=()=>COL.q&&COL.q.v==='real'&&COL.st!=='gone';
const crustY=s=>COL.y0-CAPK*(s-COL.q.s0+4);
/* уклон под санками: на корке он ровный, хотя внизу обрыв */
const onSlope=s=>crustUp(s)>.05?-CAPK:TR.slope(s);
/* на сколько герой выше дороги, пока корка цела */
function crustUp(s){if(!colWhole()||s<COL.q.s0-5||s>COL.q.s1)return 0;return Math.max(0,crustY(s)-TR.H(s))}
function colReset(){
  const q=TR.col||null;Object.assign(COL,{q,st:q?'whole':'',t:0,y0:0,trig:0,by:0,lead:0});crust.count=0;crackG.children.forEach(m=>m.visible=false);setHush(0);if(!q)return;
  COL.y0=TR.H(q.s0-4);COL.trig=q.s0+42+q.r*14;
  {const c=new THREE.Color(),a=new THREE.Color(theme().snow),b=new THREE.Color(theme().groove);for(let i=0;i<ROW_*COLN;i++)crust.setColorAt(i,c.copy(a).lerp(b,.05+hash(i,3,TR.seed)*.09));crust.instanceColor.needsUpdate=true;colTiles(0)}
}
function colTiles(t){
  const q=COL.q;let n=0;for(let r=0;r<ROW_;r++)for(let k=0;k<COLN;k++){const i=r*COLN+k,s=q.s0-5+r*4+2,d=(k-1.5)*3.72,h=hash(i,1,TR.seed),g=hash(i,2,TR.seed);
    const w=t>0?Math.max(0,t-Math.abs(s-COL.by)/140-h*.08):0,y=crustY(s)-1.97-.5*62*w*w*(.85+g*.5);if(t>0&&y<TR.H(s)-4)continue;
    dummy.position.set(TR.C(s)+d*(1+w*.12),y,-s+w*(h-.5)*2);dummy.rotation.set(Math.atan(-CAPK)+w*(h-.5)*2.6,-Math.atan(TR.dC(s))+w*(g-.5),w*(g-.5)*2.4,'YXZ');dummy.scale.set(3.76,4,4.04);dummy.updateMatrix();crust.setMatrixAt(n++,dummy.matrix)}
  crust.count=n;crust.instanceMatrix.needsUpdate=true}
/* трещина бежит под санками: k — какая часть уже видна */
function colCrack(k){const s0=COL.trig-26;crackG.children.forEach((m,i)=>{m.visible=i<k*CR_N;if(!m.visible||m.userData.at===COL.trig)return;m.userData.at=COL.trig;
  /* ломаная линия: каждый кусок начинается там, где кончился прошлый; каждый пятый — тонкая ветка вбок */
  const pt=j=>{const n=j-Math.floor(j/5);return[s0+n*3.1,Math.sin(n*.55)*1.5+(hash(n,7,TR.seed)-.5)*3]},side=i%5===4,[a,x]=side?pt(i-1):pt(i),[b,z]=side?[a+3+hash(i,8,TR.seed)*3,x+(i%2?1:-1)*(3+hash(i,9,TR.seed)*3)]:pt(i%5===3?i+2:i+1),
    s=(a+b)/2,y=(COL.q.v==='real'?crustY(s):TR.H(s))+.07,dx=TR.C(b)+z-TR.C(a)-x,L_=Math.hypot(dx,b-a);m.position.set((TR.C(a)+x+TR.C(b)+z)/2,y,-s);m.rotation.set(Math.atan(-CAPK),-Math.atan2(dx,b-a),0,'YXZ');m.scale.set(side?.14:.2+hash(i,6,TR.seed)*.22,.06,L_+.15)})}
function colSnap(){COL.st='crack';COL.t=0;tone(1900,.09,'square',.07,300);tone(130,.7,'sawtooth',.12,48);shh('bandpass',2600,500,.5,.4);shakeT=Math.max(shakeT,.3);if(navigator.vibrate)navigator.vibrate([40,40,120])}
/* каждый кадр заезда. true — кадр уже решён */
function colRun(u,dt){
  const q=COL.q;if(!q||u.won||u.dead>0)return false;const s=u.s;
  setHush(COL.st==='whole'&&s>q.s0-64&&s<q.s1?1:COL.st==='crack'?1:0);
  if(COL.st==='whole'&&q.v!=='none'&&s>COL.trig-Math.max(14,u.v*.95)&&s<q.s1){colSnap();if(DUO.on&&q.v==='real'&&!RM.room.bot)duoSend('x',DUO.i,Math.round(s))}
  if(COL.st==='crack'){COL.t+=dt;colCrack(clamp(COL.t/.8,0,1));shakeT=Math.max(shakeT,.12+COL.t*.12);
    if(q.v==='fake'){if(COL.t>1.5){COL.st='calm';say(L('Фух… показалось? 😰','Phew… nothing? 😰'))}}
    else if(COL.t>.95||s>q.s0+86)colBreak(u,s)}
  if(COL.st==='gone'&&COL.t<3){COL.t+=dt;colTiles(COL.t);if(crust.count&&Math.random()<.7){const z=COL.by+R(-26,40);powder(TR.C(z)+R(-6,6),TR.H(z)+R(2,9),-z,4,6,5,0,1.5)}}
  if(u.slip3&&!u.air){u.slip3=false;colChase(u)}
  for(const it of items){if(it.type!=='pit'||it.hit)continue;const d=it.s-s;
    if(it.go===undefined&&d<u.v*1.2+8){it.go=0;if(d>0){shh('bandpass',1500,300,.3,.3);tone(90,.3,'sawtooth',.08,45);powder(TR.C(it.s)+it.u,it.y,-it.s,14,5,5,0,1.2)}}
    if(it.go!==undefined&&it.go<1)it.go=Math.min(1,it.go+dt*4);it.g.visible=it.go!==undefined;it.g.scale.setScalar(Math.max(.05,it.go||0));
    if(it.go>.6&&Math.abs(d)<1.9&&Math.abs(it.u-u.u)<2.05&&u.y-TR.H(s)<.7&&u.safe<=0){it.hit=true;avReset();voidStart(u);voidV.set(0,-3,-Math.max(9,u.v*.4));say(L('Дыра-а-а! 😱','A hoooole! 😱'));u.inCrev=true;return true}}
  return false}
function colBreak(u,by){
  if(COL.st==='gone')return;const q=COL.q;COL.st='gone';COL.t=.001;COL.by=by;crackG.children.forEach(m=>m.visible=false);sfx.smash();sfx.stone();tone(52,1.4,'sine',.3,28);shh('lowpass',700,90,1.5,.6);shakeT=.8;if(navigator.vibrate)navigator.vibrate([200,60,200]);
  if(u.s>q.s0-1&&u.s<q.s1&&u.dead<=0){u.on=null;if(!u.air)takeoff(u,-1.5);u.turbo=0;sfx.voice();say(L('ВСЁ РУШИТСЯ!!! 😱','IT IS ALL FALLING!!! 😱'))}
  u.slip3=u.s<q.s1+4}
/* лавина: едет чуть медленнее, чем ты умеешь. Врезался или тормозишь — догонит */
const COL_K=[.95,.97,.99];
function colChase(u){
  const q=COL.q;if(u.won||u.s>q.e-40)return;let back=0;if(DUO.on&&!RM.party){const d=duoP()-duoPalP();if(d>0&&d<50&&!RM.pal.f)back=d*M*.5} /* друг рядом сзади: лавина идёт за ним */
  u.v=Math.max(u.v,22); /* после такого падения на крутой склон сани уже летят */
  AV.fake={s0:u.s,s1:q.place===2?1e9:q.e-26,soft:COL_K[q.place]+(hardOn()?.02:0)};
  Object.assign(AV,{st:'chase',t:0,s:u.s-42-back,ref:Math.min(u.v,40),ran:false,done:true,rum:0,k:0});lavUI.classList.remove('hide');sfx.alarm();const t=L('🚨 ЛАВИНА! Уходи!','🚨 AVALANCHE! Go!');$('hint').textContent=t;setTimeout(()=>{if($('hint').textContent===t)$('hint').textContent=''},2200)}
/* ref — скорость чистой езды без ошибок на том же спуске (та же физика, что у саней в main.js). Рядом с санями лавина догоняет медленнее: есть секунды выкрутиться */
function softV(u,g0,dt){
  const far=DUO.on?2300+lvl('sled')*250:(BAL.far+lvl('sled')*BAL.farSled+lvl('sling')*BAL.farSling)*rangeK(),P=pace()**2,rub=BAL.rub*(1+(Math.max(0,u.s)/far)**2)*(1-bl('rink')*.03)*glide();
  AV.ref=clamp(AV.ref+(-TR.slope(u.s)*BAL.slopeG*P-rub*P-AV.ref*AV.ref*BAL.drag)*dt,14,60);
  const v=Math.max(13,AV.ref*AV.fake.soft);if(g0>56)return Math.max(v,u.v+(g0-56)*.7);return g0<15?Math.min(v,Math.max(12,u.v)+g0*.32+.7):v}
/* у друга рухнуло: если он рядом, рушится и у нас */
function colPal(i,s){if(i!==DUO.i||!COL.q||COL.q.v!=='real'||COL.st!=='whole'||!run||Math.abs(run.s-s)>100)return;colSnap();COL.t=.25;COL.by=s}
const colSkip=s=>{const q=COL.q;if(!q||q.v!=='real'||s<q.s0-1||s>q.s1+2)return s;if(COL.st!=='gone'){COL.st='gone';COL.t=9;crust.count=0}return q.s1+6};
function colPits(seg){ /* дыры там, куда падаем, и дальше на спуске */
  if(seg.type!=='avl')return;const r=mulberry(TR.seed+77);for(let s=seg.s0-6,i=0;s<Math.min(seg.s1-20,goalDist()*M-16);s+=i<3?17:hardOn()?34:43,i++)add('pit',s,(i%2?1:-1)*(1.6+r()*4.4),0,{deco:true})}
ELB_MODELS.pit=P=>{P('cyl',0x0f2a48,0,.05,0,4.3,.05,3.9);P('cyl',0x071627,0,.08,0,3.3,.05,2.9);for(let i=0;i<11;i++){const a=i/11*6.283;P('box',i%3?0xffffff:0xbfe0f6,Math.cos(a)*2.25,.12,Math.sin(a)*2.05,1.1,.5+(i%3)*.18,.8,(i%2-.5)*.6,-a,.25)}};
Object.assign(forkAdd,{pit(o,g){g.rotation.x=Math.atan(TR.slope(o.s));g.visible=false}});
Object.assign(RADIUS,{pit:2.2});
