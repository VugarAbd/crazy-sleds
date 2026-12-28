'use strict';
/* ---------- ЭЛЬБРУС: ледник с трещинами, туман и ратраки, вулкан, канатка, Метель. И два режима: обычный и трудный.
   Главы и числа в config.js, участки дороги в terrain.js, модели в elbmodels.js ---------- */
const onElb=()=>theme().mt===2;
/* ---------- режим ---------- */
function modePick(go){
  ask(L('Как поедем?','How do we ride?'),`<p style="text-align:left"><b>🙂 ${L('Обычный','Normal')}</b><br>${L('Как на других горах.','Like the other mountains.')}</p><p style="text-align:left"><b>😈 ${L('Трудный','Hard')}</b><br>${L(`Опасностей вдвое больше, метель, четыре подъёма, а сальто дают турбо. Монет вдвое меньше, на трассе 1 💎 вместо 2.<br>Пройди так все 5 глав: жетон горы ${mountName()} навсегда и 😈 у ника на неделю!`,`Twice the danger, blizzards, four climbs, and flips earn turbos. Half the coins, 1 💎 on the track instead of 2.<br>Finish all 5 chapters this way: the ${mountName()} token forever and 😈 by your name for a week!`)}</p>`,
    ['🙂<br><small>'+L('Обычный','Normal')+'</small>','😈<br><small>'+L('Трудный','Hard')+'</small>'],a=>{setMode(a?'hard':'easy');if(go)go()});
}
/* режим меняет дорогу, поэтому рекорды и призраки горы начинаются заново */
function setMode(m){if(S.mode===m)return;S.mode=m;for(const n in S.ch)if(chapOf(+n).mt>=2)Object.assign(S.ch[n],{best:0,ghost:null});if(theme().mt>=2){S.best=0;S.ghost=null}save();toMenu()}
/* глава пройдена в трудном режиме; когда все пять, жетон и значок. Через неделю можно заработать снова */
function hardWon(l){
  const m=mountOf(l),no=chapOf(l).no,hd=hdoneOf(chapOf(l).mt);if(!hd.includes(no))hd.push(no);
  if(hd.length<m.n)return '😈 '+L('Трудный режим: ','Hard mode: ')+hd.length+'/'+m.n;
  hd.length=0;const first=!S.token.includes(m.id);if(first)S.token.push(m.id);S.devil=Date.now()+7*864e5;S.cup.dirty=true;
  return `<b>😈 ${L('Гора пройдена в трудном режиме: ','Mountain finished on hard: ')+L(...m.name)}!</b><br>${first?'🏅 '+L('Жетон этой горы твой навсегда.','The token of this mountain is yours forever.')+'<br>':''}${L('Неделю у твоего ника стоит 😈','😈 stays by your name for a week')}`;
}
const devilOn=()=>S.devil>Date.now()&&S.devil<Date.now()+8*864e5;
function modeUI(){const b=$('mode');b.classList.toggle('hide',theme().mt<2);if(theme().mt<2)return;b.textContent=(S.mode==='hard'?'😈 '+L('Трудный','Hard'):'🙂 '+L('Обычный','Normal'))+' ⇄';b.classList.toggle('hard',S.mode==='hard')}
$('mode').onclick=()=>{sfx.coin();modePick()};
const playGo=()=>theme().mt>=2&&!S.mode?modePick(toAim):toAim();

