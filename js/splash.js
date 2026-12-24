'use strict';
/* ---------- ЗАСТАВКА VugiSoft (около 4 секунд, касание пропускает).
   V — ущелье, по которому едет пингвин, точка над i — сначала он сам, потом снежок, o — тёплое окно домика.
   Чтобы поставить свою: замени этот файл. Чтобы убрать: удали строчки с js/splash.js и <canvas id="splash"> из index.html ---------- */
(()=>{
const cv=$('splash');if(!cv)return;
if(window.__test&&!window.__splash){cv.remove();return}
const c=cv.getContext('2d'),TAU=Math.PI*2,WIPE=3.15,END=4.05;
const flakes=Array.from({length:80},()=>[Math.random(),Math.random(),Math.random()]);
let W=0,H=0,t=0,U=40,ox=0,by=0,back=null,puffs=[],done=false,fired={},skipped=false;
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const eo=k=>1-Math.pow(1-clamp(k,0,1),3), seg=(a,b)=>clamp((t-a)/(b-a),0,1), rnd=mulberry(7);
const bounce=k=>{k=clamp(k,0,1);const n=7.56,d=2.75;return k<1/d?n*k*k:k<2/d?n*(k-=1.5/d)*k+.75:k<2.5/d?n*(k-=2.25/d)*k+.9375:n*(k-=2.625/d)*k+.984375};

/* буквы: линии в долях высоты строчной буквы, низ на нуле */
const line=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])};
const GL={
  V:{w:1.8,d:[c=>{c.moveTo(0,-2.05);c.lineTo(.7,-.42);c.quadraticCurveTo(.9,.02,1.1,-.42);c.lineTo(1.8,-2.05)}],cap:[]},
  u:{w:.8,d:[c=>{c.moveTo(0,-.88);c.lineTo(0,-.4);c.arc(.4,-.4,.4,Math.PI,0,true);c.moveTo(.8,-.88);c.lineTo(.8,0)}],cap:[[0,-1.03,.16],[.8,-1.03,.16]]},
  g:{w:.86,d:[c=>{c.moveTo(.86,-.44);c.arc(.43,-.44,.43,0,TAU);c.moveTo(.86,-.88);c.lineTo(.86,.16);c.quadraticCurveTo(.86,.56,.43,.56);c.quadraticCurveTo(.16,.56,.04,.42)}],cap:[[.4,-1,.2]]},
  i:{w:0,d:[line(0,-.88,0,0)],cap:[]},
  S:{w:1,d:[c=>{c.moveTo(.97,-1.3);c.bezierCurveTo(.82,-1.68,.06,-1.72,.06,-1.2);c.bezierCurveTo(.06,-.74,1,-.92,1,-.42);c.bezierCurveTo(1,.12,.14,.1,0,-.3)}],cap:[[.5,-1.74,.22]]},
  o:{w:.88,d:[c=>{c.moveTo(.88,-.44);c.arc(.44,-.44,.44,0,TAU)}],cap:[[.44,-1.02,.2]]},
  f:{w:.62,d:[c=>{c.moveTo(.62,-1.42);c.quadraticCurveTo(.24,-1.62,.24,-1.1);c.lineTo(.24,0)},line(0,-.84,.54,-.84)],cap:[[.46,-1.68,.17]]},
  t:{w:.6,d:[c=>{c.moveTo(.24,-1.36);c.lineTo(.24,-.3);c.quadraticCurveTo(.26,.02,.6,-.04)},line(0,-.88,.56,-.88)],cap:[[.24,-1.52,.17]]}};
/* порядок слева направо, отступ перед буквой, когда падает */
const WORD=[['V',0,.18],['u',.02,.26],['g',.42,.36],['i',.46,.46],['S',.52,.56],['o',.4,.66],['f',.34,.76],['t',.3,.86]];
let X=[],total=0;{let x=0;for(const[k,gap]of WORD){x+=gap;X.push(x);x+=GL[k].w}total=x}
const VX=X[0],IX=X[3];

