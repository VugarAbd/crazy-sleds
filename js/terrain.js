'use strict';
/* ---------- гора: высота и изгиб трассы заданы номером уровня, поэтому трасса уровня всегда одна и та же ---------- */
function mulberry(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(hash(xi,yi,s),hash(xi+1,yi,s),u),lerp(hash(xi,yi+1,s),hash(xi+1,yi+1,s),u),v)}
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

/* крыши: сколько домов подряд, длина крыши и высота ступеньки */
const ROOF={n:5,len:18,drop:2.7};
/* РАЗВИЛКА: через сколько клеток что начинается (считаем от места, где дороги разошлись).
   L: крутой спуск, резкий поворот над пропастью, закрытое ущелье. R: дорога по карнизу, справа гора, слева пропасть */
const FK={mouth:56,dive:112,bend:188,cave:170,out:30,all:500,sep:26,turn:112,back:222,hide:300};
/* левая дорога уходит в сторону: сначала слегка, в повороте круто, потом выпрямляется. Угол нигде не скачет */
const FK_L=(()=>{const a=[0];for(let t=0;t<700;t++){const q=t+.5;a.push(a[t]-(.3*smooth(q/64)+.52*smooth((q-FK.turn)/84))*(1-smooth((q-FK.back)/80)))}return a})();
/* глава с развилкой — это две трассы с общим началом. Пока игрок не выбрал, главной считается правая */
function makeTrack(level){
  if(!chapOf(level).fork)return trackOf(level,'');
  const L=trackOf(level,'L'),R=trackOf(level,'R');L.twin=R;R.twin=L;L.both=R.both={L,R};return R}
/* обвал на Белом гребне. Место и то, что случится, каждый заезд новые; онлайн у всех одинаковые */
const FALL_AT=[{fix:[[.17,'fall'],[.58,'ridge'],[.88,'ridge']],hills:[.42,.51,.74],hillsH:[.42,.5,.66,.75]},
  {fix:[[.14,'ridge'],[.45,'fall'],[.88,'ridge']],hills:[.24,.36,.75],hillsH:[.22,.3,.38,.75]},
  {fix:[[.14,'ridge'],[.42,'ridge'],[.62,'fall']],hills:[.25,.53],hillsH:[.24,.33,.53]}];
const CAPK=.17; /* уклон гребня перед обвалом */
function pickFall(level){
  if(window.__fall)return window.__fall;const on=typeof DUO!=='undefined'&&DUO.on,r=on?mulberry((DUO.k%99991)*7+level):Math.random,x=r();
  return{v:x<.7?'real':x<.9?'fake':'none',place:Math.min(2,r()*3|0),r:r()}}