/* ---------- трудный режим: турбо за сальто (до двух за главу) и одно на дороге ---------- */
const HARD={t:0,left:0,spot:null};
function hardUI(){const b=$('duoTrick');b.classList.toggle('off',!HARD.left);b.querySelector('b').textContent='🚀×'+HARD.left;b.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i<HARD.t))}
function hardPay(){if(HARD.t>=4&&HARD.left>0&&run.charges<2){HARD.t=0;HARD.left--;run.charges++;turboUI();fanfare();duoTip('🚀 '+L('Заработал турбо!','Turbo earned!'))}hardUI()}
function hardFlips(n){if(!hardOn()||run.won)return;if(HARD.left>0)HARD.t=Math.min(4,HARD.t+(n>=3?4:n));hardPay()}
/* турбо на дороге: место ищем вместе с трассой, чтобы рядом не было преград */
function hardField(){HARD.spot=null;if(DUO.on||!window.duoReady)return;duoWipe();if(!hardOn())return;const g=goalDist()*M;TR.need(g);const s=duoSpot(g*.46);if(!s)return;const u=TR.seed%2?4:-4,m=duoPic('turbo');duoG.add(m);m.position.set(TR.C(s)+u,TR.H(s)+2.1,-s);HARD.spot={s,u,m}}
function hardRide(){if(DUO.on)return;$('duoTrick').classList.toggle('hide',!hardOn());if(!hardOn())return;HARD.t=0;HARD.left=2;if(HARD.spot)HARD.spot.m.visible=true;hardUI()}
function hardStep(u){if(DUO.on||!hardOn())return;if(HARD.t>=4&&u.charges<2)hardPay();const q=HARD.spot;if(!q||!q.m.visible)return;q.m.rotation.y+=.04;if(Math.abs(u.s-q.s)<Math.max(1.6,u.v/50)&&Math.abs(u.u-q.u)<2.4&&u.y-TR.H(q.s)<4.5){q.m.visible=false;if(u.charges<2){u.charges++;turboUI()}else u.v+=8;say('🚀 '+L('Турбо!','Turbo!'));sfx.gem()}}

/* ---------- что стоит на дороге ---------- */
const ELB={rat:0,ratTill:0,lane:0,erupt:null,storm:null,hy:null,rum:0,st:[]};
function elbReset(){
  const g=goalDist()*M,t=theme();Object.assign(ELB,{rat:150,ratTill:0,erupt:t.erupt?[g-330,g-44]:null,storm:t.metel?[g-430,g-60]:null,hy:null,seen:{}});
  elbScene.clear();ELB.st=[];ELB.tail=null;metel.visible=false;elbMist(0);hardField();if(!onElb())return;TR.need(g);
  /* печка с хычинами: перед последним подъёмом */
  if(t.stove&&TR.hills.length){const h=TR.hills[TR.hills.length-1];ELB.hy=h.s0-92}
  const at=(d,s,y=0)=>[TR.C(s)+d,TR.H(s)+TR.wall(s,d)+y,-s],put3=(k,d,s,ry=0,y=0,q=1)=>{const m=solid('elb-'+k,()=>model(k,t,0),true);m.position.set(...at(d,s,y));m.rotation.y=ry;m.scale.setScalar(q);elbScene.add(m);return m};
  if(t.saddle){for(const[s,x]of[[6,'5642'],[TR.saddle,'5621']])for(const d of[-11.2]){put3('snowpole',d,s);elbBoard(x+L(' м',' m'),at(d+.2,s,2.4),.35,2.6,'#2f5fa8')}}
  if(t.rat){for(let i=0;i<7;i++)put3('bochka',(i%2?1:-1)*15.4,40+i*13,(i%2?-1:1)*1.25,-.4)}
  for(const[alt,ru,en]of ELB_ST){const s=(t.top0-alt)*M;if(s<18||s>g-30)continue;
    const d=-LIFT.side*17.6,ry=-Math.sign(d)*1.05;put3('station',d,s,ry,-.2);elbBoard(L(ru,en)+' · '+alt+L(' м',' m'),at(d-Math.sign(d)*4,s-1.2,3.6),ry,6.8,'#c23a2a');
    if(ru==='МИР'){const q=at(d-Math.sign(d)*5.6,s-6);const f=solid('elb-fox',()=>model('fox',t,0),true);f.position.set(...q);f.rotation.y=ry*.6;f.scale.setScalar(1.5);const tl=solid('elb-foxtail',()=>model('foxtail',t,0),true);tl.position.set(0,.3,-.3);f.add(tl);elbScene.add(f);ELB.tail=tl;ELB.fox=s-6}}
  if(t.vents)for(let s=120;s<g;s+=170){const d=(s/170|0)%2?14.6:-14.6;put3('spring',d,s,s)}
  if(ELB.hy)put3('stove',10.8,ELB.hy,-1.05);
}
const ELB_ST=[[3847,'ГАРАБАШИ','GARABASHI'],[3500,'МИР','MIR'],[3000,'КРУГОЗОР','KRUGOZOR'],[2350,'АЗАУ','AZAU']];
const elbScene=new THREE.Group();scene.add(elbScene);
const elbBoards={}, elbPlane=new THREE.PlaneGeometry(1,.215);
function elbBoard(text,pos,ry,w,bg){
  const key=text+bg,b=elbBoards[key]||(elbBoards[key]=(()=>{const c=document.createElement('canvas');c.width=512;c.height=110;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,110);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(6,6,500,98);let k=64;do{x.font=`900 ${k--}px sans-serif`}while(x.measureText(text).width>460);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(text,256,58);const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;return new THREE.MeshBasicMaterial({map:m,side:THREE.DoubleSide})})());
  const m=new THREE.Mesh(elbPlane,b);m.scale.setScalar(w);m.position.set(...pos);m.rotation.y=ry;elbScene.add(m)}

