'use strict';
/* ---------- погода: то ясно, то снегопад, то ветер. План заезда новый при каждом запуске ---------- */
const WX={face:0,snow:.15,wind:0,gust:0,dir:1,plan:[],now:'',acc:0};
function weatherPlan(){
  WX.face=0;WX.haze=1;
  const rnd=mulberry(TR.seed*3+(S.runs||0)*101+7),end=goalDist()*M;WX.plan=[];WX.now='';
  let snow=(S.runs||0)%2===0,s=200+rnd()*120; /* ниже 3000 м погода приходит полосами: снегопад, ветер, а между ними ясно */
  while(s<end-120){if(altAt(s)>3000){s+=20;continue}if(altAt(s)<1000&&!snow)snow=true;const len=270+rnd()*130;WX.plan.push({kind:snow?'snow':'wind',s0:s,s1:s+len,dir:rnd()<.5?-1:1});snow=!snow;s+=len+260+rnd()*180}
  /* вершина Базардюзю: иногда ветер бьёт прямо в лицо и тормозит. Места между подъёмами и лавиной, один или два раза за заезд */
  elbWeather(rnd,end);montWeather(rnd,end);
  if(theme().face){const at=[170,680,1230].map(q=>q+rnd()*70),a=Math.floor(rnd()*3),two=rnd()<.6;
    at.forEach((q,i)=>{if(i===a||two&&i===(a+1)%3)WX.plan.push({kind:'face',s0:q,s1:q+125,dir:1})})}
}
/* снежинки живут в коробке вокруг камеры: вылетел за край — появился с другой стороны */
const FN=1500,FB=[40,26,44],fBase=Float32Array.from({length:FN*3},(_,i)=>Math.random()*FB[i%3]),fOut=new Float32Array(FN*3),fOff=[0,0,0],fCam=new THREE.Vector3();
const fGeo=new THREE.BufferGeometry();fGeo.setAttribute('position',new THREE.BufferAttribute(fOut,3).setUsage(THREE.DynamicDrawUsage));
const fMat=new THREE.PointsMaterial({color:0xffffff,size:.2,map:dot,transparent:true,depthWrite:false,fog:false});
const flakes=new THREE.Points(fGeo,fMat);flakes.frustumCulled=false;scene.add(flakes);
const wrap=(v,n)=>((v%n)+n)%n;
function weatherStep(dt,s){
  const on=st==='run'&&run?!['tunnel','cave','grot','mtun','cap','brk'].includes(TR.kind(Math.max(0,s)))&&WX.plan.find(p=>s>=p.s0&&s<p.s1)||null:null,kind=on?on.kind:'';
  if(kind!==WX.now){WX.now=kind;
    if(on){WX.dir=on.dir;const t=kind==='fog'?L('🌫️ Туман! Смотри в оба','🌫️ Fog! Keep your eyes open'):kind==='storm'?L('🌨️ МЕТЕЛЬ! Держись!','🌨️ BLIZZARD! Hold on!'):kind==='face'?L('🌬️ Ветер в лицо! Скорость падает','🌬️ Headwind! You are slowing down'):kind==='snow'?L('❄️ Снегопад!','❄️ Snowfall!'):L('💨 Ветер! Держи санки','💨 Wind! Hold the sled'),h=$('hint');h.textContent=t;setTimeout(()=>{if(h.textContent===t)h.textContent=''},2200)}}
  /* чем выше, тем сильнее: на 4000 м метель и шквал, к 2000 м почти стихает, у аула снежинки редкие */
  const alt=altAt(s),hi=clamp((alt-2000)/2000,0,1),base=.04+hi*.96,blow=clamp((alt-3000)/1000,0,1.15),soft=clamp(alt/2000,.35,1);
  WX.snow=lerp(WX.snow,Math.max(base,kind==='storm'?1:kind==='snow'?.9*soft:kind==='wind'?.5*soft:0),damp(1.1,dt));
  WX.wind=lerp(WX.wind,st==='chest'||HUSH?0:Math.max(blow*(st==='run'?1:.5)*(theme().mt>=2?.55:1),kind==='storm'?1.35:kind==='wind'?.9*soft:0),damp(1.4,dt));if(!kind&&blow>0)WX.dir=Math.sin(s/260+TR.seed)>0?1:-1;
  WX.face=lerp(WX.face,kind==='face'?1:0,damp(kind==='face'?2.6:3.5,dt));if(WX.face<.01)WX.face=0;if(!AV.st&&(WX.face||WX.haze)){WX.haze=WX.face;avScreen(WX.face*.42,0)}
  WX.gust=(1-WX.face*.85)*WX.wind*clamp(.62+.3*Math.sin(clock*1.3)+.22*Math.sin(clock*3.1+1),0,1.1);
  /* в снегопад дымка ближе, но препятствия видно заранее */
  if(scene.fog){scene.fog.near=lerp(95,42,WX.snow);scene.fog.far=lerp(265,185,WX.snow)}
  elbFog(dt,kind,s);
  const jump=fCam.distanceToSquared(camPos)>900;
  if(!jump){fOff[0]-=camPos.x-fCam.x;fOff[1]-=(camPos.y-fCam.y)*.35;fOff[2]-=(camPos.z-fCam.z)*.5}fCam.copy(camPos);
  fOff[0]+=(WX.gust*WX.dir*24+Math.sin(clock*.8)*.6)*dt;fOff[1]-=(2.6+WX.snow*3.4)*dt;fOff[2]+=WX.face*34*dt;
  const n=Math.round(FN*(S.quality==='low'?.5:1)*clamp(WX.snow,0,1));
  for(let i=0;i<n;i++){const j=i*3;fOut[j]=wrap(fBase[j]+fOff[0]+Math.sin(clock*1.6+i)*.35,FB[0])-FB[0]/2;fOut[j+1]=wrap(fBase[j+1]+fOff[1]*(.75+(i%5)*.12),FB[1])-14;fOut[j+2]=wrap(fBase[j+2]+fOff[2],FB[2])-FB[2]-1.5}
  fGeo.setDrawRange(0,n);fGeo.attributes.position.needsUpdate=true;fMat.size=.2+WX.snow*.2+WX.wind*.08;flakes.position.copy(camPos);

  /* встречный ветер: снег летит по склону навстречу, прямо в глаза */
  if(WX.face>.15&&st==='run'&&dt>0){WX.facc=(WX.facc||0)+WX.face*dt*90;while(WX.facc>=1){WX.facc--;const q=Math.max(0,s+R(14,60)),d=R(-9,9);
    emit(TR.C(q)+d,TR.H(q)+R(.3,3.2),-q,R(-1.5,1.5),R(-.3,1.2),R(16,30),R(.6,1.3),R(.4,.8),Math.random()<.4?0xd4e6fd:0xffffff,0,2.2,.5)}}
  /* позёмка: ветер несёт снег поперёк трассы */
  if(WX.gust>.15&&st==='run'&&dt>0){WX.acc+=WX.gust*dt*110;while(WX.acc>=1){WX.acc--;const q=Math.max(0,s+R(2,62)),d=-WX.dir*R(-7,15);
    emit(TR.C(q)+d,TR.H(q)+TR.wall(q,d)+R(.1,1.5),-q,WX.dir*R(18,32),R(-.3,1),R(-1,1),R(.5,1.5),R(.5,.95),Math.random()<.4?0xd4e6fd:0xffffff,0,2.2,.5)}}
}
