'use strict';
/* ---------- декорации (инстансы), игровые объекты и живность ---------- */
let TR=makeTrack(S.level), clock=0;
let items=[], decS=0, itemS=0, featI=0, finish=null;
const dummy=new THREE.Object3D(), pools={};
const POOLS={pine:[520,1],leafy:[70,1],crag:[110,0],tuft:[260,0],flagL:[40,1],flagR:[40,1],house:[36,1],aframe:[36,1],aulA:[22,1],aulB:[22,1],aulC:[22,1],terA:[26,1],terB:[26,1],terC:[26,1],roofEdge:[16,0],roofSide:[30,0],rug:[24,0],tent:[14,1],balA:[22,1],balB:[22,1],balC:[22,1],warn:[8,0],chev:[30,1],vaultA:[16,0],vaultB:[16,0],tower:[8,1],dash:[90,0],crack:[90,0],patch:[140,0],
  pylon:[14,1],lift:[30,0],post:[50,1],rail:[80,0],archA:[26,0],archB:[26,0],fence:[110,1],garland:[10,0],chaA:[22,1],chaB:[22,1],chaC:[22,1],serT:[60,1],ties:[110,0]};
function flatGeo(key,color,make){return baked[key]||(baked[key]=bake((()=>{const g=new THREE.Group();make(g,color);return g})()))}
function poolGeo(name){const t=theme();
  if(name==='dash')return flatGeo('dash',0xffffff,(g,c)=>part(g,'box',c,0,0,0,1,.05,1));
  if(name==='crack')return flatGeo('crack',0xf4fdff,(g,c)=>{part(g,'box',c,0,0,0,.07,.03,3.4);part(g,'box',c,.5,0,.4,.05,.03,1.6,0,.8);part(g,'box',c,-.4,0,-.8,.05,.03,1.2,0,-.9)});
  if(name==='lift')return flatGeo('lift',0x2b3040,(g,c)=>part(g,'box',c,0,0,0,.07,.07,1));
  if(name==='rail')return flatGeo('rail',0x6b4a2e,(g,c)=>part(g,'box',c,0,0,0,.16,.16,1));
  if(name==='archA'||name==='archB')return geo(name,()=>model('arch',t,name==='archB'?1:0));
  if(name==='patch')return flatGeo('patch'+t.name,new THREE.Color(t.snow).lerp(new THREE.Color(t.groove),.22).getHex(),(g,c)=>part(g,'cyl',c,0,0,0,1,.04,1));
  return geo(name+t.name,()=>model(name,t,0))}
for(const[name,[cap,shadow]]of Object.entries(POOLS)){const m=new THREE.InstancedMesh(poolGeo(name),vmat,cap);
  m.frustumCulled=false;m.castShadow=!!shadow;m.receiveShadow=name==='dash';scene.add(m);pools[name]={m,i:0,cap}}
function put(name,x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0){const p=pools[name];dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,0,'YXZ');dummy.scale.set(sx,sy,sz);
  dummy.updateMatrix();p.m.setMatrixAt(p.i,dummy.matrix);p.m.count=Math.max(p.m.count,p.i+1);p.i=(p.i+1)%p.cap;p.m.instanceMatrix.needsUpdate=true}
function clearPools(){dummy.scale.setScalar(0);dummy.position.set(0,-999,0);dummy.updateMatrix();
  for(const n in pools){const p=pools[n];for(let i=0;i<p.cap;i++)p.m.setMatrixAt(i,dummy.matrix);p.i=0;p.m.count=0;p.m.instanceMatrix.needsUpdate=true;p.m.geometry=poolGeo(n)}}

