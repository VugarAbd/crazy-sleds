'use strict';
/* ---------- герои: смотрят вперёд по -z, подвижные части лежат в userData ---------- */
function makeHero(id){
  const g=new THREE.Group(),a={arms:[],eyes:[],flaps:[],tail:[]};g.userData=a;
  const head=a.head=grp(g,0,1,0);
  const eye=(x,y,z,r)=>{const e=grp(head,x,y,z);hp(e,'ball',0xffffff,0,0,0,r,r*1.1,r*.8);hp(e,'ball',0x111111,0,-r*.03,-r*.36,r*.55,r*.62,r*.25,0,0,0,false);
    hp(e,'ball',0xffffff,-r*.1,r*.14,-r*.5,r*.18,r*.18,r*.08,0,0,0,false);a.eyes.push(e)};
  const arm=(s,c,tip,x,y)=>{const m=grp(g,s*x,y,-.05);hp(m,'ball',c,s*.08,-.26,0,.27,.68,.34,0,0,s*.28);if(tip)hp(m,'ball',tip,s*.17,-.56,0,.24);a.arms.push({g:m,s})};
  const scarf=(y,w,c1,c2)=>{hp(g,'torus',c1,0,y,-.02,w,w,w*.85,Math.PI/2);let prev=grp(g,w*.55,y-.02,w*.65);
    for(let i=0;i<4;i++){hp(prev,'box',i%2?c2:c1,0,0,.13,.22,.09,.28);a.tail.push(prev);prev=grp(prev,0,0,.25)}};
  if(id==='penguin'){
    const k=0x2b3654;
    hp(g,'ball',k,0,.68,0,1.22,1.3,1.1);hp(g,'ball',0xffffff,0,.62,-.19,.94,1.04,.8,0,0,0,false);
    hp(head,'ball',k,0,.45,0,1.04,.98,.98);
    for(const s of[-1,1]){hp(head,'ball',0xffffff,s*.17,.43,-.24,.56,.66,.52,0,0,0,false);eye(s*.17,.52,-.47,.27);
      hp(head,'ball',0xff8fa0,s*.33,.28,-.41,.14,.09,.07,0,0,0,false);
      arm(s,k,0,.54,.98);hp(g,'ball',0xffa51f,s*.27,.07,-.42,.36,.18,.54)}
    hp(head,'ball',0xffa51f,0,.3,-.55,.34,.17,.32);
    const hat=a.hat=grp(head,0,.86,0);hp(hat,'cone',0xe23b3b,0,.27,0,.64,.6,.64,0,0,-.2);hp(hat,'torus',0xffffff,0,0,0,.34,.34,.34,Math.PI/2);hp(hat,'ball',0xffffff,.07,.6,0,.24);
    scarf(1.1,.53,0x21b573,0xffffff);
  }else if(ELB_HERO[id])ELB_HERO[id](g,head,a,{eye,arm,scarf});
  else if(id==='bip'){ /* Бип: квадратный робот с экраном вместо лица */
    const body=0x1fb5ad,shell=0xeef2f7,dark=0x17203a,glow=0x6ff5ff,gold=0xffc21a,metal=0x8d93a3;
    hp(g,'box',body,0,.66,0,1.05,1,.85);hp(g,'box',shell,0,.7,-.45,.62,.5,.06);
    hp(g,'ball',gold,-.14,.74,-.5,.13);hp(g,'ball',0xe23b3b,.14,.74,-.5,.13);hp(g,'box',metal,0,1.17,0,.42,.14,.42);
    hp(head,'box',shell,0,.55,0,1.14,.9,.9);hp(head,'box',dark,0,.55,-.46,.94,.68,.05,0,0,0,false);
    for(const s of[-1,1]){const e=grp(head,s*.22,.66,-.5);hp(e,'box',glow,0,0,0,.2,.2,.04,0,0,0,false);a.eyes.push(e);
      hp(head,'cyl',body,s*.62,.55,0,.36,.16,.36,0,0,Math.PI/2);arm(s,metal,gold,.6,.98);hp(g,'box',dark,s*.28,.12,-.38,.34,.2,.52)}
    a.mouth=grp(head,0,.37,-.5);hp(a.mouth,'box',glow,0,0,0,.38,.07,.04,0,0,0,false);
    hp(head,'box',body,0,.55,.47,.72,.52,.06);for(let i=0;i<3;i++)hp(head,'box',dark,0,.42+i*.13,.51,.5,.05,.03,0,0,0,false);
    hp(head,'cyl',metal,0,1.14,0,.08,.34,.08);a.hat=grp(head,0,1.36,0);hp(a.hat,'ball',gold,0,0,0,.26);
    scarf(1.17,.46,0x7a5bd6,0xffc21a);
  }else{ /* козёл в ушанке */
    const w=0xf6eedb,fur=0x8a5530,horn=0xc9a36a;
    hp(g,'ball',w,0,.66,.02,1.1,1.14,1.02);hp(g,'ball',0xfffaf0,0,.6,-.22,.72,.8,.68,0,0,0,false);
    for(const s of[-1,1]){hp(g,'ball',w,s*.33,.14,-.38,.36,.28,.5);hp(g,'ball',0x4a3a2c,s*.35,.1,-.64,.27,.2,.22);arm(s,w,0x4a3a2c,.49,.98)}
    hp(head,'ball',w,0,.54,-.05,.94,.9,.86);
    hp(head,'ball',0xf7c4b4,0,.35,-.44,.52,.34,.34);for(const s of[-1,1])hp(head,'ball',0x5a2f2a,s*.1,.4,-.61,.07,.08,.04,0,0,0,false);
    a.jaw=grp(head,0,.2,-.43);hp(a.jaw,'ball',0xf7c4b4,0,0,0,.3,.13,.22);hp(a.jaw,'cone',0xd9cdb0,0,-.17,.02,.2,.3,.18,Math.PI);
    for(const s of[-1,1]){eye(s*.18,.67,-.43,.25);
      hp(head,'ball',horn,s*.27,1.08,.04,.19,.34,.19,0,0,-s*.45);hp(head,'cone',horn,s*.42,1.34,.1,.14,.34,.14,.3,0,-s*.85);
      const ear=grp(head,s*.43,.83,-.03);hp(ear,'ball',fur,s*.05,-.22,0,.2,.54,.42,0,0,s*.22);a.flaps.push({g:ear,s})}
    hp(head,'ball',fur,0,.9,-.02,.92,.46,.86);hp(head,'torus',0xead9b8,0,.86,-.03,.56,.54,.2,Math.PI/2);
    hp(head,'ball',0xe23b3b,0,.98,-.44,.16,.16,.08);
    scarf(1.07,.52,0xe23b3b,0xffd23f);
  }
  outfit(g,head,a,id);
  const tier=tierOf('income');
  if(tier)hp(g,'cyl',[0xc98a4b,0xdfe6ee,0xffc21a,0x55e0ff][tier-1],0,.78,-.64,.22+tier*.02,.06,.22+tier*.02,Math.PI/2);
  a.stars=grp(g,0,2.75,0);for(let i=0;i<4;i++){const t=i*Math.PI/2;hp(a.stars,'gem',0xffd23f,Math.cos(t)*.6,0,Math.sin(t)*.6,.3)}a.stars.visible=false;
  return g;
}
/* папаха: белый каракуль завитками и красный верх */
function papaha(head,top){
  hp(head,'cyl',0xf3ece0,0,top+.2,.02,.98,.56,.94);hp(head,'cyl',0xc92f3a,0,top+.5,.02,.8,.08,.78);hp(head,'cyl',0xffc21a,0,top+.55,.02,.2,.05,.2,0,0,0,false);
  for(let r=0;r<3;r++)for(let i=0;i<11;i++){const q=(i+r*.5)/11*Math.PI*2;hp(head,'ico',r%2?0xe4dac8:0xfffaf0,Math.cos(q)*.47,top+.02+r*.18,.02+Math.sin(q)*.45,.25,.22,.25,q,q*2,0,false)}
}
/* на каждом уровне герой одет по-новому: шлем с рюкзаком, плащ с очками, корона */
function outfit(g,head,a,id){
  const v=(S.level-1)%4,top=id==='bip'?.98:id==='bear'?.94:id==='bars'?.86:id==='goat'?.82:.76,own=id==='penguin'&&S.hat==='papaha';
  if(own){a.hat.visible=false;papaha(head,top)}if(id==='bear'&&(v===1||v===3))a.hat.visible=false;
  if(!v)return;
  const lens=id==='bip'?top+.02:top-.12;const cape=c=>{a.cape=[];let prev=grp(g,0,1.12,.56);for(let i=0;i<4;i++){hp(prev,'box',c,0,-.13,0,.82+i*.14,.28,.07);a.cape.push(prev);prev=grp(prev,0,-.26,0)}};
  if(v===1){if(id==='penguin')a.hat.visible=false;
    if(!own){hp(head,'ball',0xff8a1f,0,top+.06,.02,1.1,id==='bip'?.46:.62,1.06);hp(head,'box',0xffffff,0,top+(id==='bip'?.28:.37),.02,.16,.08,.86)}
    hp(g,'box',0x2f7de0,0,.74,.66,.84,.86,.42);hp(g,'box',0xffd23f,0,.96,.9,.56,.3,.08)}
  if(v===2){cape(0xd93636);hp(head,'torus',0x22304c,0,top-.14,0,.68,.66,.3,Math.PI/2);for(const s of[-1,1])hp(head,'ball',0xffa51f,s*.2,lens,-.5,.3,.22,.14)}
  if(v===3){if(id==='penguin')a.hat.visible=false;cape(0x6a3fc0);
    if(!own)hp(head,'cyl',0xffc21a,0,top+.22,0,.62,.2,.62);if(!own)for(let i=0;i<6;i++){const q=i/6*Math.PI*2;hp(head,'cone',0xffc21a,Math.cos(q)*.26,top+.44,Math.sin(q)*.26,.16,.28,.16)}}
}
const TIER=[0x2f9df0,0x21b573,0x9b5de5,0xff5a36,0xffc21a];
function makeBoard(id){
  const g=new THREE.Group(),t=tierOf('sled'),c=TIER[t];
  if(id==='tube'){hp(g,'torus',c,0,.2,0,1,1,1,Math.PI/2);
    for(let i=0;i<t*2+2;i++){const q=i/(t*2+2)*Math.PI*2;hp(g,'ball',t>3?0xffffff:0xffd23f,Math.cos(q)*.82,.49,Math.sin(q)*.82,.2,.1,.2,0,0,0,false)}}
  if(id==='board'){const b=t?c:0xe2533f;hp(g,'box',b,0,.1,0,.9,.14,2.2);hp(g,'box',0xffd23f,0,.19,0,.2,.05,2,0,0,0,false);hp(g,'ball',b,0,.14,-1.1,.9,.2,.6);
    for(let i=0;i<t;i++)for(const s of[-1,1])hp(g,'gem',0xffffff,s*.3,.24,.8-i*.45,.2,.1,.2)}
  if(id==='tray'){hp(g,'cyl',0xd9a84a,0,.14,0,2.2,.14,2.2);hp(g,'torus',t?c:0xb9862f,0,.23,0,1.36,1.36,.5,Math.PI/2);
    for(const s of[-1,1])hp(g,'box',0x8a5a33,s*1.2,.24,0,.22,.12,.62);
    hp(g,'cyl',0xffffff,.72,.25,.5,.42,.05,.42);hp(g,'ball',0xc2571e,.72,.4,.5,.24,.26,.24);hp(g,'cyl',0xe8f6ff,.72,.56,.5,.2,.14,.2);
    for(let i=0;i<t;i++){const q=i*1.571+.8;hp(g,'gem',0xffffff,Math.cos(q)*.72,.26,Math.sin(q)*.72,.18,.1,.18)}}
  if(id==='bath'){const w=t>3?0xffd966:0xffffff;hp(g,'box',w,0,.15,0,1.5,.25,2);for(const s of[-1,1]){hp(g,'box',w,s*.75,.45,0,.18,.5,2);
      hp(g,'box',w,0,.45,s*1,1.66,.5,.18);hp(g,'ball',0xd9b24a,s*.65,0,.8,.3);hp(g,'ball',0xd9b24a,s*.65,0,-.8,.3);if(t)hp(g,'box',c,s*.85,.45,0,.04,.16,1.9)}
    hp(g,'ball',0xffd23f,.45,.85,.85,.35);hp(g,'ball',0xffd23f,.45,1.08,.75,.22)}
  return g;
}
/* реактивные двигатели; языки пламени скрыты, пока не включено турбо */
const flameOut=new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.8,depthWrite:false});
const flameIn=new THREE.MeshBasicMaterial({color:0xfff4a8,transparent:true,opacity:.95,depthWrite:false});
const FLAME=[0xff7a1a,0xff5a36,0x2fb4ff,0xa55cff,0xffa600];
const flameGeo=new THREE.ConeGeometry(.5,1,10,1,true);flameGeo.translate(0,.5,0);flameGeo.rotateX(Math.PI/2);
function makeJets(jets){
  jets.clear();const t=tierOf('rocket'),k=1+t*.13,c=[0xf2b632,0xdfe6ee,0x4fa8ff,0x9b5de5,0xffc21a][t],tip=t>1?0xffffff:0xd93636;
  flameOut.color.setHex(FLAME[t]);
  for(const s of[-1,1]){const x=s*(1.15+t*.04);hp(jets,'cyl',c,x,.35,.3,.38*k,1*k,.38*k,Math.PI/2);hp(jets,'cone',tip,x,.35,.3-.7*k,.38*k,.4*k,.38*k,-Math.PI/2);
    for(let i=0;i<Math.min(t,3);i++)hp(jets,'box',0xd93636,x,.35,.55+i*.02,.06,.75*k,.3,0,0,i*Math.PI/3);
    for(const[m,w,l]of[[flameOut,.62,3.6],[flameIn,.3,2.1]]){const f=new THREE.Mesh(flameGeo,m);f.position.set(x,.35,.3+.5*k);f.userData={w:w*k,l:l*k};f.name='flame';f.visible=false;jets.add(f)}}
}

