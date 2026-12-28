'use strict';
/* ---------- МОНБЛАН: гребень над пропастью, ледяные башни, ледяное море, красный поезд и тоннель, Шамони с трамплином и озером.
   Здесь же злой баран и опасности по краям дороги: они есть и на Эльбрусе.
   Главы и числа в config.js, участки дороги в terrain.js, модели в montmodels.js ---------- */
const onMont=()=>theme().mt===3;
/* алмазы и показ Миши тут не ставим; а на MONT_CLEAN дорога совсем чистая */
const MONT_NO=['ridge','serac','grot','rail','cross','mtun','inrun','lip','jland','flake','cap','brk','avl'], MONT_CLEAN=['cross','inrun','lip','jland','cap','brk'];
const MONT_HARD=['ctrain','serac','pillar','block','para'];
Object.assign(RADIUS,{para:1.4,serac:6.7,block:1.5,pillar:1.55,ctrain:14.8});
const ME={}, RAIL_U=6.3, railSide=q=>hash(q.s0,3,TR.seed)<.5?-1:1;
const montG=new THREE.Group();scene.add(montG); /* поезд, тоннели, вода: всё, что строится под главу */
const sayHint=(t,ms=2400)=>{const h=$('hint');h.textContent=t;setTimeout(()=>{if(h.textContent===t)h.textContent=''},ms)};
const montAt=(d,s,y=0)=>[TR.C(s)+d,TR.H(s)+TR.wall(s,d)+y,-s];
function montPut(k,d,s,ry=0,y=0,q=1,v=0){const m=solid('mont-'+k+v,()=>model(k,theme(),v),true);m.position.set(...montAt(d,s,y));m.rotation.y=ry;m.scale.setScalar(q);elbScene.add(m);return m}

/* ---------- новая трасса ---------- */
const MONT_ST=[[3842,'ЭГЮИЙ-ДЮ-МИДИ','AIGUILLE DU MIDI'],[1913,'МОНТАНВЕР','MONTENVERS'],[1035,'ШАМОНИ','CHAMONIX']];
function montReset(){
  montG.traverse(o=>{if(o.userData.own)o.geometry.dispose()});montG.clear();lakeW.count=0;hemi.intensity=1.95;sun.intensity=1.65;
  Object.assign(ME,{ser:0,pil:0,car:0,para:120,busy:false,tubes:[],rails:[],tr:null,lake:null,dark:0,seen:{},frog:0,tramp:null});
  trainG.visible=false;ramReset();if(!onMont())return;
  const g=goalDist()*M,t=theme();TR.need(g+60);
  for(const q of TR.segs){if(q.s0>g)break;
    if(q.type==='mtun'||q.type==='grot'){montTube(q);ME.tubes.push(q)}
    if(q.type==='rail'){const side=railSide(q);ME.rails.push({seg:q,side,s:q.s0+80})}
    if(q.type==='flake')ME.lake={s0:q.s0,s1:Math.min(q.s1,g+20),front:q.s0-22,n:0,t:0};
    if(q.type==='jland'){ME.tramp=q;for(const e of[-1,1]){montPut('jtower',e*12.6,q.s0-2,0,-.4);for(const m of[20,40,60,80])elbBoard(m+L(' м',' m'),montAt(e*10.6,q.s0+m*M,1.7),0,2.6,m>50?'#c23a2a':'#2f5fa8')}
      const c=montAt(0,q.s0-2);c[1]+=16.5;elbBoard(L('ШАМОНИ 1924','CHAMONIX 1924'),c,0,17,'#2f5fc0')}}
  const board=(s,d,ry,txt,w,bg,y)=>elbBoard(txt,montAt(d,s,y),ry,w,bg);
  if(t.no===1){montPut('snowpole',-11.2,6);board(6,-11,.35,'4807'+L(' м',' m'),2.6,'#2f5fa8',2.4)}
  for(const[alt,ru,en]of MONT_ST){const s=(t.top0-alt)*M;if(s<6||s>g-30)continue;const d=-LIFT.side*17.6,ry=-Math.sign(d)*1.05;montPut('station',d,s,ry,-.2);board(s-1.2,d-Math.sign(d)*4,ry,L(ru,en)+' · '+alt+L(' м',' m'),7.4,'#c23a2a',3.6)}
  /* ярмарка: прилавки и лягушка-повар просто стоят в стороне */
  if(t.no===5){const v=TR.segs.find(q=>q.type==='village'&&q.s0>g*.5&&q.s1<g);if(v){const s=v.s0+44;for(let i=0;i<6;i++){const e=i%2?1:-1;montPut('stall',e*12.7,s-22+i*8,-e*1.2,-.1,1,i)}
    montPut('frog',11.6,s+27,-1.05,.1,1.25);board(s+30.5,12.6,-1.05,L('ГОРЯЧИЙ ШОКОЛАД','CHOCOLAT CHAUD'),4.6,'#6b3a1f',4.4);ME.frog=s+27}}
}
/* что растёт у дороги на участках Монблана. true — больше тут ничего не ставить */
function montDeco(s,kind,at){
  const seg=TR.segAt(Math.max(0,s));
  if(kind==='rail'){const q=ME.rails.find(r=>r.seg===seg);if(q&&s<seg.s1-4){const u=railU(q,s),p=at(u),u2=railU(q,s+4);put('ties',p[0],p[1],p[2],1,1,1,-Math.atan((TR.C(s+4)+u2-TR.C(s)-u)/4),Math.atan(TR.slope(s)))}return false}
  if(kind==='cross'&&seg.s1-s<22&&seg.s1-s>=18){const m=(seg.s0+seg.s1)/2;for(let d=-58;d<=58;d+=4){const p=at(d,m-s);put('ties',p[0],p[1]+.02,p[2],1,1,1,Math.PI/2)}return false}
  if(kind==='serac'){for(const e of[-1,1]){if(Math.random()<.62){const k=R(.7,1.5);put('serT',...at(e*R(13.5,17),R(-2,2)),k,k*R(.8,1.25),k,R(0,6))}if(Math.random()<.5){const k=R(1.1,2.2),p=at(e*R(20,34),R(-2,2));p[1]-=1;put('serT',...p,k,k,k,R(0,6))}}return true}
  if(kind==='ridge'||kind==='cap'||kind==='brk')return true;
  if(kind==='mtun'){if(s%8<4&&s>seg.s0+2)put('dash',TR.C(s),TR.H(s)+.07,-s,.3,1,3.4,-Math.atan(TR.dC(s)),Math.atan(TR.slope(s)));return true}
  if(kind==='grot'){if(Math.random()<.8){const p=at(R(-9,9));p[1]+=.05;put('crack',...p,1,1,R(.7,1.6),R(0,6))}return true}
  return false}

