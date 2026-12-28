'use strict';
/* ---------- герой на санках ---------- */
let brakeK=0; /* тормоз 0..1: палец потянули вниз */
let st='menu',run=null,power=0,drag=null,targetU=0,paused=false,land=0,finishT=0,chestS=null,shakeT=0;
const rider=new THREE.Group(),tilt=new THREE.Group(),spin=new THREE.Group(),squash=new THREE.Group(),jets=new THREE.Group();
rider.add(tilt);tilt.add(spin);spin.add(squash);spin.position.y=.8;squash.position.y=-.8;scene.add(rider);rider.scale.setScalar(HERO_SCALE);
let hero=null;
function dressUp(){
  squash.clear();const b=makeBoard(S.board);hero=makeHero(S.hero);hero.position.y=S.board==='bath'?.5:.15;
  makeJets(jets);squash.add(b,hero,jets);squash.traverse(o=>{if(o.isMesh&&o.material!==ink&&o.name!=='flame')o.castShadow=true});
}
function addPassenger(){
  const n=squash.children.filter(c=>c.name==='kid').length;if(n>=3)return;
  const c=solid('chick',()=>model('chick'),true);c.name='kid';c.scale.setScalar(.55);c.rotation.y=Math.PI;c.position.set([-.65,.65,0][n],.42,[.6,.6,.95][n]);squash.add(c)}
function animate(dt){
  if(!hero)return;const a=hero.userData,t=clock;
  const air=run&&run.air,fast=run&&run.turbo>0,crash=run&&run.crash>0,happy=(st==='finish'||st==='end')&&!(run&&run.lives<=0),menu=st==='menu';
  const blink=(t%3.2)<.12?.12:1;a.eyes.forEach(e=>e.scale.y=crash?.45:blink*(air?1.18:1));
  a.head.rotation.y=menu?Math.sin(t*1.3)*.35:happy?Math.PI*.8*smooth(finishT*2):0;a.head.rotation.z=crash?Math.sin(t*25)*.25:Math.sin(t*2.2)*.06;
  a.head.position.y=1+Math.sin(t*(menu?3:11))*(menu?.03:.02);
  for(const{g,s}of a.arms){g.rotation.z=air||happy?s*(1.6+Math.sin(t*(happy?12:22))*.55):fast?s*(1.1+Math.sin(t*30)*.2):menu&&s>0&&(t%5)<1.6?2+Math.sin(t*12)*.4:s*(.2+Math.sin(t*5)*.15);
    g.rotation.x=fast?.6:0}
  for(const{g,s}of a.flaps)g.rotation.z=s*(air||fast?1.1+Math.sin(t*25)*.35:.1+Math.sin(t*3)*.08);
  a.tail.forEach((g,i)=>{const w=run?1:.35;g.rotation.y=Math.sin(t*(fast?18:9)-i*.9)*.35*w+WX.gust*WX.dir*.45;g.rotation.x=i?0:run?-.1:.9});
  if(a.jaw)a.jaw.rotation.x=(crash||air)?.35+Math.sin(t*20)*.2:Math.max(0,Math.sin(t*7))*.12;
  a.stars.visible=!!crash;a.stars.rotation.y=t*8;
  land=Math.max(0,land-dt*3);const k=Math.sin(land*Math.PI*2)*.22*land+(menu?Math.sin(t*3)*.02:0);
  squash.scale.set(1+k,1-k,1+k);
  if(a.mouth){a.mouth.scale.set(crash?1.3:air?.55:1,crash?1:air?3.4:1,1);a.mouth.rotation.z=crash?Math.sin(t*30)*.3:0}
  if(a.cape)a.cape.forEach((g,i)=>g.rotation.x=-(run?.42:.08)-Math.sin(t*(run?13:3)-i)*(run?.16:.05));
  squash.visible=!(st==='run'&&run.wait>0)&&!(st==='run'&&run.safe>0&&run.lives>0&&Math.floor(run.safe*12)%2===0);
  for(const f of jets.children)if(f.name==='flame'){f.visible=!!fast;if(fast){const q=.85+Math.random()*.35;f.scale.set(f.userData.w*q,f.userData.w*q,f.userData.l*(.8+Math.random()*.45))}}
}

/* ---------- рогатка ---------- */
const sling=new THREE.Group();scene.add(sling);
for(const s of[-1,1]){part(sling,'cyl',0x8a5a33,s*2.7,1,-.5,.5,2.4,.5);part(sling,'ball',0xd93636,s*2.7,2.3,-.5,.65)}
const posts=sling.children.slice();
const ropes=[-1,1].map(s=>({s,m:part(sling,'box',0xd9b98a,0,0,0)}));
const V=new THREE.Vector3();
/* резинка тянется к точке (x,z): чем сильнее растянута, тем тоньше */
function setRopes(z,x=0){for(const r of ropes){const p=r.s*2.7,len=Math.hypot(p-x,z+.5),th=(r.th||.14)*clamp(1.25-(len-2.7)*.13,.5,1.25);
  r.m.position.set((p+x)/2,.8,(z-.5)/2);r.m.scale.set(th,th,len);r.m.lookAt(V.set(x,.8,z))}}
/* натяжение: палец задаёт цель, санки идут за ним на пружине */
const pull={x:0,z:0,vx:0,vz:0,side:0,snap:9,snapX:0,snapZ:0};
const pullLen=()=>3.4+S.up.sling*upK()*.4, SIDE=1.7;
function pullStep(dt){
  const tz=power*pullLen(),tx=pull.side*SIDE*Math.min(1,power*1.6),q=pull;
  for(let left=dt;left>0;left-=1/120){const h=Math.min(left,1/120);q.vz+=((tz-q.z)*300-q.vz*17)*h;q.z+=q.vz*h;q.vx+=((tx-q.x)*300-q.vx*17)*h;q.x+=q.vx*h}
  rider.position.set(q.x,0,q.z);rider.rotation.y=Math.atan2(q.x,q.z+3)*.9;setRopes(.8+q.z,q.x);
}
/* после выстрела пустая резинка ещё дрожит */
function snapStep(dt){const q=pull;if(q.snap>1.6)return;q.snap+=dt;const e=Math.exp(-q.snap*4.5)*Math.cos(q.snap*34);setRopes(-.5+q.snapZ*.45*e,q.snapX*.4*e)}
function styleSling(){const t=tierOf('sling'),rope=[0xd9b98a,0xe2533f,0x2f9df0,0x9b5de5,0xffc21a][t],wood=[0x8a5a33,0x6e4426,0x7d8ca3,0x4a5578,0xd9a520][t];
  ropes.forEach(r=>{r.m.material=toon(rope);r.th=.14+t*.04});
  posts.forEach((m,i)=>{m.material=toon(i%2?[0xd93636,0xffd23f,0xffffff,0x55e0ff,0xff5a36][t]:wood);if(!(i%2))m.scale.x=m.scale.z=.5+t*.07});setRopes(.8)}

/* флажок там, где остановился */
const stopFlag=new THREE.Group();part(stopFlag,'cyl',0xf4f6fa,0,1.7,0,.14,3.4,.14);part(stopFlag,'box',0x2fd45f,.75,2.9,0,1.4,.85,.08);part(stopFlag,'hball',0xffc21a,0,3.45,0,.34);scene.add(stopFlag);

/* линия с флажками там, докуда доехал лучше всего на этом уровне. Проехал дальше — в следующий раз она стоит дальше */
const recLine=new THREE.Group();scene.add(recLine);
const recCv=document.createElement('canvas');recCv.width=256;recCv.height=128;const recMap=new THREE.CanvasTexture(recCv);recMap.colorSpace=THREE.SRGBColorSpace;
{for(let i=0;i<18;i++)part(recLine,'box',i%2?0xffffff:0x2fd45f,-8.5+i,.1,0,1,.08,.7);
 const cloth=new THREE.MeshBasicMaterial({map:recMap,side:THREE.DoubleSide});
 for(const q of[-1,1]){part(recLine,'cyl',0xf4f6fa,q*9.3,2.1,0,.18,4.2,.18);part(recLine,'hball',0xffc21a,q*9.3,4.3,0,.42);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),cloth);f.position.set(q*9.3-q*1.4,3.4,0);recLine.add(f)}}
