'use strict';
/* ---------- ОТДЕЛЬНЫЙ БЛОК «Qusar_A-frame»: живые дворы с бассейном вдоль трассы и гора Шахдаг.
   Чтобы вырезать: убери строчку <script src="js/aframe.js"></script> из index.html. Остальная игра не меняется. ---------- */
const AF={lots:[],live:[],g:new THREE.Group(),kit:null};
scene.add(AF.g);
const AF_HALF=13; /* половина длины участка вдоль трассы */

/* где стоят участки: ровные места без моста, тоннеля, обрыва и озера; стороны чередуются */
function afPlan(tr){
  const bad=['bridge','tunnel','cliff','kick','land','lake','road','start'],end=goalDist()*M,lots=[];
  let s=105,side=-1;if(chapOf(tr.level).mt)return lots; /* A-frame стоят только на Шахдаге */
  while(s<end-60){
    let ok=true;for(let q=s-AF_HALF-4;q<=s+AF_HALF+4;q+=4){const g=tr.segAt(q);if(bad.includes(g.type)&&!(g.type==='start'&&q>60)){ok=false;break}}
    if(!ok||altAt(s-AF_HALF)>2000){s+=6;continue} /* дома только ниже 2000 м */
    lots.push({s,side,y:tr.H(s),v:lots.length%4});side=-side;s+=230;
  }
  return lots;
}
/* вызывается до построения склона: под участком делаем ровную площадку */
window.afPrep=tr=>{
  AF.lots=afPlan(tr);
  const wall=tr.wall;
  tr.wall=(s,d)=>{
    const a=Math.abs(d),h=wall(s,d);if(a<=10.6)return h;
    for(const l of AF.lots){
      if(d*l.side<0)continue;const off=Math.abs(s-l.s);if(off>AF_HALF+12)continue;
      const k=smooth((AF_HALF+12-off)/10)*smooth((34-a)/6);if(k<=0)continue;
      return lerp(h,l.y-tr.H(s)-.15,k);
    }
    return h;
  };
};
/* декорации спрашивают: с какой стороны здесь участок, чтобы не сажать туда ёлки */
window.afSide=s=>{for(const l of AF.lots)if(Math.abs(s-l.s)<AF_HALF+7)return l.side;return 0};

/* канатка спрашивает место, где она не пройдёт через дом и не закроет вывеску */
window.afCable=s=>{while(AF.lots.some(l=>l.s-s>-35&&l.s-s<85))s+=8;return s};

function afText(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const afFlat=(map,w,h,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map,transparent:true,depthWrite:false},o)));
/* треугольник в плоскости XY: основание w на высоте 0, вершина на высоте h */
function afTri(w,h,color,back){const g=new THREE.BufferGeometry(),q=back?-1:1;g.setAttribute('position',new THREE.Float32BufferAttribute([-q*w/2,0,0,q*w/2,0,0,0,h,0],3));g.computeVertexNormals();
  return new THREE.Mesh(g,mat(color))}
/* отрезок-брус между двумя точками */
function afBar(p,c,x1,y1,x2,y2,z,t,depth){const len=Math.hypot(x2-x1,y2-y1);return part(p,'box',c,(x1+x2)/2,(y1+y2)/2,z,len,t,depth,0,0,Math.atan2(y2-y1,x2-x1))}

/* четыре дома одного стиля: свой цвет дерева, крыши, канта и своя высота; back — дом стоит дальше от трассы */
const AF_LOOK=[{wall:0xc4612c,seam:0x9c4a22,roof:0x2a2e36,trim:0x8e2f22,k:[1,1],car:0xd93636},
  {wall:0xd39a52,seam:0xa87434,roof:0x4a2f26,trim:0xf0e6d2,k:[1.06,.94],car:0x2f7de0,back:true},
  {wall:0xa8442f,seam:0x7f3021,roof:0x24473c,trim:0xe0b04a,k:[.94,1.08],car:0xf4f6fa},
  {wall:0xb8733c,seam:0x8c5226,roof:0x2c3a5c,trim:0xf4f1ea,k:[1,1.04],car:0x39a56a,back:true}];