/* ---------- тоннель под горой и ледяная пещера: труба вокруг дороги и скала с дырой на каждом конце ---------- */
const tubeMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function montTube(q){
  const road=q.type==='mtun',P=[],C=[],N=14,c=new THREE.Color(),ice=[0x2f86c4,0x5fc0ee,0x9fe0fa,0x3f9ad8].map(x=>new THREE.Color(x)),W=[0x6d7480,0x585e6a,0x4a4f5b].map(x=>new THREE.Color(x)),lamp=new THREE.Color(0xfff0b8),yel=new THREE.Color(0xd9a520);
  const ring=s=>{const x=TR.C(s),y=TR.H(s),o=[];for(let i=0;i<=N;i++){const a=-.1+i/N*(Math.PI+.2),k=road?1:.93+hash(Math.round(s/4),i,TR.seed)*.16;o.push([x+Math.cos(a)*12.7*k,y+Math.sin(a)*12.2*k,-s])}return o};
  let a=ring(q.s0-1);
  for(let s=q.s0+4,n=0;s<=q.s1+3;s+=4,n++){const b=ring(Math.min(s,q.s1+1)),off=road&&s>q.s0+66&&s<q.s0+150;
    for(let i=0;i<N;i++){const h=hash(n,i,7);if(road){const top=i===6||i===7;c.copy(top&&n%3===0?(off?W[2]:lamp):i<2||i>N-3?W[0]:i===3||i===N-4?yel:W[1+(i+n)%2]);if(!(top&&n%3===0&&!off))c.multiplyScalar(.82+h*.2)}
      else{c.copy(ice[(h*4)|0]).multiplyScalar(.8+h*.3)}
      if(off)c.multiplyScalar(.42);
      for(const p of[a[i],b[i],a[i+1],b[i],b[i+1],a[i+1]]){P.push(...p);C.push(c.r,c.g,c.b)}}a=b}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(geo,tubeMat);m.userData.own=true;m.frustumCulled=false;montG.add(m);
  /* скала с проездом */
  const face=(rx,ry,out,col,z)=>{const sh=new THREE.Shape();out.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));sh.closePath();const h=new THREE.Path();h.moveTo(rx,-3);for(let i=0;i<=16;i++){const a=i/16*Math.PI;h.lineTo(Math.cos(a)*rx,Math.sin(a)*ry)}h.lineTo(-rx,-3);h.closePath();sh.holes.push(h);const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),mat(col).clone());f.material.side=THREE.DoubleSide;f.userData.own=true;f.position.z=z;return f};
  for(const[s,e]of[[q.s0-1,1],[q.s1+1,-1]]){const g=new THREE.Group();g.position.set(TR.C(s),TR.H(s),-s);g.rotation.y=-Math.atan(TR.dC(s));
    const rock=road?theme().rock:0x7fc4e8;g.add(face(12.2,11.8,[[-62,-20],[-58,9],[-44,17],[-33,15],[-22,24],[-9,22],[2,28],[15,23],[27,26],[38,16],[50,19],[62,8],[62,-20]],rock,0),
      face(13.6,13.4,[[-60,-3.2],[-57,10.5],[-44,19],[-33,17],[-22,26.5],[-9,24.5],[2,31],[15,25.5],[27,28.5],[38,18],[50,21],[61,9],[61,-3.2]].map(([x,y])=>[x,y>0?y:y]),0xffffff,-e*.4));
    if(road)g.add(face(12.2,11.8,[[-13.6,-3.1],[-13.6,1],[-12.4,7],[-8,11.8],[0,13.6],[8,11.8],[12.4,7],[13.6,1],[13.6,-3.1]],0xb9b3ab,e*.4));montG.add(g)}
  if(road){const p=[TR.C(q.s0-2),TR.H(q.s0-2)+16,-(q.s0-2.2)];elbBoard('TUNNEL DU MONT-BLANC',p,-Math.atan(TR.dC(q.s0)),13,'#1f4f8f');p[1]-=1.9;p[2]+=.1;elbBoard(L('ЗАКРЫТО НА ЗИМУ','FERMÉ · CLOSED'),p,-Math.atan(TR.dC(q.s0)),7.5,'#c23a2a')}
}