function placeRecord(){
  const s=S.best*M;recLine.visible=S.best>=20&&S.best<goalDist();if(!recLine.visible)return;
  const x=recCv.getContext('2d');x.fillStyle='#2fb556';x.fillRect(0,0,256,128);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 72px sans-serif';x.fillText(S.best+L(' м',' m'),128,68,236);recMap.needsUpdate=true;
  recLine.position.set(TR.C(s),TR.H(s),-s);recLine.rotation.set(Math.atan(TR.slope(s)),-Math.atan(TR.dC(s)),0,'YXZ');recLine.scale.x=TR.kind(s)==='bridge'?.55:1;
}

/* ---------- сцена сундука (высоко над горой, чтобы ничего не мешало) ---------- */
const CY=600,chestScene=new THREE.Group();chestScene.position.y=CY;scene.add(chestScene);chestScene.visible=false;
const chestBox=makeChest();chestScene.add(chestBox);
{const d=new THREE.Mesh(new THREE.CircleGeometry(60,40),mat(0xf5f9ff));d.rotation.x=-Math.PI/2;d.receiveShadow=true;chestScene.add(d);
 chestBox.traverse(o=>{if(o.isMesh)o.castShadow=true});
 for(const[x,z,k]of[[-6,-6,1.3],[-9,-13,1.8],[7,-9,1.5],[4.5,-18,2],[-3,-24,2.2],[11,-20,2]]){const p=solid('chestPine',()=>model('pine',WORLDS[0]),true);p.position.set(x,0,z);p.scale.setScalar(k);chestScene.add(p)}
 const m=solid('chestSnowman',()=>model('snowman',WORLDS[0]),true);m.position.set(5.2,0,-4);m.rotation.y=-.4;chestScene.add(m)}
function openChest(){
  const left=chestLeft();
  if(left>0){modal(L('Ящик ещё закрыт','The chest is still closed'),L('Откроется через ','Opens in ')+fmt(left));return}
  showChest(false);
}
/* joke: ящик-подарок из шутки про донат, таймер обычного ящика не трогает */
function showChest(joke){
  hush();st='chest';chestS={phase:0,t:0,joke};chestScene.visible=true;chestBox.userData.lid.rotation.x=0;clearFountains();
  $('menu').classList.add('hide');$('top').classList.add('hide');$('reward').classList.remove('hide');$('rewardText').textContent=L('Нажми, чтобы открыть','Tap to open');$('rewardOk').classList.add('hide');
}
function tapChest(){
  if(!chestS||chestS.phase)return;chestS.phase=1;chestS.t=0;
  const j=chestS.joke,coins=j?PAY.joke:chestPay(),gems=j?0:chestGem();
  chestS.coins=coins;chestS.gems=gems;if(!j)S.chest=Date.now();S.coins+=coins;S.gems+=gems;save();sfx.gem();fanfare();
  spray(fCoins,0,CY+2,0,clamp(coins/4,30,120),()=>CY,2.5);spray(fGems,0,CY+2.4,0,gems*4,()=>CY,2.5,.55);
  $('rewardText').textContent='';
}
$('rewardOk').onclick=()=>{$('reward').classList.add('hide');toMenu();menuPopups()};
function chestStep(dt){
  const c=chestS;c.t+=dt;
  if(!c.phase){chestBox.rotation.z=Math.sin(clock*14)*.03*(Math.sin(clock*2.2)>.3?1:0);return}
  chestBox.rotation.z=0;chestBox.userData.lid.rotation.x=-2*smooth(c.t*3);
  if(c.t>1.5&&c.phase===1){c.phase=2;$('rewardText').innerHTML=`🪙 +${c.coins}${c.gems?' &nbsp; 💎 +'+c.gems:''}<small>${c.joke?L('Шутка, платить не надо! 😄 Это тебе подарок',"Just kidding, nothing to pay! 😄 It's a gift for you"):L('Следующий через ','Next one in ')+chestMs()/60000+L(' мин',' min')}</small>`;$('rewardOk').classList.remove('hide')}
}

/* ---------- состояния ---------- */
function show(s){st=s;const inRun=s!=='menu';$('menu').classList.toggle('hide',inRun);$('hud').classList.toggle('hide',!inRun);
  $('back').classList.toggle('hide',s!=='aim');$('power').classList.toggle('hide',s!=='aim');
  for(const id of['rocket','speed','prog','quit','lives'])$(id).classList.toggle('hide',s!=='run');
  $('top').classList.toggle('hide',s==='run');$('joy').classList.add('hide');$('airbox').classList.add('hide')}
function toMenu(){
  hush();
  run=null;chestS=null;drag=null;land=0;power=0;targetU=0;shakeT=0;speedK=0;brakeK=0;Object.assign(pull,{x:0,z:0,vx:0,vz:0,side:0,snap:9});
  chestScene.visible=false;stopFlag.visible=false;$('reward').classList.add('hide');
  clearTrail();clearParts();clearFountains();ghost.g.visible=false;
  rider.position.set(0,0,0);rider.rotation.set(0,0,0);tilt.rotation.set(0,0,0);spin.rotation.set(0,0,0);sling.visible=true;
  avReset();resetTrack();placeRecord();styleSling();dressUp();palUpdate();show('menu');renderUI();camSnap=true;
}
function toAim(){show('aim');altUI(0);$('hint').textContent=L('Потяни вниз и отпусти 👇','Pull down and release 👇');powerUI()}
/* крупно высота над морем, мелко сколько проехал */
const altUI=m=>{$('dist').firstElementChild.textContent=Math.max(0,theme().top0-m)+L(' м',' m');$('dist').lastElementChild.textContent=DUO.on?L('глава ','chapter ')+theme().no:L('проехал ','rode ')+m+L(' м',' m')};
function powerUI(){$('power').querySelector('b').textContent=Math.round(power*100)+'%';$('power').querySelector('i').style.height=power*100+'%';$('power').classList.toggle('max',power>=.95)}
function launch(){
  const perfect=power>=.95,z=clamp(pull.z,power*pullLen()*.6,power*pullLen()),side=-pull.side*Math.min(1,power*1.6);
  brakeK=0;targetU=side*5.5; /* оттянул влево — летит чуть вправо */
  Object.assign(pull,{snap:0,snapX:-pull.x,snapZ:-z});
  run={s:-z,u:pull.x,y:0,vy:0,air:false,jumpT:0,airSum:0,skid:0,skidT:0,brk:0,brakes:0,shiver:0,climbs:0,v:(30+lvl('sling')*3)*(.5+.5*power)*(perfect?1.08:1)*pace()*push(),vx:side*9,flip:0,spin:0,tumble:0,crash:0,turbo:0,charges:1,roll:0,peak:0,brake:0,shield:S.hero==='bip'?1:0,butt:0,train:0,over:false,tramp:0,
    nudge:false,lives:maxLives(),safe:0,dead:0,near:0,nearCoins:0,combo:0,comboT:0,top:0,t:0,picked:0,took:[],gems:0,got:0,flips:0,jumps:0,saved:0,flocks:0,won:false,road:null,roadHit:false,airShow:0,passed:false,on:null};
  $('rocket').classList.remove('nudge');paused=false;runBlend=0;camAir=0;camSlope=-.02;camFloor=TR.H(0)+3.2;lookY=camLook.y;camY=camPos.y;aimFrom.copy(camPos);aimLook.copy(camLook);
  show('run');ghostStart();turboUI();livesUI();sfx.launch();progressUI();
  powder(0,.5,z,30,7,6,run.v*.3,1.3);
  hardRide();if(deepOn()&&S.up.sling>=10)for(let i=0;i<40;i++)emit(R(-1,1),R(.3,1.4),z+R(-1,2),R(-5,5),R(1,7),-run.v*R(.2,.8),R(.3,.7),.3,Math.random()<.5?0xffd23f:0xff6a1f,-2,0); /* рогатка 10 уровня огненная */
  weatherPlan();$('hint').textContent=perfect?L('ИДЕАЛЬНО! 🔥','PERFECT! 🔥'):'';const r=run;setTimeout(()=>{if(run===r&&st==='run'&&(!$('hint').textContent||$('hint').textContent.startsWith(L('ИД','PER'))))$('hint').textContent=S.brk<3?L('Палец в стороны: руль. Вниз: тормоз 👇','Finger sideways: steer. Down: brake 👇'):L('Веди пальцем влево и вправо','Slide your finger left and right')},1100);
}
function turboUI(){const u=run,b=$('rocket');b.querySelector('b').textContent='×'+u.charges;b.classList.toggle('off',!u.charges&&u.turbo<=0);
  b.querySelector('i').style.width=(u.turbo>0?u.turbo/turboTime():u.charges?1:0)*100+'%'}