const afNight=()=>theme().lit;
const afGlass=new THREE.MeshBasicMaterial({vertexColors:true});
function afHouse(v,lit){
  const key=v+(lit?'n':'d'),kit=AF.kit;if(kit.house[key])return kit.house[key];
  const o=AF_LOOK[v],glass=new THREE.Group(),house=new THREE.Group(),W=9,H=10.4,D=9;
  /* крыша: два тёмных ската и красно-коричневый кант, как на настоящем доме */
  for(const q of[-1,1]){
    afBar(house,o.roof,q*(W/2+.7),-.2,0,H+.55,0,.34,D+.6);
    afBar(house,o.trim,q*(W/2+.72),-.3,0,H+.5,D/2+.42,.46,.3);
    afBar(house,o.trim,q*(W/2+.72),-.3,0,H+.5,-D/2-.42,.46,.3);
  }
  const front=afTri(W,H,o.wall);front.position.z=D/2;house.add(front);
  const back=afTri(W,H,o.seam,true);back.position.z=-D/2;house.add(back);
  /* кирпичные швы */
  for(let y=.55;y<H-1.4;y+=.55)part(house,'box',o.seam,0,y,D/2+.01,W*(1-y/H)-.25,.04,.02);
  /* высокие окна: белые рамы, тёмное стекло с отблеском */
  const win=(x,y,w,h)=>{part(house,'box',0xf4f1ea,x,y,D/2+.06,w+.24,h+.24,.08);part(glass,'box',lit?0xffd27a:0x23384f,x,y,D/2+.12,w,h,.06);
    part(glass,'box',lit?0xfff3c4:0x6f9cc4,x-w*.18,y+h*.12,D/2+.16,w*.14,h*.6,.02);part(house,'box',0xf4f1ea,x,y,D/2+.18,.1,h,.02)};
  win(0,1.9,2.3,3.4);win(-2.35,1.45,1.25,2.5);win(2.35,1.45,1.25,2.5);
  win(0,5.55,1.9,2.4);win(-1.45,5.0,.62,1.3);win(1.45,5.0,.62,1.3);
  /* маленькое треугольное окно под коньком */
  const t1=afTri(1.25,1.45,0xf4f1ea);t1.position.set(0,7.6,D/2+.07);house.add(t1);
  const t2=afTri(.85,1,lit?0xffd27a:0x23384f);t2.position.set(0,7.75,D/2+.1);glass.add(t2);
  part(house,'box',0xd9d5cc,0,.14,D/2+1.1,W+1.2,.28,2.4); /* крыльцо */
  return kit.house[key]={body:bake(house),glass:bake(glass)};
}