/* ---------- расстановка. true — место занято Монбланом ---------- */
function montItem(s,k,seg){
  const H=hardOn(),rnd=mulberry(TR.seed+Math.round(s)*37+5),r=rnd(),t=theme(),q=s-seg.s0;
  if(crevItem(s))return true;
  if(k==='ridge'){if(q<18||seg.s1-s<8)return true;if(r<(H?.4:.27))add('rock',s,(rnd()-.5)*9.4);else coinLine(s,(rnd()-.5)*5,3,2.3,.3);return true}
  if(k==='serac'){if(q>4&&s-ME.ser>(H?41:46)&&seg.s1-s>6){ME.ser=s;add('serac',s+6,0,0,{side:rnd()<.5?-1:1,deco:true});return true}
    if(s-ME.ser<17)return true;if(r<(H?.28:.24))add('block',s,(rnd()-.5)*13);else if(r<.42)add('icicle',s,(rnd()-.5)*12,0,{aim:rnd()<.5,q:.6+rnd()*.4});else coinLine(s,(rnd()-.5)*8);return true}
  if(k==='grot'){if(q>8&&s-ME.pil>(H?25:34)&&seg.s1-s>10){ME.pil=s;const c=(rnd()-.5)*7.6;add('pillar',s,c-4.7);add('pillar',s,c+4.7);if(!isReplay())addCoin(s,c,1);return true}
    if(s-ME.pil>9&&r<(H?.5:.32))add('icicle',s,(rnd()-.5)*12,0,{aim:rnd()<.5,q:rnd()*.8});return true}
  /* старый тоннель закрыт на зиму: лёд, сосульки, обвал. Машин нет */
  if(k==='mtun'){if(q<14||seg.s1-s<14)return true;
    if(s-ME.car>(H?20:28)){ME.car=s;const lane=[-5.6,0,5.6][r*3|0],x=rnd();if(x<.34){add('slick',s,lane);add('slick',s+7,lane+(lane>0?-5:5))}else if(x<.68){const c=(rnd()-.5)*8;for(const e of[-1,1])add('rock',s,clamp(c+e*4.6,-9,9));add('fall',s+16,c,0,{aim:true,tun:true})}else{add('icicle',s,(rnd()-.5)*11,0,{aim:true,q:rnd()*.7});add('icicle',s+5,(rnd()-.5)*12,0,{q:rnd()*.6})}}
    else if(r>.8)coinLine(s,(rnd()-.5)*8);return true}
  if(k==='rail'){const w=ME.rails.find(o=>o.seg===seg),side=w?w.side:1;
    if(q>=26&&w&&!w.ramp){w.ramp=true;ramps.push(seg.s0+46);add('ramp',seg.s0+46,side*2.2);if(!isReplay())for(let i=0;i<4;i++)addCoin(seg.s0+105+i*58,side*RAIL_U+(i%2?1.3:-1.3),3.7);
      for(const o of H?[128,176,240,290,340]:[140,235,325])if(seg.s0+o<goalDist()*M-14)add('beam',seg.s0+o,side*RAIL_U,0,{deco:true,side,e:hash(o,seg.s0|0,TR.seed)<.5?-1:1});return true}
    if(q>8&&(q<26||q>66)&&r<(H?.4:.24))add('rock',s,-side*(1+rnd()*7));else if(r>.7)coinLine(s,-side*(2+rnd()*4));return true}
  if(k==='avl'){if(r<(H?.3:.18)&&q>30)add(r<.09?'drift':'rock',s,(rnd()-.5)*13);else if(r>.75)coinLine(s,(rnd()-.5)*9);return true}
  if(k==='flake'){if(q>26&&r<(H?.34:.2))add('hole',s,(rnd()-.5)*14);else if(r>.7)coinLine(s,(rnd()-.5)*9);return true}
  if(t.para&&s>ME.para&&s<goalDist()*M-80&&ELB_FLAT.includes(k)&&ELB_FLAT.includes(TR.segAt(s+14).type)&&r<.4){ME.para=s+(H?190:270);add('para',s,(rnd()-.5)*9,0,{side:rnd()<.5?-1:1});return true}
  return false}
function montCross(seg){const o=add('ctrain',(seg.s0+seg.s1)/2,-90,0,{dir:hash(seg.s0,8,TR.seed)<.5?-1:1});o.tall=3.4}
Object.assign(forkAdd,{
  serac(o,g){o.base=o.side*11.4;o.u=o.base;g.position.x=TR.C(o.s)+o.base;g.position.y=TR.H(o.s)-.2;o.tall=2.7},
  pillar(o,g){o.tall=9},
  beam(o,g){g.clear();const v=(o.side>0?1:0)+(o.e>0?2:0);g.add(solid('beam'+v,()=>model('beam',theme(),v),true));g.rotation.y=-Math.atan(TR.dC(o.s))},
  slick(o,g){g.rotation.x=Math.atan(TR.slope(o.s))},drift(o,g){g.rotation.x=Math.atan(TR.slope(o.s))},
  para(o,g){const c=solid('canopy',()=>model('canopy',null,0),true);c.position.y=7;g.add(c);o.can=c;const l=new THREE.Group();for(const x of[-2.6,-.9,.9,2.6]){const w=part(l,'box',0xf4f6fa,x*.5,4.3,0,.05,5,.05,0,0,-x*.17)}g.add(l);o.lines=l;o.tall=2.5;g.visible=false}
});

/* ---------- опасности по краям: чтобы всю гору нельзя было проехать вдоль бортика ---------- */
const EDGE_NO=['bridge','gorge','ridge','mtun','grot','hill','dip','flake','roofs','rail','cliff','kick','road','glac','serac','avl',...MONT_CLEAN];
function edgeItem(s,k){
  if(theme().mt<2||EDGE_NO.includes(k)||EDGE_NO.includes(TR.segAt(s+8).type)||TR.crevs.some(c=>s>c.s0-40&&s<c.s1+16)||s<90||s>goalDist()*M-20)return;
  const b=hash(Math.floor(s/125),9,TR.seed);for(const side of b<.44?[-1]:b<.88?[1]:[-1,1]){const h=hash(Math.round(s),side+3,TR.seed+4);if(h>(hardOn()?.24:.34))continue;
    const q=hash(Math.round(s),side+7,TR.seed+5);add(q<.42?'drift':q<.72||altAt(s)>3000?'rock':'pine',s+4,side*(8+q*.8),0,{edge:true})}}