function turbo(){const u=run;if(st!=='run'||u.turbo>0||!u.charges||u.won)return;u.charges--;u.turbo=turboTime();shakeT=.35;sfx.launch();say(L('ТУРБО! 🚀','TURBO! 🚀'))}
function flip(){const u=run;if(st!=='run'||!u.air||u.spin>=Math.PI*(DUO.on?8:6)||(!u.spin&&airLeft(u)<.45))return; /* на мелкой кочке свайп не наказывает */u.spin+=Math.PI*2;sfx.jump()}
function progressUI(){
  if(DUO.on){duoBar();return}
  const u=run,goal=goalDist(),m=Math.max(0,u.s/M),p=clamp(m/goal,0,1);
  $('pfill').style.height=p*100+'%';$('ppct').style.bottom=p*100+'%';$('ppct').textContent=Math.floor(p*100)+'%';
  const best=clamp(S.best/goal,0,1);$('pbest').style.bottom=best*100+'%';$('pbest').classList.toggle('hide',!S.best||S.best>=goal);
  const gh=ghost.data&&ghostAt(u.t);$('pghost').classList.toggle('hide',!gh);if(gh)$('pghost').style.bottom=clamp(gh.s/M/goal,0,1)*100+'%';
}

/* ---------- жизни ---------- */
function livesUI(){const b=$('lives'),n=DUO.on?run.hearts??2:run.lives;$('life2').classList.toggle('hide',!DUO.on);[...b.querySelectorAll('i')].forEach((h,i)=>h.classList.toggle('lost',i>=n));b.classList.remove('shake');void b.offsetWidth;if(n<maxLives())b.classList.add('shake');$('shield').classList.toggle('hide',!run.shield)}
function loseLife(u){
  if(DUO.on){duoHit(u);return}
  if(S.hero==='bruno'&&!u.dug&&AV.st!=='hit'){u.dug=true;digStart(u);return}
  u.lives=0;u.combo=0;livesUI();u.dead=.6;u.tumble=1.4;u.turbo=0;sfx.fall();say(L('Ой-ой! 💥','Uh-oh! 💥'));
}

