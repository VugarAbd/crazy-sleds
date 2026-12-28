'use strict';
/* ---------- РАЗВИЛКА: две дороги, резкий поворот над пропастью, падающие сосульки и камни. И верёвка с бельём на крышах.
   Сами дороги описаны в terrain.js (trackOf, FK), здесь всё, что на них происходит ---------- */
let forkSeen={}, forkSign=null, forkWay='';
/* дорога ещё не выбрана: впереди видны обе, поэтому всё расставляем на двух сразу */
const forkOpen=()=>!!TR.fork&&!forkWay&&forkBusy;
let forkBusy=false;
function forkReset(){forkSeen={d:{},p:{}};forkWay='';forkBusy=false;buildForkSign()}
const forkGet=k=>k==='d'?{decS}:{itemS,featI,ramps:ramps.slice(),chickN};
const forkSet=(k,q)=>{if(k==='d')decS=q.decS;else{itemS=q.itemS;featI=q.featI;ramps=q.ramps.slice();chickN=q.chickN}};
function forkEach(upTo,k,run1){
  if(!TR.fork||forkWay){run1(upTo);return}
  const lim=TR.fork.d;
  if(!forkSeen[k].L){run1(Math.min(upTo,lim));if(upTo<=lim)return;const q=forkGet(k);forkSeen[k]={L:q,R:q}}
  const main=TR;forkBusy=true;
  for(const w of'LR'){TR=main.both[w];forkSet(k,forkSeen[k][w]);run1(upTo);forkSeen[k][w]=forkGet(k)}
  TR=main;forkBusy=false;
}
/* проехал развилку: слева от скалы — ущелье, справа — карниз */
function forkChoose(u){
  const w=u.u<0?'L':'R',other=w!==TR.way;u.way=forkWay=w;TR=TR.both[w];
  for(const k of['d','p'])if(forkSeen[k][w])forkSet(k,forkSeen[k][w]);
  for(let i=items.length-1;i>=0;i--)if(items[i].way&&items[i].way!==w)removeItem(i);
  if(other){const far0=twinTo(TR);for(const[i,m]of chunks)if(i>far0){scene.remove(m);m.geometry.dispose();chunks.delete(i)}buildFinish();placeRecord()}
  sfx.jump();say(w==='L'?L('Ледяное ущелье! 🧊','Ice gorge! 🧊'):L('Берегись камней! 🪨','Watch the rocks! 🪨'));$('hint').textContent='';
}
const forkT=s=>TR.fork?s-TR.fork.d:-999;
function forkStep(u){
  if(!TR.fork)return;const t=forkT(u.s);
  if(!u.way){if(t>-85&&!u.forkHint){u.forkHint=true;$('hint').textContent=L('◀ Ущелье  или  Камни ▶','◀ Gorge  or  Rocks ▶')}if(t>=0)forkChoose(u);return}
  if(u.way!=='L')return;
  if(t>50&&!u.bendHint){u.bendHint=true;$('hint').textContent=L('◀◀ ПОВОРОТ! Рули влево','◀◀ TURN! Steer left');sfx.alarm();if(navigator.vibrate)navigator.vibrate(60)}
  if(t>FK.back+50&&u.bendHint===true){u.bendHint=2;$('hint').textContent='';say(L('Удержался! 😎','You held on! 😎'));sfx.gem()}
  if(t>FK.turn&&t<FK.back+44&&u.u>10.5&&u.dead<=0)voidStart(u);
}
/* в повороте тянет наружу: чем быстрее едешь, тем сильнее надо рулить влево. Тянет плавно, без рывка */
function bendPush(u){if(u.way!=='L')return 0;const t=forkT(u.s);if(t<FK.turn||t>FK.back+40)return 0;
  return clamp(u.v*.32,0,16)*smooth((t-FK.turn-4)/66)*(1-smooth((t-FK.back+30)/70))/(.8+.2*grip())}
/* камера на развилке плавно переходит на выбранную дорогу */
let camWay=.5;
function camForkStep(u,dt){if(!TR.fork)return;const t=forkT(u.s);camWay=t<-60?.5:lerp(camWay,u.way?(u.way==='L'?0:1):.5+clamp(u.u/9,-1,1)*.5,damp(4.5,dt))}
const camC=s=>!TR.fork||camWay<.001&&TR.way==='L'||camWay>.999&&TR.way==='R'?TR.C(s):lerp(TR.both.L.C(s),TR.both.R.C(s),camWay);