function layout(){
  const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
  U=Math.min((W-30)/(total+.4),H*.1,88);ox=(W-total*U)/2;by=Math.round(H*.47);
  /* небо, гора и снег рисуются один раз */
  back=document.createElement('canvas');back.width=cv.width;back.height=cv.height;const b=back.getContext('2d');b.setTransform(d,0,0,d,0,0);
  const g=b.createLinearGradient(0,0,0,by);g.addColorStop(0,'#0b1440');g.addColorStop(.5,'#3a3f92');g.addColorStop(.82,'#c9708f');g.addColorStop(1,'#ffbf8c');b.fillStyle=g;b.fillRect(0,0,W,H);
  const q=mulberry(3);for(let i=0;i<60;i++){b.globalAlpha=.25+q()*.6;b.fillStyle='#fff';b.beginPath();b.arc(q()*W,q()*by*.6,.5+q()*1.1,0,TAU);b.fill()}b.globalAlpha=1;
  /* Шахдаг: длинная зубчатая вершина */
  const top=[[-.1,.5],[.06,.72],[.15,.9],[.24,1.12],[.32,1.04],[.4,1.2],[.48,1.1],[.56,1.24],[.64,1.12],[.72,1.18],[.8,.98],[.92,.78],[1.1,.52]],mh=Math.min(H*.25,W*.62);
  const far=(k,dx,col)=>{b.fillStyle=col;b.beginPath();b.moveTo(-20,by+20);top.forEach(([x,y],i)=>b.lineTo((x*1.25-.12+dx)*W,by-y*mh*k-(i%2)*4));b.lineTo(W+20,by+20);b.fill()};
  far(1.12,.16,'#7d5c9c');far(1,-.02,'#4d4a8c');
  top.forEach(([x,y],i)=>{if(!i||i>top.length-2)return;const x0=(x*1.25-.14)*W,y0=by-y*mh-(i%2)*4,r=W*.068;if(y<.9)return;
    b.fillStyle='#ffe6dc';b.beginPath();b.moveTo(x0,y0-1);b.lineTo(x0+r,y0+r*.75);b.lineTo(x0+r*.45,y0+r*.55);b.lineTo(x0+r*.1,y0+r*.95);b.lineTo(x0-r*.4,y0+r*.5);b.lineTo(x0-r*.9,y0+r*.8);b.fill()});
  const hz=b.createLinearGradient(0,by-mh*.7,0,by);hz.addColorStop(0,'rgba(255,190,150,0)');hz.addColorStop(1,'rgba(255,196,160,.75)');b.fillStyle=hz;b.fillRect(0,by-mh*.7,W,mh*.7+20);
  /* ёлки на гребне */
  const pine=(x,y,k,col,sn)=>{for(let i=0;i<3;i++){const w=k*(.62-i*.14),yy=y-k*(.25+i*.42);b.fillStyle=col;b.beginPath();b.moveTo(x-w,yy);b.lineTo(x,yy-k*.75);b.lineTo(x+w,yy);b.fill();
    b.fillStyle=sn;b.beginPath();b.moveTo(x-w*.45,yy-k*.41);b.lineTo(x,yy-k*.75);b.lineTo(x+w*.45,yy-k*.41);b.lineTo(x+w*.12,yy-k*.33);b.lineTo(x-w*.12,yy-k*.42);b.fill()}};
  for(let i=0;i<16;i++){const x=(i+q()*.8)/15*W;pine(x,by+4,U*(.35+q()*.35),'#3b3f7c','#a9b0e2')}
  /* снежный склон */
  const s=b.createLinearGradient(0,by,0,H);s.addColorStop(0,'#fff');s.addColorStop(.3,'#dbe7ff');s.addColorStop(1,'#8fabe6');b.fillStyle=s;b.beginPath();b.moveTo(0,by+6);b.quadraticCurveTo(W*.5,by-U*.12,W,by+8);b.lineTo(W,H);b.lineTo(0,H);b.fill();
  b.fillStyle='rgba(120,150,220,.22)';for(const[y,a]of[[.62,.05],[.76,-.06],[.9,.05]]){b.beginPath();b.moveTo(0,H*y);b.quadraticCurveTo(W*.5,H*(y+a),W,H*(y-.02));b.lineTo(W,H*(y+.05));b.quadraticCurveTo(W*.5,H*(y+a+.03),0,H*(y+.03));b.fill()}
  const k=Math.min(W*.2,H*.1);pine(W*.03,H*.86,k,'#24477a','#eef5ff');pine(W*.98,H*.8,k*.85,'#24477a','#eef5ff');pine(W*.9,H*.97,k*1.25,'#1d3a68','#fff');pine(W*.13,H*1.0,k*1.05,'#1d3a68','#fff');
}