/* трещина: перед ней трамплин или мостик. Место вокруг занято */
function crevItem(s){for(const c of TR.crevs){
    if(!c.put&&s>c.s0-40&&s<c.s1){c.put=true;c.ramp=true;ramps.push(c.s0-1);add('ramp',c.s0-1,c.ru);if(c.br)add('snowbr',(c.s0+c.s1)/2,c.bu,0,{c})}
    if(s>c.s0-34&&s<c.s1+16)return true}return false}
/* зовёт расстановка в world.js: true — это место занято Эльбрусом */
function elbItem(s,k,seg){
  const H=hardOn(),rnd=mulberry(TR.seed+Math.round(s)*37+5),r=rnd(),t=theme(),goal=goalDist()*M;
  if(crevItem(s))return true;
  if(ELB.hy&&!ELB.hyPut&&s>ELB.hy-20&&s<ELB.hy+20){ELB.hyPut=true;add('hych',ELB.hy,6.6,1.1)}
  if(ELB.hy&&Math.abs(s-ELB.hy)<14)return true;
  if(ELB.erupt&&s>ELB.erupt[0]){if(s<ELB.erupt[1]&&!['cliff','kick'].includes(k)){const[lo,hi]=TR.lim(s);if(r<(H?.95:.8))add('fall',s,lerp(lo+1,hi-1,rnd()),0,{lava:true,aim:rnd()<.62});if(H&&rnd()<.38)add('fall',s+4,lerp(lo+1,hi-1,rnd()),0,{lava:true,aim:rnd()<.5,off:rnd()<.5?-4:4})}return true}
  if(ELB.storm&&s>ELB.storm[0]&&s<ELB.storm[1]&&!['cliff','kick','bridge','road'].includes(k)&&r<(H?.75:.55)){add('icicle',s,(rnd()-.5)*12,0,{aim:rnd()<.6,q:rnd()*.8});return true}
  if(t.rat&&s>ELB.rat&&s<goal-120&&ELB_FLAT.includes(k)&&ELB_FLAT.includes(TR.segAt(s+36).type)&&ELB_FLAT.includes(TR.segAt(s+72).type)&&!TR.crevs.some(c=>c.s0>s-10&&c.s0<s+110)&&!gemSpots.some(q=>q.s>s-20&&q.s<s+95)){
    ELB.lane=(r<.5?-1:1)*(3+rnd()*2.4);add('ratrak',s+72,ELB.lane);ELB.ratTill=s+66;ELB.rat=s+(H?112:180)}
  if(s<ELB.ratTill){if(H&&r<.3)add('rock',s,-ELB.lane*(1.4+rnd()*.3));else coinLine(s,-ELB.lane*.9);return true}
  if(k==='vents'){if(r<.44)add('vent',s,(rnd()-.5)*13,0,{base:rnd()*3.2});else if(r<.6)add('puddle',s,(rnd()-.5)*12);else if(r<(H?.95:.78))add('rock',s,(rnd()-.5)*14);else coinLine(s,(rnd()-.5)*9);return true}
  if(t.ski&&r<.09*(H?1.3:1)&&ELB_FLAT.includes(k)){add('skim',s,0,0,{base:rnd()*6.28,v:rnd()*4|0});return true}
  if(t.gond&&r>.93-(H?.07:0)&&ELB_FLAT.includes(k)){add('gond',s,0,0,{base:rnd()*6.28});return true}
  return false}
