'use strict';
/* ---------- сцена, свет, материалы и простые «кирпичики» моделей ---------- */
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const damp=(k,dt)=>1-Math.exp(-k*dt);

const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
const DPR=devicePixelRatio||1;let autoRatio=Math.min(DPR,2.25),autoShadow=true;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(66,1,.5,900);
const hemi=new THREE.HemisphereLight(0xdfecff,0x84a2d8,1.95);
const sun=new THREE.DirectionalLight(0xfff0d8,1.65);
scene.add(hemi,sun,sun.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0007;sun.shadow.normalBias=.06;
Object.assign(sun.shadow.camera,{left:-28,right:28,top:34,bottom:-34,near:1,far:140});
function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const f=$('fx');f.width=innerWidth;f.height=innerHeight}
function quality(){sun.castShadow=S.quality==='high'||S.quality==='auto'&&autoShadow;
  renderer.setPixelRatio(S.quality==='high'?Math.min(DPR,2.75):S.quality==='low'?Math.min(DPR,1.25):autoRatio);resize()}
addEventListener('resize',resize);

const mats={}, mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,flatShading:true}));
const G={box:new THREE.BoxGeometry(1,1,1),ball:new THREE.SphereGeometry(.5,10,8),cone:new THREE.ConeGeometry(.5,1,7),
  cyl:new THREE.CylinderGeometry(.5,.5,1,8),torus:new THREE.TorusGeometry(.75,.3,10,20),rock:new THREE.DodecahedronGeometry(.5),
  ico:new THREE.IcosahedronGeometry(.5,0),gem:new THREE.OctahedronGeometry(.45),hball:new THREE.SphereGeometry(.5,22,16),
  pyr:new THREE.ConeGeometry(.707,1,4),trunc:new THREE.CylinderGeometry(.36,.5,1,4)};
G.pyr.rotateY(Math.PI/4);G.trunc.rotateY(Math.PI/4);
G.prism=(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})();
/* клин: спереди (z=1) ноль, сзади (z=0) полная высота */
G.wedge=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(1,0);s.lineTo(0,1);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2);return g})();
function part(p,g,c,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){
  const m=new THREE.Mesh(G[g],mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);p.add(m);return m}
const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};

/* мультяшные материалы и обводка для героев */
const grad=new THREE.DataTexture(new Uint8Array([125,195,255]),3,1,THREE.RedFormat);grad.needsUpdate=true;
const toons={}, toon=c=>toons[c]||(toons[c]=new THREE.MeshToonMaterial({color:c,gradientMap:grad}));
const ink=new THREE.MeshBasicMaterial({color:0x17203a,side:THREE.BackSide});
function hp(p,g,c,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,line=true){
  const m=part(p,g==='ball'?'hball':g,c,x,y,z,sx,sy,sz,rx,ry,rz);m.material=toon(c);
  if(line){const o=new THREE.Mesh(m.geometry,ink);o.scale.set(1+.07/sx,1+.07/sy,1+.07/sz);m.add(o)}return m}

/* склеиваем детали в одну сетку: намного меньше нагрузка на телефон */
const vmat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}), baked={};
function bake(g){
  const pos=[],nor=[],col=[];g.updateMatrixWorld(true);
  g.traverse(m=>{if(!m.isMesh)return;const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrixWorld);
    const a=q.attributes.position.array,n=q.attributes.normal.array,c=m.material.color;
    for(let i=0;i<a.length;i+=3){pos.push(a[i],a[i+1],a[i+2]);nor.push(n[i],n[i+1],n[i+2]);col.push(c.r,c.g,c.b)}q.dispose()});
  const out=new THREE.BufferGeometry();
  for(const[k,v]of[['position',pos],['normal',nor],['color',col]])out.setAttribute(k,new THREE.Float32BufferAttribute(v,3));
  return out;
}
const geo=(key,make)=>baked[key]||(baked[key]=bake(make()));
function solid(key,make,shadows){const m=new THREE.Mesh(geo(key,make),vmat);m.castShadow=shadows;return m}