/* ---------- полёт ---------- */
function takeoff(u,vy){u.air=true;u.jumpT=0;u.vy=vy}
/* скорость вылета: уклон склона впереди плюс подскок h, поэтому прыжки не улетают в небо */
const aim=(u,h)=>Math.max(-.44,(TR.H(u.s+24)-TR.H(u.s))/24)*u.v+h;
function airLeft(u){let y=u.y,vy=u.vy,s=u.s,t=0;while(t<3){t+=1/60;vy-=BAL.g/60;y+=vy/60;s+=u.v/60;if(y<=TR.H(s))break}return t}
/* горка под санками: трамплин или снежная кочка. h — высота над склоном, k — крутизна, it — что это */
const MOUND={len:3,h:.95};
function bump(s,x){
  for(const it of items){const ramp=it.type==='ramp';if(!ramp&&it.type!=='mound')continue;
    const L=ramp?RAMP.len:MOUND.len,d=it.s-s;if(d<0||d>L)continue;
    const side=clamp(((ramp?2.9:2.2)-Math.abs(it.u-x))/.7,0,1);if(!side)continue;
    const q=d/L;return ramp?{h:RAMP.h*(1-q)*side,k:RAMP.h/L*side,it}:{h:MOUND.h*(1-q*q)*side,k:2*MOUND.h*q/L*side,it}}
  return null;
}
/* край горки: санки отрываются с её вершины */
function leave(u,b){
  const it=b.it,top=(it.type==='ramp'?RAMP.h:MOUND.h)*clamp(((it.type==='ramp'?2.9:2.2)-Math.abs(it.u-u.u))/.7,0,1);
  u.y=TR.H(u.s)+top;it.hit=true;
  if(it.type==='ramp'){takeoff(u,aim(u,hopFor(u.v)*hopK()));u.jumps++;sfx.jump();$('hint').textContent=L('Свайп вверх: сальто! 🤸','Swipe up: flip! 🤸')}
  else{takeoff(u,TR.slope(u.s)*u.v+2+Math.min(u.v,45)*.035);land=.5;sfx.crunch();powder(TR.C(u.s)+u.u,it.y+.8,-it.s,16,7,5,u.v*.55,1)}
}
function physics(dt){
  const u=run;if(DUO.on&&duoStep(u,dt))return;if(u.void){voidStep(u,dt);return}
  if(u.butt>0){buttStep(u,dt);return}
  if(u.roll>0){rollStep(u,dt);if(u.roll>0||st!=='run')return}
  u.t+=dt;
  const seg=TR.segAt(Math.max(0,u.s)),kind=seg.type;
  u.safe=Math.max(0,u.safe-dt);u.comboT-=dt;
  if(u.dead>0){u.dead-=dt;u.turbo=0;u.v*=Math.pow(.2,dt);if(u.dead<=0){end();return}}
  const weak=seg.big?deepLack():0;
  if(u.turbo>0){u.turbo-=dt;u.v=Math.max(u.v,Math.min(u.v+BAL.turboAcc*(weak?.25:1)*dt,44+S.up.rocket*.8+(AV.st==='chase'?17:0)))}
  if(!u.air){
    /* чем дальше от вершины, тем тяжелее снег: любой заезд когда-нибудь заканчивается */
    const far=DUO.on?2300+lvl('sled')*250:(BAL.far+lvl('sled')*BAL.farSled+lvl('sling')*BAL.farSling)*rangeK();
    const rub=BAL.rub*(1+(Math.max(0,u.s)/far)**2)*(1-bl('rink')*.03)*glide()*(['ice','lake','grot','flake'].includes(kind)?.4:kind==='slide'||kind==='dip'||kind==='hill'?.55:kind==='dive'?.8:1); /* на крутом спуске санки несёт */
    const k=onSlope(u.s);/* хорошие санки легче берут подъёмы */
    const P=pace()**2;u.v+=(-k*BAL.slopeG*P*(k>0?uphill()*(u.fed?.72:1)/(1+lvl('sled')*.03):1)-rub*P-u.v*u.v*BAL.drag)*dt;
    if(WX.face&&!u.won&&u.turbo<=0&&u.v>15)u.v=Math.max(15,u.v-WX.face*(3+u.v*.09)*windHold()*dt); /* ветер в лицо тормозит, но сам не останавливает; турбо пробивает */
    if(weak&&!u.won)u.v-=(6+u.v*(.7+.2*weak))*dt; /* слабым санкам не хватает сил на большом подъёме */
    rideFeel(u,dt,kind);
    u.v=clamp(u.v,0,75);if(DUO.on)duoSpeed(u,kind);
    /* отрыв от земли, когда гора уходит из-под санок */
    if(u.v>6&&!u.on&&!montRoof(u)&&kind!=='dive'&&kind!=='bend'){ /* перед поворотом и в нём санки держатся за дорогу */
      if(kind==='lip'||kind==='jland'&&u.s-seg.s0<16){if(TR.slope(u.s)<-.12){takeoff(u,-.2*u.v+hopFor(u.v)*hopK());u.tramp=TR.segAt(u.s-14).type==='lip'?TR.segAt(u.s-14).s1:u.s;u.jumps++;sfx.jump();sfx.launch();$('hint').textContent=L('ЛЕТИ-И-ИМ! Свайп вверх: сальто 🤸','FLYING! Swipe up: flip 🤸')}} /* старый трамплин Шамони: дальше летит тот, кто разогнался */
      else if(kind==='kick'||kind==='cliff'){if(TR.slope(u.s)<-.12)takeoff(u,-.34*u.v+hopFor(u.v)*hopK())} /* большой прыжок с обрыва */
      else{const vy=Math.min(u.vy,aim(u,clamp(u.v*.1,1.5,5))),T=.14,y0=u.y-TR.bank(u.s)*u.u,fly=t=>y0+vy*t-BAL.g*t*t/2-TR.H(u.s+u.v*t);
        if(fly(T)>.55&&fly(T/2)>.02)takeoff(u,vy)}}
  }
  /* инерция: на льду санки заносит, в воздухе рулить труднее; не зависит от частоты экрана */
  const gr=grip(),[k,dmp]=u.air?[22*gr,8*gr]:['ice','lake','grot','flake'].includes(kind)?[26*gr,5*gr]:kind==='cave'?[50*gr,10*gr]:[75*(1-.38*u.shiver)*(u.skid>0?.55:1),u.skid>0?5.5:15]; /* на большой скорости руль тяжелее, в заносе санки несёт дальше; ловкость помогает в воздухе и на льду */
  const[lo,hi]=TR.lim(u.s),aimU=clamp(targetU+bendPush(u)+(['bridge','bend','cave'].includes(kind)?0:WX.gust*WX.dir*(kind==='ridge'?3.4:1.1)*windHold()),lo,hi); /* порыв ветра чуть сносит, на мосту нет */
  for(let left=dt;left>0;left-=1/120){const h=Math.min(left,1/120);u.vx+=((aimU-u.u)*k-u.vx*dmp)*h;u.u=clamp(u.u+u.vx*h,lo,hi)}
  if(!u.air)u.flip-=u.flip*damp(12,dt);
  u.s+=u.v*dt/TR.stretch(u.s);forkStep(u);if(u.void)return;if(elbRun(u,dt)||montRun(u,dt))return;
  const on=bump(u.s,u.u),floor=TR.H(u.s)+TR.bank(u.s)*u.u,gy=floor+(on?on.h:0)+montRoof(u);
  if(u.s>.5&&!u.slung){u.slung=2;if(theme().mt>1&&!u.air)slingFly(u)}
  if(!u.air&&u.on&&u.on.h>.3&&(!on||on.it!==u.on.it))leave(u,u.on);
  else if(!u.air){u.vy=clamp((gy-u.y)/dt,-60,40);u.y=gy}
  else{
    u.v-=u.v*u.v*BAL.drag*.5*dt;u.vy-=BAL.g*dt;u.y+=u.vy*dt;u.jumpT+=dt;u.flip=Math.min(u.spin,u.flip+FLIP_SPEED*dt);
    if(u.y<=gy)touchDown(u,gy);
  }
  u.on=u.air?null:on;
  /* поза */
  const x=TR.C(u.s)+u.u,z=-u.s,lean=clamp(u.vx/14,-1,1);
  rider.position.set(x,u.y,z);rider.rotation.y=-Math.atan(TR.dC(u.s))-lean*.35;rider.rotation.z=-lean*.24+Math.atan(TR.bank(u.s))+Math.sin(clock*43)*.05*u.shiver;if(u.skid>0)rider.rotation.y-=Math.sign(u.vx)*Math.sin(u.skid*5.7)*.5;
  const pitch=u.air?clamp(Math.atan(u.vy/Math.max(u.v,14))*.55,-.55,.45):Math.atan(onSlope(u.s)+(u.on?u.on.k:0));
  tilt.rotation.x=lerp(tilt.rotation.x,pitch,damp(u.on?26:14,dt));spin.rotation.x=u.flip;u.tumble=Math.max(0,u.tumble-dt*1.6);spin.rotation.y=u.tumble*Math.PI*4;
  if(u.s<0)setRopes(.4-u.s,u.u);else snapStep(dt);
  u.top=Math.max(u.top,u.v);
  /* следы и снежные брызги */
  if(!u.air&&u.v>5&&u.s>1&&!montRoof(u)&&TR.kind(u.s)!=='bridge'&&!(u.on&&u.on.it.type==='ramp')){
    trailAdd(u.s,u.u);
    snowSpray(dt,x,u.y,z,u.v,clamp(-TR.slope(u.s)/.3,0,1.3),Math.abs(u.vx)>4?-Math.sign(u.vx):0);
  }else tBreak=true;
  if(!u.air&&u.v>8&&S.up.sled>=10&&deepOn())emit(x+R(-.8,.8),u.y+.25,z+1.4,R(-.4,.4),R(.3,1.2),0,R(.5,.9),.22,Math.random()<.5?0x7ff0ff:0xffffff,0,0); /* санки 10 уровня: светящийся след */
  hardStep(u);
  if(u.turbo>0){for(const q of[-1,1]){emit(x+q*.9,u.y+.8,z+1.9,q*R(.2,1),R(-.3,1),-u.v*.55,R(.4,.65),R(.45,.8),Math.random()<.5?0xdfe6f2:0xc4cfe2,-1,2,.6);
      if(Math.random()<.6)emit(x+q*.9,u.y+.8,z+1.3,R(-1,1),R(-1,1),-u.v*.75,R(.15,.28),.25,Math.random()<.5?0xffd23f:0xff7a1a,0,0)}}
  collide(u,dt);
  /* отара пройдена без единого удара */
  if(kind==='road'&&u.road!==seg){u.road=seg;u.roadHit=false}
  if(u.road&&u.s>u.road.s1){if(!u.roadHit){u.flocks++;say(L('🐑 Отара цела!','🐑 Flock is safe!')+(isReplay()?'':` +${BAL.payFlock} 🪙`));sfx.gem()}u.road=null}
  populate(u.s+230);decorate(u.s+250);
  /* призрак рекорда */
  ghostRecord(dt,u.s,u.u,u.y-floor);
  const g=ghost.data&&ghostAt(u.t);
  if(g){const q=Math.max(0,g.s),T=TR.fork&&TR.both[ghost.data.way]||TR;ghost.g.position.set(T.C(q)+g.u,T.H(q)+T.bank(q)*g.u+g.h,-g.s);ghost.g.rotation.y=-Math.atan(T.dC(q));ghost.g.visible=!TR.fork||!!ghost.data.way||q<TR.fork.d;
    if(!u.passed&&u.t>3&&g.done&&u.s>g.s+2){u.passed=true;say(L('👻 Ты обогнал свой рекорд!','👻 You beat your record!'));sfx.gem()}}
  /* приборы */
  const m=Math.max(0,Math.floor(u.s/M));altUI(m);
  const sp=kmh(u.v);$('speed').querySelector('b').textContent=sp;$('arc').style.strokeDasharray=`${198*clamp(sp/135,0,1)} 264`;$('speed').classList.toggle('rec',S.speed>0&&sp>S.speed);
  progressUI();turboUI();
  if(u.air&&u.jumpT>.45)u.airShow=1.3;else u.airShow=Math.max(0,u.airShow-dt);
  $('airbox').classList.toggle('hide',u.airShow<=0||isReplay());if(u.airShow>0)$('airbox').querySelector('b').textContent=Math.round((u.airSum+(u.air?u.jumpT:0))*BAL.payAir);
  if(DUO.on&&!u.won&&m>=goalDist()&&duoNext(u))return;
  if(!u.won&&u.lives>0&&m>=goalDist()){if(DUO.on)duoFinish();u.won=true;u.turbo=0;fanfare();say(L('🏁 ФИНИШ!','🏁 FINISH!'));confetti(x,u.y,z-6,u.v*.8);$('rocket').classList.remove('nudge');$('hint').textContent=''}
  /* за финишем санки плавно тормозят, и уровень окончен */
  if(u.won){u.brake+=dt;if(!u.air){u.v*=Math.pow(.22,dt);if(u.v<14||u.brake>2.5){end();return}}}
  if(u.crash>0)u.crash-=dt;
  /* скорость падает, а турбо не использовано: подсказываем кнопку */
  const need=(u.v<15||kind==='hill'&&TR.slope(u.s)>.05&&u.v<24)&&u.charges>0&&u.turbo<=0&&!u.air&&u.t>3;
  if(need!==u.nudge){u.nudge=need;$('rocket').classList.toggle('nudge',need);if(need)$('hint').textContent=L('Жми 🚀, пока не встал!','Hit 🚀 before you stop!');else if($('hint').textContent.startsWith(L('Жми','Hit')))$('hint').textContent=''}
  hillHint(u);if(kind!=='hill'&&u.hill&&!u.hill.won&&u.s>u.hill.s1){u.hill.won=true;u.climbs++}
  if(u.v<BAL.stop&&!u.air&&u.turbo<=0&&u.t>.6){if(kind==='hill'&&!u.won)rollStart(u);else end()}
}
/* резкий подъём: не хватило скорости — скатываешься назад. Успел нажать турбо — едешь дальше */
function hillHint(u){
  if(u.won||u.dead>0)return;const near=q=>u.s>q.s0-42&&u.s<q.s1,h=TR.hills.find(near)||TR.climbs.find(near);
  if(h&&u.hill!==h){u.hill=h;const t=u.charges?L('⛰️ Подъём! Жми 🚀','⛰️ Climb! Hit 🚀'):L('⛰️ Подъём! Держи скорость','⛰️ Climb! Keep your speed');$('hint').textContent=t;setTimeout(()=>{if($('hint').textContent===t)$('hint').textContent=''},2500)}
}
function rollStart(u){u.roll=.001;u.back=true;u.rv=0;u.peak=u.s;u.v=0;u.vy=0;sfx.voice();say(L('Не-е-ет! 😱','Nooo! 😱'))}
function rollStep(u,dt){
  if(u.turbo>0&&!(TR.segAt(Math.max(0,u.s)).big&&deepLack())){u.roll=0;u.v=12;$('hint').textContent='';return}
  u.roll+=dt;u.rv=Math.min(16,u.rv+Math.max(3,TR.slope(u.s)*30)*dt);u.s-=u.rv*dt;u.y=TR.H(u.s);
  const x=TR.C(u.s)+u.u;rider.position.set(x,u.y,-u.s);tilt.rotation.x=Math.atan(TR.slope(u.s));rider.rotation.z=Math.sin(u.roll*9)*.1;tBreak=true;
  if(Math.random()<.5)powder(x,u.y,-u.s,3,3,3,0,.8);if(u.roll>1.5)end();
}
/* КАК НА НАСТОЯЩИХ САНКАХ. Тормоз есть на всех горах. С Базардюзю добавляются: резкий поворот снимает скорость,
   после 70 км/ч санки трясёт и руль тяжелеет, к 80 сильнее всего, а рывок на такой скорости уводит в занос */