/* ---------- улетел в пропасть: заезд окончен, сколько бы жизней ни было ---------- */
const voidP=new THREE.Vector3(), voidV=new THREE.Vector3(), voidCam=new THREE.Vector3(), voidLook=new THREE.Vector3();
function voidStart(u){
  u.void=.001;u.voids=(u.voids||0)+1;u.turbo=0;u.air=true;const k=TR.dC(u.s),n=Math.hypot(k,1),v=Math.max(20,u.v)*.8;
  voidP.copy(rider.position);voidV.set(k/n*v+7,4,-v/n);voidCam.copy(camPos);voidLook.copy(camLook);tBreak=true;$('hint').textContent='';$('rocket').classList.remove('nudge');
  sfx.fall();sfx.voice();say(L('А-а-а-а! 😱','Aaaaah! 😱'));if(navigator.vibrate)navigator.vibrate([60,40,200]);
}
function voidStep(u,dt){
  u.void+=dt;const t=u.void;voidV.y-=24*dt;voidP.addScaledVector(voidV,dt);
  rider.position.copy(voidP);tilt.rotation.x-=dt*2.6;spin.rotation.y+=dt*5;rider.rotation.z-=dt*1.4;
  if(Math.random()<.6)emit(voidP.x,voidP.y+1,voidP.z,R(-2,2),R(2,6),R(-2,2),R(.3,.7),R(.4,.8),0xffffff,4,1,.7);
  avScreen(0,clamp((t-1.05)*4,0,1));if(t<1.4)return;
  u.void=0;u.air=false;u.vy=u.vx=u.u=0;spin.rotation.set(0,0,0);tilt.rotation.x=0;
  u.lives=0;u.fell=true;livesUI();u.y=TR.H(u.s);end();
}
/* камера остаётся на краю и смотрит вслед */
function voidCamera(){const u=run;if(!u||!u.void||st!=='run')return;voidCam.y=Math.max(voidCam.y,TR.H(u.s)+7);voidLook.lerp(voidP,.09);camPos.copy(voidCam);camLook.copy(voidLook)}
/* конец: торчит из сугроба лапами вверх, как после лавины */
function voidEnd(u){AV.fin='void';AV.t=0;legs.forEach(l=>l.f.material=mat(S.hero==='penguin'?0xffa51f:S.hero==='goat'?0x4a3a2c:S.hero==='bars'?0xe3e6ee:S.hero==='bear'?0x8c5a38:0x17203a));grave.position.set(TR.C(u.s)+u.u,u.y,-u.s);grave.visible=true;rider.visible=false}

/* ---------- указатель на скале между дорогами ---------- */
function buildForkSign(){
  if(forkSign){scene.remove(forkSign);forkSign.traverse(o=>{if(o.isMesh&&o.material.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}});forkSign=null}
  if(!TR.fork)return;const s=TR.fork.d+15,g=forkSign=new THREE.Group();
  const board=(text,bg,x,ry)=>{const c=document.createElement('canvas');c.width=512;c.height=160;const q=c.getContext('2d'),r=x>0;
    q.fillStyle='#5b3a1f';q.beginPath();const P=r?[[0,0],[430,0],[512,80],[430,160],[0,160]]:[[512,0],[82,0],[0,80],[82,160],[512,160]];P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.fill();
    q.fillStyle=bg;q.beginPath();P.map(([a,b])=>[lerp(256,a,.955),lerp(80,b,.86)]).forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.fill();
    let k=84;do{q.font=`900 ${k--}px sans-serif`}while(q.measureText(text).width>370);q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(text,r?236:276,84);
    const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;
    const b=new THREE.Mesh(new THREE.PlaneGeometry(6.6,2.06),new THREE.MeshBasicMaterial({map:m,transparent:true}));b.position.set(x,r?6.1:8.2,.75);b.rotation.y=ry;g.add(b)};
  board(L('УЩЕЛЬЕ','GORGE'),'#2b7fd0',-1.8,.12);board(L('КАМНИ','ROCKS'),'#c8582c',1.8,-.12);part(g,'cyl',0x8a5a33,0,4.4,0,.42,9.6,.42);part(g,'hball',0xffffff,0,9.3,0,.9,.6,.9);
  g.position.set((TR.both.L.C(s)+TR.both.R.C(s))/2,TR.H(s),-s);scene.add(g);
}

