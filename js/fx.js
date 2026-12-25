'use strict';
/* ---------- снежная пыль, дым, брызги: все частицы в одном вызове отрисовки ---------- */
const PN=900;
const parts={i:0,pos:new Float32Array(PN*3),col:new Float32Array(PN*3),size:new Float32Array(PN),alpha:new Float32Array(PN),
  v:new Float32Array(PN*3),life:new Float32Array(PN),max:new Float32Array(PN),a0:new Float32Array(PN),s0:new Float32Array(PN),grow:new Float32Array(PN),grav:new Float32Array(PN)};
const pGeo=new THREE.BufferGeometry();
for(const[k,a,n]of[['position',parts.pos,3],['color',parts.col,3],['aSize',parts.size,1],['aAlpha',parts.alpha,1]])pGeo.setAttribute(k,new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage));
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{uScale:{value:600}},
  vertexShader:`attribute float aSize;attribute float aAlpha;uniform float uScale;varying vec3 vC;varying float vA;
    void main(){vC=color;vA=aAlpha;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(uScale*.14,aSize*uScale/max(1.,-m.z));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=vA*(1.-smoothstep(.55,1.,d));if(a<.02)discard;
    gl_FragColor=vec4(vC*mix(vec3(1.),vec3(.74,.84,.97),smoothstep(.3,.95,d)),a);
    #include <colorspace_fragment>
  }`});
const pPoints=new THREE.Points(pGeo,pMat);pPoints.frustumCulled=false;pPoints.renderOrder=3;scene.add(pPoints);
const tmpC=new THREE.Color();
function emit(x,y,z,vx,vy,vz,size,life,color,grav=0,grow=0,alpha=1){
  const i=parts.i++%PN,p=parts;tmpC.set(color);
  p.pos.set([x,y,z],i*3);p.col.set([tmpC.r,tmpC.g,tmpC.b],i*3);p.v.set([vx,vy,vz],i*3);p.life[i]=p.max[i]=life;p.s0[i]=size;p.grow[i]=grow;p.grav[i]=grav;p.a0[i]=alpha;p.size[i]=size;p.alpha[i]=alpha;
}
function partStep(dt){
  const p=parts;
  for(let i=0;i<PN;i++){if(p.life[i]<=0){p.alpha[i]=0;p.size[i]=0;continue}p.life[i]-=dt;const k=Math.max(0,p.life[i]/p.max[i]);
    p.v[i*3+1]-=p.grav[i]*dt;p.pos[i*3]+=p.v[i*3]*dt;p.pos[i*3+1]+=p.v[i*3+1]*dt;p.pos[i*3+2]+=p.v[i*3+2]*dt;
    p.size[i]=p.s0[i]+p.grow[i]*(1-k);p.alpha[i]=p.a0[i]*Math.min(1,k*2.2)}
  for(const n of['position','color','aSize','aAlpha'])pGeo.attributes[n].needsUpdate=true;
}
function clearParts(){parts.life.fill(0);partStep(0)}