/* общие детали собираются один раз и потом копируются */
function afKit(){
  if(AF.kit)return AF.kit;
  /* всё склеиваем в несколько сеток, чтобы телефон не тормозил */
  const dots=[[],[]];let n=0;for(let i=0;i<=12;i++)for(const y of[-1.55,1.55])dots[n++%2].push([-5.7+i*.95,y]);
  AF.kit={house:{},yard:{},garland:{},car:{},hi:{},dotMat:[new THREE.MeshBasicMaterial({fog:false}),new THREE.MeshBasicMaterial({fog:false})],
    dotGeo:dots.map(list=>{const q=new THREE.Group();for(const[x,y]of list)part(q,'ico',0xffffff,x,y,.05,.34);return bake(q)})};
  /* вывеска как у отеля: светится сама и видна в любое время суток */
  AF.kit.sign=afText(x=>{
    x.fillStyle='#101a33';x.beginPath();x.roundRect?x.roundRect(8,8,1008,240,46):x.rect(8,8,1008,240);x.fill();
    x.lineWidth=12;x.strokeStyle='#ffd23f';x.stroke();
    x.textAlign='center';x.textBaseline='middle';x.font='900 136px sans-serif';x.shadowColor='#ffb300';x.shadowBlur=36;
    x.fillStyle='#fff6d5';for(let i=0;i<3;i++)x.fillText('Qusar_A-frame',512,134,930);
  },1024,256);
  AF.kit.glow=afText(x=>{const g=x.createRadialGradient(128,64,8,128,64,124);g.addColorStop(0,'rgba(255,205,90,.75)');g.addColorStop(1,'rgba(255,205,90,0)');
    x.fillStyle=g;x.fillRect(0,0,256,128)},256,128);
  AF.kit.water=afText(x=>{x.fillStyle='#1fa6dd';x.fillRect(0,0,256,256);x.lineCap='round';
    for(let i=0;i<46;i++){const px=(i*97)%256,py=(i*53)%256;x.strokeStyle=i%3?'rgba(190,240,255,.55)':'rgba(10,110,170,.45)';x.lineWidth=3+i%3;
      x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+14,py-7,px+30,py);x.stroke()}},256,256);
  AF.kit.water.wrapS=AF.kit.water.wrapT=THREE.RepeatWrapping;
  /* гости: тело и отдельная рука, чтобы махать; пингвины в надувных кругах */
  AF.kit.guest=[0xd93636,0x2f9df0,0xffc21a,0x9b5de5,0x21b573].map((c,i)=>{const g=new THREE.Group();
    part(g,'cyl',0x33405e,-.2,.35,0,.28,.7,.3);part(g,'cyl',0x33405e,.2,.35,0,.28,.7,.3);part(g,'ball',c,0,1.15,0,1,1.25,.8);part(g,'ball',0xffd9b8,0,2.05,0,.72);
    part(g,'ball',i%2?0x5a3a22:0x22252e,0,2.2,-.08,.76,.62,.72);if(i%2===0){part(g,'ball',0xf4f1ea,0,2.32,0,.78,.46,.78);part(g,'ball',c,0,2.62,0,.24)}
    for(const q of[-.14,.14])part(g,'ball',0x17203a,q,2.07,.34,.09);part(g,'cyl',c,-.52,1.1,.05,.24,.8,.24,0,0,-.35);return bake(g)});
  AF.kit.arm=[0xd93636,0x2f9df0,0xffc21a,0x9b5de5,0x21b573].map(c=>{const g=new THREE.Group();part(g,'cyl',c,0,.42,0,.24,.85,.24);part(g,'ball',0xffd9b8,0,.95,0,.3);return bake(g)});
  AF.kit.swim=[0xff6fa5,0xffd23f,0x39d45a].map(c=>{const g=new THREE.Group();
    part(g,'torus',c,0,.12,0,.92,.92,.8,Math.PI/2);for(let i=0;i<4;i++){const a=i*1.57+.4;part(g,'ball',0xffffff,Math.cos(a)*.7,.26,Math.sin(a)*.7,.3,.22,.3)}
    part(g,'ball',0x26304f,0,.5,0,.95,1.15,.85);part(g,'ball',0xffffff,0,.5,.16,.7,.9,.62);part(g,'ball',0x26304f,0,1.25,0,.8);part(g,'ball',0xffffff,0,1.2,.14,.6,.5,.55);
    part(g,'cone',0xffa51f,0,1.18,.48,.2,.32,.2,Math.PI/2);for(const q of[-.17,.17])part(g,'ball',0x111827,q,1.32,.38,.12);return bake(g)});
  AF.kit.wing=(()=>{const g=new THREE.Group();part(g,'ball',0x26304f,0,.4,0,.2,.9,.36);return bake(g)})();
  return AF.kit;
}
function afLounger(p,x,z,ry){const g=grp(p,x,.42,z);g.rotation.y=ry;
  part(g,'box',0xffffff,0,.3,0,1,.14,2);part(g,'box',0xffffff,0,.68,-1.18,1,.14,1,-.75);
  for(const a of[-.4,.4])for(const b of[-.8,.8])part(g,'box',0xe4e4e4,a,.12,b,.1,.3,.1)}