function rideFeel(u,dt,kind){
  const x=TR.C(u.s)+u.u;
  if(brakeK>0&&!u.won&&u.turbo<=0&&u.dead<=0){
    if(!u.brk){u.brk=.001;u.brakes++;if(S.brk<9)S.brk++;$('hint').textContent=''}
    u.v=Math.max(Math.min(u.v,9),u.v-(6+13*brakeK)*(['ice','lake','grot','flake'].includes(kind)?.45:1)*dt); /* на льду тормозит хуже; совсем не остановит */
    if((u.brk-=dt)<0){u.brk=.13;if(u.v>10)sfx.brake()}
    if(u.v>10)for(const q of[-1,1])if(Math.random()<.8)emit(x+q*.75,u.y+.25,-u.s-.7,q*R(2,7),R(2,6),-u.v*.35,R(.4,.8),R(.35,.7),0xffffff,9,1,.75);
  }else u.brk=0;
  if(!theme().mt){u.shiver=0;return}
  const q=clamp((u.v*1.8-70)/11,0,1);u.shiver=u.turbo>0?q*.35:q;u.skid=Math.max(0,u.skid-dt);u.skidT=Math.max(0,u.skidT-dt);
  const side=Math.abs(u.vx);
  if(!u.won&&u.turbo<=0&&side>6)u.v-=(side-6)*(theme().mt>1?.25:.1)*carveK()*dt;
  if(q>0&&u.turbo<=0&&side>15+(1-carveK())*4&&!u.skidT&&u.dead<=0&&!u.won&&kind!=='bend'&&kind!=='cave'){u.skid=.55;u.skidT=1.4;say(L('Занесло! 😬','Skidding! 😬'));shakeT=Math.max(shakeT,.2);sfx.crunch()}
  if(u.skid>0){u.v-=9*carveK()*dt;if(Math.random()<.9)emit(x-Math.sign(u.vx)*.9,u.y+.3,-u.s,-Math.sign(u.vx)*R(3,9),R(2,6),-u.v*.4,R(.5,.9),R(.4,.7),0xffffff,8,1.2,.75)}
}
const err0=u=>Math.abs(u.flip-Math.round(u.flip/(Math.PI*2))*Math.PI*2)<=1;
/* с Эльбруса рогатка по-настоящему бросает: сани летят 1–1.5 с, потом снег гасит скорость, а дальше разгоняет сама гора */
function slingFly(u){const T=Math.min(1+Math.min(S.up.sling,10)*(DUO.on?.1:.045)+(power>=.95?.08:0),64/Math.max(20,u.v));u.slung=1;takeoff(u,TR.H(u.s+u.v*T)/T-TR.H(u.s)/T+BAL.g*T/2);u.jumps++;sfx.jump()}
function slingLand(u,err){u.slung=2;const ok=err<=1&&Math.abs(u.vx)<4.5,v=(ok?19+Math.min(S.up.sling,10)*.5:13)*pace();if(u.v>v){u.v=v;powder(TR.C(u.s)+u.u,u.y,-u.s-1,34,9,6,8,1.3);sfx.crunch()}
  if(err<=1)say(ok?L('Ровно! ✨','Smooth! ✨'):L('Криво! Теряем скорость 😬','Crooked! Losing speed 😬'))}
