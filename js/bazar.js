'use strict';
/* ---------- БАЗАРДЮЗЮ: гора вдали с надписью, лавина, глубокий снег и друг у рогатки.
   Дома, участки трассы и главы лежат в models.js, terrain.js, world.js и config.js ---------- */

/* ---------- гора вдали и огромная надпись латиницей и по-русски ---------- */
if(window.afLetters)Object.assign(AF_ABC,{
  B:[[0,0,3.7,0,5,1.2,5,2.9,4.3,3.55,4.9,4.2,4.9,5.8,3.7,7,0,7],[1.4,1.3,3.2,1.3,3.6,1.7,3.6,2.5,3.2,2.9,1.4,2.9],[1.4,4.2,3.1,4.2,3.5,4.6,3.5,5.3,3.1,5.7,1.4,5.7]],
  Z:[[0,0,5,0,5,1.35,1.9,1.35,5,5.65,5,7,0,7,0,5.65,3.1,5.65,0,1.35]],
  R:[[0,0,1.4,0,1.4,2.5,2.1,2.5,3.4,0,5,0,3.6,2.75,4.9,3.7,4.9,5.8,3.7,7,0,7],[1.4,3.8,3.1,3.8,3.5,4.2,3.5,5.3,3.1,5.7,1.4,5.7]],
  U:[[1.2,0,3.8,0,5,1.2,5,7,3.6,7,3.6,1.7,3.2,1.35,1.8,1.35,1.4,1.7,1.4,7,0,7,0,1.2]],
  'Б':[[0,0,3.8,0,5,1.2,5,3.1,3.8,4.3,1.4,4.3,1.4,5.65,4.6,5.65,4.6,7,0,7],[1.4,1.35,3.2,1.35,3.6,1.75,3.6,2.6,3.2,3,1.4,3]],
  'З':[[1.1,0,3.9,0,5,1.1,5,2.9,4.3,3.55,5,4.2,5,5.9,3.9,7,1.1,7,0,5.9,0,4.9,1.4,4.9,1.4,5.4,1.7,5.7,3.3,5.7,3.6,5.4,3.6,4.5,3.3,4.2,2,4.2,2,2.9,3.3,2.9,3.6,2.6,3.6,1.6,3.3,1.3,1.7,1.3,1.4,1.6,1.4,2.1,0,2.1,0,1.1]],
  'Р':[[0,0,1.4,0,1.4,2.6,3.7,2.6,5,3.8,5,5.8,3.7,7,0,7],[1.4,3.9,3.2,3.9,3.6,4.3,3.6,5.3,3.2,5.7,1.4,5.7]],
  'Ю':[[0,0,1.3,0,1.3,2.9,2,2.9,2,1.1,2.9,0,4.2,0,5.1,1.1,5.1,5.9,4.2,7,2.9,7,2,5.9,2,4.2,1.3,4.2,1.3,7,0,7],[3.1,1.3,3.9,1.3,3.9,5.7,3.1,5.7]],
  'Д':[[-.2,-1,1,-1,1,0,4.1,0,4.1,-1,5.3,-1,5.3,1.35,4.6,1.35,4.6,7,1.4,7,.9,1.35,-.2,1.35],[2.2,1.35,3.2,1.35,3.2,5.65,2.55,5.65]]});