const ELB_FLAT=['slope','field','village','track','rollers','forest','bumps','steep'];
Object.assign(forkAdd,{
  ratrak(o,g){const m=new THREE.Sprite(elbGlow);m.scale.set(7,4.6,1);m.position.set(0,2.1,2.6);g.add(m);o.tall=3.4;o.y=TR.H(o.s)},
  puddle(o,g){g.rotation.x=Math.atan(TR.slope(o.s))},vent(o,g){g.rotation.x=Math.atan(TR.slope(o.s))},
  snowbr(o,g){g.rotation.x=Math.atan(TR.slope(o.s))},
  gond(o,g){const l=new THREE.Mesh(G.box,mat(0x333b4d));l.scale.set(46,.1,.1);l.position.y=4.3;g.add(l);o.line=l;o.tall=3.6},
  skim(o,g){g.clear();const m=solid('skier'+o.v,()=>model('skier',null,o.v),true);m.scale.setScalar(1.15);g.add(m)}
});
const elbGlow=new THREE.SpriteMaterial({map:dot,color:0xffe9a0,transparent:true,opacity:.75,depthWrite:false,fog:false,blending:THREE.AdditiveBlending});
{const old=forkAdd.fall;forkAdd.fall=(o,g,h)=>{if(o.lava){g.clear();g.add(solid('lavab',()=>model('lavab',theme(),0),true))}old(o,g,h)}}
/* пар бьёт раз в 3,2 секунды */
const ventOn=it=>(clock+it.base)%3.2<1.15;
function elbLife(dt,rs){
  if(theme().mt<2)return;
  if(ELB.tail)ELB.tail.rotation.z=Math.sin(clock*7)*.5;
  if(run&&ELB.fox&&!ELB.seen.fox&&st==='run'&&rs>ELB.fox-46){ELB.seen.fox=1;say(L('🦊 Лиса Муха машет хвостом!','🦊 Mukha the fox waves her tail!'))}
  for(const it of items){const d=it.s-rs;
    if(it.type==='ratrak'){if(it.hit){continue}if(st==='run'&&d<190&&d>-30)it.s-=(hardOn()?10:7.5)*dt;it.y=TR.H(it.s);it.g.position.set(TR.C(it.s)+it.u,it.y,-it.s);it.g.rotation.set(Math.atan(TR.slope(it.s)),-Math.atan(TR.dC(it.s)),0,'YXZ');
      if(st==='run'&&d<120&&!it.horn){it.horn=true;tone(330,.32,'sawtooth',.05,326);tone(415,.32,'sawtooth',.04,410);say(L('Ратрак! 🚜','Snowcat! 🚜'))}
      if(dt>0&&d<150&&Math.random()<.4)emit(TR.C(it.s)+it.u+R(-2.4,2.4),it.y+.3,-it.s+3.4,R(-3,3),R(1,3),R(0,3),R(.4,.9),R(.4,.8),0xffffff,6,1.2,.7)}
    else if(it.type==='gond'&&!it.hit){it.u=Math.sin(clock*.75+it.base)*8.5;it.y=TR.H(it.s);it.g.position.set(TR.C(it.s)+it.u,it.y+.25+Math.sin(clock*2+it.base)*.12,-it.s);it.g.children[0].rotation.z=-Math.cos(clock*.75+it.base)*.14;it.line.position.x=-it.u}
    else if(it.type==='vent'){if(dt>0&&d<150&&d>-14){const x=TR.C(it.s)+it.u,on=ventOn(it);if(on||Math.random()<.12)for(let i=0;i<(on?2:1);i++)emit(x+R(-.5,.5),it.y+.3,-it.s+R(-.5,.5),R(-1,1),on?R(9,17):R(1,3),R(-1,1),on?R(.7,1.3):.5,R(.5,.95),Math.random()<.3?0xffe0b0:0xffffff,on?6:0,2.2,.6)}}
    else if(it.type==='hych'){it.g.rotation.y+=dt*2.4;it.g.position.y=it.y+Math.sin(clock*4)*.16}
    else if(it.type==='fall'&&it.lava&&it.go!==undefined&&!it.down&&dt>0){const h=it.y-TR.H(it.s);emit(it.g.position.x,it.y+1.4,-it.s,R(-1,1),R(4,9),R(-1,1),R(.6,1.1),R(.4,.8),Math.random()<.5?0xff8a2a:0x5a4a50,0,1.6,.75)}
    else if(it.type==='snowbr'&&it.fallV!==undefined){it.fallV+=22*dt;it.g.position.y-=it.fallV*dt;it.g.rotation.z+=dt*.5}
  }
  /* Метель летит впереди и роняет лёд */
  const on=ELB.storm&&st==='run'&&run&&!run.won&&rs>ELB.storm[0]-60&&rs<ELB.storm[1]+30;metel.visible=!!on;
  if(on){const s=rs+56,x=TR.C(s)+Math.sin(clock*.9)*7;metel.position.set(x,TR.H(s)+12.5+Math.sin(clock*2)*.8,-s);metel.rotation.y=Math.sin(clock*.9)*.25;metel.children.forEach((m,i)=>{if(i<14)m.rotation.z+=dt*(i%2?1:-1)});
    if(!ELB.seen.metel){ELB.seen.metel=1;$('hint').textContent=L('🌪️ Это Метель! Она роняет лёд','🌪️ The Blizzard! She drops ice');setTimeout(()=>{if($('hint').textContent.startsWith('🌪️'))$('hint').textContent=''},2600);shh('bandpass',380,900,2.6,.2,0,2)}
    if(dt>0)for(let i=0;i<2;i++)emit(x+R(-5,5),metel.position.y+R(-2,2),-s,R(-6,6),R(-5,1),R(-2,8),R(.4,1),R(.5,1),0xe6eeff,2,1.6,.6)}
  /* извержение */
  if(ELB.erupt&&st==='run'&&run&&!run.won&&rs>ELB.erupt[0]-50){
    if(!ELB.seen.er){ELB.seen.er=1;$('hint').textContent=L('🌋 ИЗВЕРЖЕНИЕ! Уворачивайся!','🌋 ERUPTION! Dodge!');setTimeout(()=>{if($('hint').textContent.startsWith('🌋'))$('hint').textContent=''},2600);sfx.alarm();if(navigator.vibrate)navigator.vibrate([80,60,80])}
    if((ELB.rum-=dt)<0){ELB.rum=.55;shakeT=Math.max(shakeT,.16);tone(42,.5,'sine',.16,30);shh('lowpass',240,60,.6,.2)}
    if(dt>0&&Math.random()<.7){const q=rs+R(20,120),z=R(-30,30);emit(TR.C(q)+z,TR.H(q)+R(8,30),-q,R(-1,1),R(-7,-3),0,R(.2,.42),R(.8,1.5),Math.random()<.5?0xffa53a:0x6a5a60,0,0,.9)}}
  else if(theme().vents&&st==='run'&&run&&(ELB.rum-=dt)<0){const k=clamp(rs/(goalDist()*M),0,1);ELB.rum=7-k*4;shakeT=Math.max(shakeT,.05+k*.12);tone(44,.8,'sine',.06+k*.12,32)} /* вулкан ворчит всё громче */
}
const metel=new THREE.Group();scene.add(metel);metel.visible=false;
{const m=c=>new THREE.MeshBasicMaterial({color:c,fog:false});const A=[m(0x8f9fd4),m(0xc3cff2),m(0xe6ecfc),m(0x7686c0)];const ico=new THREE.IcosahedronGeometry(1,0);
  for(let i=0;i<14;i++){const a=i/14*6.283,q=new THREE.Mesh(ico,A[i%4]);q.position.set(Math.cos(a)*5.4,Math.sin(a)*2.1,Math.sin(i*3)*.9);q.scale.set(2.3,1.7,1.7);metel.add(q)}
  const f=part(metel,'hball',0xe6ecfc,0,0,1.6,9.4,4.8,4);f.material=A[2];const N=metel.children.length;
  for(const s of[-1,1]){part(metel,'hball',0x2a2f6a,s*1.8,.45,3.35,2.1,1.5,.7,0,0,s*.3);part(metel,'hball',0x7df0ff,s*1.6,.4,3.75,.75,.75,.3);part(metel,'box',0x5a68a8,s*1.95,1.45,3.4,2.4,.42,.4,0,0,s*.42)}
  part(metel,'hball',0x2a2f6a,0,-1.05,3.4,2,1.1,.6);for(let i=N;i<metel.children.length;i++)metel.children[i].material=new THREE.MeshBasicMaterial({color:metel.children[i].material.color,fog:false})}