function trackOf(level,way){
  const seed=level*7919+13, rnd=mulberry(seed), rr=(a,b)=>a+rnd()*(b-a);
  const raw=[0], segs=[];
  function seg(type,len,f){len=Math.round(len);const s0=raw.length-1,h=raw[s0];for(let i=1;i<=len;i++)raw.push(h+f(i,len));
    const o={type,s0,s1:s0+len};segs.push(o);return o}
  /* уклон зависит от высоты: наверху круто, внизу положе */
  const steep=()=>{const a=altAt(raw.length,level);return a>3000?1.22:a>2000?1.08:a>1200?1:.9};
  /* кусочки горы: чтобы придумать новый участок, добавь функцию сюда и впиши её в ZONES */
  const slope=(len,k,type='slope')=>{const q=k<-.12&&type!=='bridge'?k*steep():k;return seg(type,len,i=>q*i)};
  /* уклон с волнами: длина должна делиться на период, чтобы участок кончался ровно */
  const wave=(type,len,k,amp,period)=>{const q=k*steep();return seg(type,len,i=>q*i+amp*(1-Math.cos(i/period*Math.PI*2))/2)};
  const down=()=>slope(rr(56,84),-rr(.26,.33));
  const ZONES={
    steep(){slope(rr(24,30),-.27);slope(rr(58,76),-rr(.37,.42));slope(24,-.27)}, /* крутой спуск: санки сильно разгоняются */
    flat(){slope(rr(46,60),-.06);down()}, /* почти ровно: скорость падает */
    drop(){seg('kick',14,(i,n)=>1.4*(i/n)**2);const h=rr(8,11);seg('cliff',9,(i,n)=>-h*i/n);slope(rr(58,76),-.34,'land')},
    bumps(){wave('bumps',84,-.24,.8,28)},
    forest(){wave('forest',90,-.26,.9,45)},
    village(){slope(88,-.23,'village')},
    field(){wave('field',96,-.25,2.2,48)},
    rollers(){wave('rollers',88,-.23,1.3,22)},
    bridge(){slope(22,-.24);slope(50,-.16,'bridge');slope(24,-.3)},
    tunnel(){slope(84,-.28,'tunnel')},
    climb(){slope(rr(32,44),Math.min(.17,.075+raw.length/22000),'climb');down()},
    road(){slope(40,0,'road');down()},
    ice(){slope(rr(55,70),-.07,'ice');down()},
    lake(){slope(rr(70,84),-.1,'lake');down()}, /* замёрзшее озеро с прорубями, со 2-го уровня */
    /* Базардюзю */
    gorge(){slope(rr(104,128),-.29,'gorge')}, /* узкое ущелье между скал */
    icy(){slope(rr(60,80),-.3,'ice');down()}, /* ледопад: крутой голый лёд */
    scree(){wave('scree',90,-.28,.7,30)}, /* осыпь: поперёк катятся камни */
    /* Эльбрус */
    glac(){const n=hardOn()?170:116,o=slope(n,-.25,'glac');for(let q=60;q<n-20;q+=84){const s0=Math.round((o.s0+q)/2)*2,r=hash(s0,5,seed),side=r<.5?-1:1;crevs.push({s0,s1:s0+(hardOn()?8:6),bu:side*5,ru:-side*(3.2+r*2),br:!hardOn()||hash(s0,6,seed)<.55})}}, /* ледник: трещина поперёк дороги, через неё трамплин или мостик */
    track(){slope(rr(150,176),-.22,'track')}, /* укатанная трасса, по ней ходят ратраки */
    /* Монблан */
    ridge(){slope(rr(140,158),-.24,'ridge')}, /* снежный гребень, по бокам пропасть */
    serac(){slope(rr(122,138),-.25,'serac')}, /* ледяные башни падают поперёк */
    grot(){slope(136,-.24,'grot');down()}, /* синяя ледяная пещера */
    rail(){slope(440,-.25,'rail')}, /* рядом едет поезд, на крышу можно запрыгнуть */
    cross(){slope(40,0,'cross');down()}, /* переезд */
    mtun(){slope(196,-.23,'mtun');slope(30,-.22)}, /* тоннель под горой */
    tremplin(){slope(26,-.2);slope(78,-.52,'inrun');seg('lip',12,(i,n)=>1.5*(i/n)**2);seg('jland',232,i=>i<10?-.9*i:-9-(i-10)*.47);slope(24,-.2)}, /* большой трамплин */
    flake(){slope(50,-.32);slope(200,-.075,'flake')}, /* озеро: лёд ломается позади */
    fall(){const o=seg('cap',60,i=>-CAPK*i),real=fal.v==='real',goal=chap.len*M;
      if(!real)seg('cap',96,i=>-CAPK*i);else seg('brk',96,i=>-13*smooth(i/9)-.3*Math.max(0,i-9)); /* корка сверху стоит в karniz.js */
      const s1=raw.length-1;if(real)slope(fal.place===2?Math.max(200,goal+30-s1):fal.place?420:400,-.34,'avl');col={...fal,c0:o.s0,s0:o.s1,s1,e:raw.length-1};slope(50,-.28)},
    vents(){wave('vents',120,-.25,1,40)}, /* из-под снега бьёт пар */
    roofs(){seg('roofs',ROOF.n*ROOF.len,i=>-.05*i-ROOF.drop*Math.floor(i/ROOF.len));down()} /* дома ступеньками: едем по крышам */
  };
  /* старт всегда такой: прыжок, потом кочки. Дальше на первом уровне свой порядок, на остальных перемешанный */
  const fal=chapOf(level).falls?pickFall(level):null,chap=fal?{...chapOf(level),...FALL_AT[fal.place]}:chapOf(level),crevs=[],climbs=[];let col=null;let fork=null,saddle=0;
  seg('start',24,()=>0);slope(54,-.27);ZONES.drop();ZONES.bumps();
  if(way){slope(34,-.24);slope(FK.mouth,-.17,'fork');const d=raw.length-1;fork={s0:d-FK.mouth,d,e:d+FK.all};
    if(way==='L'){seg('dive',FK.dive,i=>-.2*i-.24*(i<70?i*i/140:i-35));seg('bend',FK.bend,i=>-.28*i-.16*(i<70?i-i*i/140:35));seg('cave',FK.cave,i=>-.3*i)}
    else{seg('ledge',130,i=>-.3*i);seg('ledge',120,i=>-.29*i+.45*(1-Math.cos(i/30*Math.PI*2)));seg('ledge',220,i=>-.31*i)}
    seg('out',FK.out,i=>-.26*i)}
  /* у каждой высоты свои участки: лёд и крутизна наверху, лес посередине, аул и дороги внизу */
  const DECKS=[['steep','ice','rollers','flat','drop','steep','tunnel','climb','ice','drop'],
    ['flat','steep','tunnel','drop','ice','bridge','steep','lake','bumps','climb'],
    ['forest','steep','flat','forest','bridge','drop','forest','field','climb','lake','forest','rollers'],
    ['forest','village','steep','road','field','flat','bridge','village','drop','bumps','tunnel'],
    ['village','field','road','climb','village','bridge','forest','flat','village','lake','rollers','drop'],
    ['steep','gorge','icy','drop','rollers','climb','steep','gorge','drop','flat'],
    ['gorge','icy','bridge','lake','gorge','drop','tunnel','steep','climb','icy'],
    ['scree','gorge','drop','scree','bridge','rollers','climb','forest','steep','scree','tunnel'],
    ['field','forest','village','scree','road','bridge','field','drop','roofs','lake','forest','climb'],
    ['village','roofs','road','forest','roofs','bridge','climb','village','drop','roofs','field'],
    ['steep','icy','gorge','drop','rollers','climb','steep','icy','drop','flat'],
    ['glac','icy','drop','glac','lake','gorge','glac','bridge','steep','glac','rollers'],
    ['track','rollers','climb','track','drop','tunnel','track','field','bridge','track','flat'],
    ['vents','scree','steep','vents','gorge','drop','vents','scree','bridge','lake','vents','climb'],
    ['village','road','forest','village','field','bridge','village','drop','forest','road','track'],
    ['steep','ice','drop','rollers','climb','steep','flat','icy','drop'],
    ['icy','bridge','gorge','drop','steep','climb','rollers','flat'],
    ['icy','rollers','lake','glac','drop','bridge','steep','flat','climb'],
    ['forest','field','scree','drop','bridge','forest','bumps','village','steep'],
    ['village','forest','field','bridge','village','drop','rollers','village']];
  const n0=(level-1)%CHAPTERS,deck=DECKS[n0].slice();
  if(n0)for(let i=deck.length-1;i>0;i--){const j=rnd()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
  /* лавина: один длинный ровный спуск посередине главы, от неё надо уехать */
  const lavAt=chap.lav?chap.lav*chap.len*M:0;let slide=null;
  /* резкие подъёмы (hills в главе — доли пути): разгон под горку, потом крутая стенка */
  /* седловина Эльбруса: длинный разгон с одной вершины и подъём на другую */
  if(chap.saddle){slope(26,-.26);slope(104,-.37,'dip');const o=seg('hill',80,(i,n)=>22*smooth(i/n));saddle=o.s1+5;climbs.push(o);slope(16,-.08);slope(36,-.3)}
  const hillAt=((hardOn()&&chap.hillsH)||chap.hills||[]).map(q=>q*chap.len*M),hills=[];
  /* на глубокой горе последний подъём главы большой, и в каждой главе он выше */
  const hill=()=>{const big=deepAt(level)&&hills.length===hillAt.length-1,h=big?13.2+(chap.mt===2&&chap.no===5?4:chap.mt===3?Math.min(chap.no,3):chap.no)*1.2:12.5;slope(big?74:58,-.35,'dip');const o=seg('hill',big?104:50,(i,n)=>h*smooth(i/n));o.big=big;hills.push(o);slope(14,-.1);slope(34,-.3)};
  let pi=0,fi=0;const fix=chap.fix||[];
  const need=s=>{while(raw.length<s+90){if(hillAt.length>hills.length&&raw.length>=hillAt[hills.length]&&!(lavAt&&!slide&&raw.length+150>lavAt)){hill();continue}if(fi<fix.length&&raw.length>=fix[fi][0]*chap.len*M){ZONES[fix[fi++][1]]();continue}if(lavAt&&!slide&&raw.length>=lavAt){slide=slope(236,-.3,'slide');slope(24,-.2);continue}let z=deck[pi++%deck.length];if((z==='village'||z==='road')&&altAt(raw.length,level)>2000)z='forest';ZONES[z]()}};

  const sm=i=>{let a=0;for(let j=i-2;j<=i+2;j++)a+=raw[j<0?0:j];return a/5};
  const H=s=>{if(s<=0)return 0;need(s);const i=Math.floor(s),f=s-i;return lerp(sm(i),sm(i+1),f)};
  const slopeAt=s=>(H(s+1)-H(s-1))/2;
  const segAt=s=>{need(s);for(let i=segs.length-1;i>=0;i--)if(s>=segs[i].s0)return segs[i];return segs[0]};
  const p1=rr(0,6.28),p2=rr(0,6.28);
  const C0=s=>s<40?0:smooth((s-40)/150)*(10*Math.sin(s/97+p1)+4*Math.sin(s/43+p2));
  /* насколько каждая дорога развилки ушла в сторону */
  const offR=t=>t<=0?0:FK.sep*smooth(t/85);
  const offL=t=>{if(t<=0)return 0;const i=Math.min(698,Math.floor(t));return lerp(FK_L[i],FK_L[i+1],Math.min(1,t-i))};
  const C=fork?s=>C0(s)+(way==='L'?offL:offR)(s-fork.d):C0;
  /* насколько круто стоят стены каньона на каждом участке */
  const WIDE={slide:.5,roofs:.05,scree:.9,forest:.3,field:.07,village:.09,road:.1,bridge:.45,tunnel:.45,bumps:.6,climb:.8,hill:.8,dip:.8,glac:.4,track:.35,vents:.7,ice:.6,lake:.07,dive:.6,bend:.6,ledge:.6,out:.6,ridge:.3,cap:.3,brk:.3,avl:.55,serac:.6,grot:.05,mtun:.05,rail:.2,cross:.1,inrun:.35,lip:.35,jland:.5,flake:.05};
  const zoneK=s=>{let a=0;for(const o of[-14,-5,5,14])a+=WIDE[segAt(Math.max(0,s+o)).type]??1;return a/4};
  /* ущелье: отвесные скалы у самой трассы */
  const hasG=deck.includes('gorge'),inG=s=>{let a=0;for(const o of[-12,-4,4,12])if(segAt(Math.max(0,s+o)).type==='gorge')a+=.25;return a};
  /* гребень обрывается с двух сторон; над тоннелем и пещерой стоит гора */
  const inFix=(s,m)=>{const g=segAt(Math.max(0,s));return smooth((s-g.s0+m)/14)*smooth((g.s1-s+m)/14)};
  const wall=(s,d)=>{const h=wall0(s,d),a=Math.abs(d);
    if(fix.length&&a>6.6){const k=segAt(Math.max(0,s)).type;if(col&&(k==='cap'||k==='brk'))return lerp(h,-Math.min(78,(a-6.6)*(2.3+vnoise(s/14,d<0?1.5:7.5,seed+31)*1.6)),smooth((s-col.c0)/14)*smooth((col.s1-s)/14));if(k==='ridge')return lerp(h,-Math.min(78,(a-6.6)*(2.3+vnoise(s/14,d<0?1.5:7.5,seed+31)*1.6)),inFix(s,0));if((k==='mtun'||k==='grot')&&a>12)return lerp(h,Math.min(24,(a-12)*3.6),inFix(s,8))}
    if(!hasG||a<=7.3)return h;const k=inG(s);if(!k)return h;const side=d<0?0:1;
    return lerp(h,Math.min(19,(a-7.3)*(2.1+1.7*vnoise(s/15,side*5.1,seed+11)))+(a>11?vnoise(s/8,a/6+side*17,seed+12)*6:0),k)};
  /* развилка: сначала между дорогами вырастает скала, дальше она обрывается в пропасть */
  const gap=t=>(offR(t)-offL(t))/2, narrow=t=>way==='R'?smooth((t-110)/24)*(1-smooth((t-330)/30)):0, lip=t=>10-3.8*narrow(t);
  const bank=t=>way==='L'?.24*smooth((t-FK.turn)/60)*(1-smooth((t-FK.back)/60)):0;
  const wallF=(s,d)=>{
    const t=s-fork.d;if(t<-70||t>FK.all+30)return wall(s,d);
    const a=Math.abs(d),inner=t>0&&(way==='L'?d>0:d<0),side=d<0?0:1,dm=gap(t),h0=H(s),bk=bank(t)*clamp(d,-10,10);
    const cliff=x=>Math.min(20,Math.max(0,x-8.6)*(2.1+1.7*vnoise(s/15,side*5.1,seed+11)))+(x>12?vnoise(s/8,x/6+side*17,seed+12)*6:0);
    if(!inner){const x=Math.max(0,a-5*smooth((t+50)/40)*(1-clamp(dm/14,0,1))),k=smooth((t-2)/34)*(1-smooth((t-FK.all+25)/25));
      const to=way==='L'?cliff(x):Math.min(42,Math.max(0,x-9.4)*(1.5+1.5*vnoise(s/17,3.3,seed+13)))+(x>13?vnoise(s/9,x/7,seed+14)*8:0);
      return lerp(wall(s,d<0?-x:x),to,k)+bk}
    const h2=T.twin.H(s),near=t<FK.hide+40?dm:99,w=Math.max(.5,Math.min(dm*.8,6)),rh=Math.min(15,dm*1.5);
    const ridge=lerp(h0,Math.max(h0,h2)+rh,Math.pow(clamp((a-(near-w))/w,0,1),.7))-h0;
    const l=lip(t),deep=Math.min(h0,h2)-52-h0,hole=lerp(0,deep,Math.pow(clamp((a-l)/(Math.min(near,l+9)-l),0,1),.75))+(way==='R'&&a>46?(a-46)*3.2*smooth((t-FK.hide-38)/90):0);
    let y=lerp(ridge,hole,smooth((dm-14)/9));
    if(way==='L')y=lerp(y,lerp(cliff(a),deep,smooth((a-22)/36)),smooth((t-FK.hide+20)/20)); /* снаружи скала над ущельем плавно уходит вниз */
    return lerp(y+bk,wall(s,d),smooth((t-FK.all+25)/25))};
  /* где можно рулить. В повороте справа нет края: не удержался — улетел */
  const lim=s=>{const h=half(s);if(!fork)return[-h,h];const t=s-fork.d;if(t<0||t>FK.all+20)return[-h,h];
    const dm=gap(t),free=dm-Math.min(dm*.8,6)-.6;
    if(way==='L')return[-8.4+smooth((t-FK.hide+15)/20)*.9,t>FK.turn-6&&t<FK.back+44?14:lerp(Math.min(8.4,free),7.5,smooth((t-FK.back-44)/26))];
    return[Math.max(-(lip(t)-1.5),-free),8.4]};
  const wall0=(s,d)=>{const a=Math.abs(d);if(a<=6.3)return 0;const side=d<0?0:1,g=segAt(Math.max(0,s));
    if(g.type==='bridge'&&s>g.s0&&s<g.s1)return -(19+vnoise(s/9,d/7,seed+3)*6)+Math.max(0,a-28)*1.5;
    if(a<=10)return 0;let h;
    if(a<=13)h=(a-10)*.45;else{const o=vnoise(s/120,side*9.3,seed),n=vnoise(s/13,a/8+side*31,seed+1);
      h=1.35+Math.min(25,(a-13)*(.08+1.55*o*o))*(.55+.9*n)+(a>22?(n-.5)*8:0)}
    if(s<80)h*=clamp((s-25)/55,.1,1);return h*zoneK(s)};
  /* ширина, в которой можно рулить: на мосту уже, и сужается плавно */
  const half=s=>{let h=BAL.half;for(const g of segs)if(g.type==='bridge')h=Math.min(h,4.6+Math.max(g.s0-4-s,s-g.s1-2,0)*.3);else if(g.type==='cap'||g.type==='brk')h=Math.min(h,6.4+Math.max(g.s0-s,s-g.s1,0)*.25);else if(g.type==='gorge')h=Math.min(h,6.5+Math.max(g.s0+6-s,s-g.s1+6,0)*.25);return h};
  /* во сколько раз дорога длиннее, когда идёт наискосок: чтобы в повороте сани не ускорялись сами */
  const stretch=s=>{if(!fork)return 1;const t=s-fork.d;if(t<=0||t>FK.hide+10)return 1;const o=way==='L'?offL:offR;return Math.hypot(1,o(t+1)-o(t))};
  const T={level,stretch,hills,crevs,climbs,saddle,H,slope:slopeAt,segAt,kind:s=>segAt(s).type,C,dC:s=>(C(s+1)-C(s-1))/2,wall:fork?wallF:wall,half,lim,segs,need,seed,way,fork,gap:s=>fork?gap(s-fork.d):99,bank:s=>fork?bank(s-fork.d):0,get slide(){return slide},get col(){return col}};
  return T;
}

/* ---------- поверхность горы кусками ---------- */
const COLS=[-72,-54,-41,-32,-25,-20,-16,-13,-11.5,-10,-7.5,-6.4,-6.2,-5,-2.5,0,2.5,5,6.2,6.4,7.5,10,11.5,13,16,20,25,32,41,54,72];
const CH=48,STEP=2,ROWS=CH/STEP+1;
const groundMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const chunks=new Map();
/* до каких кусков видны обе дороги */
const twinTo=T=>Math.floor((T.fork.d+FK.hide+22)/CH);
function buildChunk(TR,idx){
  const pos=[],col=[];
  if(TR.fork&&idx>=Math.floor(TR.fork.d/CH)&&idx<=twinTo(TR)){for(const w of'LR')chunkTris(TR.both[w],idx,true,pos,col)}
  else chunkTris(TR,idx,false,pos,col);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,groundMat);m.receiveShadow=true;m.frustumCulled=true;return m;
}
/* cut — половина развилки: своя дорога до середины между двумя */
function chunkTris(TR,idx,cut,pos,col){
  const t=theme(),snow=new THREE.Color(t.snow),rock=new THREE.Color(t.rock),rock2=new THREE.Color(t.rock2),iceC=new THREE.Color(0x8fcdf6),tar=new THREE.Color(0x59606e),
    shoulder=new THREE.Color(0x9aa1ad),blue=new THREE.Color(t.groove),stone=new THREE.Color(0x8d93a3),wood=new THREE.Color(0xa06d3f),wood2=new THREE.Color(0x875a32),
    grass=new THREE.Color(t.grass),river=new THREE.Color(t.groove).lerp(new THREE.Color(0x3f7fb5),.55),trod=new THREE.Color(0xc4b7a8),clay=new THREE.Color(0xa88a66),face=new THREE.Color(0x9b8468),gravel=new THREE.Color(t.rock).lerp(new THREE.Color(t.snow),.35),c=new THREE.Color(),P=[];
  const deepC=new THREE.Color(t.sky).lerp(new THREE.Color(t.groove),.45),fk=TR.fork;
  for(let r=0;r<ROWS;r++){const s=idx*CH+r*STEP,cx=TR.C(s),h=TR.H(s),row=[],mid=cut?Math.max(0,TR.gap(s)):0;
    for(let k=0;k<COLS.length;k++){let d=COLS[k],z=-s;const inn=cut&&(TR.way==='L'?d>0:d<0);if(inn)d=TR.way==='L'?Math.min(d,mid):Math.max(d,-mid);let y=h+TR.wall(s,d);if(TR.crevs.length&&Math.abs(d)<60&&TR.crevs.some(q=>s>q.s0&&s<q.s1))y=h-19-hash(k,idx,5)*4;
      if(!inn&&Math.abs(d)>12){const j=hash(Math.round(s/STEP),k,TR.seed);d+=(j-.5)*2.2;y+=(j-.5)*Math.min(3,(Math.abs(d)-12)*.25)}
      row.push([cx+d,y,z])}
    P.push(row)}
  const a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3();
  const tri=(p,q,w,r,k)=>{
    if(cut&&Math.abs(p[0]-q[0])+Math.abs(p[0]-w[0])+Math.abs(q[0]-w[0])<.02)return; /* сжатые столбцы на стыке */
    a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);b.set(w[0]-p[0],w[1]-p[1],w[2]-p[2]);n.crossVectors(a,b).normalize();
    const s=idx*CH+(r+.5)*STEP,d=(COLS[k]+COLS[k+1])/2,seg=TR.segAt(Math.max(0,s)),noise=hash(r+idx*31,k,7);
    const low=(p[1]+q[1]+w[1])/3-TR.H(idx*CH+(r+.5)*STEP);
    if(seg.type==='bridge'&&Math.abs(d)<6.3&&s>seg.s0&&s<seg.s1)c.copy(Math.abs(d)>5?stone:r%2?wood:wood2).multiplyScalar(.94+noise*.12);
    else if(seg.type==='bridge'&&low<-13&&Math.abs(d)<24)c.copy(river).multiplyScalar(.92+noise*.16);
    else if(seg.type==='mtun'&&Math.abs(d)<12.4)c.copy(tar).multiplyScalar(Math.abs(d)>9?1.25:.72+noise*.06);
    else if(seg.type==='road'&&s>seg.s0+9&&s<seg.s1-9)c.copy(tar).multiplyScalar(.95+noise*.08);
    else if(seg.type==='road'&&s>seg.s0+6&&s<seg.s1-6)c.copy(shoulder);
    else if(seg.type==='roofs'&&Math.abs(d)<10&&s>seg.s0){const p=(s-seg.s0)%ROOF.len;const hi=Math.floor((s-seg.s0)/ROOF.len)%2;c.copy(p<2.4?face:clay);if(hi)c.lerp(stone,.4);c.multiplyScalar(.96+noise*.08);if(p>2.4&&vnoise(d/3.4,s/5,TR.seed+21)>.52)c.lerp(snow,.88)}
    else if(fk&&low<-9&&s>fk.d&&s<fk.e)c.copy(noise<.5?rock:rock2).multiplyScalar(.93+noise*.14).lerp(deepC,clamp((-low-6)/40,0,.94)); /* пропасть тает в тумане */
    else if((seg.type==='ridge'||seg.type==='cap'||seg.type==='brk')&&low<-8)c.copy(noise<.5?rock:rock2).lerp(snow,noise*.3).lerp(deepC,clamp((-low-8)/46,0,.95));
    else if(TR.crevs.length&&low<-3&&TR.crevs.some(q=>s>q.s0-2&&s<q.s1+2))c.copy(iceC).lerp(snow,noise*.3).lerp(new THREE.Color(0x123a66),clamp(-low/15,0,.95)); /* трещина: голубой лёд темнеет вниз */
    else if(n.y<(Math.abs(d)<11?.55:.74))c.copy(noise<.5?rock:rock2).multiplyScalar(.93+noise*.14);
    else{c.copy(snow);const drift=vnoise(d/9,s/17,TR.seed+5);
      if(Math.abs(d)<10){if((seg.type==='ice'||seg.type==='lake'||seg.type==='flake')&&s>0)c.lerp(iceC,.8+noise*.2);else c.lerp(blue,.05+drift*.2+(k%2?.07:0)+noise*.04);
        if(seg.type==='forest')c.lerp(blue,.14);if(seg.type==='glac')c.lerp(iceC,.22+noise*.2);if((seg.type==='track'||seg.type==='inrun'||seg.type==='jland')&&k%2)c.lerp(blue,.2);if(seg.type==='grot'||seg.type==='serac')c.lerp(iceC,seg.type==='grot'?.7:.25+noise*.2);if(seg.type==='vents'&&noise>.7)c.lerp(gravel,.22);if(seg.type==='village'&&Math.abs(d)<7)c.lerp(trod,.3+noise*.15);if(seg.type==='scree'&&noise>.62)c.lerp(gravel,.55);if(seg.type==='ledge')c.lerp(gravel,clamp((vnoise(d/3,s/7,TR.seed+23)-.45)*1.3,0,.4));if(seg.type==='bend'||seg.type==='cave')c.lerp(iceC,.35+noise*.3)}
      else{c.lerp(blue,drift*.3+noise*.06);
        /* чем ниже, тем меньше снега по сторонам: проступает трава */
        const low=clamp((1500-altAt(s,TR.level))/1500,0,1);if(low>0&&Math.abs(d)>11&&vnoise(d/7+40,s/12,TR.seed+9)<low*.72)c.lerp(grass,.78-noise*.18)}
      if(n.y<.93)c.lerp(blue,Math.min(.5,(.93-n.y)*2.2))}
    for(const v of[p,q,w]){pos.push(v[0],v[1],v[2]);col.push(c.r,c.g,c.b)}};
  for(let r=0;r<ROWS-1;r++)for(let k=0;k<COLS.length-1;k++){const p=P[r][k],q=P[r][k+1],u=P[r+1][k],v=P[r+1][k+1];tri(p,q,u,r,k);tri(q,v,u,r,k)}
}
function shapeGround(TR,s,all){
  const from=Math.floor((s-72)/CH),to=Math.floor((s+310)/CH);
  for(const[i,m]of chunks)if(i<from||i>to){scene.remove(m);m.geometry.dispose();chunks.delete(i)}
  let built=0;
  for(let i=from;i<=to;i++)if(!chunks.has(i)){const m=buildChunk(TR,i);chunks.set(i,m);scene.add(m);if(!all&&++built>=1)break}
}
function clearGround(){for(const[,m]of chunks){scene.remove(m);m.geometry.dispose()}chunks.clear()}
