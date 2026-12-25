'use strict';
/* ---------- призрак рекорда: лучший заезд на уровне едет рядом. Потом можно отправлять другу ---------- */
const ghostMat=new THREE.MeshBasicMaterial({color:0xaee4ff,transparent:true,opacity:.34,depthWrite:false});
const ghost={g:new THREE.Group(),rec:[],acc:0,data:null};
scene.add(ghost.g);ghost.g.visible=false;ghost.g.scale.setScalar(HERO_SCALE);
function ghostStart(){
  ghost.rec=[];ghost.acc=0;
  const d=S.showGhost&&S.ghost&&S.ghost.level===S.level&&S.ghost.track===TRACK?S.ghost:null;ghost.data=d;ghost.g.visible=!!d;
  if(!d)return;
  ghost.g.clear();const h=makeHero(S.hero),b=makeBoard(S.board);h.position.y=S.board==='bath'?.5:.15;ghost.g.add(b,h);
  ghost.g.traverse(o=>{if(!o.isMesh)return;if(o.material===ink)o.visible=false;else o.material=ghostMat;o.castShadow=false});
}
/* 10 точек в секунду, компактными целыми числами */
function ghostRecord(dt,s,u,h){ghost.acc+=dt;while(ghost.acc>=.1&&ghost.rec.length<2400){ghost.acc-=.1;ghost.rec.push(Math.round(s*4),Math.round(u*10),Math.round(h*10))}}
function ghostAt(t){
  const d=ghost.data&&ghost.data.d;if(!d||d.length<6)return null;
  const n=d.length/3-1,x=Math.min(n,t*10),i=Math.min(n-1,Math.floor(x)),f=x-i;
  return{s:lerp(d[i*3],d[i*3+3],f)/4,u:lerp(d[i*3+1],d[i*3+4],f)/10,h:lerp(d[i*3+2],d[i*3+5],f)/10,done:x>=n};
}
function ghostSave(dist){
  if(ghost.rec.length<6)return;
  if(!S.ghost||S.ghost.level!==S.level||S.ghost.track!==TRACK||dist>S.ghost.dist)S.ghost={track:TRACK,way:TR.fork&&run.way||'',level:S.level,dist,d:ghost.rec.slice()};
}