/* ---------- герой и опасности Эльбруса. true — заезд уже решён, дальше считать не надо ---------- */
function elbRun(u,dt){
  if(theme().mt<2)return false;
  if(!u.won&&u.dead<=0)for(const c of TR.crevs){
    if(!c.hint&&u.s>c.s0-78&&u.s<c.s0){c.hint=true;const t=c.br?L('🕳️ Трещина! Трамплин или мостик','🕳️ Crevasse! Ramp or bridge'):L('🕳️ Трещина! Только трамплин','🕳️ Crevasse! Ramp only');$('hint').textContent=t;setTimeout(()=>{if($('hint').textContent===t)$('hint').textContent=''},2300)}
    if(u.s>c.s0+.8&&u.s<c.s1-.8){if(!u.air&&!(c.br&&Math.abs(u.u-c.bu)<2.75)){crevFall(u);return true}}
    else if(u.s>=c.s1-.8&&!c.over){c.over=true;u.crev=(u.crev||0)+1;const b=items.find(i=>i.type==='snowbr'&&i.c===c);if(b){b.fallV=0;sfx.smash();powder(TR.C(b.s)+b.u,b.y,-b.s,26,6,6,0,1.3);if(!u.air&&Math.abs(u.u-c.bu)<2.75)say(L('Мостик рухнул! 😅','The bridge fell! 😅'))}}}
  for(const it of items){if(it.hit||Math.abs(it.s-u.s)>1.9)continue;const du=Math.abs(it.u-u.u);
    if(it.type==='vent'&&du<1.8&&!u.air&&ventOn(it)){it.hit=true;takeoff(u,TR.slope(u.s)*u.v+13);u.jumps++;sfx.jump();shh('highpass',2500,5000,.8,.2);say(L('Пш-ш-ш! Подбросило! ♨️','Whoosh! Up you go! ♨️'))}
    else if(it.type==='puddle'&&du<2&&!u.air){it.hit=true;u.v*=.78;sfx.splash();burst(TR.C(u.s)+u.u,u.y+.5,-u.s,[0x4fc6c0,0x9beee2,0xffffff],22,u.v*.6,.6);say(L('Тёплая! 🛁','Nice and warm! 🛁'))}
    else if(it.type==='hych'&&du<2.6){it.hit=true;it.g.visible=false;u.fed=true;sfx.gem();burst(TR.C(u.s)+u.u,u.y+1.4,-u.s,[0xf0c469,0xffffff],14,u.v*.7,.35);say(L('Хычин! Сил прибавилось 💪','A khychin! Feeling strong 💪'))}}
  return false}