function touchDown(u,gy){
  const gv=TR.slope(u.s)*u.v,impact=gv-u.vy;u.y=gy;u.vy=gv;u.air=false;
  if(u.tramp){const d=Math.max(0,Math.round((u.s-u.tramp)/M));u.tramp=0;if(d>5&&err0(u)){confetti(TR.C(u.s)+u.u,u.y,-u.s-6,u.v*.8);const q=u;setTimeout(()=>{if(run===q&&st==='run')say(`🏅 ${L('Прыжок','Jump')} ${d} ${L('м','m')}!`)},500)}}
  const big=u.jumpT>.45,x=TR.C(u.s)+u.u,z=-u.s,n=Math.round(u.flip/(Math.PI*2)),err=Math.abs(u.flip-n*Math.PI*2);
  if(u.jumpT>.2){land=clamp(impact/20,.35,1);powder(x,u.y,z+1,big?30:10,big?12:5,big?6:3,u.v*.45,big?1.05:.8);if(!big)sfx.crunch();if(big){sfx.land();shakeT=clamp(impact/70,.1,.4)}}
  if(big){u.airSum+=u.jumpT;if(S.hero==='bars'&&err<=1)u.v+=1.5}
  if(err>1){u.v*=.6;u.crash=1;u.tumble=1;sfx.fall();say()}
  else if(n>0){u.flips+=n;if(DUO.on)duoFlips(n);else hardFlips(n);u.v+=1.5*n;say(L('САЛЬТО x','FLIP x')+n+'! 🤸');sfx.gem()}
  else if(u.jumpT>1.6){u.v+=2;say(L('Чистая посадка! ✨','Clean landing! ✨'))}
  if(u.slung===1)slingLand(u,err);
  u.jumpT=0;u.flip=err>1?0:u.flip-n*Math.PI*2;u.spin=0;$('hint').textContent='';
}
function collide(u,dt){
  const near=Math.max(1.4,u.v*dt),x=TR.C(u.s)+u.u;
  for(let i=items.length-1;i>=0;i--){
    const it=items[i];
    if(it.s<u.s-26){removeItem(i);continue}
    if(it.hit||it.deco||Math.abs(it.s-u.s)>near||(u.won&&it.type!=='coin'&&it.type!=='gem'))continue;
    const du=Math.abs(it.u-u.u),h=u.y-it.y;
    if(it.type==='coin'||it.type==='gem'){
      if(du<(S.hero==='bruno'&&it.type==='coin'?3.6:1.8)&&Math.abs(it.y-(u.y+.8))<2.3){
        if(it.type==='coin'){u.picked++;u.took.push(Math.round(it.s));sfx.coin();emit(x,it.y,-it.s,0,2,-u.v*.8,.9,.25,0xffd23f,0,.5)}else{u.gems++;u.got|=1<<it.gi;sfx.gem();say(L('💎 Алмаз!','💎 Gem!'))}
        removeItem(i)}}
    else if(it.type==='ice'){if(du<1.8&&h<2){
      u.saved++;S.chicks++;S.got|=4<<it.ki;save();fanfare();burst(x,it.y+.8,-it.s,[0x8fdcff,0xffffff],22,u.v*.6);say(u.saved%2?L('🐣 Птенец спасён!','🐣 Chick rescued!'):L('🐣 Ещё один!','🐣 One more!'));removeItem(i);addPassenger()}}
    else if(RADIUS[it.type]){
      const tall=it.tall||(it.type==='log'?1.15:it.type==='hole'?.6:1.9),r=it.r||RADIUS[it.type];
      if(du<r&&h<tall&&h>-2){
        if(u.safe>0&&it.type==='icicle'&&it.go>.8)iceBreak(u,it,x); /* пока мигает, льдина разлетается, но жизнь не отнимает */
        if(u.safe>0||u.dead>0)continue; /* только что ударились: даём секунду прийти в себя */
        it.hit=true;if(bearSmash(u,it,x))continue;
        if(it.type==='wash'){washHit(u,it,x);continue} /* бельё: мягко, жизнь не отнимает */
        u.crash=.8;land=1;shakeT=.35;powder(x,u.y,-u.s-1,20,9,7,u.v*.55,1.4);
        const guard=u.shield>0; /* щит Бипа: удар без потери жизни */
        if(guard){u.shield=0;u.safe=SHIELD_TIME;u.crash=.5;u.v*=SHIELD_KEEP;sfx.shield();say(L('🛡️ Щит спас! Скорость упала','🛡️ Shield saved you! Speed lost'));livesUI();
          if(it.type==='sball')it.g.children[0].visible=false;else if(it.type==='snowman'||it.type==='boulder')it.g.visible=false;continue}
        if(it.type==='sheep'){u.v*=.6;u.roadHit=true;it.fx=(it.u>=u.u?1:-1)*9;it.y=TR.H(it.s);sfx.bleat();say(L('БЕ-Е-Е! 🐑','BAA-A! 🐑'));continue} /* овца мягкая: только тормозит */
        if(it.type==='hole'){u.v*=.4;sfx.splash();sfx.voice();say(L('Бульк! 💦','Splash! 💦'));burst(x,it.y+.6,-it.s,[0x5fb8e8,0xffffff],30,u.v*.5,.9)}
        else{u.v*=.5;(it.type==='rock'||it.type==='stone'||it.type==='fall'||it.type==='chimney'||it.type==='ratrak'||it.type==='gond'||MONT_HARD.includes(it.type)?sfx.stone:it.type==='pine'||it.type==='log'?sfx.wood:sfx.smash)(it.type==='pine');sfx.voice();say();
          if(it.type==='gate'){burst(x,it.y+1,-it.s,theme().fork?[0xbfeaff,0xffffff,0x8fdcff]:[0xb99a70,0x8d7052,0xffffff],34,u.v*.6,.7);it.g.visible=false}
          else if(it.type==='icicle')iceBreak(u,it,x);
          else if(MONT_HARD.includes(it.type))burst(x,it.y+1.4,-it.s,['serac','pillar','block'].includes(it.type)?[0xbfeaff,0xffffff,0x8fdcff]:[0xffc21a,0xffffff,0xe2412f],24,u.v*.5,.6);
          else if(it.type==='ratrak'||it.type==='gond')burst(x,it.y+1.4,-it.s,[0xffc21a,0xffffff,0xe2412f],22,u.v*.5,.5);
          else if(it.type==='sball'){burst(x,it.y+1,-it.s,[0xffffff,0xe6effc],26,u.v*.6,.7);it.g.children[0].visible=false}
          else if(it.type==='snowman'||it.type==='boulder'){burst(x,it.y+1,-it.s,[0xffffff,0xffffff,0xf2a23a],26,u.v*.6,.7);it.g.visible=false}
          else{burst(x,it.y+1,-it.s,it.type==='log'?[0x8a5a33,0xffffff]:it.type==='pine'?[theme().pine,0xffffff]:it.type==='stone'||it.type==='fall'||it.type==='chimney'?[theme().rock,theme().rock2,0xffffff]:[0xffffff],14,u.v*.6);it.g.rotation.z=it.u>u.u?-1.1:1.1}}
        loseLife(u);if(navigator.vibrate)navigator.vibrate(u.lives?70:220)}
      else if(!it.passed&&it.s<u.s){it.passed=true;
        if(du>=r&&du<r+1.15&&h<tall&&u.safe<=0&&u.dead<=0){ /* проскочили вплотную */
          u.near++;u.combo=u.comboT>0?u.combo+1:1;u.comboT=4;const c=5*Math.min(u.combo,5);u.nearCoins+=c;
          say(`${L('Впритирку','Close call')}${u.combo>1?' ×'+u.combo:''}!${isReplay()?'':` +${Math.round(c*BAL.payNear)} 🪙`}`);sfx.coin();if(navigator.vibrate)navigator.vibrate(15)}}
    }
  }
}
function end(){
  if(DUO.on){duoDown(run);return}
  const u=run,m=Math.max(0,Math.floor(Math.max(u.s,u.peak)/M)),won=u.lives>0&&m>=goalDist(),top=kmh(u.top);st='finish';finishT=0;drag=null;u.turbo=0;u.crash=u.lives<=0?99:0;u.air=false;u.safe=0;
  u.y=TR.H(u.s)+(u.on?u.on.h:0);rider.position.y=u.y;tilt.rotation.x=Math.atan(TR.slope(u.s));spin.rotation.set(0,0,0);avEnd(u,won);
  /* новые метры дороже, знакомые почти бесплатны */
  const fresh=Math.max(0,m-S.best),ride=(fresh*BAL.payNew+(m-fresh)*BAL.payOld)*(1+(S.level-1)*BAL.payUp);
  const lines=[[L('Дистанция ','Distance ')+m+L(' м',' m')+(fresh&&fresh<m&&!isReplay()?L(' (новых ',' (new ')+fresh+')':''),ride],[L('Монеты на трассе: ','Coins on the track: ')+u.picked,u.picked*BAL.payC,1],[L('Прыжки: ','Jumps: ')+u.jumps,u.jumps*BAL.payJump],
    [L('Сальто: ','Flips: ')+u.flips,u.flips*BAL.payFlip],[L('Полёт ','Air time ')+u.airSum.toFixed(1)+L(' с',' s'),u.airSum*BAL.payAir],[L('Макс. скорость ','Top speed ')+top+L(' км/ч',' km/h'),Math.max(0,top-50)*BAL.payTop],[L('Впритирку: ','Close calls: ')+u.near,u.nearCoins*BAL.payNear],[L('Отары без удара: ','Flocks dodged: ')+u.flocks,u.flocks*BAL.payFlock],[L('Спасено птенцов: ','Chicks rescued: ')+u.saved,u.saved*BAL.payKid]].filter(l=>l[1]>=1);
  if(deepOn()&&!isReplay())lines.forEach((l,i)=>{if(l[2]!==1)l[1]*=BAL.deepPay});
  const mult=payMult(),first=!S.done.includes(S.level),free=isReplay();let extra=0,coins=Math.round(lines.reduce((a,l)=>a+Math.round(l[1]),0)*mult);
  let gems=u.gems;const notes=[];
  if(m>S.best){if(S.best&&Math.floor(m/100)>Math.floor(S.best/100)){extra+=PAY.record;notes.push(L('Новый рекорд дистанции','New distance record')+': +'+PAY.record+' 🪙')}S.best=m}
  if(top>S.speed){if(S.speed&&top>=S.speed+10){extra+=PAY.speed;notes.push(L('⚡ Рекорд скорости ','⚡ Speed record ')+top+L(' км/ч',' km/h')+': +'+PAY.speed+' 🪙')}S.speed=top}
  if(u.flips>=4){extra+=PAY.flips;notes.push(L('Мастер сальто','Flip master')+': +'+PAY.flips+' 🪙')}
  ghostSave(m);
  for(const id of unlockElb())notes.push('🎉 '+L('Новый герой: ','New hero: ')+'<b>'+heroName(id)+'</b>! '+L('Выбери его в 🎭','Pick him in 🎭'));
  if(won&&hardOn())notes.push(hardWon(S.level));
  if(unlockBip())notes.push(L('🤖 Открыт новый герой: Бип!','🤖 New hero unlocked: Beep!'));
  if(u.avOk)notes.push(L('❄️ Ты ушёл от лавины!','❄️ You outran the avalanche!'));
  S.got|=u.got;if(!free)S.took=[...new Set([...S.took,...u.took])]; /* всё с трассы берётся один раз за главу */
  if(free){coins=extra=0;const keep=notes.filter(n=>/^(🤖|🎉|😈|<b>😈)/u.test(n));notes.length=0;notes.push(...keep);notes.push(allDone()?L('🎿 Свободный заезд: все горы пройдены, всё собрано!','🎿 Free ride: every mountain complete, everything collected!'):L('🎿 Свободный заезд: здесь ты уже всё собрал.<br>Монеты и алмазы: ','🎿 Free ride: you have collected everything here.<br>Coins and gems: ')+chapLabel(S.max,S.level))}
  coins+=extra;S.coins+=coins;S.gems+=gems;S.runs=(S.runs||0)+1;meRun();
  /* турнир: самая дальняя глава. Когда пройдены все, это последняя, иначе лучшим игрокам негде соревноваться */
  if(S.level===S.max){const t=cupRun(m,cupCoins(u,m,top));if(t)notes.push(t)}
  if(!free)progress({dist:m,coins:u.picked,flips:u.flips,jumps:u.jumps,runs:m>=50?1:0,far:m,climbs:u.climbs,crev:u.crev||0,brake:u.brakes,smooth:won&&!u.brakes?1:0,gems:u.gems,speed:top,rescue:u.saved,sheep:u.flocks,near:u.near,levels:won?1:0});
  const passed=S.level;
  if(won&&first){ /* глава пройдена впервые: открываем следующую, её навыки с нуля. Пройденная остаётся как есть */
    S.done.push(S.level);
    if(S.level<CHAPTERS){
      const to=S.level+1,jump=chapOf(to).mt!==chapOf(S.level).mt;
      notes.push(jump?L(`🏔️ <b>${mountName()}: гора пройдена!</b><br>Впереди новая гора: `,`🏔️ <b>${mountName()} complete!</b><br>A new mountain awaits: `)+`<b>${mountName(to)}</b>, ${mountOf(to).peak} ${L('м','m')}`
        :L('🏁 Глава ','🏁 Chapter ')+theme().no+L(' пройдена!<br>Дальше глава ',' complete!<br>Next: chapter ')+chapOf(to).no+': <b>'+tr(chapOf(to).name)+'</b>');
      if(jump){S.day='';S.week=-1;S.mode=''} /* на новой горе новые задания */
      if(jump&&S.coins){notes.push('🏦 '+S.coins+L(' 🪙 ушли в копилку деревни',' 🪙 went to the village bank'));S.bank+=S.coins;S.coins=0}
      S.max=Math.max(S.max,S.level+1);goChapter(S.level+1);unlockElb();
    }else notes.push(L(`🏔️ <b>${mountName()}: гора пройдена!</b><br>Следующая гора ${NEXT_MOUNT[0]}, скоро! А пока любую главу можно пройти ещё раз в 🗺️`,`🏔️ <b>${mountName()} complete!</b><br>Next mountain: ${NEXT_MOUNT[1]}, coming soon! Replay any chapter in 🗺️`));
  }
  save();
  u.result={m,won,passed,free,lines,mult,coins,gems,notes};
  for(const id of['rocket','speed','prog','quit','joy','airbox','lives','duoTrick'])$(id).classList.add('hide');$('hint').textContent='';
  /* флажок и фонтан монет там, где остановились */
  const x=TR.C(u.s)+u.u,z=-u.s,ground=(px,pz)=>TR.H(-pz);
  stopFlag.visible=true;stopFlag.position.set(x+2.3,TR.H(u.s),z);
  if(!free)spray(fCoins,x,u.y+2.4,z-1.6,clamp(Math.round(coins/8),14,130),ground,0);spray(fGems,x,u.y+3,z-1.6,Math.min(24,gems*3),ground,0,.55);
  sfx.gem();if(won)confetti(x,u.y,z-3,0);
}
function results(){
  const r=run.result;st='end';
  const table=r.lines.map(l=>`<div class="sum"><span>${l[0]}</span><b>${r.free?'':'+'+Math.round(l[1])}</b></div>`).join('');
  hush();const metres=r.m+' '+plural(r.m,L('метр','metre'),L('метра','metres'),L('метров','metres'));
  modal(r.won?L('Победа! 🎉','Victory! 🎉'):AV.fin==='bury'?L('❄️ Накрыла лавина! ','❄️ Buried by snow! ')+metres:run.inCrev?L('🕳️ Провалился в трещину! ','🕳️ Fell into a crevasse! ')+metres:run.sunk?L('🧊 Ушёл под лёд! ','🧊 Went under the ice! ')+metres:run.fell?L('🕳️ Упал в пропасть! ','🕳️ Fell into the abyss! ')+metres:run.lives<=0?L('💥 Врезался! ','💥 Crash! ')+metres:run.back?L('⛰️ Не заехал! ','⛰️ Too steep! ')+metres:metres,`${table}${r.mult>1&&!r.free?`<div class="sum"><span>${L('Доход','Income')}</span><b>×${r.mult.toFixed(1)}</b></div>`:''}${r.free&&!r.gems?'':`<h3>${r.free?'':`🪙 +${r.coins}`}${r.gems?` &nbsp; 💎 +${r.gems}`:''}</h3>`}${r.notes.join('<br>')}${r.won?'':`<button class="again" id="again">🔁 ${L('Ещё раз','Again')}</button>`}`,()=>{toMenu();menuPopups()});
  if($('again'))$('again').onclick=()=>{$('modal').classList.add('hide');onClose=null;sfx.gem();toMenu();playGo()};
}

