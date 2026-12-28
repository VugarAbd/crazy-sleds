'use strict';
/* ---------- ЛЫЖНИКИ НА ТРАССЕ И МИША-ЭКСТРЕМАЛ. Только «Вдвоём» (Базардюзю и Эльбрус) и трудный Эльбрус.
   Шахдаг и обычный режим не трогаем ---------- */
const extOn=()=>theme().mt>=2&&(DUO.on||hardOn())||theme().mt===1&&DUO.on;
/* лыжник едет змейкой поперёк дороги: в основном внизу, на Эльбрусе чаще. Места заданы трассой, у двоих игроков одни и те же */
function extItem(s,k){
  if(!extOn()||theme().ski||!ELB_FLAT.includes(k)||!ELB_FLAT.includes(TR.segAt(s+30).type)||TR.crevs.some(c=>s>c.s0-60&&s<c.s1+20))return false;
  const a=altAt(s),r=mulberry(TR.seed+Math.round(s)*53+9)(),p=a>4200?0:(theme().mt>=2?.1:.04)*(a>3000?.5:1)*(hardOn()?.6:1);
  if(r>=p)return false;add('skim',s,0,0,{base:r/p*6.28,v:Math.round(s)%5});return true}
function skimStep(it,d,dt){if(st==='run'&&d<120)it.s+=12*dt;it.u=Math.sin(clock*1.1+it.base)*5.6;it.y=TR.H(it.s);const q=Math.cos(clock*1.1+it.base);it.g.position.set(TR.C(it.s)+it.u,it.y,-it.s);it.g.rotation.set(Math.atan(TR.slope(it.s))*.8,-q*.5,-q*.25,'YXZ');
  if(st==='run'&&dt>0&&d<110&&d>-10&&Math.random()<.4)emit(it.g.position.x,it.y+.2,-it.s+.8,-q*R(1,4),R(1,3),R(0,2),R(.25,.5),R(.3,.55),0xffffff,9,.6,.8)}

/* ---------- Миша на сноуборде: обгоняет, прыгает, крутит трюк и уезжает вниз. А иногда втыкается в сугроб ---------- */
const EXT={spots:[],b:null};
const mishaG=new THREE.Group(),mishaS=new THREE.Group(),mishaD=new THREE.Group();scene.add(mishaG,mishaD);mishaG.visible=mishaD.visible=false;mishaG.add(mishaS);mishaG.scale.setScalar(HERO_SCALE*1.3);
let mishaH=null;const mishaLegs=[];
{part(mishaD,'hball',0xffffff,0,-.1,0,5,2.6,4.4);part(mishaD,'hball',0xe6effc,1.5,-.2,.8,2.6,1.6,2.4);part(mishaD,'hball',0xf6faff,-1.5,-.2,-.3,2.8,1.8,2.6);
 for(const s of[-1,1]){const g=grp(mishaD,s*.55,.9,0);part(g,'cyl',0x8c5a38,0,.45,0,.62,1.1,.62);part(g,'hball',0x8c5a38,0,1.05,-.14,.8,.5,1);part(g,'hball',0xd9a679,0,1.24,-.16,.5,.2,.62);mishaLegs.push({g,s})}
 const b=grp(mishaD,2.5,1,.2);part(b,'box',0xe2412f,0,.9,0,.62,2.8,.14,0,0,-.35);part(b,'box',0xffd23f,0,.9,.09,.3,1.5,.05,0,0,-.35)}
function mishaMake(){
  if(mishaH)return;mishaH=makeHero('bear');mishaH.position.y=.16;mishaH.rotation.y=.9;const b=new THREE.Group();hp(b,'box',0xe2412f,0,.08,0,.66,.12,2.7);hp(b,'box',0xffd23f,0,.15,0,.3,.04,1.6,0,0,0,false);hp(b,'box',0xe2412f,0,.16,-1.42,.62,.12,.4,.5);hp(b,'box',0xe2412f,0,.16,1.42,.62,.12,.4,-.5);
  const low=new THREE.Group();low.position.y=-.9;low.add(b,mishaH);mishaS.position.y=.9;mishaS.add(low);mishaG.traverse(o=>{if(o.isMesh&&o.material!==ink)o.castShadow=true})}