function puff(x,y,n,sp,up,size,col='#fff'){for(let i=0;i<n;i++)puffs.push({x:x+(rnd()-.5)*U*.5,y,vx:(rnd()-.5)*sp*2,vy:-rnd()*up,r:size*(.4+rnd()*.8),l:.35+rnd()*.45,m:.8,col})}
function drawPuffs(dt){
  for(const p of puffs){p.l-=dt;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}puffs=puffs.filter(p=>p.l>0);
  for(const p of puffs){c.globalAlpha=Math.min(1,p.l*3.5);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*(1.3-p.l*.5),0,TAU);c.fill()}c.globalAlpha=1}

const stroke=(g,w,col,part)=>{c.lineWidth=w;c.strokeStyle=col;for(const d of g.d){c.beginPath();d(c);c.stroke()}};
function letter(k,x,y,sx,sy){
  const g=GL[k],gold=k==='V';c.save();c.translate(x+g.w*U/2,y);c.scale(U*sx,U*sy);c.translate(-g.w/2,0);c.lineCap='round';c.lineJoin='round';
  if(gold){const q=seg(WORD[0][2],WORD[0][2]+.38);if(q<=0){c.restore();return}if(q<1)c.setLineDash([4.6*eo(q),9])}
  c.save();c.translate(0,.13);stroke(g,.46,'#101a45');c.restore();
  if(k==='o'){ /* круглое окно: тёплый свет и рама */
    const w=c.createLinearGradient(0,-.9,0,0);w.addColorStop(0,'#fff1b8');w.addColorStop(1,'#ffab3d');c.fillStyle=w;c.beginPath();c.arc(.44,-.44,.44,0,TAU);c.fill();
    c.fillStyle='#7a3b1c';c.fillRect(.4,-.84,.08,.8);c.fillRect(.04,-.48,.8,.08)}
  stroke(g,.46,'#101a45');
  const f=c.createLinearGradient(0,-1.7,0,.4);if(gold){f.addColorStop(0,'#fff0a0');f.addColorStop(.45,'#ffc21a');f.addColorStop(1,'#ff7d2a')}else{f.addColorStop(0,'#fff');f.addColorStop(.55,'#cfeaff');f.addColorStop(1,'#7fbcf5')}
  stroke(g,.3,f);c.save();c.translate(-.045,-.045);stroke(g,.06,'rgba(255,255,255,.75)');c.restore();c.setLineDash([]);
  c.fillStyle='#fff';for(const[a,b,r]of g.cap){c.beginPath();c.ellipse(a,b,r*1.15,r*.55,0,0,TAU);c.ellipse(a-r*.6,b+r*.32,r*.5,r*.4,0,0,TAU);c.ellipse(a+r*.65,b+r*.36,r*.42,r*.42,0,0,TAU);c.fill()}
  c.restore();
}