/* один участок: двор, бассейн с лестницей и лежаками, дом со светящейся вывеской */
function afYard(side){
  const g=new THREE.Group(),X=d=>side*d;
  part(g,'box',0xcfc9bd,X(19.6),-.5,0,16.6,1,AF_HALF*2);          /* двор */
  part(g,'box',0x9a958a,X(11.2),-1.6,0,.6,3.4,AF_HALF*2);          /* подпорная стенка вдоль трассы */
  for(let z=-AF_HALF+1;z<=AF_HALF-1;z+=2.4)part(g,'box',0x2b2f36,X(27.6),.9,z,.18,1.8,.18);  /* забор */
  part(g,'box',0x2b2f36,X(27.6),1.55,0,.14,.3,AF_HALF*2-2);
  /* бассейн: ближе к горе, его проезжают первым */
  const px=X(14.6),pz=6.6,pw=5.8,pl=9;
  part(g,'box',0xffffff,px,.14,pz,pw+1,.28,pl+1);
  for(const q of[-.55,.55]){ /* хромированная лестница */
    part(g,'cyl',0xdfe7ee,px+q,.85,pz+pl/2+.1,.13,1.2,.13);part(g,'cyl',0xdfe7ee,px+q,.6,pz+pl/2-.9,.13,.8,.13);
    part(g,'cyl',0xdfe7ee,px+q,1.42,pz+pl/2-.4,.13,1.1,.13,Math.PI/2)}
  for(let i=0;i<3;i++)afLounger(g,X(20.6),pz-3+i*2.7,-side*1.57);
  part(g,'cyl',0x8a5a33,X(21.4),1.7,pz+5,.14,3,.14);part(g,'cyl',0xd93636,X(21.4),3.2,pz+5,2.8,.18,2.8);part(g,'cyl',0xffffff,X(21.4),3.36,pz+5,1.5,.16,1.5);
  for(const[d,z]of[[26.4,-11.5],[26.6,6],[26,11]]){part(g,'cyl',0x6b4a2e,X(d),1,z,.35,2,.35);part(g,'ico',0x2f6b3c,X(d),5,z,2,7.4,2)} /* тополя */
  for(const z of[-12,0,12])part(g,'cyl',0x4a3426,X(11.5),2.5,z,.2,5,.2); /* столбики гирлянды */
  return bake(g);
}
/* гирлянда: провисает между столбиками вдоль трассы и уходит через двор; лампочки двух групп мигают по очереди */
const afBulb=[0,1].map(()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));
function afGarland(side){
  const q=[new THREE.Group(),new THREE.Group()],wire=new THREE.Group(),col=[0xff5a4a,0xffd23f,0x4be36f,0x4fc3ff,0xff8ad0];let n=0;
  const run=(a,b,sag,k)=>{let p=null;for(let i=0;i<=k;i++){const f=i/k,x=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f)-Math.sin(f*Math.PI)*sag,z=lerp(a[2],b[2],f);
    if(p){const w=part(wire,'box',0x2a2e36,(x+p[0])/2,(y+p[1])/2,(z+p[2])/2,.05,.05,Math.hypot(x-p[0],y-p[1],z-p[2])+.05);w.lookAt(x,y,z)}
    if(i&&i<k){part(q[n%2],'ico',col[n%5],x,y-.2,z,.36);n++}p=[x,y,z]}};
  const X=d=>side*d;run([X(11.5),4.9,-12],[X(11.5),4.9,0],.9,11);run([X(11.5),4.9,0],[X(11.5),4.9,12],.9,11);run([X(11.5),4.9,12],[X(26),5.6,11],1.3,12);run([X(11.5),4.9,0],[X(26.6),5.6,1],1.3,12);
  return{bulbs:q.map(bake),wire:bake(wire)};
}
function afCar(c){const g=new THREE.Group();
  part(g,'box',c,0,.85,0,2.1,.75,4.6);part(g,'box',c,0,1.5,-.35,1.85,.75,2.6);part(g,'box',0x22344c,0,1.52,-.35,1.9,.52,2.3);part(g,'box',0x22344c,0,1.5,-.35,1.6,.55,2.66);
  part(g,'box',0x30353f,0,.52,0,2.16,.2,4.7);part(g,'box',0xffffff,0,1.95,-.35,1.7,.16,2.3); /* снег на крыше */
  for(const x of[-1,1]){for(const z of[-1.45,1.45]){part(g,'cyl',0x15181f,x*.98,.45,z,.9,.3,.9,0,0,Math.PI/2);part(g,'cyl',0xc9d0da,x*1.1,.45,z,.45,.12,.45,0,0,Math.PI/2)}
    part(g,'box',0xfff3b0,x*.7,.92,2.31,.4,.22,.06);part(g,'box',0xd92020,x*.7,.92,-2.31,.4,.2,.06)}
  return bake(g)}
/* облачко «Salam!» над гостем */
function afHi(text){return AF.kit.hi[text]||(AF.kit.hi[text]=afText(x=>{x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(6,6,244,84,40):x.rect(6,6,244,84);x.fill();
  x.beginPath();x.moveTo(108,84);x.lineTo(128,122);x.lineTo(148,84);x.fill();x.fillStyle='#22304c';x.textAlign='center';x.textBaseline='middle';x.font='900 50px sans-serif';x.fillText(text,128,50,220)},256,128))}
const AF_HI=['Salam!','Привет!','Hello!'];