/* ---------- живое на трассе ---------- */
const railU=(q,s)=>q.side*(RAIL_U+11*smooth((s-(q.seg.s1-70))/62)+9*(1-smooth((s-q.seg.s0)/34)));
const TRL=14.4; /* половина длины поезда */
function montLife(dt,rs){
  if(theme().mt>=2)ramTick(dt,rs);if(!onMont())return;
  const go=st==='run'&&run,u=run;
  for(const it of items){const d=it.s-rs;
    if(it.type==='serac'&&!it.hit){
      if(it.go===undefined){if(go&&!u.won&&d>0&&d<u.v*1.55+9){it.go=0;tone(240,.5,'sawtooth',.05,90);shh('bandpass',2400,700,.5,.2);if(d<70)shakeT=Math.max(shakeT,.1)}else{it.g.rotation.z=0;continue}}
      if(it.go<1){it.go=Math.min(1,it.go+dt/.85);const q=it.go*it.go;it.g.rotation.z=it.side*Math.PI/2*.985*q;if(dt>0&&Math.random()<.5)emit(it.g.position.x,it.y+1,-it.s,R(-2,2),R(1,4),R(-2,2),R(.3,.7),R(.4,.8),0xe6faff,6,1,.8);
        if(it.go>=1){it.deco=false;it.u=it.side*4.6;it.g.position.y+=1.1;const x=TR.C(it.s);for(let i=0;i<7;i++)powder(x+it.side*(11-i*2),it.y+.4,-it.s,6,4,5,0,1.2);sfx.smash();sfx.stone();shakeT=Math.max(shakeT,.3);if(navigator.vibrate&&Math.abs(d)<60)navigator.vibrate(60)}}}
    else if(it.type==='ctrain'){
      if(!go&&!it.on){it.g.visible=false;continue}
      if(!it.on&&go&&d<200){it.on=true;it.u=it.dir*13.5-it.dir*15*(Math.max(0,d)/Math.max(20,u.v));for(let i=0;i<8;i++)tone(i%2?784:659,.16,'square',.045,0,i*.2);sayHint(L('🚂 Поезд! Проскочи за хвостом','🚂 Train! Slip behind its tail'))}
      if(it.on)it.u+=it.dir*15*dt;it.g.visible=!!it.on&&Math.abs(it.u)<70;it.y=TR.H(it.s);it.g.position.set(TR.C(it.s)+it.u,it.y+.1,-it.s);it.g.rotation.y=it.dir>0?0:Math.PI;
      if(it.on&&dt>0&&Math.abs(it.u)<50&&Math.random()<.5)emit(it.g.position.x-it.dir*13,it.y+.4,-it.s,-it.dir*R(2,6),R(1,3),R(-2,2),R(.3,.7),R(.4,.8),0xffffff,4,1,.6)}
    else if(it.type==='para'){const q=clamp((d-46)/100,0,1);it.g.visible=d<150&&!!run;if(!it.g.visible||it.hit)continue;
      it.y=TR.H(it.s);it.g.position.set(TR.C(it.s)+it.u+it.side*18*q,it.y+27*q*q,-it.s-12*q);it.g.rotation.z=q>0?Math.sin(clock*2.2)*.09-it.side*q*.2:0;const f=q>0?0:1;it.fold=lerp(it.fold||0,f,damp(4,dt));it.lines.visible=it.fold<.5;it.can.position.set(it.side*3.2*it.fold,lerp(7,.7,it.fold),-2.2*it.fold);it.can.scale.set(1,lerp(1,.32,it.fold),lerp(1,1.3,it.fold));
      if(go&&q>0&&q<.85&&!it.said){it.said=true;say(L('🪂 «Доро-о-огу!»','🪂 “Mind your heads!”'));shh('bandpass',500,1300,1,.12)}
      if(f&&!it.land&&go){it.land=true;powder(it.g.position.x,it.y,-it.s,12,5,4,0,1);if(d>12)say(L('🪂 «Пардон, месье!»','🪂 “Pardon, monsieur!”'))}}
  }
  /* поезд рядом с дорогой */
  let q=null;for(const o of ME.rails)if(rs>o.seg.s0-190&&rs<o.seg.s1+20)q=o;
  if(q!==ME.tr){ME.tr=q;trainG.visible=!!q;if(q)ME.busy=false}
  if(q){const s0=q.seg.s0;if(q.rode&&!(u&&u.train))q.s+=(paused?0:38)*dt;else if(!(u&&u.train)){const rel=ME.busy&&rs>s0+50?lerp(5,120,smooth((rs-s0-50)/90)):rs<s0+36?lerp(96,4,smooth((rs-(s0-44))/80)):lerp(4,130,smooth((rs-(s0+150))/60));q.s=Math.max(s0+18,rs+rel)}
    if(go&&!ME.seen['t'+s0]&&rs>s0-60){ME.seen['t'+s0]=1;for(const w of[0,.45])for(const f of[523,659])tone(f,.36,'square',.045,f*.99,w);sayHint(L('🚂 Поезд! С трамплина прыгай на крышу','🚂 A train! Take the ramp and land on the roof'),3000)}
    trainG.children.forEach((c,i)=>{const s=q.s+9.6-i*9.6,x=railU(q,s);c.visible=s<q.seg.s1-6&&s>s0+2;c.position.set(TR.C(s)+x,TR.H(s)+TR.wall(s,x)+.12,-s);c.rotation.set(Math.atan(TR.slope(s)),-Math.atan(TR.dC(s)+(railU(q,s+2)-railU(q,s-2))/4),0,'YXZ')});
    if(dt>0&&go&&Math.abs(q.s-rs)<90&&q.s<q.seg.s1-20&&Math.random()<.6){const s=q.s-14,x=railU(q,s);emit(TR.C(s)+x+R(-1,1),TR.H(s)+.4,-s,R(-3,3),R(1,3),R(0,3),R(.3,.7),R(.4,.7),0xffffff,5,1,.6)}}
  /* свет в тоннеле гаснет посередине */
  const tb=ME.tubes.find(o=>rs>o.s0-6&&rs<o.s1),road=tb&&tb.type==='mtun',off=road&&rs>tb.s0+56&&rs<tb.s0+140;ME.dark=lerp(ME.dark,st!=='menu'&&st!=='aim'&&tb?(off?1:road?.5:.22):0,damp(off?7:4,dt||.016));
  const k=ME.dark;if(k>.004||ME.lit){ME.lit=k>.004;hemi.intensity=lerp(1.95,.7,k);sun.intensity=lerp(1.65,.05,Math.min(1,k*1.8));tubeMat.color.setScalar(lerp(1,.62,clamp(k*2-1,0,1)));if(scene.fog)scene.fog.color.set(theme().sky).lerp(DARKC,road?k*.75:0)}
  if(go&&off&&!ME.seen.off){ME.seen.off=1;tone(90,.5,'square',.08,40);say(L('Кто выключил свет?! 😳','Who turned off the lights?! 😳'))}
  if(go&&ME.frog&&!ME.seen.frog&&rs>ME.frog-50){ME.seen.frog=1;say(L('🐸 «Бонжур! Ква!»','🐸 “Bonjour! Ribbit!”'));tone(190,.12,'sawtooth',.07,240);tone(170,.16,'sawtooth',.07,230,.2)}
  if(go&&ME.tramp&&!ME.seen.tr&&rs>ME.tramp.s0-104){ME.seen.tr=1;sayHint(L('🏅 Большой трамплин! Разгоняйся!','🏅 The big ski jump! Gather speed!'),2600)}
  if(go&&!u.won&&dt>0&&TR.kind(Math.max(0,rs))==='ridge'){if(!ME.seen['r'+TR.segAt(rs).s0]){ME.seen['r'+TR.segAt(rs).s0]=1;sayHint(L('🌬️ Гребень! Ветер сносит, держись середины','🌬️ The ridge! The wind pushes, stay in the middle'))}}
  lakeStep(dt,rs);
}
/* в тоннеле и пещере камера опускается под свод */
function montCam(){if(st==='menu'||!ME.tubes||!ME.tubes.length||!run||run.dead>0&&run.void)return;const s=-camPos.z,q=ME.tubes.find(o=>s>o.s0-46&&s<o.s1+30);if(!q)return;
  const k=smooth((s-q.s0+46)/40)*smooth((q.s1+30-s)/26),h=TR.H(Math.max(0,s)),top=lerp(h+30,h+7.9,k);if(camPos.y>top){const d=camPos.y-top;camPos.y=top;camLook.y-=Math.min(d*.12,.5)}
  const x=TR.C(Math.max(0,s)),m=lerp(40,6.5,k);camPos.x=clamp(camPos.x,x-m,x+m)}
