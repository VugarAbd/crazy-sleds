'use strict';
/* ---------- АРКАДИЙ-СОПЕРНИК: друга нет рядом, а погоняться хочется. Живёт в телефоне, интернет не нужен.
   Едет по той же горе, бросает снежки, ставит ловушки, падает, а увидев капусту, забывает про гонку ---------- */
const BOT={pal:null,P:0,v:0,u:0,h:0,f:0,t:0,on:false};
const botNet={
  now:null,
  async make(pal){BOT.pal=pal;BOT.on=true;BOT.id=0;BOT.ev=[];BOT.seen=0;
    setTimeout(()=>BOT.on&&pal('p',JSON.stringify({n:L('Аркадий','Arkady'),h:'goat',r:99})),500);
    return{code:'',side:'a',bot:true,set(k,v){if(k==='e')BOT.hear(v)},leave(){BOT.on=false;BOT.pal=null}}},
  stop(){}
};
BOT.send=(...e)=>{BOT.ev.push([++BOT.id+Date.now()%1e9,...e]);BOT.ev=BOT.ev.slice(-6);BOT.pal('e',JSON.stringify(BOT.ev))};
/* сначала каждый заезд одинаково: скорость держится около игрока, но обгонять и отставать может */
BOT.start=()=>Object.assign(BOT,{P:0,v:0,u:2.5,u1:2.5,h:0,vh:0,f:0,stop:0,shy:0,hit:0,fall:R(22,40),toss:R(12,20),jump:R(3,6),steer:0,ammo:1,cab:[R(.22,.4),R(.6,.8)],done:false,acc:0,fly:null,trap:null});
BOT.hear=v=>{let l;try{l=JSON.parse(v)}catch(e){return}for(const e of l){if(e[0]<=BOT.seen)continue;BOT.seen=e[0];
  if(e[1]==='b'&&BOT.shy<=0)BOT.fly={t:+e[3]||1.1,ok:Math.random()<.6,bomb:e[2]==='bomb'};
  if(e[1]==='t'){const p=DUO.base[e[3]]+e[4]/M;BOT.trap={p,ok:Math.random()<.45}}}};
BOT.tick=dt=>{
  if(!BOT.on||BOT.done||!DUO.t0)return;const T=DUO.total,me=duoP(),gap=BOT.P-me;
  const down=(s,why)=>{BOT.stop=s;BOT.v=0;BOT.shy=s+2;BOT.f=0};
  if(BOT.fly&&(BOT.fly.t-=dt)<=0){if(BOT.fly.ok){BOT.v*=BOT.fly.bomb?.45:.65;BOT.hit=1;BOT.send('h',1)}else BOT.send('m',1);BOT.fly=null}
  if(BOT.trap&&BOT.P>=BOT.trap.p){if(BOT.trap.ok&&BOT.shy<=0){down(2,'trap');BOT.send('h',2)}BOT.trap=null}
  BOT.shy-=dt;
  if(BOT.stop>0){BOT.stop-=dt;if(BOT.stop<=0)BOT.v=10}
  else{
    if(BOT.cab.length&&BOT.P>BOT.cab[0]*T){BOT.cab.shift();down(3.2,'cab');BOT.send('c');}
    if((BOT.fall-=dt)<0){BOT.fall=R(24,46);down(2.1,'fall')}
    const want=(16.5+Math.sin(clock*.23)*2)*(gap>160?.55:gap>70?.8:gap>30?.93:gap<-90?1.3:gap<-35?1.14:1);BOT.v+=(want-BOT.v)*damp(.9,dt);
    if((BOT.steer-=dt)<0){BOT.steer=R(.8,2.2);BOT.u1=R(-6,6)}BOT.u+=(BOT.u1-BOT.u)*damp(1.6,dt);
    if((BOT.jump-=dt)<0&&BOT.h<=0){BOT.jump=R(4,9);BOT.vh=R(9,14);BOT.spin=BOT.vh>11?1:0}
    if(BOT.h>0||BOT.vh>0){BOT.h=Math.max(0,BOT.h+BOT.vh*dt);BOT.vh-=BAL.g*dt;if(BOT.spin)BOT.f=Math.min(6.283,BOT.f+9*dt);if(BOT.h<=0){BOT.vh=0;BOT.f=0}}
    if((BOT.toss-=dt)<0){BOT.toss=R(14,26);if(gap<-6&&gap>-DUO_FAR)BOT.send('b',Math.random()<.3?'bomb':'snow');
      else if(gap>8&&gap<220){const q=duoAt(BOT.P-3);BOT.send('t',Math.random()<.5?'ice':'bomb',q.i,Math.round(q.s),+clamp(BOT.u,-6,6).toFixed(1),0)}}
    BOT.P+=BOT.v*dt;
  }
  if(BOT.P>=T){BOT.P=T;BOT.done=true;BOT.pal('f',JSON.stringify([DUO.k,+duoTime().toFixed(2),R(4,14)|0,DUO.gotHit,R(1,4)|0]))}
  if((BOT.acc+=dt)>.1){BOT.acc=0;const q=duoAt(BOT.P);BOT.pal('s',[Math.round(performance.now()),q.i,q.s.toFixed(1),BOT.u.toFixed(1),BOT.h.toFixed(1),(BOT.v*M).toFixed(1),BOT.f.toFixed(1),BOT.stop>0?1:0,0].join(','))}
};
/* на старте тянет рогатку: рывками, к счёту «один» натянута до конца */
BOT.aim=left=>{const now=performance.now();if(now-(BOT.at||0)<110&&now>(BOT.at||0))return;BOT.at=now;const k=clamp((5-left)/4,0,1),z=3.9*k*(.86+.14*Math.sin(now/260));BOT.pal('s',[Math.round(now),0,(-z).toFixed(2),(Math.sin(now/700)*.5*k).toFixed(2),0,0,0,0,0].join(','))};