/* один живой двор */
function afLot(tr,lot){
  const kit=afKit(),side=lot.side,v=lot.v,look=AF_LOOK[v],g=new THREE.Group(),X=d=>side*d,add=(geo,m=vmat,x=0,y=0,z=0,ry=0,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o};
  g.position.set(tr.C(lot.s),lot.y,-lot.s);g.rotation.y=-Math.atan(tr.dC(lot.s)); /* двор вдоль изгиба трассы */
  /* x — в сторону от трассы, z — назад, в гору (туда смотрит дом) */
  add(kit.yard[side]||(kit.yard[side]=afYard(side))).receiveShadow=true;
  const water=afFlat(kit.water,5.8,9,{transparent:false,depthWrite:true});water.rotation.x=-Math.PI/2;water.position.set(X(14.6),.3,6.6);g.add(water);
  const gl=kit.garland[side]||(kit.garland[side]=afGarland(side));add(gl.wire);gl.bulbs.forEach((b,i)=>add(b,afBulb[i]));
  /* дом: фасад смотрит на тех, кто едет, и чуть повёрнут к трассе */
  const home=new THREE.Group(),hs=afHouse(v,afNight());home.position.set(X(look.back?20.6:17.2),.1,look.back?-7:-6.4);home.rotation.y=-side*(look.back?.62:.5);g.add(home);
  for(const o of[add(hs.body,vmat,0,0,0,0,home),add(hs.glass,afGlass,0,0,0,0,home)]){o.scale.set(look.k[0],look.k[1],1);o.castShadow=o.material===vmat}
  const sign=new THREE.Group();sign.position.set(-side*1.6,10.4*look.k[1]+2.7,4.2);home.add(sign);
  const halo=afFlat(kit.glow,16,8,{blending:THREE.AdditiveBlending,fog:false});halo.position.z=-.3;sign.add(halo);
  sign.add(afFlat(kit.sign,11,2.75,{fog:false}));for(const q of[-1,1])part(sign,'cyl',0x2a2e36,q*1.6,-1.9,-.2,.18,1.6,.18);
  kit.dotGeo.forEach((q,i)=>sign.add(new THREE.Mesh(q,kit.dotMat[i])));
  /* машина гостей */
  const car=kit.car[look.car]||(kit.car[look.car]=afCar(look.car));look.back?add(car,vmat,X(13.3),0,-7.6,0):add(car,vmat,X(25),0,-.6,side*.12);
  /* гости и пингвины */
  const live={g,lot,guests:[],swim:[],drop:0,mist:0};
  [[12.7,.7],[19.2,1],[18.8,11.7]].forEach(([d,z],i)=>{const c=(v+i*2)%5,p=grp(g,X(d),0,z);p.rotation.y=-side*.45;add(kit.guest[c],vmat,0,0,0,0,p).castShadow=true;
    const arm=add(kit.arm[c],vmat,.48,1.4,.05,0,p),hi=new THREE.Sprite(new THREE.SpriteMaterial({map:afHi(AF_HI[(i+v)%3]),transparent:true,depthWrite:false,fog:false}));
    hi.scale.set(4.8,2.4,1);hi.position.y=4.4;hi.visible=false;p.add(hi);live.guests.push({p,arm,hi,i})});
  for(let i=0;i<3;i++){const p=grp(g,0,.2,0);add(kit.swim[(i+v)%3],vmat,0,0,0,0,p);const w=[-1,1].map(q=>({q,m:add(kit.wing,vmat,q*.42,.62,0,0,p)}));live.swim.push({p,w,i})}
  AF.live.push(live);return g;
}

/* огромные объёмные буквы SahDag на склоне, как знак Hollywood: стоят вразнобой, на опорах, с наклоном.
   S и D большие, остальные пониже. Контур буквы на сетке 5×7, второй список — дырка */
const AF_ABC={
  S:[[1.1,0,3.9,0,5,1.1,5,3.1,4,4.1,1.7,4.1,1.4,4.4,1.4,5.4,1.7,5.7,3.3,5.7,3.6,5.4,3.6,4.9,5,4.9,5,5.9,3.9,7,1.1,7,0,5.9,0,3.9,1.1,2.8,3.3,2.8,3.6,2.5,3.6,1.6,3.3,1.3,1.7,1.3,1.4,1.6,1.4,2.1,0,2.1,0,1.1]],
  A:[[0,0,1.4,0,1.8,1.6,3.2,1.6,3.6,0,5,0,3.2,7,1.8,7],[2.1,2.8,2.9,2.8,2.5,4.7]],
  H:[[0,0,1.4,0,1.4,2.8,3.6,2.8,3.6,0,5,0,5,7,3.6,7,3.6,4.2,1.4,4.2,1.4,7,0,7]],
  D:[[0,0,3.5,0,5,1.5,5,5.5,3.5,7,0,7],[1.4,1.35,3,1.35,3.6,1.95,3.6,5.05,3,5.65,1.4,5.65]],
  G:[[1.4,0,3.9,0,5,1.1,5,3.8,2.7,3.8,2.7,2.6,3.6,2.6,3.6,1.35,1.9,1.35,1.4,1.85,1.4,5.15,1.9,5.65,3.6,5.65,3.6,4.8,5,4.8,5,5.9,3.9,7,1.4,7,0,5.6,0,1.4]]};