/* ---------- что стоит вдоль двух дорог ---------- */
function forkDeco(s,kind,at){
  const t=forkT(s),ry=-Math.atan(TR.dC(s)),L1=TR.way==='L',out=L1?-1:1;
  if(kind==='fork'||t<=0){const wide=5*smooth((t+50)/40);for(const q of[-1,1]){if(s%12===0)put(q<0?'flagL':'flagR',...at(q*(10.6+wide)));if(Math.random()<.5)put('tuft',...at(q*(12+wide+R(0,2))),R(.7,1.4))}return}
  if(t<20)return;
  const rock=(d,lo,hi)=>{const k=R(lo,hi),p=at(d,R(-2,2));p[1]-=k*.45;put('crag',...p,k,k,k,R(0,6))};
  if(kind==='cave'){if(s%8===0){const n=s%16===0?'vaultA':'vaultB',p=at(0);put(n,p[0],p[1]-1.4,p[2],1,1,1.12/Math.cos(ry),ry)}return}
  if(kind==='dive'||kind==='bend'){if(Math.random()<.5)rock(-R(14,26),1,2.2);if(Math.random()<.4)put('tuft',...at(-R(9.8,11.5)),R(.6,1.2));
    if(t>84&&t<FK.back+58){const p=at(9.7);put('chev',p[0],p[1],p[2],1,1,1,ry+.12)}return}
  if(kind==='ledge'){ /* справа гора, слева колышки над пропастью, часть уже сорвалась вниз */
    if(Math.random()<.55)rock(R(13,30),1.1,2.6);if(Math.random()<.4)put('tuft',...at(R(9.8,11.5)),R(.6,1.2));
    if(t>60&&t<FK.all-26&&s%8===0&&hash(s,2,TR.seed)>.28){const[a]=TR.lim(s),p=at(a-.9);put('post',...p,1,.8,1,0,0)}
    if(t>60&&t<66||t>132&&t<138)put('warn',...at(10.6),.9);return}
}
/* ---------- что падает и катится ---------- */
function forkItem(k,s,r,u,D,rnd,seg){
  if(k==='dive'){if(r<.2*D)add('rock',s,u*.8);else coinLine(s,u*.6,3,2.4,.4);return true}
  if(k==='cave'){if(s>seg.s1-8)return true;
    if(r<.52*D){add('icicle',s,(rnd()-.5)*11,0,{aim:rnd()<.5,q:rnd()});if(rnd()<.42)add('icicle',s+5,(rnd()-.5)*12,0,{q:rnd()*.6})}else if(r<.57*D)add('rock',s,(rnd()-.5)*11);else coinLine(s,Math.sin(s*.08)*4,4,2.3,.4);return true}
  if(k==='ledge'){const[lo,hi]=TR.lim(s),at=()=>lerp(lo+.8,hi-1,rnd());
    if(r<.24*D)add('stone',s,0,0,{ledge:true,base:rnd()*34,spd:-(5+rnd()*3.5)});else if(r<.56*D){const o=rnd()<.5?-3.6:3.6;add('fall',s,at(),0,{aim:rnd()<.8});if(rnd()<.6)add('fall',s+4,at(),0,{aim:rnd()<.7,off:o})}else if(r<.6*D)add('log',s,at()*.6+1);else coinLine(s,(lo+hi)/2+Math.sin(s*.09)*2.5,4,2.3,.4);return true}
  return false;
}
const shadeGeo=new THREE.CircleGeometry(1.7,20),shadeMat=new THREE.MeshBasicMaterial({color:0x14284a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});shadeGeo.rotateX(-Math.PI/2);
const ICE=[[0,.6,1.4,2],[0,1,1.5,3],[1,.9,1.75,3],[2,.8,2,1.6],[0,1.55,1.95,5],[2,1.3,2.8,2.6]]; /* модель, размер, задел по ширине, высота */
const DROP=.95; /* сколько секунд летит */
const forkAdd={
  /* снеговик стоит сбоку, снежок у него в руках. Кидает так, чтобы попасть туда, где ты едешь сейчас */
  sball(o,g){const m=solid('snowman',()=>model('snowman',theme(),0),true);m.scale.setScalar(1.15);g.add(m);o.man=m;g.children[0].scale.setScalar(.8);o.u=o.side*11},
  gate(o,g){g.children[0].scale.x=o.side;g.rotation.y=-Math.atan(TR.dC(o.s))},
  /* льдины разные: тонкая, средняя и толстая сосульки, гроздь, глыба. r — задел, tall — выше не перепрыгнуть */
  icicle(o,g){const[v,k,r,tall]=ICE[Math.min(ICE.length-1,(o.q??.5)*ICE.length|0)];g.clear();const m=solid('icicle'+v,()=>model('icicle',theme(),v),true);m.scale.setScalar(k);g.add(m);
    Object.assign(o,{k,r,tall,sink:v===2?.25:.95*k});forkAdd.fall(o,g,17);o.shade.userData.k=r/1.45},
  fall(o,g,h=30){o.top=h;o.y+=h;o.shade=new THREE.Mesh(shadeGeo,shadeMat);o.shade.visible=false;o.shade.rotation.x=Math.atan(TR.slope(o.s));g.add(o.shade);g.children[0].visible=false},
  wash(o,g){const c=solid('cloth',()=>model('cloth',theme(),0),true);c.position.y=2.52;g.add(c);o.cloth=c;g.rotation.y=-Math.atan(TR.dC(o.s))}
};
function forkLife(dt,rs){
  if(run&&st==='run'&&zigs.length&&!run.zigHint&&!run.won&&rs>zigs[0].s-75&&rs<zigs[0].s){run.zigHint=true;const h=$('hint');h.textContent=L('◀ Змейка: влево, потом вправо ▶','◀ Zigzag: left, then right ▶');setTimeout(()=>{if(h.textContent.startsWith('◀ '+L('Зм','Zi')))h.textContent=''},3500)}
  for(const it of items){const T=it.way&&TR.both?TR.both[it.way]:TR;
    if(it.type==='sball'){const d=it.s-rs,hs=T.H(it.s),c=T.C(it.s),at=it.side*11.8,wy=Math.max(0,T.wall(it.s,at));
      if(it.go===undefined&&run&&st==='run'&&d>0&&d<run.v*1.7+4){it.go=0;it.vu=(run.u-it.u)/(d/Math.max(8,run.v));sfx.jump()}
      if(it.go!==undefined&&!it.hit){it.go+=dt;it.u+=it.vu*dt;if(it.u*it.side<-12){it.hit=true;it.g.children[0].visible=false}}
      const q=clamp((Math.abs(it.u)-7)/4,0,1);it.y=hs+(it.u*it.side>0?q*(wy+1.4):0);it.g.position.set(c+it.u,it.y,-it.s);it.g.children[0].rotation.z-=(it.vu||0)*dt*1.1;
      it.man.position.set(at-it.u,wy+hs-it.y,-.6);it.man.rotation.y=-it.side*.9;it.man.rotation.z=it.go!==undefined&&it.go<.4?it.side*Math.sin(it.go*8)*.3:0;continue}
    if(it.type==='wash'){it.cloth.rotation.x=Math.sin(clock*2.3+it.s)*.22+WX.gust*.3;continue}
    if(it.type==='stone'&&it.ledge&&!it.hit){ /* скатился с горы, пересёк дорогу и улетел в пропасть */
      it.u=((it.base+clock*it.spd)%36+36)%36-13;const over=Math.max(0,-it.u+T.lim(it.s)[0]-1),j=Math.abs(Math.sin(clock*3.1+it.base));
      it.y=T.H(it.s)+(it.u>0?Math.max(0,T.wall(it.s,it.u)):0)+j*(it.u>9?2:.7)-over*over*.7;
      it.g.position.set(T.C(it.s)+it.u,it.y+.9,-it.s);it.g.children[0].rotation.z-=dt*it.spd*.8;continue}
    if((it.type!=='icicle'&&it.type!=='fall')||it.down)continue;
    const v=run?run.v:0,d=it.s-rs;
    if(it.go===undefined){if(st!=='run'||!run||d>v*(DROP+.55)+3||d<0)continue;it.go=0;if(it.aim){const[a,b]=T.lim(it.s);it.u=clamp(run.u+(it.off||0),a+1,b-1)}it.shade.visible=it.g.children[0].visible=true;if(it.type==='icicle')tone(1900,.12,'sine',.05,2500)}
    it.go+=dt/DROP;const q=Math.min(1,it.go),h=it.top*(1-q*q);it.y=T.H(it.s)+h;
    const side=it.type==='fall'&&!it.tun?h*.42:0;it.g.position.set(T.C(it.s)+it.u+side,it.y-(it.sink||.2),-it.s);
    it.shade.position.set(-side,.12+(it.sink||.2)-h,0);it.shade.scale.setScalar((it.shade.userData.k||1)*(.45+.55*q));if(it.type==='fall')it.g.children[0].rotation.set(it.go*3,0,it.go*4);
    if(q>=1){it.down=true;it.shade.visible=false;it.y=T.H(it.s);const x=T.C(it.s)+it.u;powder(x,it.y,-it.s,14,5,5,0,1.1);if(Math.abs(d)<60)(it.type==='icicle'?sfx.smash:sfx.stone)();if(d<30)shakeT=Math.max(shakeT,.18)}
  }
}