function crevFall(u){voidStart(u);voidV.set(0,-3,-Math.max(9,u.v*.4));say(L('Трещина-а-а! 😱','Crevaaasse! 😱'));u.inCrev=true}
/* мягкое препятствие для Миши: разлетается, а он едет дальше */
const BEAR_SOFT=['snowman','sball','boulder','icicle'];
function bearSmash(u,it,x){if(S.hero!=='bear'||!BEAR_SOFT.includes(it.type)&&!(it.type==='gate'&&theme().fork))return false;
  if(it.type==='icicle')iceBreak(u,it,x);else{burst(x,it.y+1,-it.s,[0xffffff,0xe6effc,0xbfeaff],30,u.v*.7,.75);if(it.type==='sball')it.g.children[0].visible=false;else it.g.visible=false;sfx.smash()}
  u.v*=.7;shakeT=.3;land=1;u.smash=(u.smash||0)+1;say(L('Пузом его! 🐻','Belly smash! 🐻'));if(navigator.vibrate)navigator.vibrate(50);return true}

/* ---------- туман и метель ---------- */
const mist=$('mist');let mistK=0;
function elbMist(k){if(k===mistK)return;mistK=k;mist.style.opacity=k;mist.style.background=k?`linear-gradient(#${new THREE.Color(theme().sky).getHexString()} 34%,#${new THREE.Color(theme().sky).getHexString()}00 62%)`:'none'}
/* план погоды: места известны заранее, но каждый заезд другие */
function elbWeather(rnd,end){
  const t=theme();if(!onElb())return;
  if(t.fogs)for(let s=190+rnd()*90;s<end-160;s+=430+rnd()*160)WX.plan.push({kind:'fog',s0:s,s1:s+230,dir:1});
  if(hardOn())for(let i=0,s=(t.fogs?430:260)+rnd()*120;i<3&&s<end-260;i++,s+=480+rnd()*140){WX.plan.push({kind:'storm',s0:s,s1:s+235,dir:rnd()<.5?-1:1})}
  WX.plan.sort((a,b)=>(a.kind==='storm'?0:1)-(b.kind==='storm'?0:1));
}
/* сила тумана 0..1 и метели 0..1; сдвигает дымку ближе */
function elbFog(dt,kind,s){
  const next=st==='run'&&WX.plan.find(p=>p.kind==='storm'&&s>p.s0-70&&s<p.s0&&!p.howl);if(next){next.howl=true;shh('bandpass',300,900,2.4,.24,0,1.6);$('hint').textContent=L('🌨️ Идёт метель, притормози!','🌨️ Blizzard coming, slow down!')}
  WX.fogK=lerp(WX.fogK||0,kind==='fog'?1:0,damp(1.6,dt));WX.stormK=lerp(WX.stormK||0,kind==='storm'?1:0,damp(2.2,dt));
  const f=Math.max(WX.fogK,WX.stormK);if(f<.01){elbMist(0);return}
  if(scene.fog){const n=lerp(30,22,WX.stormK),e=lerp(104,86,WX.stormK);scene.fog.near=lerp(scene.fog.near,n,f);scene.fog.far=lerp(scene.fog.far,e,f)}
  elbMist(Math.round(f*92)/100)}