/* ---------- колея в снегу ---------- */
const TN=230, XS=[-1,-.74,-.53,-.27,.27,.53,.74,1], TV=XS.length;
const tPos=new Float32Array(TN*TV*3),tCol=new Float32Array(TN*TV*4),tIdx=new Uint16Array((TN-1)*(TV-1)*6);
const tGeo=new THREE.BufferGeometry();
tGeo.setAttribute('position',new THREE.BufferAttribute(tPos,3).setUsage(THREE.DynamicDrawUsage));
tGeo.setAttribute('color',new THREE.BufferAttribute(tCol,4).setUsage(THREE.DynamicDrawUsage));
tGeo.setIndex(new THREE.BufferAttribute(tIdx,1).setUsage(THREE.DynamicDrawUsage));
const trailMesh=new THREE.Mesh(tGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
trailMesh.frustumCulled=false;trailMesh.renderOrder=1;scene.add(trailMesh);
let tPts=[],tLast=-99,tBreak=true;
function clearTrail(){tPts=[];tLast=-99;tBreak=true;tGeo.setDrawRange(0,0)}
function trailAdd(s,u){
  if(Math.abs(s-tLast)<1.1)return;tLast=s;tPts.push({s,u,br:tBreak});tBreak=false;if(tPts.length>TN)tPts.shift();trailBuild();
}
function trailBuild(){
  const t=theme(),snow=new THREE.Color(0xffffff).lerp(new THREE.Color(t.snow),.5),g=new THREE.Color(t.groove),g2=g.clone().multiplyScalar(.82);
  /* поперёк: край, снежный бортик, глубокий след, светлое дно */
  const C=[[snow,0],[snow,.95],[g2,.9],[g,.62],[g,.62],[g2,.9],[snow,.95],[snow,0]],Y=[.02,.2,.07,.04,.04,.07,.2,.02];
  let n=0;const N=tPts.length;
  for(let i=0;i<N;i++){const p=tPts[i],bk=TR.bank(p.s),h=TR.H(p.s)+bk*p.u,cx=TR.C(p.s)+p.u,age=Math.min(1,i/40,p.br?0:1,(tPts[i+1]&&tPts[i+1].br)?0:1);
    for(let k=0;k<TV;k++){const j=i*TV+k;tPos.set([cx+XS[k],h+Y[k]+.02+bk*XS[k],-p.s],j*3);const[c,a]=C[k];tCol.set([c.r,c.g,c.b,a*Math.max(i>N-3?.8:0,age)],j*4)}}
  for(let i=1;i<N;i++){if(tPts[i].br)continue;for(let k=0;k<TV-1;k++){const a=(i-1)*TV+k,b=a+1,c=i*TV+k,d=c+1;tIdx.set([a,b,c,b,d,c],n);n+=6}}
  tGeo.setDrawRange(0,n);tGeo.attributes.position.needsUpdate=true;tGeo.attributes.color.needsUpdate=true;tGeo.index.needsUpdate=true;
}

/* ---------- мягкая тень-пятно (падающий снег — в weather.js) ---------- */
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.35,24),new THREE.MeshBasicMaterial({color:0x2a4470,transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
shadow.renderOrder=2;scene.add(shadow);
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,2,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();

/* ---------- линии скорости поверх картинки ---------- */
const fxc=$('fx').getContext('2d'),gusts=Array.from({length:11},()=>({x:R(-.5,1.3),y:R(.24,.8),v:R(.9,1.7),l:R(.16,.42)})),streaks=Array.from({length:30},()=>({a:R(0,6.283),r:R(.3,1),w:R(.6,2.2)}));
const faces=Array.from({length:46},()=>({a:R(0,6.283),r:R(.1,1),v:R(.9,1.8)})),splats=Array.from({length:7},()=>({t:R(0,1),m:1,x:-99,y:0,r:1}));
let speedK=0,drawn=false;
function drawSpeed(dt){
  const c=fxc.canvas,w=c.width,h=c.height;
  if(speedK<.03&&WX.gust<.08&&!WX.face){if(drawn){fxc.clearRect(0,0,w,h);drawn=false}return}
  drawn=true;fxc.clearRect(0,0,w,h);const cx=w/2,cy=h*.4,M2=Math.hypot(w,h)*.62;fxc.strokeStyle='#fff';fxc.lineCap='round';
  if(speedK>=.03)for(const l of streaks){l.r+=dt*(.9+speedK*1.4);if(l.r>1){l.r=R(.34,.55);l.a=R(0,6.283)}
    const r0=l.r*M2,r1=r0+M2*.17*speedK,co=Math.cos(l.a),si=Math.sin(l.a);fxc.globalAlpha=Math.min(.75,speedK*(l.r-.3)*1.6);fxc.lineWidth=l.w;
    fxc.beginPath();fxc.moveTo(cx+co*r0,cy+si*r0);fxc.lineTo(cx+co*r1,cy+si*r1);fxc.stroke()}
  /* ветер в лицо: полосы летят из середины экрана, хлопья на миг прилипают к глазам. Середина остаётся чистой */
  if(WX.face&&st==='run'){const f=WX.face;for(const l of faces){l.r+=dt*l.v*(.5+l.r*1.6);if(l.r>1.1){l.r=R(.1,.3);l.a=R(0,6.283)}
      const r0=l.r*M2,r1=r0*(1.14+f*.2),b=Math.sin(l.r*6+l.a)*.05,x0=cx+Math.cos(l.a)*r0,y0=cy+Math.sin(l.a)*r0,x1=cx+Math.cos(l.a+b)*r1,y1=cy+Math.sin(l.a+b)*r1;
      const al=f*clamp((l.r-.14)*1.9,0,.85);fxc.beginPath();fxc.moveTo(x0,y0);fxc.quadraticCurveTo((x0+x1)/2+b*60,(y0+y1)/2,x1,y1);
      fxc.strokeStyle='#7f9bd6';fxc.globalAlpha=al*.55;fxc.lineWidth=3+l.r*6;fxc.stroke();fxc.strokeStyle='#fff';fxc.globalAlpha=al;fxc.lineWidth=1.5+l.r*4;fxc.stroke()} /* голубой край, чтобы было видно и на снегу */
    fxc.fillStyle='#fff';for(const p of splats){p.t-=dt;if(p.t<=0){p.t=p.m=R(.5,1.1);const a=R(0,6.283),q=R(.55,.95);p.x=cx+Math.cos(a)*q*w*.55;p.y=cy+Math.sin(a)*q*h*.5;p.r=R(.018,.04)*h}
      const k=p.t/p.m;fxc.globalAlpha=f*k*.75;fxc.beginPath();for(let i=0;i<7;i++){const a=i*.9+p.m*9,d=p.r*(.35+(i%3)*.22);fxc.moveTo(p.x+Math.cos(a)*d+p.r*.55,p.y+Math.sin(a)*d+(1-k)*p.r);fxc.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d+(1-k)*p.r,p.r*.55,0,6.283)}fxc.fill()}}
  /* полосы ветра поперёк экрана */
  if(WX.gust>=.08&&st==='run'){fxc.lineWidth=2;for(const g of gusts){g.x+=dt*g.v*(.6+WX.gust);if(g.x>1.5){g.x=R(-.7,-.3);g.y=R(.24,.8)}
    const len=w*g.l,x0=(WX.dir>0?g.x:1-g.x)*w,y=g.y*h,e=WX.dir*len;fxc.globalAlpha=WX.gust*.5;fxc.beginPath();fxc.moveTo(x0,y);fxc.bezierCurveTo(x0+e*.35,y-9,x0+e*.65,y+11,x0+e,y);fxc.stroke()}}
  fxc.globalAlpha=1;
}

/* ---------- фонтан монет и алмазов ---------- */
const coinGeo=()=>geo('coinPile',()=>model('coin'));
function makeFountain(geometry,cap){const m=new THREE.InstancedMesh(geometry,vmat,cap);m.frustumCulled=false;m.count=0;m.castShadow=true;scene.add(m);return{m,cap,list:[]}}
const fCoins=makeFountain(coinGeo(),150),fGems=makeFountain(geo('gemPile',()=>model('gem')),30);
function spray(f,x,y,z,n,ground,fwd=0,k=1){
  for(let i=0;i<n&&f.list.length<f.cap;i++)f.list.push({x:x+R(-.3,.3),y,z:z+R(-.3,.3),vx:R(-3.5,3.5),vy:R(6,13),vz:R(-3,3)+fwd,rx:R(0,6),ry:R(0,6),w:R(-9,9),wait:i*.012,ground,k:R(.65,.9)*k});
}
function fountainStep(f,dt){
  let n=0;
  for(const c of f.list){if(c.wait>0){c.wait-=dt;continue}
    if(c.vy!==null){c.vy-=18*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=c.w*dt;c.ry+=dt*4;const g=c.ground(c.x,c.z)+.18;
      if(c.y<g){c.y=g;if(c.vy<-4){c.vy*=-.35;c.vx*=.6;c.vz*=.6}else{c.vy=null;c.rx=Math.PI/2+R(-.3,.3)}}}
    dummy.position.set(c.x,c.y,c.z);dummy.rotation.set(c.rx,c.ry,0,'YXZ');dummy.scale.setScalar(c.k);dummy.updateMatrix();f.m.setMatrixAt(n++,dummy.matrix)}
  f.m.count=n;f.m.instanceMatrix.needsUpdate=true;
}
function clearFountains(){for(const f of[fCoins,fGems]){f.list=[];f.m.count=0}}

/* веер снега из-под санок: чем быстрее и круче спуск, тем гуще */
let sprayAcc=0;
function snowSpray(dt,x,y,z,v,down,side){
  const k=clamp((v-9)/28,0,1.25);sprayAcc+=(k*(2+down*2.4)+(side?2.5:0))*Math.min(dt,.05)*60;
  while(sprayAcc>=1){sprayAcc--;
    const q=side&&Math.random()<.65?side:(Math.random()<.5?-1:1),hard=side===q?1.6:1,cloud=Math.random()<.22;
    emit(x+q*R(.55,.95),y+R(.05,.3),z+R(-.2,1.1),q*R(2,6.5)*hard,R(1.6,5.5)*(.6+k*.5)*hard,-v*R(.62,.86),
      cloud?R(.38,.65):R(.14,.34),cloud?R(.35,.6):R(.28,.55),Math.random()<.45?0xd4e6fd:0xffffff,cloud?3:15,cloud?.9:0,cloud?.42:.95)}
}

/* брызги снега и обломки */
function burst(x,y,z,colors,n,fwd=0,size=.5){for(let i=0;i<n;i++)emit(x+R(-.6,.6),y+R(0,1),z+R(-.6,.6),R(-7,7),R(2,11),R(-7,7)-fwd,R(size*.6,size*1.4),R(.6,1.2),colors[i%colors.length],18,0)}
function powder(x,y,z,n,spread,up,fwd,size=1){for(let i=0;i<n;i++){const q=i%2?1:-1;emit(x+q*R(.5,1.6),y+R(0,.4),z+R(-.5,.8),q*R(spread*.15,spread),R(.4,up),R(-2,2)-fwd,R(.35,.8)*size,R(.35,.85),i%3?0xffffff:0xdbe9fb,5,size*1.3,.72)}}
function confetti(x,y,z,fwd){const c=[0x2f9df0,0x21b573,0x9b5de5,0xff5a36,0xffc21a,0xff6fa5];for(let i=0;i<110;i++)emit(x+R(-6,6),y+R(3,9),z+R(-4,4),R(-4,4),R(-1,7),-fwd*R(.75,1),R(.28,.5),R(1.3,2.4),c[i%6],6,0)}