const AUL=['aulA','aulB','aulC'], TER=['terA','terB','terC'], BALK=['balA','balB','balC'], CHAL=['chaA','chaB','chaC']; /* у каждой горы свои дома */
/* декорации вдоль трассы: у каждого участка свой вид */
const nearKind=(s,kind,pad)=>[-pad,0,pad].some(o=>TR.kind(Math.max(0,s+o))===kind);
function decorate(upTo){forkEach(upTo,'d',decoRun)}
function decoRun(upTo){
  while(decS<upTo){
    const s=decS;decS+=4;const kind=TR.kind(Math.max(0,s)),road=nearKind(s,'road',9)||nearKind(s,'cross',9);
    const at=(d,ds=0)=>{const q=s+ds;return[TR.C(q)+d,TR.H(q)+TR.wall(q,d),-q]};
    if(TR.fork&&s>TR.fork.s0-6&&s<TR.fork.e-8){forkDeco(s,kind,at);continue}
    if(TR.crevs.some(c=>s>c.s0-3&&s<c.s1+3))continue;
    if(nearKind(s,'bridge',2)){ /* мост: столбики и канат, больше ничего */
      for(const side of[-1,1]){const d=side*5.75,y=TR.H(s),y2=TR.H(s+4),len=Math.hypot(4,y2-y);
        put('post',TR.C(s)+d,y,-s);for(const h of[.75,1.45])put('rail',(TR.C(s)+TR.C(s+4))/2+d,(y+y2)/2+h,-s-2,1,1,len,-Math.atan((TR.C(s+4)-TR.C(s))/4),Math.atan((y2-y)/4));
        if(Math.random()<.5){const k=R(1,1.8),x=side*R(30,46),p=at(x,R(-2,2));p[1]-=1;put('pine',...p,k,k,k,R(0,6))}
        if(Math.random()<.45){const k=R(1.5,3),p=at(side*R(9,20),R(-2,2));p[1]-=k*.3;put('crag',...p,k,k,k,R(0,6))}}
      continue}
    /* что растёт и стоит, решает высота: выше 3200 м голые скалы, дома только ниже 2000 м */
    const alt=altAt(s),wood=clamp((3200-alt)/500,0,1),homes=alt<2000,lift=liftAt(s),mt=chapOf(TR.level).mt,bz=mt===1,HOMES=[AUL,TER,BALK,CHAL][mt]||AUL;
    if(mt===3&&montDeco(s,kind,at))continue;
    if(kind==='gorge'){ /* ущелье: сосульки снега на уступах да камни наверху */
      for(const side of[-1,1]){if(Math.random()<.5){const k=R(.6,1.3);put('tuft',...at(side*R(8.6,11),R(-2,2)),k,k,k,R(0,6))}
        if(Math.random()<.4){const k=R(1,2.4),p=at(side*R(16,30),R(-2,2));p[1]-=k*.4;put('crag',...p,k,k,k,R(0,6))}}
      continue}
    if(kind==='roofs'){ /* край каждой крыши с балками, по бокам такие же дома */
      const g=TR.segAt(s);for(let k=1;k<=ROOF.n;k++){const e=g.s0+k*ROOF.len-2.4;if(e>=s&&e<s+4){put('roofEdge',TR.C(e),TR.H(e),-e,1,1,1,-Math.atan(TR.dC(e)));
        const m=e-7,ry=-Math.atan(TR.dC(m));for(const q of[-1,1])put('roofSide',TR.C(m)+q*9.9,TR.H(m),-m,1,1,1,ry); /* низкая стенка по краю и ковры, которые вынесли сушиться */
        const d=hash(k,g.s0,TR.seed)*11-5.5,r=m+hash(k,g.s0+7,TR.seed)*6-3;put('rug',TR.C(r)+d,TR.H(r)+.07,-r,1,1,1,ry+hash(k,g.s0+3,TR.seed)-.5)}}
      for(const side of[-1,1])if((s-g.s0)%8<4){const row=(s/8|0)%2,p=at(side*R(13.6,14.6));p[1]=TR.H(s)-.4;put(TER[(s/4|0)%3],...p,1,1,1,-side*R(.85,1.15));if(row){const q=at(side*22);q[1]=TR.H(s)+2.6;put(TER[(s/8|0)%3],...q,1,1,1,-side*R(.8,1.05))}}
      if(Math.random()<.4)spawnFan(s,(Math.random()<.5?-1:1)*R(10.6,11.4));
      continue}
    if(TR.slide&&(Math.abs(s-TR.slide.s0+8)<2||Math.abs(s-TR.slide.s0+70)<2))for(const side of[-1,1])put('warn',...at(side*10.8),1,1,1,0);
    if(mt&&alt>2500&&s>60&&s%124===60&&!['bridge','tunnel','cliff','kick','slide','road'].includes(kind)){const side=(s/124|0)%2?1:-1; /* лагерь альпинистов */
      put('tent',...at(side*14.6),1,1,1,-side*.8);put('tent',...at(side*17.4,5),.85,.85,.85,-side*1.2);spawnFan(s-3,side*11.8);spawnFan(s+3,side*12.2)}
    if(lift&&s%LIFT.step===0)putPylon(s);
    const gap=kind==='field'?24:12,lot=window.afSide?afSide(s):0; /* lot: сторона с домом Гусар A-frame */
    if(s%gap===0&&!road&&kind!=='cliff'&&kind!=='village'){put('flagL',...at(-10.4));put('flagR',...at(10.4))}
    if(kind==='tunnel'&&s%8===0){const n=s%16===0?'archA':'archB',p=at(0);put(n,p[0],p[1]-.6,p[2],1,1,1,0)}
    if(kind==='village'&&!road){
      for(const side of[-1,1]){if(side===lot)continue;put('fence',...at(side*10.9),1,1,1,-Math.atan(TR.dC(s)),Math.atan(TR.slope(s)));
        if(s%16===(side<0?0:8)){const p=at(side*R(14.8,16.4));put(HOMES[(s/8|0)%3],...p,1,R(.95,1.12),1,-side*R(.75,1.05))}
        /* второй и третий ряд стоят выше, как настоящий горный аул */
        if(s%8===(side<0?4:0)){const far=s%16<8,p=at(side*(far?29:22));p[1]+=far?6:3.1;put(HOMES[(s/4|0)%3],...p,1,1,1,-side*R(.6,.95))}
        if(Math.random()<.3){const k=R(.8,1.2);put('pine',...at(side*R(34,44),R(-2,2)),k,k,k,R(0,6))}}
      if(s%40===20){const p=at(0);put('garland',p[0],p[1]-.3,p[2])}
      if(Math.random()<.35)spawnFan(s,(Math.random()<.5?-1:1)*R(11.6,12.6));
      continue}
    for(const side of[-1,1]){if(side===lot)continue;const clear=lift&&side===LIFT.side; /* под канаткой просека */
      if(Math.random()<.7)put('tuft',...at(side*R(10.3,13.5),R(-2,2)),R(.6,1.5),R(.6,1.4),R(.6,1.5),R(0,6));
      if(road)continue;
      if(kind==='forest'){ /* густой лес вплотную к трассе */
        for(const[lo,hi]of clear?[[18.5,24],[24,33]]:[[12,14.5],[14.5,20],[20,32]]){if(Math.random()>.35+wood)continue;const k=R(.9,1.6);put('pine',...at(side*R(lo,hi),R(-2,2)),k,k*R(.9,1.35),k,R(0,6))}
        continue}
      if(kind==='field'){ /* открытое поле: видно горы */
        if(Math.random()<.14*wood){const k=R(.8,1.4);put('pine',...at(side*R(22,50),R(-2,2)),k,k,k,R(0,6))}
        if(Math.random()<.04){const k=R(1,2.6);put('crag',...at(side*R(16,36),R(-2,2)),k,k,k,R(0,6))}
        continue}
      if(!clear&&Math.random()<.42*wood){const k=R(.75,1.35);put('pine',...at(side*R(12.4,20),R(-2,2)),k,k*R(.9,1.25),k,R(0,6))}
      if(Math.random()<.55*wood){const k=R(.9,1.8),p=at(side*R(21,44),R(-2,2));p[1]-=.8;put('pine',...p,k,k,k,R(0,6))}
      if(alt<1500&&!clear&&Math.random()<.14){const k=R(.85,1.25);put('leafy',...at(side*R(12.2,15),R(-2,2)),k,k,k,R(0,6))}
      if(!clear&&Math.random()<.2+.4*(1-wood)){const k=R(.8,2.2+1.2*(1-wood)),p=at(side*R(15,40),R(-2,2));p[1]-=k*.5;put('crag',...p,k,k,k,R(0,6))}
    }
    if(s>0&&!lot&&Math.random()<.5)put('patch',...at(R(-9,9),R(-2,2)).map((v,i)=>i===1?v+.015:v),R(1,3),1,R(2,6),R(-.2,.2));
    if((kind==='ice'||kind==='lake'||kind==='flake')&&Math.random()<.9){const p=at(R(-9,9));p[1]+=.05;put('crack',...p,1,1,R(.7,1.6),R(0,6))}
    if(!lot&&homes&&s>90&&s%132===64&&!road&&kind!=='field'&&kind!=='tunnel'&&kind!=='forest'){const side=(s/132|0)%2?1:-1,d=side*R(16.5,19),p=at(d);p[1]=Math.min(p[1],TR.H(s)+TR.wall(s,side*15))-.3;
      put(mt?HOMES[(s/132|0)%3]:['house','aulA','aframe','aulB','aulC'][(s/132|0)%5],...p,1,1,1,-side*1.05);put('pine',...at(side*13.5,5),1,1,1);spawnFan(s-4,side*11.6);spawnFan(s+2,side*11.9)}
    if(!lot&&homes&&s>150&&s%268===180&&!road&&kind!=='forest'&&kind!=='tunnel'){const side=(s/268|0)%2?-1:1,p=at(side*R(19,25));p[1]-=1;put(mt===3?'chaC':'tower',...p,1.25,R(1.2,1.5),1.25,-side*.6)}
  }
}

