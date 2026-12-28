'use strict';
/* ---------- люди на горе: кресельная канатка вдоль трассы и лыжники, которые едут вниз рядом с нами ---------- */
/* канатка ходит между 3000 и 1900 м; side — с какой стороны, d — как далеко от трассы */
const LIFT={side:-1,d:14.6,step:48,from:3000,to:1900,gap:26};
const LIFT_AT=[[3000,1900],null,[3847,2350],[3842,2400]];
const liftAt=s=>{const a=altAt(s),mt=chapOf(TR.level).mt,r=mt===1&&DUO.on&&!(TR.fork&&s<TR.fork.e+60)?LIFT_AT[0]:LIFT_AT[mt];return !!r&&a<=r[0]&&a>=r[1]};
/* верх опоры: выше склона и выше ледяных ворот тоннеля */
const liftTop=s=>TR.H(s)+Math.max(11,TR.wall(s,LIFT.side*LIFT.d)+8);
const tmpA=new THREE.Vector3(),tmpB=new THREE.Vector3();
/* точка троса: q=-1 вниз, q=1 вверх; между опорами трос провисает */
function liftPoint(s,q,out){const i=Math.floor(s/LIFT.step)*LIFT.step,f=(s-i)/LIFT.step,x0=TR.C(i),x1=TR.C(i+LIFT.step);
  return out.set(lerp(x0,x1,f)+LIFT.side*LIFT.d+q*2,lerp(liftTop(i),liftTop(i+LIFT.step),f)+.3-Math.sin(f*Math.PI)*1.1,-s)}
function putPylon(s){
  const x=TR.C(s)+LIFT.side*LIFT.d,top=liftTop(s),low=TR.H(s)+TR.wall(s,LIFT.side*LIFT.d)-1,h=(top-low)/10;put('pylon',x,low,-s,1,h,1);
  if(!liftAt(s+LIFT.step))return;
  for(const q of[-1,1])for(let k=0;k<4;k++){ /* трос из четырёх отрезков, чтобы был виден прогиб */
    liftPoint(s+k*12+.01,q,tmpA);liftPoint(s+(k+1)*12-.01,q,tmpB);const len=tmpA.distanceTo(tmpB),dx=tmpB.x-tmpA.x,dy=tmpB.y-tmpA.y,dz=tmpB.z-tmpA.z;
    put('lift',(tmpA.x+tmpB.x)/2,(tmpA.y+tmpB.y)/2,(tmpA.z+tmpB.z)/2,1,1,len,Math.atan2(-dx,-dz),Math.atan2(dy,Math.hypot(dx,dz)))}
}
const chairs=[];
for(let i=0;i<18;i++){const q=i%2?1:-1,m=solid('chair'+(q>0?i%4===1?1:2:0),()=>model('chair',null,q>0?i%4===1?1:2:0),true);m.visible=false;const cab=makeCabin();cab.position.y=-2.6;cab.visible=false;const both=new THREE.Group();both.add(m,cab);both.visible=false;m.visible=true;scene.add(both);chairs.push({m:both,seat:m,cab,q,k:i>>1})}

const skiers=[];
for(let i=0;i<6;i++){const v=i%5,m=solid('skier'+v,()=>model('skier',null,v),true);m.visible=false;m.rotation.order='YXZ';scene.add(m);skiers.push({m,i,s:-999,y:0,vy:0,v:0,side:1,t:i*1.7,on:false})}
/* на вершине никого, ниже 3600 м начинают попадаться люди; в ауле реже */
const skiOk=s=>{const a=altAt(s);if(chapOf(TR.level).mt===1&&(!DUO.on||TR.fork&&s<TR.fork.e+40||['gorge','scree','roofs'].includes(TR.kind(Math.max(0,s)))))return false;return a<3600&&s<chapOf(TR.level).len*M-30};
function placeSkier(k,s){k.s=s;k.on=skiOk(s)&&(altAt(s)>1000||k.i%2===0);k.side=k.i%2?1:-1;k.v=R(15,23);k.vy=0;k.y=TR.H(Math.max(0,s));k.m.visible=k.on}
function mountainReset(){skiers.forEach((k,i)=>placeSkier(k,70+i*46+R(0,16)))}
/* в стороне от трассы: санки с ними не сталкиваются */
const skiOut=(k,s)=>{const near=nearKind(s,'bridge',10);return k.side*(near?5.15:10.9+Math.sin(k.t*1.5)*(nearKind(s,'village',6)?.2:.75))};
let skiD=0;
function mountainTick(dt,rs,rv){
  const go=st==='run'||st==='aim'||st==='menu';
  for(const c of chairs){ /* вверх едут люди, вниз пустые кресла */
    const span=9*LIFT.gap,s=wrap(c.k*LIFT.gap+(c.q>0?-1:1)*clock*4.5+(c.q>0?0:13)-rs+24,span)+rs-24;
    const ok=s>-60&&liftAt(s)&&liftAt(Math.floor(s/LIFT.step)*LIFT.step+LIFT.step)&&liftAt(Math.floor(s/LIFT.step)*LIFT.step);c.m.visible=ok;const gon=chapOf(TR.level).mt>=2;c.cab.visible=gon;c.seat.visible=!gon;
    if(ok){liftPoint(s,c.q,c.m.position);c.m.rotation.set(0,(c.q>0?Math.PI:0)-Math.atan(TR.dC(Math.max(0,s))),Math.sin(clock*1.3+c.k)*.06+WX.gust*WX.dir*.12)}}
  if(!go)return;
  for(const k of skiers){
    if(k.s<rs-30||k.s>rs+290)placeSkier(k,rs+R(120,235));
    if(!k.on){k.s+=k.v*dt;continue}
    k.t+=dt;if(st==='run')k.s+=k.v*dt;
    if(!skiOk(k.s)){k.on=false;k.m.visible=false;continue}
    const old=k.d===undefined?skiOut(k,k.s):k.d,want=skiOut(k,k.s);k.d=Math.sign(old)===Math.sign(want)?lerp(old,want,damp(4,dt)):want;
    const g=TR.H(k.s)+TR.wall(k.s,k.d);k.vy-=22*dt;k.y+=k.vy*dt;if(k.y<=g){k.y=g;k.vy=Math.max(-20,(TR.slope(k.s))*k.v)}
    const turn=Math.cos(k.t*1.5);k.m.position.set(TR.C(k.s)+k.d,k.y,-k.s);k.m.rotation.set(Math.atan(TR.slope(k.s))*.8,-Math.atan(TR.dC(k.s))-k.side*turn*.45,-k.side*turn*.28);
    if(st==='run'&&dt>0&&k.y<=g+.05&&k.s-rs<130&&Math.random()<dt*26)emit(k.m.position.x,g+.15,-k.s+.8,k.side*turn*R(1,4),R(1,3),R(-2,1),R(.25,.5),R(.3,.55),0xffffff,9,.6,.8)}
}