const DARKC=new THREE.Color(0x191c28);
const trainG=new THREE.Group();scene.add(trainG);trainG.visible=false;for(let i=0;i<3;i++)trainG.add(solid('mt-train'+(i?1:0),()=>model(i?'wagon':'loco',null,0),true));trainG.children[0].geometry=geo('mt-loco',()=>{const g=new THREE.Group();g.add(model('loco',null,0));return g});

/* ---------- озеро: лёд позади ломается ---------- */
const lakeW=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),150);lakeW.frustumCulled=false;lakeW.count=0;scene.add(lakeW);
{const c=new THREE.Color();for(let i=0;i<150;i++)lakeW.setColorAt(i,c.setHex(i%3?0xf2fbff:0x1c6494))}
function lakePlate(s){const a=ME.lake;if(a.n*3+2>=150)return;const at=(j,x,y,z,sx,sy,sz,ry)=>{dummy.position.set(x,y,z);dummy.rotation.set(Math.atan(TR.slope(s)),ry,0,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();lakeW.setMatrixAt(a.n*3+j,dummy.matrix)};
  const x=TR.C(s),y=TR.H(s),r=hash(s|0,2,TR.seed),q=hash(s|0,3,TR.seed);at(0,x,y+.09,-s,20.4,.06,5.2,0);at(1,x+r*17-8.5,y+.16,-s,2+q*2.4,.24,2+r*1.6,r*6);at(2,x+q*17-8.5,y+.16,-s+1,1.4+r*2,.22,1.4+q*1.6,q*6);a.n++;lakeW.count=a.n*3;lakeW.instanceMatrix.needsUpdate=true}
function lakeStep(dt,rs){
  const a=ME.lake;if(!a||st!=='run'||!run||dt<=0)return;const u=run;if(rs<a.s0+6||a.off)return;
  if(!a.on){a.on=true;a.front=a.s0-16;sayHint(L('🧊 Лёд трещит! Не тормози!','🧊 The ice is cracking! Do not slow down!'),2600);sfx.alarm()}
  if(u.won||rs>a.s1+4){a.off=true;return}
  if(u.wait>0||u.butt>0||u.dead>0){a.front=Math.min(a.front,rs-34);return}
  a.t+=dt;const old=a.front;a.front=Math.max(a.front+(12.5+(hardOn()?2:0)+a.t*.9)*dt,rs-52);
  for(let s=Math.ceil(Math.max(a.s0,old)/4)*4;s<Math.min(a.front,a.s1);s+=4)if(s>(a.last||0)){a.last=s;lakePlate(s);const x=TR.C(s);burst(x+R(-7,7),TR.H(s)+.4,-s,[0xffffff,0x8fdcff,0x2f86c4],9,0,.7);if((a.cr=(a.cr||0)+1)%2){tone(1500+R(0,900),.05,'square',.03,500);shh('bandpass',2600,900,.16,.2)}}
  const gap=rs-a.front;shakeT=Math.max(shakeT,clamp(.16-gap*.004,0,.16));
  if(gap<1.2&&!u.air&&u.safe<=0){u.sunk=true;u.v*=.25;sfx.splash();burst(TR.C(u.s)+u.u,u.y+.6,-u.s,[0x5fb8e8,0xffffff],46,2,1);a.front=rs-40;if(u.shield>0&&!DUO.on){u.shield=0;u.safe=SHIELD_TIME;u.v=16;livesUI();sfx.shield();say(L('🛡️ Щит спас!','🛡️ The shield saved you!'));u.sunk=false}else{loseLife(u);say(L('Бултых! 🥶','Splash! 🥶'));if(u.dead<=0)u.sunk=false}}
}

/* ---------- герой на Монблане. true — кадр уже решён ---------- */
const montRoof=u=>u.train?2.85:u.over?2.85:crustUp(u.s);
function montRun(u,dt){
  if(theme().mt<2)return false;
  for(const it of items){if(it.hit||Math.abs(it.s-u.s)>1.9)continue;
    if(it.type==='drift'&&Math.abs(it.u-u.u)<1.9&&u.y-it.y<1.5){it.hit=true;it.g.visible=false;u.v*=.68;powder(TR.C(u.s)+u.u,u.y,-u.s,26,7,5,u.v*.6,1.2);sfx.crunch();shakeT=Math.max(shakeT,.15);say(L('Сугроб! ❄️','Snowdrift! ❄️'))}
    else if(it.type==='slick'&&Math.abs(it.u-u.u)<2.4&&!u.air){it.hit=true;u.skid=.7;u.vx+=(u.u>it.u?1:-1)*16;sfx.shield();say(L('Скользко! 🧊','Slippery! 🧊'))}}
  if(!onMont())return false;if(colRun(u,dt))return true;
  const seg=TR.segAt(Math.max(0,u.s));
  /* гребень: съехал с края — пропасть */
  if(seg.type==='ridge'&&!u.air&&u.dead<=0&&!u.won&&Math.abs(u.u)>7.5&&u.s>seg.s0+16&&u.s<seg.s1-14){voidStart(u);voidV.x=Math.sign(u.u)*9;return true}
  /* поезд: на крышу попадают только с прыжка, сбоку он просто отталкивает */
  const q=ME.tr;u.over=false;
  if(u.train){const ut=railU(q,u.s);u.train+=dt;u.v=Math.max(u.v,37);u.turbo=0;u.u=clamp(u.u,ut-1.6,ut+1.6);q.rode=true;const bm=items.find(t=>t.type==='beam'&&!t.hit&&Math.abs(t.s-u.s)<1.1);
    if(bm){bm.hit=true;if((u.u-ut)*bm.e>-.25){say(L('Бум! Балка! 🪵','Bonk! A beam! 🪵'));buttStart(u,-q.side);u.y+=.5;return false}else{sfx.gem();say(L('Увернулся! 😎','Dodged! 😎'))}}q.s=u.s+(u.toff=lerp(u.toff,0,damp(1.5,dt)));
    if(u.s>q.seg.s1-74||u.won){u.train=0;u.over=false;takeoff(u,TR.slope(u.s)*u.v+6.5);u.y+=.2;targetU=q.side*1.5;u.safe=Math.max(u.safe,.8);sfx.jump();say(L('Конечная! Слезаем! 🚂','Last stop! Everybody off! 🚂'))}return false}
  if(q&&u.dead<=0&&!u.won&&!(u.butt>0)&&u.s>q.seg.s0+20&&u.s<q.seg.s1-76&&Math.abs(u.s-q.s)<TRL){const ut=railU(q,u.s),du=Math.abs(u.u-ut),h=u.y-TR.H(u.s);
    if(u.air&&u.s-q.seg.s0>44&&u.s-q.seg.s0<62&&u.hopT!==q){u.hopT=q;u.vy+=2.6} /* с трамплина у поезда подбрасывает выше */
    if(du<3.4&&u.air&&h>2.1&&!ME.busy)u.over=true;
    else if(du<3.4&&!u.air&&h>2.1&&!ME.busy){u.over=true;u.train=.001;u.toff=q.s-u.s;fanfare();say(L('На крыше! 🚂🤘','On the roof! 🚂🤘'));if(DUO.on)duoSend('y',DUO.i);sayHint(L('Балка справа? Держись левее, и наоборот','A beam on the right? Keep left, and vice versa'),2600)}
    else if(du<2.95&&h<2.3){u.u=ut-q.side*3;u.vx=Math.min(0,u.vx*q.side)*q.side;targetU=q.side>0?Math.min(targetU,u.u):Math.max(targetU,u.u);if(!u.ding){u.ding=true;u.v*=.9;sfx.stone();say(L('Дзинь! 🔔','Ding! 🔔'))}}}
  return false}

/* ---------- отлетел в сугроб: баран боднул или Бруно откапывается. Жизнь не отнимает, время уходит ---------- */
function buttStart(u,dir){u.butt=.001;u.bvy=9.5;u.bdig=0;u.bv=15;u.bx=dir;u.turbo=0;u.train=0;u.over=false;u.air=false;u.roll=0;u.flip=u.spin=u.tumble=0;u.combo=0;u.crash=1;sfx.smash();sfx.voice();shakeT=.45;if(navigator.vibrate)navigator.vibrate([90,40,120])}
function digStart(u){u.butt=.001;u.bvy=0;u.bdig=1.35;u.y=TR.H(u.s);u.turbo=0;u.train=0;u.air=false;u.flip=u.spin=0;u.dead=0;u.crash=0;powder(TR.C(u.s)+u.u,u.y,-u.s,40,7,7,0,1.5);sfx.fall();say(L('🐶 Бруно, копай!','🐶 Dig, Bruno!'))}
function buttStep(u,dt){
  u.butt+=dt;u.t+=dt;const fly=!u.bdig;
  if(fly){u.bvy-=22*dt;u.s+=u.bv*dt;u.u=clamp(u.u+u.bx*7*dt,-7,7);u.y+=u.bvy*dt;tilt.rotation.x-=dt*9;const h=TR.H(u.s)+TR.bank(u.s)*u.u;if(u.y<=h&&u.bvy<0){u.y=h;u.bdig=.95;powder(TR.C(u.s)+u.u,u.y,-u.s,46,8,8,3,1.6);sfx.land();sfx.crunch();shakeT=.3}}
  else{u.bdig-=dt;u.y=TR.H(u.s)-.55;tilt.rotation.x=Math.atan(TR.slope(u.s))-1.15+Math.sin(clock*26)*.12;if(Math.random()<.6)powder(TR.C(u.s)+u.u,u.y+.6,-u.s,3,4,5,0,.8)}
  rider.position.set(TR.C(u.s)+u.u,u.y,-u.s);rider.rotation.set(0,-Math.atan(TR.dC(u.s)),0);spin.rotation.set(0,0,0);tBreak=true;u.v=0;
  populate(u.s+230);decorate(u.s+250);altUI(Math.max(0,Math.floor(u.s/M)));progressUI();
  if(!fly&&u.bdig<=0){u.butt=0;u.bdig=0;u.y=TR.H(u.s);u.v=15;u.vx=0;u.vy=0;u.safe=1.7;u.on=null;u.crash=0;targetU=clamp(u.u,-6,6);takeoff(u,TR.slope(u.s)*u.v+5);sfx.launch();say(S.hero==='bruno'&&u.dug&&!u.dugSaid?(u.dugSaid=1,L('🐶 Откопался! Едем!','🐶 Dug out! Let us go!')):L('Фух… едем дальше! 🥴','Phew… carry on! 🥴'))}
}

/* ---------- злой баран: идёт в отаре с пастухом, ниже 2000 м ---------- */
const RAM={list:[],a:null};
const RAM_OK=['slope','village','field','forest','track','rollers','flat','steep','vents','scree','climb','bumps','land'];
const RAM_BAD=['hill','dip','kick','cliff','rail','mtun','bridge','gorge','flake',...MONT_CLEAN];
const ramG=new THREE.Group(),ramHead=new THREE.Group();scene.add(ramG);ramG.visible=false;ramG.add(solid('ramm',()=>model('ramm',null,0),true));ramHead.add(solid('ramhead',()=>model('ramhead',null,0),true));ramHead.position.set(0,1.5,1);ramG.add(ramHead);ramG.scale.setScalar(1.45);
function ramReset(){
  RAM.list=[];RAM.a=null;ramG.visible=false;if(theme().mt<2||theme().no<4)return;const g=goalDist()*M,E0=ELB.erupt?ELB.erupt[0]:g,ok=s=>{if(altAt(s)>2050||s>Math.min(g-210,E0-190))return false;for(let q=s-56;q<s+84;q+=5){const k=TR.segAt(q).type;if(q<s+24?!RAM_OK.includes(k)||k==='land'&&q<TR.segAt(q).s0+36:RAM_BAD.includes(k))return false}return true};
  TR.need(g);const L_=RAM.list,far_=s=>L_.every(q=>Math.abs(q.s-s)>230);
  for(const q of TR.segs)if(q.type==='road'&&altAt(q.s0)<2050&&q.s0<Math.min(g-150,E0-150)&&far_(q.s0+20))L_.push({s:q.s0+20,road:true}); /* где дорога, отара уже есть */
  for(const at of hardOn()?[.12,.32,.5,.66]:[.16,.42,.62])for(let o=0;o<340&&L_.length<(hardOn()?4:3);o+=6){const s=Math.round(g*at+o);if(far_(s)&&ok(s)){L_.push({s});break}}
}
const ramClear=s=>RAM.list.some(q=>s>q.s-26&&s<q.s+20);
function ramSnort(){shh('bandpass',500,220,.28,.3);shh('bandpass',480,200,.3,.26,.34);tone(120,.3,'sawtooth',.1,70,.1)}
function ramTick(dt,rs){
  let a=RAM.a;
  if(!a){const q=RAM.list.find(o=>!o.off&&o.s-rs<215&&o.s-rs>-10);if(!q)return;q.off=true;a=RAM.a={st:'graze',s:q.s,u:0,ph:hash(q.s|0,4,TR.seed)*6,t:0,yaw:1.5,v:0};ramG.visible=true;
    if(!q.road){for(let i=0;i<8;i++)add('sheep',q.s+R(-6,6),0,0,{base:i*5.6+R(-1,1),spd:2.4});add('shepherd',q.s-11,11.8,0,{deco:true});add('dog',q.s-13,10.6,0,{deco:true})}} /* отара с пастухом переходит склон, баран идёт среди овец */
  const u=run,go=st==='run'&&u&&!paused;a.t+=dt;const d=a.s-rs;let bob=0;
  if(a.st==='graze'){const w=clock*.42+a.ph;a.u=Math.sin(w)*6.5;a.yaw=lerp(a.yaw,Math.cos(w)>0?1.5:-1.5,damp(4,dt));bob=Math.abs(Math.sin(clock*5))*.07;ramHead.rotation.x=.75+Math.sin(clock*3)*.12;if(go&&d<Math.max(52,u.v*1.75)&&d>8&&!u.won&&!(u.butt>0)&&!(u.wait>0)){a.st='mad';a.t=0;ramSnort();say(L('🐏 Бе-е-е?! Кто тут ездит?!','🐏 Baa?! Who goes there?!'))}else if(d<-60||d>260){ramOff();return}}
  else if(a.st==='mad'){a.yaw=lerp(a.yaw,ramAim(a),damp(9,dt));ramHead.rotation.x=.5;bob=Math.abs(Math.sin(a.t*17))*.16;if(dt>0&&Math.random()<.7)emit(TR.C(a.s)+a.u,TR.H(a.s)+.3,-a.s-1,R(-2,2),R(2,5),R(-6,-2),R(.3,.6),R(.4,.7),0xffffff,8,1,.8);if(a.t>.62){a.st='rush';a.t=0;sfx.bleat()}}
  else if(a.st==='rush'){ /* бросается туда, где мы окажемся */
    if(go){a.s-=12*dt;const T=Math.max(.05,(a.s-u.s)/(u.v+12)),want=clamp(u.u,-8,8)-a.u;a.u+=clamp(want/T*.8,-10.5,10.5)*dt}a.yaw=lerp(a.yaw,ramAim(a),damp(8,dt));ramHead.rotation.x=.62;bob=Math.abs(Math.sin(clock*15))*.34;
    if(go&&a.s<rs-1.5){a.st='turn';a.t=0;if(!u.butt)say(L('Увернулся! А он за нами! 😱','Dodged! But he is after us! 😱'))}}
  else if(a.st==='turn'){a.yaw=lerp(a.yaw,Math.PI,damp(9,dt));a.s-=5*dt*Math.max(0,1-a.t*2.5);ramHead.rotation.x=.2;if(a.t>.42){a.st='chase';a.t=0;ramSnort();if(rs-a.s>24)a.s=rs-24}}
  else if(a.st==='chase'){if(go){const want=u.v+(rs-a.s>17?7:3.2);a.v=lerp(a.v||16,clamp(want,18,46),damp(3,dt));a.s+=a.v*dt;a.u+=clamp((u.u-a.u)*2.2,-7,7)*dt}a.yaw=Math.PI-clamp(go?(u.u-a.u)*.12:0,-.5,.5);ramHead.rotation.x=.6;bob=Math.abs(Math.sin(clock*16))*.36;
    if(go&&rs-a.s<30)shakeT=Math.max(shakeT,.05);if(a.t>4.6||go&&u.won||RAM_BAD.includes(TR.kind(Math.max(0,a.s+36)))){a.st='tired';a.t=0;if(go&&!(u.butt>0)){say(L('Отстал! Фух 🐏💨','He gave up! Phew 🐏💨'));sfx.gem()}}}
  else if(a.st==='tired'||a.st==='proud'){a.s+=Math.max(0,8-a.t*8)*dt;ramHead.rotation.x=a.st==='proud'?-.15:.7+Math.sin(clock*9)*.1;if(rs-a.s>34||a.t>9){ramOff();return}}
  if((a.st==='rush'||a.st==='chase')&&go&&!u.won&&u.dead<=0&&!(u.butt>0)&&!(u.wait>0)&&!u.void&&u.safe<=0&&Math.abs(a.s-u.s)<2.3&&Math.abs(a.u-u.u)<1.95&&u.y-TR.H(u.s)<2.1){a.st='proud';a.t=0;a.s=Math.min(a.s,u.s-1);say(L('БАМ! Прямо рогами! 🐏💥','BAM! Right with the horns! 🐏💥'));buttStart(u,u.u>a.u?1:-1);sfx.bleat()}
  const s=Math.max(0,a.s),y=TR.H(s)+Math.max(0,TR.wall(s,a.u));ramG.position.set(TR.C(s)+a.u,y+bob,-a.s);ramG.rotation.set(0,a.yaw,0);ramG.children[0].rotation.x=bob?Math.sin(clock*15)*.12:0;
  if(bob>.2&&dt>0&&Math.random()<.7)emit(ramG.position.x+R(-.6,.6),y+.2,-a.s,R(-2,2),R(1,4),R(-2,2),R(.3,.6),R(.4,.7),0xffffff,8,1,.8);
}
/* морда смотрит по +z: на нас, то есть вверх по склону */
function ramAim(a){const u=run;if(!u)return 0;return clamp(Math.atan2(u.u-a.u,Math.max(6,a.s-u.s)),-1.2,1.2)}
function ramOff(){RAM.a=null;ramG.visible=false}

/* ---------- ветер на гребне, в трудном режиме ещё метели ---------- */
function montWeather(rnd,end){
  if(!onMont())return;for(const q of TR.segs)if(q.type==='ridge'&&q.s0<end)WX.plan.push({kind:'wind',s0:q.s0-10,s1:q.s1,dir:rnd()<.5?-1:1});
  if(hardOn())for(let i=0,s=250+rnd()*120;i<3&&s<end-260;i++,s+=500+rnd()*130)WX.plan.push({kind:'storm',s0:s,s1:s+220,dir:rnd()<.5?-1:1})}

/* ---------- гора вдали: белый купол и острые иглы, и надпись ---------- */
if(window.afLetters){const O=[[1.2,0,3.8,0,5,1.2,5,5.8,3.8,7,1.2,7,0,5.8,0,1.2],[1.4,1.7,1.4,5.3,1.75,5.65,3.25,5.65,3.6,5.3,3.6,1.7,3.25,1.35,1.75,1.35]],Mm=[[0,0,1.4,0,1.4,4.2,2.5,2,3.6,4.2,3.6,0,5,0,5,7,3.7,7,2.5,4.5,1.3,7,0,7]],Hh=[[0,0,1.4,0,1.4,2.8,3.6,2.8,3.6,0,5,0,5,7,3.6,7,3.6,4.2,1.4,4.2,1.4,7,0,7]];
  Object.assign(AF_ABC,{M:Mm,'М':Mm,O,'О':O,'Н':Hh,N:[[0,0,1.4,0,1.4,4.3,3.6,0,5,0,5,7,3.6,7,3.6,2.7,1.4,7,0,7]],T:[[1.8,0,3.2,0,3.2,5.65,5,5.65,5,7,0,7,0,5.65,1.8,5.65]],C:[[1.2,0,3.8,0,5,1.2,5,2.2,3.6,2.2,3.6,1.8,3.2,1.35,1.8,1.35,1.4,1.8,1.4,5.2,1.8,5.65,3.2,5.65,3.6,5.2,3.6,4.8,5,4.8,5,5.8,3.8,7,1.2,7,0,5.8,0,1.2]]})}
function montFar(){
  if(!onMont())return;
  const hz=new THREE.Color(theme().sky),mix=(c,k)=>new THREE.Color(c).lerp(hz,k),snow=mix(0xffffff,.02),shade=mix(0xcfdcf4,.06),blue=mix(0xaac4e8,.1),rock=mix(theme().rock,.16),dark=mix(theme().rock2,.12),foot=mix(theme().peak,.45),P=[],C=[],z=-470;
  const top=[[-156,-40],[-134,-8],[-128,14],[-120,-2],[-112,22],[-105,40],[-98,12],[-90,30],[-84,48],[-77,20],[-64,34],[-48,48],[-30,58],[-10,65],[10,67],[28,63],[46,54],[62,44],[74,48],[90,30],[108,10],[128,-10],[156,-40]];
  const push=(x,y,c,d)=>{P.push(x+4,y,z+d);C.push(c.r,c.g,c.b)},poly=(pts,c,d=0)=>{for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])push(p[0],p[1],c,d)};
  for(let i=0;i<top.length-1;i++){const[x1,y1]=top[i],[x2,y2]=top[i+1],up=y2>y1,need=x2<=-64,m1=Math.max(-52,y1-44),m2=Math.max(-52,y2-44);
    for(const[x,y,c]of[[x1,-95,hz],[x2,-95,hz],[x2,m2,foot],[x1,-95,hz],[x2,m2,foot],[x1,m1,foot]])push(x,y,c,0);
    poly([[x1,m1],[x2,m2],[x2,y2],[x1,y1]],up?rock:dark,.3);
    if(need){const q=up?[x2,y2]:[x1,y1];poly([q,[q[0]+(up?-3.4:3.4),q[1]-15],[q[0]+(up?-.6:.6),q[1]-10]],snow,.6)}
    else{const d1=Math.max(4,22+y1*.62),d2=Math.max(4,22+y2*.62);poly([[x1,y1],[x2,y2],[x2,y2-d2],[(x1+x2)/2,(y1+y2)/2-(d1+d2)*(i%2?.6:.4)],[x1,y1-d1]],up?snow:shade,.6);if(y1>30)poly([[x1,y1-d1*.4],[(x1+x2)/2+1,(y1+y2)/2-d1*.52],[x2,y2-d2*.74],[(x1+x2)/2-2,(y1+y2)/2-d1*.64]],blue,.9)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.userData.own=true;m.frustumCulled=false;far.add(m);
  if(!window.afLetters)return;const w=t=>[...t].map((k,i)=>[k==='А'?'A':k,i&&i!==4?1:1.3,[0,.5,.1,.6,.3,.5,.1,.4,.2][i],i%2?-.08:.1,i%2?-.04:.04]);
  const a=afLetters('mb1',w('MONTBLANC')),b=afLetters('mb2',w('МОНБЛАН'));a.scale.setScalar(2.05);a.position.set(-2,-26,z+22);b.scale.setScalar(1.95);b.position.set(4,-56,z+34);far.add(a,b)}