/* болельщики */
const fans=[];let fanI=0;
for(let i=0;i<10;i++){const m=solid('fan'+(i%5),()=>model('fan',null,i%5),true);m.visible=false;scene.add(m);fans.push({m,base:0})}
function spawnFan(s,u){const f=fans[fanI++%fans.length];f.base=TR.H(s)+TR.wall(s,u);f.m.visible=true;f.m.position.set(TR.C(s)+u,f.base,-s);f.m.rotation.y=u<0?.8:-.8}

/* игровые объекты */
const iceMat=new THREE.MeshLambertMaterial({color:0x8fdcff,transparent:true,opacity:.5,depthWrite:false});
const RADIUS={ratrak:2.7,gond:1.7,skim:1.1,sball:1.2,stone:1.3,chimney:1.15,wash:5.7,gate:6.4,icicle:1.3,fall:1.4,rock:1.4,snowman:1.3,pine:1.2,sheep:1.55,log:2.6,boulder:1.3,hole:1.35};
function add(type,s,u,h=0,extra){
  const g=new THREE.Group(),t=theme(),kind=type==='ice'?'chick':type;
  const m=solid(kind+(['pine','rock','mound','boulder','gate'].includes(kind)?t.name:''),()=>model(kind,t,0),type!=='coin'&&type!=='gem'&&type!=='mound'&&type!=='hole');g.add(m);
  if(type==='ice'){const b=new THREE.Mesh(G.box,iceMat);b.scale.set(1.6,1.9,1.6);b.position.y=.9;g.add(b)}
  const y=TR.H(s)+h,o=Object.assign({type,s,u,y,g,way:forkOpen()?TR.way:''},extra);g.position.set(TR.C(s)+u,y,-s);
  if(type==='ramp'||type==='mound'||type==='hole')g.rotation.x=Math.atan(TR.slope(s));
  if(type==='pine')g.scale.setScalar(.75);
  if(forkAdd[type])forkAdd[type](o,g);
  scene.add(g);items.push(o);return o;
}
/* собранная монета больше не появляется */
const addCoin=(s,u,h=0)=>coinTaken(s)?null:add('coin',s,u,h);
/* препятствия по высоте: ёлки растут не везде */
const OBST=['rock','snowman','pine'], OBST_TOP=['rock','snowman','rock'];
function feature(seg){
  if(seg.type==='cliff'&&!isReplay()){ /* монеты дугой там, где летит санки */
    const lip=seg.s0,u=R(-4,4),y0=TR.H(lip);
    const at=t=>[lip+34*t,y0-2.5*t-BAL.g/2*t*t+1]; /* дуга полёта на средней скорости */
    for(let k=1;k<=3;k++){const[s,y]=at(k*.36);if(y>TR.H(s)+1.2){const o=addCoin(s,u);if(o){o.y=y;o.g.position.y=y}}}
  }
  if(seg.type==='cross')montCross(seg);colPits(seg);
  if(seg.type==='road'){ /* отара переходит дорогу */
    const s=(seg.s0+seg.s1)/2;
    for(let d=-54;d<=54;d+=5.5)put('dash',TR.C(s)+d,TR.H(s)+.06,-s,2.6,1,.32);
    for(const q of[seg.s0+10.5,seg.s1-10.5])for(let d=-54;d<=54;d+=4)put('dash',TR.C(q)+d,TR.H(q)+.06,-q,4,1,.22);
    for(let i=0;i<8;i++)add('sheep',s+R(-6,6),0,0,{base:i*5.6+R(-1,1),spd:2.4,road:seg});
    add('shepherd',seg.s0+9,11.8,0,{deco:true});add('dog',seg.s0+7,10.6,0,{deco:true});
    if(seg.s0%3!==0&&rampOk(seg.s0-4))putRamp(seg.s0-4,R(-4,4))
  }
}
/* монет мало: цепочка только на части участков и не длиннее трёх */
function coinLine(s,u,n=4,gap=2.4,wave=1.2){if(isReplay()||hash(Math.round(s),3,TR.seed)>(hardOn()?.17:.36))return;n=Math.min(n,3);for(let i=0;i<n;i++)addCoin(s+i*gap,u+Math.sin(i)*wave,.9)}
let ramps=[],chickN=0; /* птенцы главы стоят на своих местах: доля пути */
const KID_AT=[.16,.38,.6,.82];
/* трамплины редкие: один на отрезок, и не рядом с алмазами */
const rampOk=s=>!ramps.some(r=>Math.abs(r-s)<RAMP.gap)&&!gemSpots.some(g=>g.i&&!gemTaken(g.i)&&Math.abs(g.s-9-s)<RAMP.gap);
function putRamp(s,u){ramps.push(s);return add('ramp',s,u)}
function rampAt(s,u){if(!rampOk(s)){coinLine(s,u);return}putRamp(s,u);if(!isReplay())for(let i=1;i<3;i++)addCoin(s+i*6,u,2.2)}
/* два алмаза на трассу: на 450 м в узком проходе и перед финишем в воздухе над трамплином. Взятый на этом уровне больше не появляется */
let gemSpots=[];
function findGemSpots(){
  const goal=goalDist()*M,bad=['bridge','kick','cliff','road','lake','tunnel','slide','roofs','gorge','fork','dive','bend','cave','ledge','out','hill','dip','glac','track','vents',...MONT_NO],fits=(s,ahead)=>{for(let q=s-20;q<=s+ahead;q+=4){const g=TR.segAt(q);if(bad.includes(g.type)||(g.type==='land'&&q-g.s0<34))return false}return ahead<30||[s-10,s-4,s+2].every(q=>['slope','village','forest'].includes(TR.segAt(q).type))};
  gemSpots=[[450*M,14],[goal-90,36]].map(([s0,ahead],i)=>{let s=s0;for(let o=0;o<300;o+=4){if(!i&&fits(s0+o,ahead)){s=s0+o;break}if(fits(s0-o,ahead)){s=s0-o;break}}
    return{s,i,u:(mulberry(TR.seed+i*77)()-.5)*8,off:gemTaken(i)}});
  const rl=TR.segs.find(q=>q.type==='rail');if(rl)Object.assign(gemSpots[0],{s:rl.s0+205,roof:railSide(rl)}); /* на Монблане первый алмаз ждёт на крыше поезда */
}
/* змейка перед финишем: сначала закрыта правая сторона, потом левая */
let zigs=[];
const findZigs=()=>{const g=goalDist()*M;zigs=theme().zig?[{s:g-(theme().fork?56:42),u:4.4},{s:g-(theme().fork?22:12),u:-4.4}]:[]};
function placeGem(g){
  g.off=true;if(g.roof){add('gem',g.s,g.roof*(RAIL_U-1.3),3.9,{gi:0});return}
  if(!g.i){const t=altAt(g.s)<3000?'pine':'rock';add(t,g.s,g.u-3);add(t,g.s,g.u+3);add('gem',g.s,g.u,1,{gi:0})}
  else{putRamp(g.s-9,g.u);add('gem',g.s,g.u,3.7,{gi:1})}
}
function populate(upTo){forkEach(upTo,'p',popRun)}
function popRun(upTo){
  for(const z of zigs)if(!z.off&&z.s<upTo&&!forkOpen()){z.off=true;add('gate',z.s,z.u,0,{side:Math.sign(z.u)})}
  for(const g of gemSpots)if(!g.off&&g.s<upTo&&!forkOpen())placeGem(g);
  while(featI<TR.segs.length&&TR.segs[featI].s0<upTo){const g=TR.segs[featI++];feature(g)}
  while(itemS<upTo){
    const s=itemS;itemS+=hardOn()?theme().mt===3?9.4:7:11.5;
    const seg=TR.segAt(s),k=seg.type;
    if(TR.fork&&(s>TR.fork.s0-16&&s<TR.fork.d+52||k==='bend'||k==='dive'&&s-seg.s0>70))continue; /* у развилки и перед поворотом чисто */
    if(TR.slide&&s>TR.slide.s0-32&&s<TR.slide.s0+4)continue; /* перед лавиной тоже: дальше и так непросто */
    if(zigs.length&&s>zigs[0].s-28&&s<goalDist()*M+6)continue; /* у змейки только она сама */
    if(s<50||k==='cliff'||k==='kick'||k==='road'||(k==='land'&&s-seg.s0<34)||TR.segAt(s+9).type==='road'||TR.segAt(s+9).type==='kick')continue;
    if(gemSpots.some(g=>!gemTaken(g.i)&&s>g.s-(k==='bumps'?50:22)&&s<g.s+16))continue; /* у алмаза чисто: только его препятствие */
    if(ramps.some(r=>s-r<16&&s-r>-9))continue; /* после трамплина есть место приземлиться */
    if((k==='hill'||k==='dip'&&s>seg.s0+20)&&theme().mt)continue; /* подъём сам по себе препятствие */
    if((DUO.on||HARD.spot)&&duoClear(s))continue; /* у бустов чисто */
    if(theme().mt===3&&TR.crevs.some(c=>s>c.s0-68&&s<=c.s0-34))continue; /* перед трещиной видно, куда ехать */
    if(MONT_CLEAN.includes(k)||TR.segAt(s+9).type==='cross'||ramClear(s))continue; /* разгон, полёт с трамплина, переезд и место для барана */
    const rnd=mulberry(TR.seed+Math.round(s)*31),r=rnd(),u=(rnd()-.5)*14;
    const D=hardness(),hard=Math.min(1,.55+s/1800)*D,post=n=>add((altAt(s)<3000?OBST:OBST_TOP)[n*3|0],s,u);
    if(chickN<KIDS&&k!=='bridge'&&s>=goalDist()*M*KID_AT[chickN]){const i=chickN++;if(!kidTaken(i)){add('ice',s+5.5,(rnd()-.5)*10,0,{ki:i});continue}}
    edgeItem(s,k);if(extItem(s,k))continue;
    if(theme().mt===2&&elbItem(s,k,seg))continue;
    if(theme().mt===3&&montItem(s,k,seg))continue;
    if(k==='bridge'){coinLine(s,Math.sin(s*.11)*2.6,5,2.2,.3)}
    else if(TR.segAt(s+12).type==='bridge'){coinLine(s,0,3,2.6,.4)} /* перед мостом без препятствий */
    else if(k==='lake'){ /* озеро: проруби, объехать или перепрыгнуть */
      if(r<Math.min(.6,.34*D)){add('hole',s,u*.7);if(S.level>3&&rnd()<.4)add('hole',s+4,-u*.7)}else coinLine(s,Math.sin(s*.08)*5,4,2.4,.4)}
    else if(S.level>1&&(k==='slope'||k==='village'||k==='field'||k==='climb')&&rnd()<.08+.03*Math.min(3,S.level-2)){if(theme().mt)add('boulder',s,0,0,{base:rnd()*6.28})} /* на Шахдаге комья из-за старой опечатки никогда не появлялись, там дорогу не меняем */
    else if(k==='bumps'){ /* кочки: санки подпрыгивают */
      const q=(rnd()-.5)*11;add('mound',s,q);if(rnd()<.55)add('mound',s+5,q>0?q-R(5,7):q+R(5,7));
      if(r<.12){addCoin(s+5,q,2)}else if(r>1-.16*D&&s>90)add('rock',s+8,(rnd()-.5)*12)}
    else if(k==='forest'){ /* лес: брёвна и ёлки прямо на пути */
      if(r<.25*D)add('pine',s,u*.9);else if(r<.39*D)add('log',s,(rnd()-.5)*9);else coinLine(s,u*.7,5,2.1,2.2)}
    else if(k==='village'){
      if(r<.22*hard)add('snowman',s,u);else if(r<.3*D)add('log',s,(rnd()-.5)*9);else coinLine(s,u*.6,4,2.4,.6)}
    else if(k==='field'){ /* поле: змейки монет и трамплины */
      if(r<.3)rampAt(s,u*.7);
      else if(r<.42*hard+.1)add('snowman',s,u);else coinLine(s,Math.sin(s*.07)*5,5,2.2,.5)}
    else if(k==='gorge'){if(r<.24*D)add('rock',s,(rnd()-.5)*10);else if(r<.34*D)add('log',s,(rnd()-.5)*6);else coinLine(s,Math.sin(s*.08)*3.6,4,2.3,.4)}
    else if(k==='scree'){if(r<.3*D)add('stone',s,0,0,{base:rnd()*40,spd:(rnd()<.5?-1:1)*(4.5+rnd()*3)});else if(r<.4*D)add('rock',s,u);else if(r<.55)rampAt(s,u*.6);else coinLine(s,u*.7)}
    else if(k==='roofs'){const p=(s-seg.s0)%ROOF.len;if(p<6||p>13)continue;if(r<.3*D)add('chimney',s,(rnd()-.5)*13);else if(r<.45*D)add('wash',s,(rnd()-.5)*1.8,0,{wear:rnd()*3|0});else coinLine(s,u*.7,3,2.1,.5)}
    else if(forkItem(k,s,r,u,D,rnd,seg));
    else if(k==='slide'){if(s-seg.s0>40&&r<.16*D)post(rnd());else if(r>.8)coinLine(s,u*.7)}
    else if(k==='tunnel'){if(r<.23*D)add('rock',s,u*.8);else coinLine(s,Math.sin(s*.09)*4,5,2.2,.4)}
    else if(r<.24*hard&&k!=='climb')post(rnd());
    else if(r<.3*hard&&k!=='climb')add('log',s,(rnd()-.5)*9);
    else if(r<.44&&(k==='slope'||k==='rollers'))rampAt(s,u*.7);
    else if(r<.68)coinLine(s,u*.8);
    else if(theme().mt&&r>.8&&k!=='climb'&&k!=='hill'&&k!=='dip'&&s>120)add('sball',s,0,0,{side:rnd()<.5?-1:1}); /* снеговик у дороги кидается снежком */
  }
}
function removeItem(i){scene.remove(items[i].g);items.splice(i,1)}