function iceBreak(u,it,x){it.hit=true;it.g.visible=false;burst(x,it.y+1.4,-it.s,[0xbfeaff,0xffffff,0x8fdcff],18+it.k*18|0,u.v*.6,.45+it.k*.3);sfx.smash()}

/* ---------- бельё: проехал сквозь, и пару секунд что-то на голове ---------- */
const WEAR=[['Носок на голове! 🧦','A sock on your head! 🧦'],['Модная футболка! 👕','Nice T-shirt! 👕'],['Ой… трусы! 🩲','Uh-oh… underpants! 🩲']];
function wearMake(k){const g=new THREE.Group();
  if(k===0){for(let i=0;i<4;i++)hp(g,'cyl',i%2?0xffd23f:0x2fb56a,0,.95-.2+i*.2,.02+i*.03,.78-i*.08,.22,.78-i*.08);const f=grp(g,0,1.62,.12);hp(f,'ball',0x2fb56a,0,.02,.3,.5,.42,.85,-.5);hp(f,'ball',0xffd23f,0,-.2,.68,.44,.4,.4)}
  else if(k===1){hp(g,'box',0xe2533f,0,.8,.08,1.24,.62,1.12);hp(g,'box',0xffffff,0,.72,.66,1.1,.18,.05,0,0,0,false);for(const s of[-1,1])hp(g,'box',0xe2533f,s*.82,.7,.08,.55,.36,.6,0,0,-s*.5);hp(g,'box',0xe2533f,0,.3,.58,1.1,.75,.14,.12)}
  else{hp(g,'box',0xffffff,0,.92,.05,1.2,.42,1.08);for(let i=0;i<5;i++)hp(g,'box',0x2f7fe0,-.46+i*.23,.92,.05,.08,.44,1.12,0,0,0,false);for(const s of[-1,1])hp(g,'box',0xffffff,s*.36,1.2,.05,.42,.3,.7,0,0,-s*.3)}
  return g}
let wearing=null;
function washHit(u,it,x){
  u.v*=.88;it.cloth.visible=false;land=.6;sfx.crunch();sfx.coin();burst(x,it.y+1.8,-it.s,[0xe2533f,0x2fb56a,0x2f9df0,0xffffff],16,u.v*.7,.45);say(L(...WEAR[it.wear]));
  wearOff();const g=wearMake(it.wear);hero.userData.head.add(g);wearing={g,t:3.2}}
function wearOff(){if(wearing){wearing.g.parent&&wearing.g.parent.remove(wearing.g);wearing=null}}
function wearStep(dt){if(!wearing)return;wearing.t-=dt;wearing.g.rotation.z=Math.sin(clock*13)*.05;if(wearing.t<=0||!run){if(run)burst(rider.position.x,rider.position.y+2,rider.position.z,[0xffffff,0xe2533f],8,run.v*.5,.3);wearOff()}}