/* слово → буквы вразнобой: заглавные D и B больше, остальные чуть скачут */
const bzWord=w=>[...w].map((k,i)=>[k==='а'?'A':k.toUpperCase()==='А'?'A':k.toUpperCase(),k!==k.toLowerCase()?1.3:1,[0,.5,.1,.7,.3,.6,.1,.5,.2][i],i%2?-.09:.11,i%2?-.04:.045]);
function bzBuild(){
  if(theme().mt!==1)return;
  /* широкая пирамида с ледником, на ней видны гребни; низ растворяется в дымке */
  const hz=new THREE.Color(theme().sky),mix=(c,k)=>new THREE.Color(c).lerp(hz,k),rock=mix(theme().rock,.12),dark=mix(theme().rock2,.1),light=mix(new THREE.Color(theme().rock).lerp(new THREE.Color(0xffffff),.35),.08),snow=mix(0xffffff,.02),blue=mix(0xbfd9f2,.05),foot=mix(theme().rock,.45);
  const top=[[-140,-44],[-112,-18],[-88,2],[-66,24],[-46,40],[-30,54],[-14,63],[0,68],[12,61],[26,55],[42,40],[58,31],[76,12],[102,-10],[140,-44]],P=[],C=[],z=-470;
  const push=(x,y,c,dz)=>{P.push(x+6,y,z+dz);C.push(c.r,c.g,c.b)},poly=(pts,c,dz=0)=>{for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])push(p[0],p[1],c,dz)};
  for(let i=0;i<top.length-1;i++){const[x1,y1]=top[i],[x2,y2]=top[i+1],up=y2>y1,m1=Math.max(-52,y1-46),m2=Math.max(-52,y2-46);
    for(const[x,y,c]of[[x1,-95,hz],[x2,-95,hz],[x2,m2,foot],[x1,-95,hz],[x2,m2,foot],[x1,m1,foot]])push(x,y,c,0);
    poly([[x1,m1],[x2,m2],[x2,y2],[x1,y1]],up?light:rock,.3);
    if(Math.max(y1,y2)>8){const d1=y1>8?10+y1*.36:2,d2=y2>8?10+y2*.36:2; /* ледник спускается языками */
      poly([[x1,y1],[x2,y2],[x2,y2-d2],[x1*.55+x2*.45,(y1+y2)/2-(d1+d2)*(i%2?.72:.4)],[x1,y1-d1]],up?snow:blue,.6);
      for(let k=1;k<3;k++){const x=lerp(x1,x2,k/3),y=lerp(y1,y2,k/3);poly([[x-1.2,y-d1*.8],[x+1.2,y-d1*.9],[x+(k%2?3:-3),y-d1-24]],dark,.9)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.userData.own=true;m.frustumCulled=false;far.add(m);
  if(!window.afLetters)return;
  const a=afLetters('bz1',bzWord('BazarDuzu')),b=afLetters('bz2',bzWord('БазарДюзю'));
  a.scale.setScalar(2.05);a.position.set(-2,-28,z+22);b.scale.setScalar(1.75);b.position.set(6,-47,z+34);far.add(a,b);
}
window.bzBuild=bzBuild;

/* ---------- друг стоит у рогатки: он затащил сани наверх ---------- */
const pal=new THREE.Group();scene.add(pal);let palWho='',palK=0;
function palUpdate(){
  const on=theme().mt>0,who=on?(S.hero==='goat'?'penguin':'goat'):'';pal.visible=on;if(!on)return;
  if(palWho!==who+S.hat+S.up.income){palWho=who+S.hat+S.up.income;pal.clear();const h=makeHero(who);h.traverse(o=>{if(o.isMesh&&o.material!==ink)o.castShadow=true});pal.add(h);
    /* моток верёвки через плечо */
    const r=part(h,'torus',0xd9b98a,.04,.74,-.04,.86,.78,.42,Math.PI/2,.62,0);r.material=toon(0xd9b98a);h.rotation.y=-.35}
  palK=st==='aim'?1:0;palTick();pal.scale.setScalar(HERO_SCALE);
}
function palTick(){if(!pal.visible||!pal.children[0])return;const a=pal.children[0].userData,t=clock;
  /* в меню камера спереди, у рогатки сзади: стоит там, где его видно */
  palK+=((st==='menu'?0:1)-palK)*.09;const px=lerp(1.42,2.5,palK),pz=lerp(-2.15,.6,palK);pal.position.set(px,TR.H(-pz)+.02,pz);
  a.head.rotation.y=Math.sin(t*.9+1)*.45;a.head.position.y=1+Math.sin(t*2.6)*.03;for(const{g,s}of a.arms)g.rotation.z=st==='aim'?s*(1.7+Math.sin(t*14)*.4):s*(.25+Math.sin(t*4)*.12);
  if(a.jaw)a.jaw.rotation.x=Math.max(0,Math.sin(t*6))*.14;const b=(t%3.6)<.12?.12:1;a.eyes.forEach(e=>e.scale.y=b)}

/* ---------- ЛАВИНА ----------
   look  — всё замедлилось, камера обернулась: сверху идёт снег
   chase — гонится. Без турбо догонит в конце спуска, поэтому одно турбо дарим
   gone  — отстала; hit — догнала: минус жизнь
   bury  — проиграл наверху: накрыла целиком */
const AV={st:'',t:0,s:0,v:0,k:0,slow:1,done:false,rum:0,ref:0};
const AVN=96,avSeed=Array.from({length:AVN},(_,i)=>({d:(i*.61803%1)*2-1,b:(i*.75488%1),r:.8+(i*.3247%1)*1.7,p:i*1.7}));
const avMesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),AVN);avMesh.frustumCulled=false;avMesh.count=0;scene.add(avMesh);
{const c=new THREE.Color();avSeed.forEach((q,i)=>avMesh.setColorAt(i,c.setHex([0xffffff,0xe4eefc,0xf5faff,0xcddcf2][i%4])))}
/* вал: front — передний край, k — размер (0..1), clear — не закрывать середину экрана перед камерой */
function avDraw(front,k,clear){
  let n=0;const cs=run?run.s-15:-99;
  if(k>.02)for(const q of avSeed){const s=front-q.b*q.b*26+Math.sin(clock*6+q.p)*.8,d=q.d*17,hump=Math.sin(Math.min(1,(front-s)/8)*1.57)*3.2*(1-Math.abs(q.d)*.45);
    if(clear&&s>cs-3&&Math.abs(d)<8.5)continue;
    const r=q.r*k,sp=Math.max(0,s);dummy.position.set(TR.C(sp)+d,TR.H(sp)+Math.max(0,TR.wall(sp,d))*.8+(r*.4+hump*(.35+.65*Math.abs(Math.sin(q.p*3+clock*5))))*k,-s);
    dummy.rotation.set(-front*.45-q.p,q.p,q.p*.5);dummy.scale.set(r*1.15,r,r*1.1);dummy.updateMatrix();avMesh.setMatrixAt(n++,dummy.matrix)}
  avMesh.count=n;avMesh.instanceMatrix.needsUpdate=true;
}
function avPuff(front,v,dt,n,clear){AV.k+=n*dt;while(AV.k>=1){AV.k--;const s=front-R(-1,12),d=R(-15,15);if(clear&&run&&s>run.s-17&&Math.abs(d)<7)continue;const q=Math.max(0,s);
  emit(TR.C(q)+d,TR.H(q)+Math.max(0,TR.wall(q,d))+R(.5,4.5),-s,R(-3,3),R(1,6),-v*R(.55,.95),R(1.2,2.8),R(.45,.95),Math.random()<.35?0xdbe8fa:0xffffff,2,2.4,.66)}}