/* ---------- небо, горы вдали, шары, орлы, канатка ---------- */
const far=new THREE.Group();scene.add(far);
const balloons=[[0xd93636,0xffffff],[0x5b46c2,0xffc21a],[0x21b573,0xfff0c0]].map(([a,b],i)=>{const g=makeBalloon(a,b);scene.add(g);return{g,i,s:0,d:0,h:0}});
const eagles=[0,1,2].map(i=>{const g=makeEagle();g.scale.setScalar(1.1);scene.add(g);return{g,i}});
const cable={s:0,g:new THREE.Group(),cabins:[],a:new THREE.Vector3(),b:new THREE.Vector3()};scene.add(cable.g);
function placeCable(s){
  if(window.afCable)s=afCable(s);
  cable.s=s;cable.g.clear();cable.cabins=[];
  const ends=[[-19,s],[19,s+22]].map(([d,q])=>{const base=TR.H(q)+TR.wall(q,d),top=Math.max(TR.H(s),TR.H(s+22))+15,h=Math.max(3,top-base),p=makePylon(h);p.position.set(TR.C(q)+d,base,-q);cable.g.add(p);
    return new THREE.Vector3(TR.C(q)+d,base+h,-q)});
  cable.a.copy(ends[0]);cable.b.copy(ends[1]);
  const line=new THREE.Mesh(G.box,mat(0x333b4d));line.position.copy(cable.a).lerp(cable.b,.5);line.scale.set(.1,.1,cable.a.distanceTo(cable.b));cable.g.add(line);line.lookAt(cable.b);
  for(let i=0;i<2;i++){const c=makeCabin();cable.g.add(c);cable.cabins.push(c)}
}
function placeBalloon(b,s){b.s=s;b.d=(Math.random()<.5?-1:1)*R(16,48);b.h=R(14,30)}
/* горный хребет: освещённый и теневой склоны, снежные шапки с рваным краем */
function ridge(z,lo,hi,rock,snow,haze){
  const pts=[];let x=-660,up=false;
  while(x<660){const nx=x+R(34,86),h=up?R(hi*.62,hi):R(lo*.55,lo*1.15),prev=pts.length?pts[pts.length-1]:[x-40,lo];
    for(let i=1;i<3;i++){const f=i/3;pts.push([lerp(prev[0],x,f),lerp(prev[1],h,f)+R(-7,7)])}
    pts.push([x,h]);x=nx;up=!up}
  const P=[],C=[],base=-420,c=new THREE.Color();
  const cap=p=>p[1]-Math.max(0,p[1]-lo*1.05)*R(.28,.55);
  const caps=pts.map(cap);
  const quad=(a,b,ya,yb,ta,tb,low,high)=>{for(const[px,py,col]of[[a,ya,low],[b,yb,low],[b,tb,high],[a,ya,low],[b,tb,high],[a,ta,high]]){P.push(px,py,z);C.push(col.r,col.g,col.b)}};
  const d=new THREE.Color();
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],lit=b[1]>a[1];
    c.copy(rock).multiplyScalar(lit?1.1:.8);d.copy(haze).lerp(rock,.12);
    quad(a[0],b[0],base,base,lo*.3-30,lo*.3-30,haze,d);
    quad(a[0],b[0],lo*.3-30,lo*.3-30,caps[i],caps[i+1],d,c);
    if(a[1]>caps[i]||b[1]>caps[i+1]){d.copy(snow).multiplyScalar(lit?1.02:.8);quad(a[0],b[0],caps[i],caps[i+1],a[1],b[1],d,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.userData.own=true;m.frustumCulled=false;far.add(m);
}
function skyReset(){
  const t=theme();
  if(scene.background&&scene.background.isTexture)scene.background.dispose();
  const c=document.createElement('canvas');c.width=2;c.height=128;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,t.top);gr.addColorStop(.5,'#'+new THREE.Color(t.sky).getHexString());x.fillStyle=gr;x.fillRect(0,0,2,128);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;scene.background=tx;scene.fog=new THREE.Fog(t.sky,95,265);
  hemi.color.setHex(t.hemi);hemi.groundColor.setHex(t.under);sun.color.setHex(t.sun);
  far.traverse(o=>{if(o.isMesh){o.material.dispose();if(o.userData.own)o.geometry.dispose()}});far.clear();
  const basic=col=>new THREE.MeshBasicMaterial({color:col,fog:false});
  const hz=new THREE.Color(t.sky);
  ridge(-590,26,112,new THREE.Color(t.peak).lerp(hz,.5),new THREE.Color(t.cap).lerp(hz,.3),hz);
  ridge(-500,-8,66,new THREE.Color(t.peak).lerp(hz,.2),new THREE.Color(t.cap).lerp(hz,.1),hz);
  const sn=part(far,'hball',0,120,120,-600,46);sn.material=basic(t.orb);
  for(let i=0;i<14;i++){const cl=new THREE.Group();for(let k=0;k<4;k++){const m=part(cl,'hball',0,k*14-20,R(-3,3),0,R(20,34),R(9,14),8);m.material=basic(new THREE.Color(0xffffff).lerp(hz,.25))}
    cl.position.set(R(-480,480),R(45,190),-590);far.add(cl)}
}
function life(dt,rs,rv){
  for(const b of balloons){if(b.s<rs-10)placeBalloon(b,rs+R(150,330));b.g.position.set(TR.C(b.s)+b.d,TR.H(b.s)+b.h+Math.sin(clock*.6+b.i*2)*1.2,-b.s);b.g.rotation.y=clock*.1+b.i}
  for(const e of eagles){const a=clock*.45+e.i*2.1,s=rs+55+e.i*22,cx=TR.C(s)+[-14,12,3][e.i];
    e.g.position.set(cx+Math.cos(a)*9,TR.H(rs+30)+16+e.i*3+Math.sin(a*2),-s+Math.sin(a)*9);e.g.rotation.y=-a;e.g.rotation.z=.25;
    const w=Math.sin(clock*3+e.i)*.35;e.g.userData.wings.forEach(q=>q.w.rotation.z=q.s*w)}
  if(cable.s<rs-30)placeCable(Math.max(rs+170,cable.s+340));
  cable.cabins.forEach((c,i)=>{let q=(clock*.05+i*.5)%1;c.position.copy(cable.a).lerp(cable.b,i?1-q:q);c.position.y-=2.5;c.rotation.z=Math.sin(clock*2+i)*.05});
  for(const f of fans)if(f.m.visible)f.m.position.y=f.base+Math.abs(Math.sin(clock*6+f.m.position.z))*.6;
  for(const it of items){
    if(it.type==='coin'||it.type==='gem')it.g.rotation.y+=dt*4;
    else if(it.type==='sheep'&&!it.hit){it.u=((it.base+clock*it.spd)%44)-22;it.y=TR.H(it.s)+TR.wall(it.s,it.u);
      it.g.position.set(TR.C(it.s)+it.u,it.y+Math.abs(Math.sin(clock*7+it.base))*.18,-it.s);it.g.rotation.z=Math.sin(clock*7+it.base)*.05}
    else if(it.type==='sheep'){it.t=(it.t||0)+dt;it.g.position.x+=it.fx*dt;it.g.position.y=it.y+Math.max(0,8*it.t-12*it.t*it.t);it.g.rotation.x=Math.min(1.4,it.t*6)*(it.t<.7?1:Math.max(0,1-(it.t-.7)*4))}
    else if(it.type==='dog')it.g.position.y=it.y+Math.abs(Math.sin(clock*9))*.35;
  }
  forkLife(dt,rs);elbLife(dt,rs);montLife(dt,rs);extLife(dt,rs,rv);
  for(const it of items)if(it.type==='stone'&&!it.hit&&!it.ledge){ /* камень скачет поперёк склона со скалы на скалу */
    it.u=((it.base+clock*it.spd)%40+40)%40-20;const j=Math.abs(Math.sin(clock*3.1+it.base));it.y=TR.H(it.s)+Math.max(0,TR.wall(it.s,it.u))+j*(Math.abs(it.u)>9?2:.7);
    it.g.position.set(TR.C(it.s)+it.u,it.y+.9,-it.s);it.g.children[0].rotation.z-=dt*it.spd*.8}
  for(const it of items)if(it.type==='boulder'&&!it.hit){ /* снежный ком катается поперёк трассы */
    it.u=Math.sin(clock*1.2+it.base)*6.5;it.g.position.set(TR.C(it.s)+it.u,TR.H(it.s),-it.s);it.g.children[0].rotation.z=-it.u/1.1}
  mountainTick(dt,rs,rv);if(window.afTick)afTick();
  for(const c of chicksAround){c.m.position.y=Math.abs(Math.sin(clock*4+c.i*1.7))*.3;c.m.rotation.z=Math.sin(clock*8+c.i)*.12}
}