/* пингвин сбоку, смотрит вправо; k — размер, a — наклон */
function penguin(x,y,k,a,sq=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k/sq,k*sq);c.lineJoin='round';c.lineWidth=.09;c.strokeStyle='#17203a';
  const el=(x,y,rx,ry,col,r=0,o=true)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);c.fill();if(o)c.stroke()},wv=Math.sin(t*26)*.12;
  c.fillStyle='#21b573';c.beginPath();c.moveTo(-.25,-1.25);c.quadraticCurveTo(-.9,-1.5+wv,-1.45,-1.2-wv);c.lineTo(-1.35,-.92-wv);c.quadraticCurveTo(-.8,-1.2+wv,-.2,-.98);c.fill();c.stroke(); /* шарф */
  el(-.52,-.9,.16,.5,'#26304f',.9+wv*2);
  el(0,-.72,.62,.72,'#26304f');el(.2,-.66,.42,.56,'#fff',0,false);
  el(.62,-.34,.3,.16,'#ffa51f',-.2);
  el(0,-.16,1.02,.36,'#2f9df0');for(let i=-2;i<3;i++)el(i*.38,-.13,.09,.07,'#ffd23f',0,false);
  c.fillStyle='#21b573';c.beginPath();c.ellipse(.06,-1.2,.5,.17,0,0,TAU);c.fill();c.stroke();
  el(.1,-1.62,.54,.52,'#26304f');el(.3,-1.56,.34,.35,'#fff',0,false);
  c.fillStyle='#ffa51f';c.beginPath();c.moveTo(.52,-1.62);c.lineTo(.98,-1.46);c.lineTo(.52,-1.34);c.closePath();c.fill();c.stroke();
  el(.38,-1.7,.085,.12,'#17203a',0,false);el(.41,-1.74,.03,.04,'#fff',0,false);
  c.fillStyle='#e23b3b';c.beginPath();c.moveTo(-.36,-1.94);c.quadraticCurveTo(-.35,-2.5,-.95,-2.42+wv);c.quadraticCurveTo(-.2,-2.85,.5,-2.02);c.closePath();c.fill();c.stroke();
  c.save();c.translate(.06,-1.99);c.rotate(-.1);c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,.5,.13,0,0,TAU);c.fill();c.stroke();c.restore();el(-.98,-2.4+wv,.16,.16,'#fff');
  c.restore();
}

/* путь пингвина: прыжок в V, вниз, вверх, сальто, посадка точкой на i и прыжок за край */
const Vp=k=>{ /* точка на внутренней стороне V, k 0..1 */
  const x=k*1.8,y=x<.7?-2.05+x/.7*1.63:x>1.1?-.42-(x-1.1)/.7*1.63:-.42+.24*Math.sin((x-.7)/.4*Math.PI)*.9;
  const a=x<.7?1.166:x>1.1?-1.166:lerp(1.166,-1.166,(x-.7)/.4);return[ox+(VX+x)*U+Math.sin(a)*U*.17,by+y*U-Math.cos(a)*U*.17,a]};
function ride(){
  const k=U*.4;
  if(t<1.05||t>2.62)return;
  if(t<1.3){const q=seg(1.05,1.3),[x,y]=Vp(.03);penguin(lerp(x-W*.42,x,q),lerp(y-H*.2,y,q*q),k,lerp(.2,1.0,q));return}
  if(t<1.78){const q=seg(1.3,1.78),e=q<.5?2*q*q:1-2*(1-q)*(1-q)*.92-.0,[x,y,a]=Vp(clamp(.03+e*.94,0,1));penguin(x,y,k,a);if(rnd()<.8)puff(x,y,1,50,90,U*.07);return}
  const[lx,ly]=Vp(.97),ix=ox+IX*U,iy=by-1.0*U;
  if(t<2.2){const q=seg(1.78,2.2);penguin(lerp(lx,ix,q),lerp(ly,iy,q)-Math.sin(q*Math.PI)*U*1.5,k,-1.166+(1.166-TAU)*eo(q));return}
  if(t<2.36){const q=seg(2.2,2.36);penguin(ix,iy,k,0,1-Math.sin(q*Math.PI)*.3);return}
  const q=seg(2.36,2.62);penguin(lerp(ix,W+U*2,q),iy-Math.sin(q*Math.PI*.8)*U*2.1,k,lerp(-.5,.4,q));
}