const white=$('white'),lavUI=$('lav');
/* edge — снег по краям экрана, full — белая вспышка */
function avScreen(edge,full){white.style.opacity=Math.max(edge,full);white.classList.toggle('full',full>edge)}
function avReset(){Object.assign(AV,{fake:null,st:'',t:0,k:0,slow:1,done:false,rum:0,fin:''});avMesh.count=0;avScreen(0,0);lavUI.classList.add('hide');grave.visible=false;rim.visible=false;rider.visible=true}
function avRumble(dt,vol){if((AV.rum-=dt)<0){AV.rum=.32;shh('lowpass',260,70,.55,.3*vol,0,.7);tone(46,.4,'sine',.2*vol,34)}}
/* каждый кадр заезда; вернёт, во сколько раз замедлить время */
function avTick(dt){
  if(AV.fake&&!AV.st)AV.fake=null;const u=run,sl=AV.fake||TR.slide;if(!sl||!u)return 1;AV.t+=dt;
  if(!AV.st&&!AV.done&&u.s>sl.s0+4&&u.s<sl.s1-120&&!u.won&&u.lives>0&&!u.air&&u.v>13){
    Object.assign(AV,{st:'look',t:0,s:u.s-96,done:true,ref:Math.max(26,u.v),ran:false});u.charges++;turboUI();$('rocket').classList.add('nudge');
    $('hint').textContent=L('🚨 ЛАВИНА! Жми 🚀 и уезжай!','🚨 AVALANCHE! Hit 🚀!');sfx.alarm();if(navigator.vibrate)navigator.vibrate([90,60,90])}
  if(AV.st==='look'){AV.s+=(u.s-48-AV.s)*damp(3.2,dt);avDraw(AV.s,1);avPuff(AV.s,20,dt,150);avRumble(dt,1);shakeT=Math.max(shakeT,.3);
    if(AV.t>1.35){AV.st='chase';AV.t=0;AV.s=u.s-46;lavUI.classList.remove('hide')}return .16}
  if(AV.st==='chase'){
    /* едет чуть быстрее чистого заезда без турбо: ошибся или пожалел турбо — догонит */
    if(u.turbo>0)AV.ran=true;const g0=u.s-AV.s-3;if(!sl.soft)AV.ref=Math.min(56,AV.ref+1.9*dt);
    /* нажал турбо: лавина всё равно догоняет почти вплотную, остаётся пара метров. Не нажал — накроет */
    AV.v=sl.soft?softV(u,g0,dt):AV.ran?Math.max(22,u.v+(g0>4.6?(g0-4.6)*1.1:u.turbo>0?0:.35)):AV.ref+11;AV.s+=AV.v*dt;const gap=u.s-AV.s-3,near=clamp(1-gap/42,0,1);
    avDraw(AV.s,1,true);avPuff(AV.s,AV.v,dt,190,true);avRumble(dt,.55+near*.5);shakeT=Math.max(shakeT,near*.35);avScreen(near*.8,0);
    lavUI.querySelector('b').textContent=Math.max(0,Math.round(gap/M))+L(' м',' m');lavUI.querySelector('i').style.width=clamp(gap/46,0,1)*100+'%';lavUI.classList.toggle('hot',gap<18);
    if(u.dead>0||u.lives<=0){AV.st='';lavUI.classList.add('hide');return 1}
    if(gap<1&&!u.won){AV.st='hit';AV.t=0;lavUI.classList.add('hide');sfx.smash();sfx.fall();if(navigator.vibrate)navigator.vibrate(260);powder(TR.C(u.s)+u.u,u.y,-u.s,40,9,9,u.v*.6,1.8);
      if(u.shield>0){u.shield=0;u.safe=SHIELD_TIME;u.v*=.7;livesUI();sfx.shield();say(L('🛡️ Щит спас от лавины!','🛡️ The shield saved you!'))}else{u.v*=.6;u.crash=1;u.tumble=1;loseLife(u);if(u.lives>1)say(L('Лавина догнала! ❄️','The avalanche got you! ❄️'))}}
    else if(u.s>sl.s1+26||u.won||AV.t>(sl.soft?60:9)){AV.st='gone';AV.t=0;u.avOk=true;lavUI.classList.add('hide');$('hint').textContent='';fanfare();say(L('Ушёл от лавины! 🎉','You outran the avalanche! 🎉'))}
    return 1}
  if(AV.st==='hit'){AV.s+=(u.v+16)*dt;avDraw(AV.s,clamp(1.1-AV.t,0,1),true);avPuff(AV.s,30,dt,170*clamp(1.2-AV.t,0,1),true);avScreen(0,clamp(1-AV.t*1.3,0,.94));if(AV.t>1.3){AV.st='';avDraw(0,0);avScreen(0,0)}return 1}
  if(AV.st==='gone'){AV.v*=Math.pow(.25,dt);AV.s+=AV.v*dt;avDraw(AV.s,clamp(1-AV.t*.7,0,1),true);avScreen(clamp(.4-AV.t,0,1),0);if(AV.t>1.5){AV.st='';avDraw(0,0)}}
  return 1;
}
/* камера смотрит вверх по склону, пока сходит лавина */
function avCamera(){if(AV.st!=='look'||st!=='run')return;const u=run,s=u.s+10.5,k=smooth(AV.t/1.3);
  camPos.set(TR.C(s)+u.u+3-k*1.3,TR.H(s)+3.4+k*.8,-s);camLook.set(TR.C(u.s-22)+u.u*.4,TR.H(u.s-22)+3,-(u.s-22));runBlend=1}