/* word: буква, размер, подъём, поворот, крен */
window.afLetters=(key,word)=>{
  const kit=afKit();if(!kit[key]){
    const P=[],C=[],face=new THREE.Color(0xffffff),top=new THREE.Color(0xe3edff),side=new THREE.Color(0x6d7fa8),low=new THREE.Color(0x4b5a80),m=new THREE.Matrix4(),q=new THREE.Vector3();
    const eat=(g,mx,flat)=>{const n=g.index?g.toNonIndexed():g,a=n.attributes.position,b=n.attributes.normal;for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(mx);P.push(q.x,q.y,q.z);
      const c=flat||(b.getZ(i)>.5?face:b.getY(i)>.4?top:b.getY(i)<-.4?low:side);C.push(c.r,c.g,c.b)}};
    const gap=1.5;
    let x=0;const wide=word.reduce((s,w)=>s+5*w[1]+gap,-gap),wood=new THREE.Color(0x4a3b33);
    for(const[k,z,up,yaw,roll]of word){const[o,...holes]=AF_ABC[k],path=(T,p)=>{const s=new T();for(let i=0;i<p.length;i+=2)i?s.lineTo(p[i]-2.5,p[i+1]):s.moveTo(p[i]-2.5,p[i+1]);s.closePath();return s};
      const s=path(THREE.Shape,o);for(const h of holes)s.holes.push(path(THREE.Path,h));const g=new THREE.ExtrudeGeometry(s,{depth:1.7,bevelEnabled:false});
      m.compose(new THREE.Vector3(x+2.5*z-wide/2,up,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12,yaw,roll)),new THREE.Vector3(z,z,1));eat(g,m);
      for(const d of[-1.6,1.6]){m.compose(new THREE.Vector3(x+(2.5+d)*z-wide/2,up-1.5,-1.4),new THREE.Quaternion().setFromEuler(new THREE.Euler(.25,0,0)),new THREE.Vector3(.35,8*z,.35));eat(G.box,m,wood)}
      x+=5*z+gap}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));kit[key]=g}
  const o=new THREE.Mesh(kit[key],new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));
  o.frustumCulled=false;o.scale.setScalar(2.75);o.rotation.set(0,-.42,.05);return o;
};
const afSahDag=()=>afLetters('sahdag',[['S',1.32,0,.16,.05],['A',1,.4,-.1,-.05],['H',1,1.3,.12,.04],['D',1.32,.7,-.06,-.03],['A',1,1.9,.14,.06],['G',1,2.4,-.1,-.05]]);

/* Шахдаг: широкая гора с длинной зубчатой вершиной и отвесными скалами.
   Камера смотрит вниз по склону, поэтому гора нарисована невысокой, а низ растворяется в дымке */