/* ---------- гора вдали: две вершины и надпись ---------- */
if(window.afLetters)Object.assign(AF_ABC,{
  E:[[0,0,4.9,0,4.9,1.35,1.4,1.35,1.4,2.85,4.2,2.85,4.2,4.15,1.4,4.15,1.4,5.65,4.9,5.65,4.9,7,0,7]],
  L:[[0,0,4.8,0,4.8,1.4,1.4,1.4,1.4,7,0,7]],
  'Э':[[1.2,0,3.8,0,5,1.2,5,5.8,3.8,7,1.2,7,0,5.8,0,4.9,1.4,4.9,1.4,5.3,1.8,5.65,3.2,5.65,3.6,5.2,3.6,4.2,1.8,4.2,1.8,2.9,3.6,2.9,3.6,1.8,3.2,1.35,1.8,1.35,1.4,1.7,1.4,2.1,0,2.1,0,1.2]],
  'Л':[[-.2,0,1.2,0,2,5.65,3.5,5.65,3.5,0,4.9,0,4.9,7,.8,7,.4,3]],
  'Ь':[[0,0,3.8,0,5,1.2,5,3.1,3.8,4.3,1.4,4.3,1.4,7,0,7],[1.4,1.35,3.2,1.35,3.6,1.75,3.6,2.6,3.2,3,1.4,3]],
  'У':[[.9,0,2.5,0,5.1,7,3.6,7,2.6,4,1.5,7,0,7,1.9,2.6,1.5,1.35,.9,1.35]],
  'С':[[1.2,0,3.8,0,5,1.2,5,2.2,3.6,2.2,3.6,1.8,3.2,1.35,1.8,1.35,1.4,1.8,1.4,5.2,1.8,5.65,3.2,5.65,3.6,5.2,3.6,4.8,5,4.8,5,5.8,3.8,7,1.2,7,0,5.8,0,1.2]]});