/* ---------- камера ---------- */
const camPos=new THREE.Vector3(0,4,-9),camLook=new THREE.Vector3(),wantP=new THREE.Vector3(),wantL=new THREE.Vector3(),aimFrom=new THREE.Vector3(),aimLook=new THREE.Vector3();
let camAir=0,camY=0,camSlope=0,camFloor=0,lookY=0,runBlend=0,camSnap=true,fov=66;
function camera(dt){
  const tall=cam.aspect<1;let f=tall?66:50,roll=0,k=camSnap?1:damp(7,dt);camSnap=false;
  speedK=0;
  if(st==='menu'){wantP.set(Math.sin(clock*.4)*.6,3.7,-8.3);wantL.set(0,.35,0);camPos.lerp(wantP,k);camLook.lerp(wantL,k)}
  else if(st==='aim'){wantP.set(0,6+power*2.2,12+power*2.6);wantL.set(0,-.5,-10);if(DUO.on){wantP.set(3.2,8+power*1.5,19.5+power*1.5);wantL.set(3.2,-1,-9)}if(DUO.on&&RM.party)ptCam();camPos.lerp(wantP,k);camLook.lerp(wantL,k);f+=power*5}
  else if(st==='run'){
    /* камера держится за героем; все поправки на рельеф сглажены, поэтому в прыжке кадр не дёргается */
    const u=run,air=clamp(u.y-TR.H(u.s),0,30);
    camAir=lerp(camAir,air,damp(2.5,dt));
    camSlope=lerp(camSlope,clamp((TR.H(u.s+24)-TR.H(u.s-6))/30,-.42,.1),damp(2,dt));
    shakeT=Math.max(0,shakeT-dt*.9);
    const back=15,cs=u.s-back,floor=TR.H(cs)+3.2;
    camFloor=lerp(camFloor,floor,damp(floor>camFloor?9:2.5,dt));
    camY=lerp(camY,u.y+6.9-camSlope*10+camAir*.1,damp(8,dt));
    camY=Math.max(camY,camFloor);
    lookY=lerp(lookY,u.y+camSlope*14+1.3-camAir*.22,damp(9,dt));
    camForkStep(u,dt);wantP.set(camC(cs)+u.u*.72,camY+Math.sin(clock*47)*(shakeT*.22+u.shiver*.045),-cs);
    wantL.set(camC(u.s+14)+u.u*.8,lookY,-(u.s+14));
    runBlend=Math.min(1,runBlend+dt*1.7);const b=smooth(runBlend);
    camPos.lerpVectors(aimFrom,wantP,b);camLook.lerpVectors(aimLook,wantL,b);
    f+=clamp((u.v-32)*.3,0,9)+(u.turbo>0?7:0);roll=-u.vx*.0035-TR.bank(u.s)*.75;
    speedK=u.turbo>0?1:Math.max(clamp((u.v-40)/24,0,.75),u.air&&air>5?.55:0);
  }else if(st==='finish'||st==='end'){
    const u=run,a=Math.sin(finishT*.35)*.7,y=u.y;
    wantP.set(rider.position.x+Math.sin(a)*13,y+8,rider.position.z+Math.cos(a)*13);wantL.set(rider.position.x,y+1.2,rider.position.z-1.5);
    camPos.lerp(wantP,damp(2.6,dt));camLook.lerp(wantL,damp(4,dt));
  }else if(st==='chest'){
    const c=chestS;wantP.set(Math.sin(clock*.3)*.6,CY+6.5,13.5-(c.phase?1.2:0));wantL.set(0,CY+1.8,0);
    if(c.t<dt*1.5&&!c.phase){camPos.copy(wantP);camLook.copy(wantL)}else{camPos.lerp(wantP,damp(5,dt));camLook.lerp(wantL,damp(5,dt))}
  }
  fov+=(f-fov)*damp(6,dt);if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
  avCamera();voidCamera();montCam();cam.position.copy(camPos);cam.lookAt(camLook);if(roll)cam.rotateZ(roll);
}