/* ---------- деревня за рогаткой ---------- */
const town=new THREE.Group();scene.add(town);let chicksAround=[];
function buildTown(){
  town.clear();chicksAround=[];
  const deco=(key,type,x,z,k=1,ry=0)=>{const m=solid(key,()=>model(type,theme(),0),true);m.position.set(x,0,z);m.scale.setScalar(k);m.rotation.y=ry;town.add(m);return m};
  deco('xmas','xmas',5.4,11,1.15);deco('snowman'+theme().name,'snowman',-5.2,8,1.1,Math.PI);
  const low=altAt(0)<2000,bare=altAt(0)>3200; /* на вершине за рогаткой скалы, внизу дома */
  if(low&&theme().mt===3)for(const[k,x,z,r]of[['chaA',11,27,0],['chaB',-11.5,31,.3],['chaC',-7,47,0]])deco(k+'T',k,x,z,1.2,Math.PI+r);
  else if(low&&theme().mt===2)for(const[k,x,z,r]of[['balA',11,27,0],['balB',-11.5,31,.3],['balC',-7,47,0]])deco(k+'T',k,x,z,1.2,Math.PI+r);
  else if(low&&theme().mt===1){deco('terAT'+theme().name,'terA',11,27,1.2,Math.PI);deco('terBT'+theme().name,'terB',-11.5,31,1.2,Math.PI+.3);deco('terCT'+theme().name,'terC',-7,46,1.3,Math.PI)}
  else if(low){deco('houseT'+theme().name,'house',11,27,1.2,Math.PI);deco('aframeT'+theme().name,'aframe',-11.5,31,1.3,Math.PI+.3);deco('tower'+theme().name,'tower',-7,48,1.3,Math.PI)}
  for(let i=0;i<14;i++)deco((bare?'crag':'pine')+theme().name,bare?'crag':'pine',(i%2?1:-1)*(12+(i*7%11)),10+i*4.1,(bare?1.3:1)+(i%3)*.25,i);
  for(const b of VILLAGE){const l=bl(b.id);if(!l)continue;const q=new THREE.Group();q.add(solid('t'+b.id,()=>model(b.id),true));
    for(let i=1;i<l;i++){const f=solid('flagTown',()=>{const g=new THREE.Group();part(g,'cyl',0x8a5a33,0,.8,0,.1,1.6,.1);part(g,'box',0xffc21a,.35,1.35,0,.65,.4,.06);return g},false);f.position.set(i*1.1-1.6,0,-2.4);q.add(f)}
    q.position.set(b.at[0],0,b.at[1]);q.scale.setScalar(.75+l*.1);town.add(q)}
  for(let i=0;i<Math.min(9,S.chicks);i++){const m=deco('chick','chick',(i%2?1:-1)*(2.6+(i%3)*.8),4+i*1.3,.75,Math.PI);chicksAround.push({m,i})}
}