/* Мишу никто не выбрал: ни я, ни друг */
const mishaFree=()=>S.hero!=='bear'&&!(DUO.on&&RM&&(RM.party?ptPals():[RM.pal]).some(P=>P.p&&P.p.h==='bear'));
const EXT_NO=['bridge','gorge','tunnel','cave','dive','bend','ledge','fork','out','roofs','cliff','kick','road','hill','dip',...MONT_NO];
function extReset(){
  EXT.b=null;EXT.spots=[];mishaG.visible=mishaD.visible=false;if(!extOn())return;
  const g=goalDist()*M,top=(theme().top0-3000)*M;if(top<300)return;
  const ok=s=>{for(let q=s+10;q<s+165;q+=6)if(EXT_NO.includes(TR.segAt(q).type))return false;return!(TR.fork&&s+190>TR.fork.s0-20)&&!(TR.slide&&s<TR.slide.s1&&s+165>TR.slide.s0)};
  [.12,.58].forEach((at,j)=>{for(let o=0;o<320;o+=12){const s=g*at+o;if(s>g-260||s>top)break;if(ok(s)){EXT.spots.push({s,side:hash(Math.round(s),4,TR.seed)<.5?-1:1,flop:(theme().no+j)%2===0});break}}});
}
function extLife(dt,rs,rv){
  for(const it of items)if(it.type==='skim'&&!it.hit)skimStep(it,it.s-rs,dt);
  const B=EXT.b;
  if(mishaD.visible){for(const{g,s}of mishaLegs){g.rotation.x=Math.sin(clock*8+s)*.45;g.rotation.z=s*.14+Math.sin(clock*6+s*2)*.18}
    if(B&&B.flop&&!B.said&&rs>B.s-28&&st==='run'){B.said=true;say(L('🐻 «Я в порядке!»','🐻 “I am fine!”'))}if(B&&rs>B.s+40){mishaD.visible=false;EXT.b=null}}
  if(st!=='run'||!run||run.won)return;
  if(!B){const q=EXT.spots.find(q=>!q.off&&rs>q.s);if(!q)return;q.off=true;if(rs>q.s+60||!mishaFree()||run.wait>0||run.dead>0||run.void)return;
    mishaMake();EXT.b={s:rs-19,d:q.side*9.6,side:q.side,flop:q.flop,v:rv+18,y:0,vy:0,air:0,spin:0,ph:0,t:0};mishaG.visible=true;tone(130,.5,'sawtooth',.1,85);return}
  if(B.done||dt<=0)return;B.t+=dt;const ahead=B.s-rs,cruise=Math.max(rv,20);
  /* 0 обгоняет, 1 прыжок перед нами, 2 уезжает */
  if(B.ph===0){B.v=cruise+16;if(ahead>24){B.ph=1;B.vy=13.5;B.air=.001;sfx.jump();if(!B.flop)say(L('🐻 «СМОТРИ-И-И!»','🐻 “WATCH THIS!”'));else say(L('🐻 «Сейчас будет трюк!»','🐻 “Here comes a trick!”'))}}
  else if(B.ph===1){B.v=cruise+(B.flop?19:3);B.air+=dt;B.vy-=19*dt;B.y+=B.vy*dt;B.spin+=dt*(B.flop?6.4:8.85);
    if(B.y<=0&&B.vy<0){B.y=0;const x=TR.C(B.s)+B.d,y=TR.H(B.s)+TR.wall(B.s,B.d);
      if(B.flop){B.done=true;mishaG.visible=false;mishaD.visible=true;mishaD.position.set(x,y,-B.s);mishaD.scale.setScalar(1.55);mishaD.rotation.y=-B.side*.45;powder(x,y+.5,-B.s,50,9,9,0,1.8);sfx.land();sfx.fall();say(L('🐻 БУХ! Прямо в сугроб! ❄️','🐻 FLOP! Right into the snow! ❄️'));return}
      B.ph=2;B.spin=0;powder(x,y,-B.s,26,7,6,B.v*.4,1.2);sfx.land();say(L('🐻 Вот это Миша! 🤘','🐻 Nice one, Misha! 🤘'))}}
  else{B.v=cruise+20;if(ahead>190||B.t>12){mishaG.visible=false;EXT.b=null;return}}
  /* перед нами выезжает ближе к середине, а в сугроб улетает за край дороги */
  B.d+=(B.side*(B.ph===0?6.2:B.flop?11:7.5)-B.d)*damp(B.ph===1&&B.flop?1.6:1.1,dt);B.s+=B.v*dt;const s=Math.max(0,B.s),w=Math.sin(B.t*2.6)*(B.ph?.25:.6),x=TR.C(s)+B.d+w*B.side,g=TR.H(s)+TR.wall(s,B.d+w*B.side);
  mishaG.position.set(x,g+B.y,-s);mishaG.rotation.set(0,-Math.atan(TR.dC(s)),0);mishaS.rotation.set(B.ph===1?0:Math.atan(TR.slope(s)),B.ph===1&&!B.flop?B.spin*1.45:0,B.ph===1?0:Math.cos(B.t*2.6)*.18);if(B.ph===1)mishaS.rotation.x=B.flop?-B.spin*.55:Math.sin(B.air*4)*.3;
  const a=mishaH.userData;for(const{g,s}of a.arms)g.rotation.z=B.ph===1?s*(1.9+Math.sin(clock*18)*.4):s*(1.1+Math.sin(clock*4+s)*.25);
  if(!B.y&&Math.random()<.9)emit(x-B.side*.4,g+.2,-s+1.2,R(-3,3),R(1,5),-B.v*.25,R(.35,.75),R(.35,.7),0xffffff,8,1,.8);
}