function afShahdag(){
  const hz=new THREE.Color(theme().sky),mix=(c,k)=>new THREE.Color(c).lerp(hz,k);
  const rock=mix(0x716a7c,.06),dark=mix(0x4b465c,.08),light=mix(0xc6b5a2,.05),snow=mix(0xffffff,0),foot=mix(0x5d7f8c,.2);
  const top=[[-128,-46],[-98,-14],[-80,10],[-70,31],[-54,46],[-40,39],[-27,51],[-12,42],[1,54],[15,43],[29,50],[43,37],[56,41],[68,23],[90,0],[128,-46]];
  const P=[],C=[],z=-470,DX=8;
  const push=(x,y,c,dz)=>{P.push(x+DX,y,z+dz);C.push(c.r,c.g,c.b)};
  const poly=(pts,c,dz=0)=>{for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])push(p[0],p[1],c,dz)};
  for(let i=0;i<top.length-1;i++){const[x1,y1]=top[i],[x2,y2]=top[i+1],m1=Math.max(-52,y1-42),m2=Math.max(-52,y2-42);
    for(const[x,y,c]of[[x1,-95,hz],[x2,-95,hz],[x2,m2,foot],[x1,-95,hz],[x2,m2,foot],[x1,m1,foot]])push(x,y,c,0);
    poly([[x1,m1],[x2,m2],[x2,y2],[x1,y1]],y2>y1?light:rock,.3);
    if(Math.min(y1,y2)>20){
      poly([[x1,y1],[x2,y2],[x2,y2-6-(i%3)*2],[(x1+x2)/2,(y1+y2)/2-13+(i%2)*6],[x1,y1-7-(i%2)*3]],snow,.6); /* снежная шапка */
      for(let k=1;k<4;k++){const x=x1+(x2-x1)*k/4,y=y1+(y2-y1)*k/4;poly([[x-1.4,y-11],[x+1,y-13],[x+(k%2?2:-2),y-30-(k*i%4)*3]],dark,.9)} /* расщелины */
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.userData.own=true;m.frustumCulled=false;far.add(m);
  const sign=afSahDag();sign.position.set(DX+4,-51,z+26);far.add(sign);
}

/* вызывается после построения трассы */
window.afBuild=()=>{
  AF.g.traverse(o=>{if(o.isSprite)o.material.dispose();else if(o.isMesh&&o.geometry.type==='PlaneGeometry'){o.geometry.dispose();o.material.dispose()}});
  AF.g.clear();AF.live=[];
  for(const l of AF.lots)AF.g.add(afLot(TR,l));
  if(!theme().mt)afShahdag();
};
/* лампочки, вода, гости и пингвины; далёкие дворы не рисуем, чтобы телефон не тормозил */
let afLast=0;
window.afTick=()=>{
  if(!AF.kit)return;
  const dt=clamp(clock-afLast,0,.05),me=run?run.s:0,night=afNight();afLast=clock;
  const p=Math.floor(clock*3)%2;AF.kit.dotMat.forEach((m,i)=>m.color.setHex(i===p?0xfff1b0:0xff7a3d));afBulb.forEach((m,i)=>m.color.setScalar(i===p?1.15:.5));
  AF.kit.water.offset.set(clock*.05,Math.sin(clock*.7)*.05);
  for(const l of AF.live){
    const d=l.lot.s-me;l.g.visible=d>-45&&d<290;for(const q of[...l.guests,...l.swim])q.p.visible=d<150;if(!l.g.visible||d>150)continue;
    const near=d<95&&d>-12;
    for(const a of l.guests){const t=clock*7+a.i*1.9;a.p.position.y=near?Math.abs(Math.sin(t*.7))*.28:0;a.arm.rotation.z=near?-.35+Math.sin(t)*.55:-2.7;
      const k=near&&!!run&&(clock*.8+a.i*.33)%1<.72;a.hi.visible=k}
    for(const w of l.swim){const t=clock*.55+w.i*2.1,x=l.lot.side*14.6+Math.cos(t)*1.75,z=6.6+Math.sin(t)*3.1;w.p.position.set(x,.14+Math.sin(clock*3+w.i)*.07,z);
      w.p.rotation.y=near?-l.lot.side*.5:Math.atan2(-Math.sin(t)*1.75,Math.cos(t)*3.1);for(const f of w.w)f.m.rotation.z=near?-f.q*(1.9+Math.sin(clock*13+w.i)*.6):-f.q*2.5}
    if(!dt)continue;
    /* пингвины брызгаются, ночью над тёплой водой пар */
    if(near&&(l.drop-=dt)<0){l.drop=.16;const w=l.swim[Math.random()*3|0],q=w.p.getWorldPosition(V);for(let i=0;i<4;i++)emit(q.x+R(-.7,.7),q.y+.4,q.z+R(-.7,.7),R(-2,2),R(3,6.5),R(-2,2),R(.2,.42),R(.5,.8),i%2?0xffffff:0x7fd4ff,14)}
    if(night&&(l.mist-=dt)<0){l.mist=.22;const q=l.g.localToWorld(V.set(l.lot.side*14.6+R(-2.5,2.5),.5,6.6+R(-4,4)));emit(q.x,q.y,q.z,R(-.3,.3),R(.8,1.5),R(-.3,.3),1,R(1.6,2.4),0xe6eeff,0,2.2,.3)}
  }
};