/* ---------- финал наверху: провалился в глубокий снег или накрыла лавина ---------- */
const grave=new THREE.Group(),legs=[];scene.add(grave);grave.visible=false; /* сугроб, из которого торчат лапы */
{part(grave,'hball',0xffffff,0,-.25,0,4.6,1.9,4.2);part(grave,'hball',0xe6effc,1.2,-.2,.7,2.4,1.2,2.2);part(grave,'hball',0xf6faff,-1.3,-.2,-.4,2.6,1.3,2.4);
 for(const s of[-1,1]){const g=grp(grave,s*.34,.55,0);part(g,'cyl',0x2b3654,0,.2,0,.24,.6,.24);const f=part(g,'hball',0xffa51f,0,.55,-.12,.42,.2,.62,-.7);f.name='foot';legs.push({g,s,f})}}
const rim=new THREE.Group();scene.add(rim);rim.visible=false; /* валик снега вокруг провалившегося */
{for(let i=0;i<11;i++){const a=i/11*Math.PI*2;part(rim,'hball',i%2?0xffffff:0xe9f1fd,Math.cos(a)*1.45,.05,Math.sin(a)*1.45,1+(i%3)*.16,.72+(i%2)*.16,1)}}
/* зовёт end(): решает, чем кончится заезд. Работает только на верхних главах новой горы */
function avEnd(u,won){
  const soft=AV.fake&&AV.fake.soft&&(AV.st==='chase'||AV.st==='hit'),hunted=AV.st==='look'||AV.st==='chase'; /* встал, а лавина уже идёт */
  avReset();if(u.fell){voidEnd(u);return}if(won||!soft&&!TR.slide&&!chapOf(TR.level).lav||altAt(u.s,TR.level)<2700)return;
  const x=TR.C(u.s)+u.u;AV.fin=u.lives<=0||hunted?'bury':'sink';AV.t=0;AV.y=u.y;
  if(AV.fin==='bury'){AV.s=u.s-78;legs.forEach(l=>l.f.material=mat(S.hero==='penguin'?0xffa51f:S.hero==='goat'?0x4a3a2c:S.hero==='bars'?0xe3e6ee:S.hero==='bear'?0x8c5a38:0x17203a));say(L('Лавина… 😱','Avalanche… 😱'))}
  rim.position.set(x,u.y-.15,-u.s);grave.position.set(x,u.y,-u.s);
}
function avFinish(dt){
  if(!AV.fin)return;AV.t+=dt;const u=run,t=AV.t,x=TR.C(u.s)+u.u;
  if(AV.fin==='sink'){const k=smooth((t-.15)/.75);rider.position.y=AV.y-1.02*k;tilt.rotation.x=Math.atan(TR.slope(u.s))+.22*k;
    if(!rim.visible&&k>.1){rim.visible=true;powder(x,AV.y,-u.s,46,6,7,0,1.5);sfx.land();say(L('Провалился в снег! 🥶','Stuck in deep snow! 🥶'))}
    rim.scale.set(.6+.4*k,.3+.7*k,.6+.4*k);if(k<1&&Math.random()<.5)powder(x,AV.y,-u.s,3,4,4,0,1);return}
  /* bury */
  if(AV.fin==='void')avScreen(0,clamp(.9-t*1.6,0,1));
  else if(t<2.6){AV.s+=(t<1.15?62:62*Math.pow(.02,Math.max(0,t-1.15)))*dt;const k=clamp(1-(t-1.5)*1.1,0,1);avDraw(AV.s,k);avPuff(AV.s,40*k,dt,190*k);if(t<1.4)avRumble(dt,1);
    const over=AV.s-u.s;avScreen(0,clamp(over>-14?(t<1.5?.96:.96-(t-1.5)*1.5):0,0,.96));
    if(over>0&&!grave.visible){grave.visible=true;rider.visible=false;sfx.fall();if(navigator.vibrate)navigator.vibrate(300)}}
  else if(avMesh.count){avMesh.count=0;avScreen(0,0)}
  for(const{g,s}of legs){g.rotation.x=Math.sin(clock*9+s)*.5;g.rotation.z=s*.12+Math.sin(clock*7+s*2)*.16}
}
/* проиграл под лавиной — ждём, пока осядет снег */
const avWait=()=>AV.fin==='bury'?2.4:AV.fin==='void'?1.5:AV.fin==='sink'?2.2:run&&run.lives<=0?.9:1.8;