const note=(id,at,f)=>{if(t>=at&&!fired[id]){fired[id]=1;if(!skipped||at>=WIPE)f()}};
/* звук только там, где он разрешён без касания (приложение) */
const snd=f=>{if(typeof ac!=='undefined'&&ac&&ac.state==='running')f()};
function draw(dt){
  c.clearRect(0,0,W,H);c.drawImage(back,0,0,W,H);
  /* падающий снег */
  c.fillStyle='#fff';for(let i=0;i<80;i++){const[a,b,d]=flakes[i],z=.4+d*.9,x=((a*(W+20)+Math.sin(t*1.3+i)*12+12+t*14*z)%(W+20))-10,y=((b*(H+20)+t*(40+60*z))%(H+20))-10;c.globalAlpha=.35+z*.4;c.beginPath();c.arc(x,y,z*2.1,0,TAU);c.fill()}c.globalAlpha=1;
  /* буквы */
  WORD.forEach(([k,,at],i)=>{const g=GL[k],x=ox+X[i]*U;
    if(k==='V'){letter(k,x,by,1,1);note('V',at,()=>snd(()=>tone(300,.4,'triangle',.08,900)));return}
    const q=seg(at,at+.55);if(q<=0)return;const e=bounce(q),hit=at+.2,sq=t>hit?Math.exp(-(t-hit)*9)*Math.sin((t-hit)*30)*.16:0;
    c.fillStyle='rgba(60,80,150,.25)';c.beginPath();c.ellipse(x+g.w*U/2,by+U*.2,(g.w/2+.35)*U*e,U*.13,0,0,TAU);c.fill();
    letter(k,x,by-(1-e)*(by+U*2),1+sq,1-sq);note('l'+i,hit,()=>{puff(x+g.w*U/2,by+2,12,110,150,U*.11);snd(()=>tone(140+i*12,.12,'sine',.12,60))})});
  /* точка над i: снежок остаётся, когда пингвин прыгнул дальше */
  if(t>2.34){const q=eo(seg(2.34,2.5)),r=U*.23*(q<1?q*1.25:1+Math.max(0,.25-(t-2.5)*2));c.fillStyle='#101a45';c.beginPath();c.arc(ox+IX*U,by-1.34*U+U*.05,r*1.36,0,TAU);c.fill();
    const g=c.createRadialGradient(ox+IX*U-r*.3,by-1.34*U-r*.3,r*.1,ox+IX*U,by-1.34*U,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#a9d3fb');c.fillStyle=g;c.beginPath();c.arc(ox+IX*U,by-1.34*U,r,0,TAU);c.fill()}
  note('jump',1.78,()=>snd(()=>sfx.jump()));note('dot',2.2,()=>{puff(ox+IX*U,by-U,10,90,120,U*.08);snd(()=>sfx.gem())});
  /* блики на буквах */
  const gl=seg(2.5,3.05);if(gl>0&&gl<1)for(let i=0;i<3;i++){const[x,y]=[[X[4]+.3,-1.62],[VX+1.8,-2.05],[X[7]+.24,-1.4]][i],s=Math.sin(clamp(gl*1.6-i*.25,0,1)*Math.PI)*U*.5;if(s<=0)continue;
    c.fillStyle='#fff';c.save();c.translate(ox+x*U,by+y*U);c.rotate(gl*1.5);c.beginPath();for(let j=0;j<8;j++){const r=j%2?s*.16:s;c.lineTo(Math.cos(j*Math.PI/4)*r,Math.sin(j*Math.PI/4)*r)}c.fill();c.restore()}
  ride();
  /* подпись и название игры */
  c.textAlign='center';c.textBaseline='middle';const p1=eo(seg(1.5,1.9)),p2=eo(seg(1.95,2.4)),fs=Math.min(W*.098,U*1.02);
  c.globalAlpha=p1;c.fillStyle='#4a62a8';c.font=`700 ${fs*.46}px system-ui,Roboto,sans-serif`;c.fillText(L('представляет','presents'),W/2,by+U*1.45+(1-p1)*14);
  if(p2>0){c.globalAlpha=p2;c.save();c.translate(W/2,by+U*2.55);c.scale(1.35-.35*p2,1.35-.35*p2);c.font=`900 ${fs}px system-ui,Roboto,sans-serif`;c.lineJoin='round';c.lineWidth=fs*.2;c.strokeStyle='#fff';
    const s=L('БЕЗУМНЫЕ САНИ','CRAZY SLEDS');c.strokeText(s,0,0,W-30);c.fillStyle='#1d2c5c';c.fillText(s,0,0,W-30);c.restore()}c.globalAlpha=1;
  drawPuffs(dt);
  if(t>WIPE)wipe();
}
/* большой пингвин пролетает, снежная волна за ним открывает меню */
function wipe(){
  const q=seg(WIPE,END),e=q*q*.35+q*.65,fx=lerp(-.35*W,1.75*W,e),py=H*.7+Math.sin(q*7)*H*.015,K=Math.min(W*.2,H*.13),lag=Math.max(W*.1,40);
  note('wipe',WIPE,()=>snd(()=>sfx.launch()));
  const edge=y=>fx-lag-Math.abs(y-py)/H*W*.55+Math.sin(y/H*14+t*9)*W*.02,N=26;
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath();c.moveTo(-10,-10);for(let i=0;i<=N;i++)c.lineTo(edge(i/N*H),i/N*H);c.lineTo(-10,H+10);c.fill();c.globalCompositeOperation='source-over';
  for(let l=0;l<3;l++){c.fillStyle=['#c3d9fb','#e6f0ff','#fff'][l];for(let i=0;i<=N;i++){const y=(i+(l*.37))/N*H,r=W*(.075-l*.014)*(.75+.5*Math.sin(i*2.4+l*1.7+t*6));c.beginPath();c.arc(edge(y)+(1-l)*W*.028,y,Math.max(4,r),0,TAU);c.fill()}}
  for(let i=0;i<34;i++){const a=(i*.618)%1,b=(i*.377+q*1.4)%1,y=py+(a-.5)*H*(.25+b*.9);c.globalAlpha=(1-b)*.9;c.fillStyle='#fff';c.beginPath();c.arc(edge(y)-b*W*.45,y-b*30,W*.018*(1-b*.6)+1.5,0,TAU);c.fill()}c.globalAlpha=1;
  penguin(fx,py+K*.4,K,-.1+Math.sin(q*9)*.06);
}
function finish(){if(done)return;done=true;window.splashHold=false;cv.remove();removeEventListener('resize',layout);if(!freshRules)menuPopups()}
/* первое касание не ждёт конца, а сразу запускает снежную волну */
window.splashSkip=()=>{if(done)return false;if(t<WIPE){t=WIPE;skipped=true;puffs=[]}return true};
let last=0,n=0;
function tick(now){
  if(done)return;const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
  if(++n>2)step(dt);else draw(0);
  if(!done)requestAnimationFrame(tick);
}
function step(dt){
  t+=dt;if(calm&&t<2.6){t=2.6}if(t>=WIPE){window.splashHold=false;cv.style.pointerEvents='none';cv.style.background='none'}
  if(t>=END){finish();return}draw(dt);
}
layout();addEventListener('resize',layout);window.splashHold=true;
if(location.protocol==='file:')audioStart();
cv.addEventListener('pointerdown',e=>{e.preventDefault();splashSkip()});
window.__sp={step,get t(){return t},get done(){return done}};
draw(0);if(!window.__test)requestAnimationFrame(tick);
})();