/* ---------- всё вокруг трассы ---------- */
/* мелочи участков: столбики моста, забор аула, ледяные ворота, гирлянда, снежная кочка */
function prop(type,t,v){
  const g=new THREE.Group();
  if(type==='post'){part(g,'box',0x8d93a3,0,.75,0,.55,1.5,.55);part(g,'box',0xaab0bd,0,1.6,0,.75,.25,.75);part(g,'ball',0xffffff,0,1.75,0,.6,.35,.6)}
  if(type==='fence'){for(const z of[-1.9,0])part(g,'box',0x7a4f2c,0,.65,z,.22,1.3,.22);for(const y of[.55,1])part(g,'box',0x9a6a3f,0,y,0,.1,.16,4.1);part(g,'box',0xffffff,0,1.12,0,.16,.08,4.1)}
  if(type==='arch'){const n=13,R0=14.5,ice=v?0x8fd4f5:0xc4ecff;
    for(let i=0;i<=n;i++){const a=i/n*Math.PI,x=Math.cos(a)*R0,y=Math.sin(a)*R0;part(g,'box',i%2?ice:v?0x6fbbe6:0xa8dcfa,x,y,0,1.7,3.8,1.3,0,0,a)}
    for(let i=2;i<n-1;i++){const a=i/n*Math.PI,r=R0-1.4;part(g,'cone',0xe8f8ff,Math.cos(a)*r,Math.sin(a)*r-.5,0,.55,1.1+(i*7%3)*.5,.55,Math.PI)}}
  if(type==='garland'){for(const x of[-11,11])part(g,'cyl',0x7a4f2c,x,4.6,0,.35,9.2,.35);part(g,'box',0x5a4632,0,9,0,22,.09,.09);
    const C=[0xd93636,0xffc21a,0x2f9df0,0x2fb56a,0x9b5de5];for(let i=0;i<19;i++){const x=-10.2+i*1.13;part(g,'cone',C[i%5],x,8.45,0,.75,1,.12,Math.PI)}}
  if(type==='mound'){const snow=new THREE.Color(t.snow).lerp(new THREE.Color(t.groove),.2).getHex();
    part(g,'hball',snow,0,-.1,0,3.5,2.1,5.4);part(g,'hball',new THREE.Color(t.snow).getHex(),.2,.4,.2,2.1,1.15,3)}
  return g;
}
function model(type,t,v){
  if(ELB_MODELS[type]){const g=new THREE.Group(),P=(...a)=>part(g,...a);P.g=g;ELB_MODELS[type](P,t,v);return g}
  if(type==='post'||type==='fence'||type==='arch'||type==='garland'||type==='mound')return prop(type,t,v);
  const g=new THREE.Group(),P=(...a)=>part(g,...a),SN=0xffffff,WOOD=0x8a5a33,DARK=0x2b3654;
  switch(type){
  case 'pine':P('cyl',WOOD,0,.5,0,.42,1,.42);for(let i=0;i<3;i++){const w=2.3-i*.55,y=1.4+i*.85;P('cone',t.pine,0,y,0,w,1.4,w,0,i*.5);P('cone',SN,0,y+.42,0,w*.52,.62,w*.52,0,i*.5)}break;
  case 'leafy':P('cyl',WOOD,0,.9,0,.3,1.9,.3,0,0,.08);P('cyl',WOOD,.45,1.7,0,.16,1.2,.16,0,0,-.7);P('cyl',WOOD,-.4,1.8,0,.14,1,.14,0,0,.7);
    P('ico',t.leaf,0,2.7,0,2,1.4,2);P('ico',t.leaf,.9,2.25,.2,1.4,1,1.4);P('ico',t.leaf,-.85,2.35,-.2,1.3,.95,1.3);P('ico',SN,0,3.2,0,1.3,.5,1.3);P('ico',SN,.9,2.7,.2,.8,.32,.8);break;
  case 'crag':P('rock',t.rock,0,.9,0,3.4,2.2,3,.2,.4);P('rock',t.rock2,1.2,.5,.6,2,1.6,2,.5,1.3);P('rock',t.rock,-.3,2,-.1,2.2,1.4,2,.1,2);P('rock',SN,-.3,2.55,-.1,1.9,.55,1.8,.1,2);P('rock',SN,1.25,1.15,.6,1.5,.4,1.5,.5,1.3);break;
  case 'tuft':P('ico',SN,0,.12,0,1.2,.45,1);P('ico',SN,.55,.08,.2,.7,.3,.6);break;
  case 'rock':P('rock',v%2?0x7d86a0:t.rock,0,.55,0,2.1,1.5,1.8,.3,v*1.1);P('rock',SN,0,1.12,0,1.5,.5,1.3);P('rock',t.rock2,.9,.25,.4,.9,.7,.9);break;
  /* катящийся ком: центр модели в середине, чтобы крутиться на месте */
  case 'sball':P('hball',0xf2f7ff,0,0,0,1.9);P('hball',0xd7e4f5,.35,.3,.2,1.65);break;
  case 'boulder':P('hball',SN,0,0,0,2.2);for(let i=0;i<7;i++){const a=i*2.4;P('rock',t.groove,Math.cos(a)*.95,Math.sin(a)*.95,(i%3-1)*.35,.34)}break;
  case 'hole':P('cyl',0xf4fbff,0,.02,0,3.3,.05,3.1);P('cyl',0x2f7fb0,0,.06,0,2.8,.05,2.6);P('cyl',0x12395c,0,.09,0,2.1,.05,1.9);
    for(let i=0;i<5;i++){const a=i*1.26+.3;P('box',0x3b7fae,Math.cos(a)*2,.05,Math.sin(a)*2,1.1,.04,.09,0,-a)}P('box',0xdff4ff,.45,.14,.3,.7,.1,.5,0,.7);break;
  case 'snowman':P('hball',SN,0,.65,0,1.5);P('hball',SN,0,1.65,0,1);P('cone',0xf2a23a,0,1.72,.65,.2,.6,.2,Math.PI/2);
    P('cyl',DARK,0,2.3,0,.7,.45,.7);P('cyl',DARK,0,2.08,0,1,.08,1);P('torus',0xe23b3b,0,1.22,0,.48,.48,.5,Math.PI/2);
    for(const s of[-1,1]){P('ball',0x111111,s*.18,1.88,.44,.13);P('cyl',WOOD,s*1,1.2,0,.1,1,.1,0,0,-s*1.1)}break;
  case 'log':P('cyl',WOOD,0,.55,0,1.1,4.2,1.1,0,0,Math.PI/2);P('box',SN,0,1.08,0,4,.18,.62);for(const s of[-1,1])P('cyl',0xd9a86c,s*2.12,.55,0,.92,.07,.92,0,0,Math.PI/2);P('cyl',WOOD,.7,1.2,0,.22,.6,.22,0,0,-.5);break;
  /* трамплин: заезд начинается на z=RAMP.len, край на z=0; санки едут по нему сверху (bump в main.js) */
  case 'ramp':{const L=RAMP.len,h=RAMP.h,a=Math.atan(h/L),len=Math.hypot(L,h);
    P('wedge',0xd9822b,0,0,0,4.6,h,L);P('box',0xffd23f,0,h/2+.03,L/2,4.2,.08,len,a);
    for(let i=0;i<3;i++){const z=1.3+i*1.7,y=h*(1-z/L)+.09;for(const s of[-1,1])P('box',0xe23b3b,s*.72,y,z,1.7,.06,.42,a,-s*.6)}
    for(const s of[-1,1]){P('box',0x8a4b1c,s*2.3,h/2+.08,L/2,.22,.3,len,a);P('cyl',WOOD,s*2.45,1.5,0,.16,3,.16);P('box',s>0?0xe23b3b:0x2f7de0,s*2.05,2.65,0,.75,.5,.07);P('ico',SN,s*2.5,.1,L*.55,1.1,.5,3)}
    P('box',0x8a4b1c,0,h-.02,0,4.6,.16,.2)}break;
  case 'coin':P('cyl',0xffb300,0,0,0,1,.18,1,Math.PI/2);P('cyl',0xffe27a,0,0,0,.66,.22,.66,Math.PI/2);P('gem',0xffb300,0,0,0,.45,.45,.34);break;
  case 'gem':P('gem',0x22c8ff,0,0,0,1.3,1.8,1.3);P('gem',0xbff0ff,0,.25,0,.7,.8,.7,0,.8);break;
  case 'flagL':case 'flagR':{const s=type==='flagL'?1:-1;P('cyl',WOOD,0,.9,0,.14,1.8,.14);P('box',s>0?0xe23b3b:0x2f7de0,s*.45,1.55,0,.85,.52,.07);P('ball',SN,0,1.85,0,.24)}break;
  case 'house':P('box',0xbda58c,0,1.2,0,4,2.4,3.2);P('box',WOOD,0,2.5,0,4.6,.25,3.8);P('box',SN,0,2.82,0,4.5,.45,3.7);
    for(const s of[-1,1]){P('box',0xffd76a,s*1.15,1.35,1.62,.8,.9,.06);P('box',WOOD,s*1.15,1.35,1.66,.09,.9,.06)}P('box',0x6e4426,0,.75,1.62,.8,1.5,.06);
    P('cyl',0x8b8f9a,1.2,3.4,-.6,.5,1.2,.5);P('hball',SN,1.3,4.4,-.6,.6);P('hball',SN,1.6,5.1,-.6,.45);break;
  case 'aframe':P('prism',0xe8d3ae,0,0,0,3.8,4,4);for(const s of[-1,1]){P('box',0x9c3f32,s*1.02,2.02,0,.24,4.55,4.3,0,0,s*.443);P('box',SN,s*.88,2.6,0,.2,2.6,4.36,0,0,s*.443)}
    P('box',0x6e4426,0,.75,2.02,.9,1.5,.06);P('box',0xffd76a,0,2.3,2.02,.8,.7,.06);break;
  /* горный аул: каменные дома с плоскими крышами, каждый стоит на своей террасе (низ уходит в склон) */
  /* дома Базардюзю: широкие, из песчаного камня, с глиняной плоской крышей; второй этаж отступает назад ступенькой */
  case 'terA':case 'terB':case 'terC':{
    const i=type==='terA'?0:type==='terB'?1:2,st=[0xc9a67c,0xb58f6a,0xd6b892][i],dk=0x8d6d4e,lt=0xe2c9a4,beam=0x5a3a22,clay=0xa88a66,glow=0xffcf6a,blue=0x2f7fb5;
    const box=(x,y,z,w,h,d,n)=>{P('box',st,x,y+h/2,z,w,h,d);for(let k=0;k<n;k++){const q=(k*37%10)/10-.45,r=(k*53%9)/9;P('box',k%2?dk:lt,x+q*(w-1),y+.25+r*(h-.5),z+d/2,.74,.24,.07)}
      P('box',clay,x,y+h+.1,z,w+.7,.26,d+.7);for(let k=0;k<6;k++)P('cyl',beam,x-w/2+.4+k*(w-.8)/5,y+h-.14,z+d/2+.3,.17,.8,.17,Math.PI/2);P('box',SN,x-w*.18,y+h+.27,z-.2,w*.5,.12,d*.6);P('box',SN,x+w*.33,y+h+.27,z+.5,w*.2,.1,d*.4)};
    const win=(x,y,z)=>{P('box',blue,x,y,z,.85,1,.08);P('box',glow,x,y,z+.05,.6,.76,.05);P('box',blue,x,y,z+.09,.07,.76,.03);P('box',blue,x,y,z+.09,.6,.07,.03)};
    const door=(x,y,z)=>{P('box',beam,x,y+.8,z,1.1,1.6,.1);P('box',blue,x,y+.75,z+.05,.84,1.45,.06)};
    const rug=(x,y,z,c)=>{P('box',c,x,y,z,1.1,1.5,.06);P('box',0xffd76a,x,y,z+.04,.8,1.2,.03);P('box',c,x,y,z+.06,.5,.85,.03);P('gem',0xffd76a,x,y,z+.08,.34,.5,.06)};
    P('box',dk,0,-2.4,0,6.6,4.8,5);
    if(i===0){box(0,0,.4,6.4,2.5,4.6,10);box(-.4,2.75,-1,5,2.3,2.8,7);door(1.9,0,2.72);win(-.2,1.3,2.72);win(-2,1.3,2.72);win(-1.4,3.8,.42);win(.6,3.8,.42);rug(2.2,1.9+2.05,.42,0xb8323a);P('cone',0xd8b24a,2.3,3.4,1.5,1.7,1.7,1.7);P('cone',SN,2.3,4,1.5,.8,.6,.8)}
    if(i===1){box(-1.2,0,.3,4,2.5,4.4,8);box(2,0,0,2.6,4.4,3.6,9);door(-2.2,0,2.52);win(-.5,1.3,2.52);win(2,1.4,1.82);win(2,3.3,1.82);rug(-1.2,3.55,1.6,0x2f5fa8);P('box',beam,-1.2,4.4,1.55,1.6,.08,.08);for(const s of[-.75,.75])P('cyl',beam,-1.2+s,3.5,1.55,.09,1.9,.09);
      for(const s of[-.24,.24])P('box',beam,.5+s,1.5,2.7,.09,3.4,.09,-.2);for(let k=0;k<6;k++)P('box',beam,.5,.4+k*.5,2.92-k*.1,.52,.08,.09)}
    if(i===2){box(0,0,.5,6,2.4,4.2,10);box(.5,2.6,-.9,4.6,2.2,2.8,7);box(1,4.95,-1.6,2.8,1.9,2,4);door(-1.9,0,2.62);win(0,1.3,2.62);win(1.9,1.3,2.62);win(-.6,3.6,.52);win(1.6,3.6,.52);win(1,5.9,-.58);rug(-2.1,1.7+2,.6,0x8a2f6a);P('cyl',0xd8b24a,-1.9,3,1.4,1.3,.7,1.3);P('ball',SN,-1.9,3.4,1.4,1.1,.4,1.1)}
    P('cyl',dk,i===1?2.6:-1.2,i===2?5.2:i===1?5.2:5.7,-1.2,.5,.9,.5);P('ico',SN,i===1?2.7:-1.1,i===2?6:i===1?6:6.5,-1.2,.6)}break;
  /* край крыши: каменная стена вниз, плита и торцы балок */
  case 'roofSide':P('box',0xd2b58c,0,.3,0,.7,.9,14.4);for(let i=0;i<9;i++)P('box',i%2?0x8d7052:0xb99a70,0,.35,-6.4+i*1.6,.78,.5,.7);P('box',SN,0,.8,0,.8,.14,14);break;
  case 'rug':{const c=[0xb8323a,0x2f5fa8,0x8a2f6a][v%3];P('box',c,0,0,0,3.4,.05,5);P('box',0xffd76a,0,.02,0,2.8,.05,4.3);P('box',c,0,.04,0,2.4,.05,3.8);for(const z of[-1,0,1])P('gem',0xffd76a,0,.04,z*1.15,1.1,.06,.9);for(let i=0;i<8;i++)for(const s of[-1,1])P('box',0xfff3dc,-1.5+i*.43,0,s*2.65,.08,.04,.35)}break;
  case 'roofEdge':P('box',0x8d7052,0,-1.5,1.1,19.4,2.6,1.2);for(let i=0;i<16;i++)P('box',i%3?0xa88a66:0x74593f,-9+i*1.2,-.8-(i%3)*.62,1.72,.95,.3,.08);P('box',0xe3cba4,0,.06,.5,19.8,.3,1.1);for(let i=0;i<13;i++)P('box',i%2?0x7a5a3c:0x8f6d4a,-9.2+i*1.53,.24,.5,.5,.12,1.2);for(let i=0;i<11;i++)P('cyl',0x5a3a22,-9+i*1.8,-.3,1.9,.24,.9,.24,Math.PI/2);P('box',SN,-4,.1,.3,6,.1,1.6);P('box',SN,5.4,.1,.1,4,.1,1.8);break;
  case 'tent':{const c=v?0x2f9df0:0xff7a2f;P('prism',c,0,0,0,3.4,2.3,3.8);P('prism',0xfff3dc,0,0,1.92,1.5,1.6,.06);P('prism',0x33405e,0,0,1.96,.9,1.2,.05);P('box',SN,0,2.2,0,.5,.2,3.6);P('cyl',0x8a5a33,2.4,1.6,1,.1,3.2,.1);P('box',0xffd23f,2.85,2.9,1,.9,.55,.05);
    P('cyl',0x5a3a22,-2.4,.15,1.9,.9,.3,.9);P('cone',0xff9a2f,-2.4,.6,1.9,.5,.8,.5);for(const s of[-1,1])P('ball',0xe23b3b,2.2+s*.4,.4,-.8,.7,.9,.6)}break;
  case 'warn':for(const s of[-1,1])P('cyl',0x8a5a33,s*.9,.9,0,.16,2.2,.16);P('box',0xffd23f,0,2.6,0,3,1.9,.12);P('box',0x22304c,0,2.6,-.05,3.2,2.1,.08);P('box',0x22304c,0,2.8,.08,.3,.85,.05);P('box',0x22304c,0,2.02,.08,.3,.3,.05);for(const s of[-1,1])P('box',0xe23b3b,s*1.1,2.6,.08,.25,1.5,.05,0,0,s*.3);P('box',SN,0,3.62,0,3.1,.16,.4);break;
  case 'stone':P('rock',t.rock,0,0,0,2.3,2.1,2.2,.3,.4);P('rock',t.rock2,.55,.3,.35,1.3,1.2,1.3,1,.3);P('rock',t.rock2,-.5,-.35,.2,1.2,1.1,1.2,.2,1.4);break;
  case 'chimney':P('box',0x9b8468,0,.7,0,1.5,1.9,1.4);for(let i=0;i<5;i++)P('box',i%2?0xc4a884:0x7a6248,(i%3-1)*.45,.15+i*.33,.71,.5,.22,.06);P('box',0x6b5138,0,1.7,0,1.8,.22,1.7);P('box',0x2a2420,0,1.82,0,.9,.08,.9);P('box',SN,-.4,1.86,-.3,.8,.12,.8);break;
  /* верёвка с бельём: палки и верёвка (само бельё в fork.js) */
  case 'wash':for(const s of[-1,1]){P('cyl',0x8a5a33,s*5.5,1.3,0,.18,2.8,.18);P('box',0x6b4a2e,s*5.5,2.62,0,.7,.12,.12);P('ico',SN,s*5.5,.08,0,.9,.35,.8)}P('cyl',0x8a5a33,0,1.35,-.35,.12,2.7,.12,-.14);P('box',0xe9dcc0,0,2.52,0,11,.05,.05);break;
  /* бельё на верёвке, ноль на уровне верёвки: носки, футболки, семейные трусы */
  case 'cloth':{const shirt=(x,c,c2)=>{P('box',c,x,-.62,0,.86,1.05,.09);for(const s of[-1,1])P('box',c,x+s*.56,-.33,0,.42,.38,.09,0,0,s*.35);P('box',c2,x,-.5,.05,.88,.16,.02);P('box',c2,x,-.8,.05,.88,.16,.02)};
    const sock=(x,c,c2)=>{P('box',c,x,-.42,0,.26,.8,.1);P('box',c,x-.13,-.78,0,.5,.24,.1);P('box',c2,x,-.1,.01,.28,.14,.1);P('box',c2,x-.33,-.78,.01,.14,.25,.1)};
    const pants=(x,c,c2)=>{P('box',c,x,-.34,0,.92,.5,.09);for(const s of[-1,1])P('box',c,x+s*.25,-.7,0,.4,.42,.09);for(let i=0;i<4;i++)P('box',c2,x-.34+i*.23,-.46,.045,.09,.72,.02)};
    const towel=(x,c,c2)=>{P('box',c,x,-.7,0,1.05,1.35,.07);P('box',c2,x,-1.15,.03,1.07,.14,.04);P('box',c2,x,-.3,.03,1.07,.14,.04)};
    shirt(-4.6,0xe2533f,0xffffff);sock(-3.6,0x2fb56a,0xffd23f);sock(-3.1,0x2fb56a,0xffd23f);pants(-2.15,0xffffff,0x2f7fe0);towel(-.9,0xffd23f,0xe2533f);
    shirt(.5,0x2f9df0,0xffd23f);sock(1.5,0x8a3fc4,0xffffff);sock(2,0xe2533f,0xffffff);pants(2.9,0xff9fc0,0xe23b6a);shirt(4.4,0x2fb56a,0xffffff);
    for(let i=0;i<19;i++)P('box',0xc98f4a,-4.95+i*.55,-.02,.04,.07,.2,.08)}break;
  /* змейка: забор от края до середины, край со стрелкой. Рисуем для правой стороны, левая — зеркало */
  case 'gate':{const ice=t.fork,a=ice?0x8fd4f5:0xb99a70,b=ice?0xbfeaff:0x8d7052,c=ice?0xe8faff:0xd2b58c;
    for(let i=0;i<9;i++)for(let k=0;k<3;k++)P('box',[a,b,c][(i*2+k)%3],-5.1+i*1.27+(k%2)*.3,.3+k*.58,((i+k)%2)*.12,1.22,.56,.9);
    P('box',SN,-.05,1.86,.05,11,.22,1.05);for(let i=0;i<5;i++)P('ico',SN,-4.6+i*2.3,.1,.6,1.5,.5,.9);
    P('cyl',0x8a5a33,-5.2,1.4,.5,.18,2.9,.18);P('box',0xe23b3b,-5.2,2.9,.55,2,1.25,.1);for(const s of[-1,1]){P('box',0xffffff,-5.45,2.9+s*.23,.63,.8,.2,.06,0,0,s*.75);P('box',0xffffff,-4.95,2.9+s*.23,.63,.8,.2,.06,0,0,s*.75)}}break;
  /* v: 0 сосулька, 1 гроздь сосулек, 2 ледяная глыба */
  case 'icicle':{const A=0xbfeaff,B=0xe8faff,C=0x8fd4f5;
    if(v===2){P('rock',A,0,1.1,0,2.7,2.3,2.4,.3,.4);P('rock',C,.75,.7,.4,1.6,1.4,1.6,1,.3);P('rock',B,-.6,1.5,.2,1.5,1.3,1.4,.2,1.4);P('box',C,-.7,.6,-.5,1.1,1.2,1.1,.4,.5,.3);P('rock',SN,0,2.1,-.1,1.6,.5,1.4)}
    else if(v===1){for(const[x,z,h,w,c]of[[0,0,4,1.5,A],[-.85,.2,2.9,1.1,B],[.9,-.1,3.2,1.2,C],[.35,.6,2.3,.9,B],[-.4,-.6,2.5,1,C]])P('cone',c,x,4.1-h/2,z,w,h,w,Math.PI);P('rock',B,0,4.2,0,3,1,2.2)}
    else{P('cone',A,0,2.1,0,1.8,4.2,1.8,Math.PI);P('cone',B,.45,2.9,.2,.9,2.4,.9,Math.PI);P('cone',C,-.5,2.7,-.2,.9,2.8,.9,Math.PI);P('ico',B,0,4.1,0,2.1,.8,1.9)}}break;
  case 'fall':P('rock',t.rock,0,1.05,0,2.6,2.3,2.4,.3,.4);P('rock',t.rock2,.7,.7,.4,1.5,1.4,1.5,1,.3);P('rock',t.rock2,-.6,.6,.2,1.4,1.2,1.3,.2,1.4);P('rock',SN,-.1,2,-.1,1.4,.5,1.3);break;
  /* стрелка влево у резкого поворота */
  case 'chev':P('cyl',0x8a5a33,0,.8,0,.16,1.8,.16);P('box',0xe23b3b,0,2.1,-.03,2.4,1.5,.1);for(const s of[-1,1]){P('box',0xffffff,-.1,2.1+s*.27,.06,.95,.24,.06,0,0,s*.75);P('box',0xffffff,.55,2.1+s*.27,.06,.95,.24,.06,0,0,s*.75)}P('box',SN,0,2.92,0,2.5,.16,.3);break;
  /* свод закрытого ущелья: скалы сходятся над головой, между ними лёд и сосульки */
  case 'vaultA':case 'vaultB':{const q=type==='vaultB'?1:0;for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI,x=Math.cos(a)*13.2,y=2+Math.sin(a)*15.2,ice=(i+q)%3===1;
      P('box',ice?0x8fcdf0:(i+q)%2?t.rock:t.rock2,x,y,((i*7+q*3)%5-2)*.35,6.2,ice?1.7:3+((i+q)%2)*.9,9.4,0,((i*5+q)%3-1)*.1,a-Math.PI/2);
      if(i>1&&i<7)for(let k=0;k<2;k++){const h=1.2+((i*3+k*5+q*2)%4)*.7;P('cone',k?0xdff6ff:0xaee2fb,x+(k?1.5:-1.2),y-1.4-h/2,(k?2.6:-2)+q,.6,h,.6,Math.PI)}}
    for(const s of[-1,1])P('cone',0xaee2fb,s*9.6,2.2,q?2:-2,1.3,4.6,1.3)}break;
  case 'aulA':case 'aulB':case 'aulC':{
    const st=[0xa8937a,0x9a8b7c,0xb39f82][type==='aulA'?0:type==='aulB'?1:2],dk=0x7d6d5e,lt=0xc4b196,beam=0x5a3a22,glow=0xffcf6a;
    const box=(x,y,z,w,h,d,n)=>{ /* сруб из камня: стена, швы, угловые камни, балки и снег на крыше */
      P('box',st,x,y+h/2,z,w,h,d);for(let i=0;i<n;i++){const q=(i*37%10)/10-.45,r=(i*53%9)/9;P('box',i%2?dk:lt,x+q*(w-.9),y+.25+r*(h-.5),z+d/2,.62,.26,.07)}
      for(const s of[-1,1])for(let k=0;k<h/.9-1;k++)P('box',k%2?lt:dk,x+s*(w/2-.12),y+.35+k*.9,z+d/2-.1,.4,.42,.34);
      P('box',beam,x,y+h+.06,z,w+.5,.16,d+.5);for(let k=0;k<4;k++)P('box',beam,x-w/2+.4+k*(w-.8)/3,y+h-.12,z+d/2+.25,.16,.16,.55);P('box',SN,x,y+h+.3,z,w+.35,.34,d+.35)};
    const win=(x,y,z,w=.55,h=.75)=>{P('box',beam,x,y,z,w+.2,h+.2,.08);P('box',glow,x,y,z+.05,w,h,.06);P('box',beam,x,y,z+.09,.07,h,.03);P('box',SN,x,y-h/2-.14,z+.08,w+.3,.1,.2)};
    const door=(x,y,z)=>{P('box',beam,x,y+.75,z,.95,1.5,.1);P('box',0x7a4f2c,x,y+.7,z+.05,.7,1.35,.06)};
    const balcony=(x,y,z,w)=>{P('box',beam,x,y,z+.55,w,.14,1.2);P('box',0x8a5a33,x,y+.72,z+1.1,w,.12,.12);for(let k=0;k<=4;k++)P('box',0x8a5a33,x-w/2+k*w/4,y+.38,z+1.1,.09,.7,.09);
      for(const s of[-1,1])P('box',beam,x+s*(w/2-.1),y+1.05,z+1.05,.14,2.1,.14);P('box',beam,x,y+2.1,z+.6,w+.2,.12,1.3);P('box',SN,x,y+2.24,z+.6,w+.15,.18,1.25)};
    if(type==='aulA'){P('box',dk,0,-2,0,5,4,4);box(0,0,0,4.6,2.3,3.6,9);box(-.5,2.6,-.4,3.4,2,2.6,7);door(1.3,0,1.8);win(-.2,1.2,1.82);win(-1.4,1.2,1.82);balcony(-.5,2.55,.9,3.2);win(-1.2,3.7,.92);win(.2,3.7,.92)}
    if(type==='aulB'){P('box',dk,.4,-2,0,6.4,4,4);box(-1.1,0,.2,3.4,2.1,3.4,7);box(1.8,0,-.2,2.6,3.5,3,8);door(-1.8,0,1.9);win(-.4,1.1,1.92);win(1.8,1.1,1.32);win(1.4,2.6,1.32,.45,.65);win(2.3,2.6,1.32,.45,.65);
      for(const s of[-.22,.22])P('box',0x8a5a33,.35+s,1.5,2,.09,3.4,.09,-.18);for(let k=0;k<6;k++)P('box',0x8a5a33,.35,.4+k*.5,2.2-k*.09,.5,.08,.09)} /* лестница на крышу */
    if(type==='aulC'){P('box',dk,0,-2,0,5.4,4,4);box(-.9,0,0,3.4,2.4,3.4,8);P('trunc',st,1.7,3.2,-.3,2.9,6.4,2.9);P('box',dk,1.7,6.4,-.3,2.5,.3,2.5);for(const a of[-1,1])for(const b of[-1,1])P('box',st,1.7+a*.95,6.8,-.3+b*.95,.55,.6,.55);P('box',SN,1.7,6.62,-.3,2.1,.2,2.1);
      win(1.7,2,1.02,.4,.6);win(1.7,4.2,.8,.35,.6);door(-1.7,0,1.7);win(-.3,1.3,1.72)}
    P('cyl',dk,-1.4,type==='aulA'?5.3:2.9,-.8,.45,1,.45);P('ico',SN,-1.3,type==='aulA'?6.2:3.8,-.8,.55);P('ico',SN,-1,type==='aulA'?6.9:4.5,-.8,.42)}break;
  case 'pylon':P('trunc',0x6c7690,0,5,0,1,10,1);P('box',0x3f4a63,0,9.95,0,4.6,.3,.45);for(const s of[-1,1]){P('box',0xffc21a,s*2,10.15,0,.5,.3,1.1);P('box',0x3f4a63,s*1,9.3,0,.18,1.6,.18,0,0,s*.9)}break;
  /* кресло канатки; v: сколько людей едет */
  case 'chair':{P('box',0x3b4358,0,-.9,.35,.1,1.9,.1);P('box',0x3b4358,0,-1.85,.35,1.9,.1,.1);P('box',0xd93636,0,-2.5,.35,1.9,.9,.12);P('box',0xd93636,0,-2.95,-.05,1.9,.12,.85);P('box',0xffd23f,0,-2.45,-.6,1.9,.08,.08);
    for(let i=0;i<v;i++){const x=v>1?(i?.48:-.48):0,c=TIER[(i*2+v)%5];P('ball',c,x,-2.45,-.05,.72,.95,.62);P('ball',0xffd9b8,x,-1.8,-.08,.48);P('ball',i?0x22304c:0xe23b3b,x,-1.64,-.05,.52,.36,.52);P('box',0x2b3654,x,-3.1,-.6,.5,.6,.22);P('box',i?0x2f9df0:0x21b573,x,-3.42,-.95,.42,.07,2)}}break;
  /* лыжник (v 0–3) и сноубордист (v 4): едет вниз, по -z */
  case 'skier':{const c=TIER[v%5],hat=[0xffd23f,0xe23b3b,0xffffff,0x2f9df0,0xff7ad0][v%5],pants=[0x2b3654,0x7a2f3f,0x33486d,0x2c5a4a,0x41346b][v%5];
    if(v===4){P('box',0xff7ad0,0,.08,0,.42,.08,2.5,0,.35);for(const z of[-.42,.42])P('box',pants,z*.3,.5,z,.34,.85,.34,z*.3)}
    else for(const s of[-1,1]){P('box',hat,s*.24,.07,-.1,.17,.07,2.5);P('box',hat,s*.24,.16,-1.38,.17,.06,.32,.5);P('box',pants,s*.22,.52,.05,.28,.85,.34,-.25);P('cyl',0xd9dfe8,s*.72,.72,.45,.05,1.5,.05,.7)}
    P('ball',c,0,1.25,-.08,.86,1.05,.72,-.3);for(const s of[-1,1])P('box',c,s*.52,1.15,-.12,.2,.75,.22,-.7,0,s*.45);
    P('ball',0xffd9b8,0,1.98,-.26,.56);P('ball',hat,0,2.12,-.22,.64,.5,.64);P('box',0x17203a,0,1.98,-.52,.44,.17,.1)}break;
  case 'tower':{const st=0xa89684,st2=0x8d7c6d;P('trunc',st,0,3.6,0,3.4,7.2,3.4);P('box',st2,0,7.3,0,2.9,.35,2.9);P('box',st,0,8,0,2.5,1.1,2.5);
    P('pyr',st2,0,9.5,0,2.9,2,2.9);P('pyr',SN,0,10.15,0,1.6,1.1,1.6);P('box',SN,0,7.55,0,3,.18,3);
    for(const y of[2.4,4.4,6])P('box',DARK,0,y,1.62-y*.052,.4,.7,.3);P('box',0x5a3a22,0,.8,1.6,.9,1.6,.3)}break;
  case 'fan':{const c=TIER[v%5];P('ball',c,0,.7,0,.9,1.2,.8);P('ball',0xffd9b8,0,1.6,0,.65);
    for(const q of[-1,1]){P('ball',0x17203a,q*.12,1.65,.3,.09);P('box',c,q*.6,1.55,0,.18,.85,.18,0,0,-q*.75)}P('cone',c,0,2.08,0,.6,.5,.6);P('ball',SN,0,2.36,0,.18)}break;
  case 'deer':{const b=0xa9713f;P('box',b,0,1.1,0,.6,.65,1.4);for(const q of[-1,1])for(const w of[-1,1])P('box',0x6e4426,q*.2,.4,w*.5,.14,.85,.14);
    P('box',b,0,1.65,.7,.34,.8,.34,.4);P('ball',b,0,2.05,.95,.5,.45,.7);P('ball',0xd93636,0,2.02,1.32,.17);
    for(const q of[-1,1]){P('cyl',0x5a3a22,q*.28,2.5,.8,.08,.75,.08,0,0,-q*.5);P('cyl',0x5a3a22,q*.45,2.55,.8,.06,.4,.06,0,0,q*.6)}}break;
  case 'chick':P('hball',0x9aa6bd,0,.45,0,.75,.85,.7);P('hball',DARK,0,1.02,0,.62);P('hball',SN,0,1,.16,.46,.42,.36);
    for(const q of[-1,1]){P('ball',0x111111,q*.11,1.07,.33,.1);P('ball',0x9aa6bd,q*.4,.5,0,.16,.45,.25,0,0,q*.5);P('ball',0xffa51f,q*.17,.04,.14,.22,.1,.32)}
    P('cone',0xffa51f,0,.94,.37,.15,.2,.12,Math.PI/2);break;
  case 'sheep':{const w=0xfbf6ea,k=0x3b3238; /* морда по +x */
    P('ball',w,0,1.15,0,1.9,1.35,1.4);for(const[x,y,z,r]of[[-.7,1.45,.3,.8],[.1,1.65,-.2,.9],[.6,1.4,.35,.75],[-.35,1.2,-.5,.8],[-.9,1.15,-.1,.6]])P('ball',w,x,y,z,r);
    P('ball',k,1.15,1.55,0,.72,.66,.62);P('ball',w,1.02,1.93,0,.55,.35,.55);for(const s of[-1,1]){P('ball',k,1.02,1.65,s*.42,.22,.16,.4);P('ball',SN,1.45,1.66,s*.17,.14);P('ball',0x111111,1.52,1.66,s*.18,.07)}
    for(const x of[-.55,.55])for(const z of[-.35,.35])P('box',k,x,.35,z,.2,.75,.2)}break;
  case 'dog':{const w=0xe7d3b1,k=0x8a5a33;P('ball',w,0,.85,0,1.5,.85,.8);P('ball',w,.8,1.4,0,.7);P('ball',k,1.12,1.3,0,.4,.3,.34);P('ball',0x111111,1.34,1.36,0,.12);
    for(const s of[-1,1]){P('ball',k,.72,1.72,s*.24,.24,.34,.16);P('ball',0x111111,1.08,1.55,s*.18,.09)}for(const x of[-.45,.45])for(const z of[-.25,.25])P('box',w,x,.3,z,.2,.65,.2);
    P('cyl',w,-.82,1.25,0,.18,.7,.18,0,0,.8)}break;
  case 'shepherd':{const coat=0x45506b;P('cone',coat,0,1.15,0,1.7,2.3,1.3);P('ball',0xffd9b8,0,2.45,0,.7);P('cyl',0x2e2a2a,0,2.95,0,.95,.6,.95);P('ball',0xf2f2f2,0,2.25,.27,.45,.4,.2);
    for(const s of[-1,1]){P('ball',0x17203a,s*.13,2.53,.32,.09);P('box',coat,s*.62,1.85,0,.24,.95,.24,0,0,s*.9)}P('cyl',WOOD,1.1,1.5,.1,.12,3,.12);P('torus',WOOD,.98,3,.1,.16,.16,.3)}break;
  case 'xmas':{for(let i=0;i<4;i++){const w=3.6-i*.7;P('cone',0x1f7a50,0,1.4+i*.95,0,w,1.6,w,0,i*.4)}P('cyl',WOOD,0,.4,0,.55,.8,.55);
    for(let i=0;i<22;i++){const h=i/22,a=i*2.4,r=(1.55-h*1.3);P('ball',[0xe23b3b,0xffd23f,0x2f9df0,0xff7ad0][i%4],Math.cos(a)*r,1+h*3.6,Math.sin(a)*r,.3)}
    P('gem',0xffd23f,0,5.3,0,.9,.9,.5);for(const[x,z,c]of[[-1.7,-.6,0xe23b3b],[1.6,-.9,0x2f7de0],[1,-1.7,0x21b573]]){P('box',c,x,.4,z,.8,.8,.8);P('box',0xffd23f,x,.4,z,.84,.84,.16);P('box',0xffd23f,x,.4,z,.16,.84,.84)}}break;
  case 'igloo':P('hball',0xf4f9ff,0,0,0,3.6,3.4,3.6);P('cyl',0xd5e6f7,0,.5,-1.7,1.3,1,1.3,Math.PI/2);P('box',0x17203a,0,.45,-2.22,.7,.85,.05);P('cyl',0xc3d8ee,0,.9,0,3.5,.08,3.5);break;
  case 'tea':P('box',0xb9774a,0,1,0,3,2,2.6);P('pyr',0xd93636,0,2.8,0,3.4,1.7,3);P('box',0xffe27a,-.7,1.1,-1.31,.8,.8,.05);P('box',0x5a3a22,.6,.7,-1.31,.8,1.4,.05);P('cyl',0x7d86a0,.9,3.1,.2,.45,1.1,.45);P('hball',SN,1,4,.2,.6);break;
  case 'shop':P('box',0x5f7fae,0,1.1,0,3.2,2.2,2.6);P('box',0x33486d,0,2.35,0,3.6,.3,3);P('torus',0xffc21a,0,1.3,-1.36,.8,.8,.4);P('cyl',0xf2b632,0,3.3,0,.8,1.6,.8);P('cone',0xd93636,0,4.5,0,.8,.8,.8);for(const s of[-1,1])P('box',0xd93636,s*.55,2.8,0,.4,.7,.15,0,0,s*.6);break;
  case 'rink':P('cyl',0x9fd4f5,0,.06,0,5,.1,5);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P('cyl',i%2?0xd93636:SN,Math.cos(a)*2.5,.5,Math.sin(a)*2.5,.25,1,.25);P('hball',0xffd23f,Math.cos(a)*2.5,1.1,Math.sin(a)*2.5,.35)}break;
  case 'light':for(let i=0;i<4;i++)P('cyl',i%2?0xd93636:SN,0,.55+i*1.05,0,2-i*.25,1.05,2-i*.25);P('hball',0xfff27a,0,4.8,0,1.2);P('cone',0xd93636,0,5.7,0,1.7,1,1.7);break;
  }
  return g;
}
function makeBalloon(c1,c2){
  const g=new THREE.Group(),s=new THREE.SphereGeometry(1,16,12).toNonIndexed(),p=s.attributes.position,col=[],a=new THREE.Color(c1),b=new THREE.Color(c2);
  for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,
    c=Math.floor((Math.atan2(z,x)/(Math.PI*2)+.5)*8)%2?a:b;for(let k=0;k<3;k++)col.push(c.r,c.g,c.b)}
  s.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(s,vmat);m.scale.set(2.6,3.1,2.6);g.add(m);
  part(g,'box',0x8a5a33,0,-4.6,0,1,.9,1);for(const x of[-.45,.45])part(g,'cyl',0x5a4a3a,x,-3.5,0,.05,1.6,.05,0,0,x*.6);
  return g;
}
function makeEagle(){
  const g=new THREE.Group(),b=0x5a3d2b;part(g,'ball',b,0,0,0,.6,.55,1.5);part(g,'ball',0xf5efe2,0,.15,-.8,.5);part(g,'cone',0xffc21a,0,.1,-1.15,.2,.4,.2,-Math.PI/2);part(g,'box',b,0,0,.95,.7,.1,.6);
  const wings=[-1,1].map(s=>{const w=grp(g,s*.25,.1,0);part(w,'box',b,s*.9,0,0,1.7,.1,.75);part(w,'box',0x3e2a1e,s*2.1,0,.12,.9,.08,.5);return{w,s}});
  g.userData={wings};return g;
}
function makeCabin(){const g=new THREE.Group();part(g,'box',0x3b4358,0,1.6,0,.14,1.8,.14);part(g,'box',0xd93636,0,0,0,2,1.8,1.6);part(g,'box',0xbfe6ff,0,.2,0,2.04,.8,1.2);part(g,'box',0xbfe6ff,0,.2,0,1.4,.8,1.64);part(g,'box',0xffffff,0,.98,0,2.2,.2,1.8);return g}
function makePylon(h){const g=new THREE.Group();part(g,'trunc',0x6c7690,0,h/2,0,1.3,h,1.3);part(g,'box',0x4a5368,0,h,0,3,.3,.5);return g}
function makeChest(){
  const g=new THREE.Group(),blue=0x3fa9e8,dark=0x2477b8,gold=0xffc21a;
  part(g,'box',blue,0,.85,0,3.4,1.7,2.2);for(const x of[-1.5,0,1.5])part(g,'box',dark,x,.85,0,.25,1.78,2.28);part(g,'box',gold,0,1.68,0,3.5,.2,2.3);part(g,'box',gold,0,.1,0,3.5,.22,2.3);
  part(g,'box',gold,0,1.25,1.16,.55,.65,.1);part(g,'box',0x5a3a22,0,1.18,1.23,.13,.28,.04);
  part(g,'box',0x17425f,0,1.7,0,3.1,.12,1.9);
  const lid=grp(g,0,1.78,-1.1);const top=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,3.4,16,1,false,0,Math.PI),mat(blue));top.rotation.z=Math.PI/2;top.position.set(0,0,1.1);top.scale.x=.62;lid.add(top);
  part(lid,'box',dark,0,0,1.1,3.4,.1,2.2);part(lid,'box',gold,0,-.07,1.1,2.7,.05,1.5);
  for(const x of[-1.5,0,1.5]){const r=new THREE.Mesh(new THREE.CylinderGeometry(1.13,1.13,.25,16,1,false,0,Math.PI),mat(x?dark:gold));r.rotation.z=Math.PI/2;r.position.set(x,0,1.1);r.scale.x=.64;lid.add(r)}
  g.userData={lid};return g;
}