function elbFar(){
  if(!onElb())return;
  const hz=new THREE.Color(theme().sky),mix=(c,k)=>new THREE.Color(c).lerp(hz,k),snow=mix(0xffffff,.02),shade=mix(0xc3d6f2,.06),blue=mix(0x9fbde6,.1),rock=mix(theme().rock,.2),foot=mix(theme().peak,.45),P=[],C=[],z=-470;
  /* два округлых купола: левый чуть выше, между ними седловина */
  const top=[[-150,-40],[-120,-14],[-96,8],[-76,34],[-60,54],[-44,64],[-30,65],[-17,56],[-5,43],[8,41],[20,50],[33,59],[46,60],[60,52],[76,34],[98,8],[124,-14],[152,-40]];
  const push=(x,y,c,d)=>{P.push(x+4,y,z+d);C.push(c.r,c.g,c.b)},poly=(pts,c,d=0)=>{for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])push(p[0],p[1],c,d)};
  for(let i=0;i<top.length-1;i++){const[x1,y1]=top[i],[x2,y2]=top[i+1],up=y2>y1,m1=Math.max(-52,y1-40),m2=Math.max(-52,y2-40);
    for(const[x,y,c]of[[x1,-95,hz],[x2,-95,hz],[x2,m2,foot],[x1,-95,hz],[x2,m2,foot],[x1,m1,foot]])push(x,y,c,0);
    poly([[x1,m1],[x2,m2],[x2,y2],[x1,y1]],up?rock:mix(theme().rock2,.2),.3);
    const d1=Math.max(4,18+y1*.6),d2=Math.max(4,18+y2*.6);poly([[x1,y1],[x2,y2],[x2,y2-d2],[(x1+x2)/2,(y1+y2)/2-(d1+d2)*(i%2?.62:.4)],[x1,y1-d1]],up?snow:shade,.6);
    if(y1>20)poly([[x1,y1-d1*.35],[(x1+x2)/2+1,(y1+y2)/2-d1*.5],[x2,y2-d2*.72],[(x1+x2)/2-2,(y1+y2)/2-d1*.62]],blue,.9)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.userData.own=true;m.frustumCulled=false;far.add(m);
  if(!window.afLetters)return;const w=t=>[...t].map((k,i)=>[k,i?1:1.3,[0,.5,.1,.6,.3,.5,.1][i],i%2?-.08:.1,i%2?-.04:.04]);
  const a=afLetters('el1',w('ELBRUS')),b=afLetters('el2',w('ЭЛЬБРУС'));a.scale.setScalar(2.5);a.position.set(-2,-26,z+22);b.scale.setScalar(1.95);b.position.set(4,-47,z+34);far.add(a,b)}
window.elbFar=elbFar;