/* ---------- один кадр игры ---------- */
let acc=0;
function update(dt){
  clock+=dt;
  if(st==='run'&&!paused&&dt>0){const k=avTick(dt);if(st==='run')physics(dt*k)}
  else if(st==='aim')pullStep(dt);
  else if(st==='finish'){finishT+=dt;avFinish(dt);if(finishT>avWait())results()}
  else if(st==='end'){finishT+=dt;avFinish(dt)}
  else if(st==='chest')chestStep(dt);
  const s=run?run.s:-rider.position.z;
  if(st!=='chest'){life(dt,s,run?run.v:0);shapeGround(TR,s)}
  if(DUO.on)duoTick(dt);
  animate(dt);wearStep(dt);palTick();partStep(dt);fountainStep(fCoins,dt);fountainStep(fGems,dt);camera(dt);
  /* солнце, тень, снежинки, горы вдали следуют за героем */
  const chest=st==='chest',fx=chest?0:rider.position.x,fy=chest?CY:rider.position.y,fz=chest?0:rider.position.z;
  sun.position.set(fx+27,fy+23,fz-3);sun.target.position.set(fx,fy,fz-8);
  const gy=chest?CY:TR.H(Math.max(0,s));shadow.visible=!chest&&(!sun.castShadow||!!(run&&run.air));
  shadow.position.set(rider.position.x,gy+.1,rider.position.z);shadow.rotation.x=-Math.PI/2+Math.atan(chest?0:TR.slope(Math.max(1,s)));
  shadow.scale.setScalar(HERO_SCALE*Math.max(.45,1-(rider.position.y-gy)*.03));
  weatherStep(dt,s);
  far.position.set(camPos.x*.9,camPos.y*.92-6,camPos.z);
  far.rotation.y=st==='run'&&TR.fork?-Math.atan2(camLook.x-camPos.x,camPos.z-camLook.z)*.75:0; /* в резком повороте горы вдали поворачиваются следом */
  ambience(st==='run'&&!paused,run?run.v:0,!!(run&&run.air),run?Math.abs(run.vx):0,run?TR.kind(Math.max(0,run.s)).replace(/cave|grot|mtun/,'tunnel'):'');
}
const bufSize=new THREE.Vector2();
function render(dt){
  renderer.getDrawingBufferSize(bufSize);pMat.uniforms.uScale.value=bufSize.y*.5/Math.tan(cam.fov*Math.PI/360);
  renderer.render(scene,cam);drawSpeed(dt);
}

/* ---------- управление ---------- */
const cv=$('c'),joy=$('joy'),knob=joy.querySelector('i');
cv.addEventListener('pointerdown',e=>{
  if(st==='chest'){tapChest();return}
  if(drag||(st!=='aim'&&st!=='run'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,tu:targetU,sy:e.clientY,t:e.timeStamp};try{cv.setPointerCapture(e.pointerId)}catch(_){}
  brakeK=0;joy.classList.remove('stop');
  if(st==='run'){joy.classList.remove('hide');joy.style.left=e.clientX+'px';joy.style.top=e.clientY+'px';knob.style.transform=''}
});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
  if(st==='aim'){power=clamp((e.clientY-drag.y)/(innerHeight*.26),0,1);pull.side=clamp((e.clientX-drag.x)/(innerWidth*.28),-1,1);powerUI()}
  if(st==='run'){targetU=clamp(drag.tu+(e.clientX-drag.x)/innerWidth*24,-BAL.half,BAL.half);
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;brakeK=clamp((dy-innerHeight*.05)/(innerHeight*.08),0,1);joy.classList.toggle('stop',brakeK>0);const l=Math.max(1,Math.hypot(dx,dy)/42);knob.style.transform=`translate(${dx/l}px,${dy/l}px)`;
    if(e.timeStamp-drag.t>220||e.clientY>drag.sy){drag.sy=e.clientY;drag.t=e.timeStamp}
    else if(drag.sy-e.clientY>Math.max(36,innerHeight*.055)){flip();drag.sy=e.clientY;drag.t=e.timeStamp}}
});
/* палец «потерялся» (звонок, шторка, сворачивание): рогатка возвращается, а не стреляет сама */
function dropDrag(){drag=null;brakeK=0;joy.classList.add('hide');if(st==='aim'&&!DUO.on){power=0;pull.side=0;powerUI()}}
const up=e=>{if(!drag||e.pointerId!==drag.id)return;brakeK=0;joy.classList.add('hide');
  if(st==='aim'&&DUO.on){drag=null;return}
  if(st==='aim'){if(power>.12){launch()}else{power=0;pull.side=0;powerUI();$('hint').textContent=L('Потяни вниз и отпусти 👇','Pull down and release 👇')}}drag=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)dropDrag()});
$('rocket').addEventListener('pointerdown',e=>{e.preventDefault();turbo()});
addEventListener('keydown',e=>{if(st!=='run'||paused||!$('modal').classList.contains('hide'))return;if(e.key==='ArrowLeft')targetU=Math.max(-BAL.half,targetU-2);if(e.key==='ArrowRight')targetU=Math.min(BAL.half,targetU+2);if(e.key===' ')turbo();if(e.key==='ArrowUp')flip();if(e.key==='ArrowDown')brakeK=1});
addEventListener('keyup',e=>{if(e.key==='ArrowDown')brakeK=0});
$('play').onclick=playGo;$('back').onclick=toMenu;$('chestBtn').onclick=openChest;$('questBtn').onclick=quests;$('heroBtn').onclick=shop;$('townBtn').onclick=village;$('mapBtn').onclick=chapters;$('mute').onclick=settings;
$('quit').onclick=()=>{if(DUO.on)duoGiveUp();else if(st==='run')end()};

/* ---------- цикл ---------- */
let last=0,frames=0,since=0;
function loop(t){
  /* пока идёт заставка, 3D стоит на паузе: первый кадр уже нарисован и ждёт под ней */
  if((window.splashHold||window.storyHold)&&last){last=t;frames=since=0;requestAnimationFrame(loop);return}
  frames++;if(!since)since=t;
  if(t-since>1000){const f=Math.round(frames*1000/(t-since));$('fps').textContent=f+' FPS';frames=0;since=t;
    if(S.quality==='auto'&&f<45&&!document.hidden&&t>8000){if(autoRatio>1.5)autoRatio=Math.max(1.5,autoRatio-.25);else if(autoShadow)autoShadow=false;else autoRatio=Math.max(1.25,autoRatio-.25);quality()}}
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  update(paused?0:dt);render(paused?0:dt);requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',()=>{dropDrag();if(document.hidden&&st==='run'&&!DUO.on){paused=true;modal(L('Пауза','Paused'),L('Нажми ОК и лети дальше','Press OK and keep going'),()=>paused=false)}if(ac){document.hidden?ac.suspend():ac.resume()}});
quality();applyLang();update(.016);
if(freshRules)modal(L('Безумные Сани: новая гора!','Crazy Sleds: a new mountain!'),L(`<p>Едем с вершины Шахдага: <b>4243 м</b> вниз до аула, <b>5 глав</b>.<br>Наверху круто, снег и ветер, внизу лес, лыжники и дома.</p><p>Герой теперь растёт сам и не сбрасывается: очки трать в 🎭.<br>Пройденную главу можно открыть снова в 🗺️.</p><p>Монеты, алмазы, герои и деревня на месте.</p>`,`<p>Ride down from the top of Shahdag: <b>4243 m</b> to the village, <b>5 chapters</b>.<br>Steep, snowy and windy at the top; forest, skiers and houses below.</p><p>Your hero now grows for good: spend points in 🎭.<br>Replay any passed chapter in 🗺️.</p><p>Coins, gems, heroes and the village are kept.</p>`));
if(!window.__test)requestAnimationFrame(loop);
window.__game={flip,village,buildTown,renderUI,toMenu,step:update,S,render,toAim,openChest,tapChest,end,launch:(p,side=0)=>{power=p;pull.side=side;pull.x=side*SIDE;pull.z=p*pullLen();launch()},
  get state(){return st},hero:h=>{S.hero=h;S.board=h==='goat'?'bath':'tube';dressUp()},turbo,get run(){return run},get x(){return run?run.u:0},get s(){return run?run.s:0},
  steer:x=>targetU=x,brake:k=>brakeK=k,get draws(){return renderer.info.render.calls},get tris(){return renderer.info.render.triangles},get items(){return items},get track(){return TR},get ghost(){return ghost}};