/* ---------- новая трасса ---------- */
function buildFinish(){
  if(finish){scene.remove(finish)}finish=new THREE.Group();const s=goalDist()*M,y=TR.H(s);
  for(const q of[-1,1]){part(finish,'cyl',0xd93636,q*10.3,6,0,.6,12,.6);part(finish,'hball',0xffffff,q*10.3,12.3,0,1)
    ;[0xd93636,0xffc21a,0x2f9df0].forEach((c,i)=>part(finish,'hball',c,q*(10.3+(i-1)*.9),13.4+i%2*.8,0,1,1.25,1))}
  for(let i=0;i<20;i++)for(let j=0;j<2;j++)part(finish,'box',(i+j)%2?0x22304c:0xffffff,-9.5+i,10.6+j*.9,0,1,.9,.2);
  finish.position.set(TR.C(s),y,-s);scene.add(finish);
}
/* именные растяжки у первого прыжка: строятся один раз, дальше только переставляются */
const banners=[];
function makeBanner(text,bg,y){
  const c=document.createElement('canvas');c.width=1024;c.height=176;const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,1024,176);x.fillStyle='#ffd23f';x.fillRect(0,0,1024,12);x.fillRect(0,164,1024,12);
  let size=104;do{x.font=`900 ${size--}px sans-serif`}while(x.measureText(text).width>950);
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(text,512,91);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const g=new THREE.Group(),w=12,h=w*176/1024;
  const cloth=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));cloth.position.y=y;g.add(cloth);
  for(const q of[-1,1])part(g,'cyl',0x8a5a33,q*10.3,(y+1.6)/2-2,0,.28,y+5.6,.28);
  part(g,'box',0x6b4a2e,0,y+h/2+.08,0,20.6,.12,.12);
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.42,0,0,0,-.85,0,.42,0,0],3));tri.computeVertexNormals();
  const mats=[0xd93636,0xffc21a,0x2f9df0,0x39b54a,0x8b5cf6].map(col=>new THREE.MeshBasicMaterial({color:col}));
  for(let i=0,px=-9.6;px<=9.6;px+=.96,i++){const m=new THREE.Mesh(tri,mats[i%5]);m.position.set(px,Math.abs(px)<w/2?y-h/2:y+h/2,0);g.add(m)}
  return g;
}
function buildBanners(){
  if(!banners.length){banners.push(makeBanner(L('СДЕЛАЛ ВУГИ','MADE BY VUGI'),'#d93636',8.6),makeBanner(cupBanner()||L('ИГРАЙТЕ НА ЗДОРОВЬЕ!','ENJOY THE GAME!'),cupBanner()?'#7b3fc4':'#2b6fd0',10.6));banners.forEach(b=>scene.add(b))}
  TR.need(160);const kick=TR.segs.find(g=>g.type==='kick');
  [kick.s0-30,kick.s1].forEach((s,i)=>banners[i].position.set(TR.C(s),TR.H(s),-s));
}
function resetTrack(){
  items.forEach(i=>scene.remove(i.g));items=[];
  TR=makeTrack(S.level);if(window.afPrep)afPrep(TR);clearGround();clearPools();skyReset();
  forkReset();elbReset();montReset();TR.need(goalDist()*M+60);colReset();extReset();decS=-92;itemS=50;ramps=[];chickN=0;featI=0;fanI=0;fans.forEach(f=>f.m.visible=false);
  findGemSpots();findZigs();shapeGround(TR,0,true);decorate(240);populate(240);buildFinish();buildBanners();buildTown();placeCable(150);if(window.afBuild)afBuild();weatherPlan();mountainReset();cable.g.visible=!theme().mt;if(window.bzBuild)bzBuild();elbFar();montFar();
  balloons.forEach((b,i)=>placeBalloon(b,60+i*80));
  for(const[d,s]of[[-7.6,9],[7.8,13],[-9,20],[9.4,24]])spawnFan(s,d);
}
