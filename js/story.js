'use strict';
/* ---------- КНИГА: история перед первым запуском. Все рисунки сделаны кодом, страница = текст + функция рисунка.
   Новая страница = новая запись в PAGES. Показать снова: настройки ⚙️ → История. Убрать: удали js/story.js из index.html ---------- */
(()=>{
const K='#17203a',TAU=Math.PI*2,W=360,H=390;
let box=null,c=null,cv=null,page=0,t=0,raf=0,last=0,onEnd=null,busy=false,said={};
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const seg=(a,b)=>clamp((t-a)/(b-a),0,1),ease=k=>1-Math.pow(1-clamp(k,0,1),3),once=(id,at,f)=>{if(t>=at&&!said[id]){said[id]=1;if(typeof ac!=='undefined'&&ac&&ac.state==='running')f()}};
const pop=at=>{const k=seg(at,at+.35);return k<=0?0:k>=1?1:1+Math.sin(k*Math.PI)*.18-(1-k)*(1-k)};

/* ---------- кисти ---------- */
const at=(x,y,k,a,f)=>{c.save();c.translate(x,y);c.rotate(a||0);Array.isArray(k)?c.scale(k[0],k[1]):c.scale(k,k);f();c.restore()};
const oval=(x,y,rx,ry,col,o=3,r=0)=>{c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,TAU);c.fillStyle=col;c.fill();if(o){c.lineWidth=o;c.strokeStyle=K;c.stroke()}};
const shape=(d,col,o=3)=>{const p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(o){c.lineWidth=o;c.strokeStyle=K;c.stroke(p)}};
const rope=(d,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d))};
const grad=(y0,y1,...q)=>{const g=c.createLinearGradient(0,y0,0,y1);q.forEach((v,i)=>g.addColorStop(i/(q.length-1),v));return g};
const sky=(...q)=>{c.fillStyle=grad(0,H,...q);c.fillRect(0,0,W,H)};
function mountain(x,y,k,rock='#6f7fb0',dark='#5a6898',snow='#fff'){at(x,y,k,0,()=>{
  shape('M-190 0L-140 -70L-112 -58L-70 -130L-46 -118L-18 -176L6 -160L28 -182L58 -140L84 -150L120 -84L144 -92L200 0z',rock,0);
  shape('M28 -182L58 -140L84 -150L120 -84L144 -92L200 0H70L52 -60L66 -96L34 -120z',dark,0);
  shape('M-70 -130L-46 -118L-18 -176L6 -160L28 -182L58 -140L84 -150L98 -124L80 -118L66 -128L48 -106L30 -126L10 -108L-6 -130L-24 -104L-44 -96L-58 -108L-84 -106z',snow,0)})}
const ground=(y,col='#fff',b=14)=>{c.fillStyle=col;c.beginPath();c.moveTo(-5,y+b);c.quadraticCurveTo(W*.5,y-b,W+5,y+b*.6);c.lineTo(W+5,H+5);c.lineTo(-5,H+5);c.fill()};
const pine=(x,y,k,col='#2b7a5c')=>at(x,y,k,0,()=>{shape('M-4 0H4V-12H-4z','#6b4326',0);for(let i=0;i<3;i++){const w=26-i*6,q=-10-i*17;shape(`M${-w} ${q}L0 ${q-30}L${w} ${q}z`,col,0);shape(`M${-w*.45} ${q-17}L0 ${q-30}L${w*.45} ${q-17}L${w*.1} ${q-12}z`,'#fff',0)}});
const home=(x,y,k,lit=true,col='#b3977a')=>at(x,y,k,0,()=>{shape('M-34 0V-38H34V0z',col,2.5);for(const[a,b]of[[-26,-30],[8,-12],[18,-31],[-14,-9]]){c.fillStyle='#00000018';c.fillRect(a,b,11,5)}shape('M-39 -38H39V-45H-39z','#5a3a22',2);shape('M-37 -45Q-30 -55 -12 -51Q4 -58 18 -51Q34 -54 37 -45z','#fff',2);
  shape('M-22 -25H-8V-12H-22z',lit?'#ffcf6a':'#33456b',2);shape('M9 0V-23H23V0z','#6e4426',2)});
function snow(n,vx,vy,size=2.2,a=.9){c.fillStyle='#fff';for(let i=0;i<n;i++){const z=.45+(i*.377%1)*.8,x=(((i*.61803%1)*(W+20)+t*vx*z+Math.sin(t+i)*6)%(W+20)+W+20)%(W+20)-10,y=((i*.75488%1)*(H+20)+t*vy*z)%(H+20)-10;c.globalAlpha=a*z;c.beginPath();c.arc(x,y,size*z,0,TAU);c.fill()}c.globalAlpha=1}
function bubble(x,y,text,k,tail=0,col='#fff'){if(k<=0)return;at(x,y,k,0,()=>{c.font='800 15px system-ui,Roboto,sans-serif';const rows=text.split('\n'),w=Math.max(...rows.map(r=>c.measureText(r).width))/2+12,h=rows.length*9+8;
  c.lineJoin='round';c.beginPath();c.roundRect?c.roundRect(-w,-h,w*2,h*2,13):c.rect(-w,-h,w*2,h*2);c.lineWidth=3;c.strokeStyle=K;c.stroke();c.fillStyle=col;c.beginPath();c.moveTo(tail*.5-8,h-3);c.lineTo(tail,h+15);c.lineTo(tail*.5+8,h-3);c.stroke();c.fill();
  c.beginPath();c.roundRect?c.roundRect(-w,-h,w*2,h*2,13):c.rect(-w,-h,w*2,h*2);c.fill();c.fillStyle=K;c.textAlign='center';c.textBaseline='middle';rows.forEach((r,i)=>c.fillText(r,0,(i-(rows.length-1)/2)*18+1))})}

/* пингвин; o: look [x,y], wing [левое, правое], step, baby, band, hat, scarf, papaha, tash (усы), specs, shut, mouth */
function peng(x,y,k,o={}){const b=o.baby,main=b?'#8b97b2':'#26304f',[lx,ly]=o.look||[0,0],[w1,w2]=o.wing||[.25,.25],st=Math.sin(o.step||0)*(o.step?1:0);
  at(x,y,k,o.a||0,()=>{c.lineJoin=c.lineCap='round';
    oval(-13,-3-Math.max(0,st)*7,12,6,'#ffa51f');oval(13,-3-Math.max(0,-st)*7,12,6,'#ffa51f');
    for(const[s,w]of[[-1,w1],[1,w2]])at(s*27,-46,1,-s*w,()=>oval(s*3,17,8.5,21,main,3,-s*.12));
    oval(0,-34,30,34,main);oval(0,-30,21,26,'#fff',0);
    if(o.scarf){oval(0,-60,24,8,'#21b573');shape(`M12 -58Q${30+Math.sin(t*6)*4} -62 46 ${-52+Math.sin(t*7)*6}L43 ${-41+Math.sin(t*7)*6}Q28 -50 10 -48z`,'#21b573')}
    at(0,-82,1,o.tilt||0,()=>{oval(0,0,28,26,main);oval(-9,2,13,15,'#fff',0);oval(9,2,13,15,'#fff',0);
      if(o.shut)for(const s of[-1,1]){c.lineWidth=3;c.strokeStyle=K;c.beginPath();c.arc(s*10,-2,5,.2,Math.PI-.2);c.stroke()}
      else for(const s of[-1,1]){oval(s*10+lx*4,-3+ly*5,4.6,5.6,K,0);oval(s*10+lx*4+1.6,-5.5+ly*5,1.8,2,'#fff',0)}
      if(o.cross)for(const s of[-1,1])rope(`M${s*17} -15L${s*5} -10`,K,3.5);
      if(o.specs)for(const s of[-1,1]){c.lineWidth=2.5;c.strokeStyle='#8a5a33';c.beginPath();c.arc(s*10,-2,9,0,TAU);c.stroke()}
      shape(o.mouth?'M-9 8L0 5L9 8L0 13z M-7 13L0 21L7 13z':'M-9 8L0 5L9 8L0 17z','#ffa51f',2.5);
      if(o.tash)shape('M0 9Q-12 5 -19 14Q-9 16 0 12Q9 16 19 14Q12 5 0 9z','#e9e4da',2);
      for(const s of[-1,1])if(!o.tash)oval(s*18,9,4,2.6,'#ff9fb0',0);
      if(o.band){shape('M-28 -10Q0 -20 28 -10L27 -18Q0 -28 -27 -18z','#e23b3b',2.5);shape(`M26 -15L${42} ${-20+Math.sin(t*9)*4}L38 ${-8+Math.sin(t*9)*4}z`,'#e23b3b',2.5)}
      if(o.hat){shape(`M-24 -17Q-18 -46 ${22} -44Q12 -34 25 -17z`,'#e23b3b');shape('M-27 -15Q0 -25 27 -15L26 -23Q0 -33 -26 -23z','#fff',2.5);oval(24,-43,6,6,'#fff',2.5)}
      if(o.papaha){shape('M-25 -14Q-30 -44 -20 -46Q0 -52 20 -46Q30 -44 25 -14Q0 -22 -25 -14z',o.papaha,3);for(let i=0;i<7;i++)oval(-18+i*6,-25-(i%2)*11,4,4,'#ffffff30',0)}
      if(o.shell){shape('M-27 -8L-20 -17L-12 -9L-4 -18L4 -9L12 -18L20 -9L27 -14Q26 -42 0 -43Q-26 -42 -27 -8z','#fff3dc')}
    })})}
const chick=(x,y,k,o={})=>peng(x,y,k,Object.assign({baby:1},o));

/* безумные сани: те же, что на иконке. open 0..1 — глаза */
function sled(x,y,k,a,open=1,talk=0){at(x,y,k,a,()=>{c.lineJoin=c.lineCap='round';
  rope('M-112 92H84Q146 92 140 36',K,29);rope('M-112 92H84Q146 92 140 36','#ffc21a',14);rope('M-66 46V88M54 46V88',K,29);rope('M-66 46V88M54 46V88','#b9672c',14);
  shape('M-108 -30Q-108 -62 -76 -62H74Q142 -62 142 -4Q142 54 84 54H-76Q-108 54 -108 22z','#e8413c',12);rope('M-84 -44H60','#ff9a94',9);
  if(open>.5){at(50,4,[1,1+talk*.25],0,()=>{shape('M-66 0Q-2 22 74 -6Q72 42 10 42Q-56 42 -66 0z','#5a1020',9);shape('M-59 5Q-2 23 69 0L66 13Q2 34 -54 18z','#fff',0)});shape(`M24 38Q12 ${92+Math.sin(t*8)*6} -34 84Q-62 78 -56 58Q-26 66 -14 32z`,'#ff7f9c',8)}else rope('M-6 24Q50 34 112 16',K,9);
  oval(22,-52,41,41*Math.max(.12,open),open>.15?'#fff':'#c93530',10);oval(96,-46,31,31*Math.max(.12,open),open>.15?'#fff':'#c93530',10);
  if(open>.6){const q=Math.sin(t*3)*4;oval(34+q,-64,15,15,K,0);oval(39+q,-69,5,5,'#fff',0);oval(90-q,-34,10,10,K,0);oval(93-q,-37,3.5,3.5,'#fff',0);rope('M-26 -98L34 -112M78 -98L126 -86',K,13)}})}
const cube=(x,y,k,o)=>{chick(x,y-3*k,k*.62,o);at(x,y,k,0,()=>{c.globalAlpha=.55;shape('M-30 0V-62Q-30 -68 -24 -68H24Q30 -68 30 -62V0Q30 4 24 4H-24Q-30 4 -30 0z','#8fdcff',0);c.globalAlpha=1;shape('M-30 0V-62Q-30 -68 -24 -68H24Q30 -68 30 -62V0Q30 4 24 4H-24Q-30 4 -30 0z',null,3);rope('M-20 -54V-34M-11 -57V-48','#fff',5)})};

/* ---------- страницы ---------- */
const PAGES=[
 {ru:'В ауле у подножия Шахдага вылупился пингвинёнок. Все птенцы сразу ищут маму. А этот посмотрел <b>наверх, на вершину</b>.',
  en:'In a village at the foot of Shahdag a baby penguin hatched. Every chick looks for its mum first. This one looked <b>up, at the summit</b>.',
  draw(){sky('#2b3f8f','#c9708f','#ffc79a');mountain(196,236,1.12,'#7567a8','#5b4f8e','#ffe9df');
   const s=Math.max(0,Math.sin(seg(2.6,3.6)*Math.PI));if(s)at(214,36,s,t,()=>shape('M0 -20L4 -4L20 0L4 4L0 20L-4 4L-20 0L-4 -4z','#fff',0));
   home(48,262,.95);home(118,250,.72,true,'#a08a78');home(300,262,1,true,'#a68d74');pine(262,262,.9);pine(12,276,1.1);pine(344,280,1.15);ground(262);ground(300,'#e3ecfb');
   shape('M112 352Q180 384 248 352L236 334Q180 350 124 334z','#a9743f');for(let i=0;i<9;i++)rope(`M${120+i*14} ${340+(i%2)*6}L${136+i*13} ${352-(i%3)*5}`,'#7a4f2c',3);
   const out=ease(seg(1.7,2.3)),wob=t<1.7?Math.sin(t*22)*.09*Math.max(0,Math.sin(t*2.6)):0;
   if(t>1.7)chick(180,360-out*24,.95,{look:[.4,-out*.9],shell:1,tilt:.12*Math.sin(t*1.5),mouth:t>2.6&&t<3.6});
   at(180,346,1,wob,()=>{if(t<1.7){shape('M-40 -10Q-40 -78 0 -84Q40 -78 40 -10Q38 14 0 14Q-38 14 -40 -10z','#fff3dc');for(const[a,b]of[[-16,-50],[14,-34],[-6,-14],[20,-60]])oval(a,b,4,3,'#e7cfa6',0);if(t>1)rope('M-38 -28L-22 -38L-10 -26L4 -40L16 -28L28 -38L39 -28',K,3)}
     else shape('M-40 -8L-26 -20L-14 -8L0 -20L14 -8L26 -20L40 -8Q38 16 0 16Q-38 16 -40 -8z','#fff3dc')});
   snow(26,-8,26);once('crack',1,()=>tone(900,.05,'square',.05,400));once('hatch',1.7,()=>{sfx.gem()})}},
 {ru:'С детства ему твердили: <b>«Туда, наверх, нельзя!</b> Там метель. Там лёд. И вообще, ты пингвин!»',
  en:'All his childhood he heard: <b>“You can\'t go up there!</b> There are blizzards. There is ice. And anyway, you are a penguin!”',
  draw(){sky('#4a95e4','#bfe0fa','#eaf5ff');mountain(190,214,1,'#8297c4','#6f83b3');home(40,236,.8,false);home(322,238,.85,false,'#a68d74');ground(236);ground(280,'#e3ecfb');
   at(306,300,1,.05,()=>{shape('M-5 44H5V-10H-5z','#8a5a33');shape('M-36 -52H36V-10H-36z','#ffd23f');rope('M0 -16V-42M-10 -34L0 -45L10 -34',K,5);c.lineWidth=5;c.strokeStyle='#e23b3b';c.beginPath();c.arc(0,-31,18,0,TAU);c.stroke();rope('M-13 -44L13 -18','#e23b3b',5)});
   const w=Math.sin(t*9)*.25;
   peng(70,330,1.32,{cross:1,papaha:'#4a4038',tash:1,look:[.7,.5],wing:[.2,1.9+w],mouth:t>.6&&Math.sin(t*12)>0});
   peng(262,322,1.2,{cross:1,specs:1,look:[-.7,.5],wing:[1.7+w,.2],scarf:0,mouth:t>1.5&&Math.sin(t*11)>0});
   peng(166,364,.82,{look:[.15,-1],tilt:-.05,wing:[.1,.1],scarf:1});
   bubble(92,150,L('Туда нельзя!',"You can't!"),pop(.5),-14);bubble(258,142,L('Ты же\nпингвин!','You are\na penguin!'),pop(1.4),10);bubble(170,248,'…',pop(2.6),0,'#fff6cf');snow(16,-6,22);
   once('a',.5,()=>tone(240,.16,'triangle',.1,180));once('b',1.4,()=>tone(300,.16,'triangle',.1,220))}},
 {ru:'А он начал <b>тренироваться</b>. Каждый день поднимал снежные комы, катался на подносе, падал и вставал. Соседи шептались: «Безумный!»',
  en:'So he started <b>training</b>. Every day he lifted snowballs, rode a tray, fell and got up again. The neighbours whispered: “Crazy!”',
  draw(){const panel=(d,f,k)=>{if(k<=0)return;c.save();c.translate(0,(1-ease(k))*40);c.globalAlpha=ease(k);c.beginPath();const p=new Path2D(d);c.save();c.clip(p);f();c.restore();c.lineJoin='round';c.lineWidth=5;c.strokeStyle=K;c.stroke(p);c.restore();c.globalAlpha=1};
   c.fillStyle='#fff6e2';c.fillRect(0,0,W,H);
   panel('M10 10H176L158 186H10z',()=>{c.fillStyle='#ffd98a';c.fillRect(0,0,W,H);for(let i=0;i<12;i++)at(84,110,1,i*TAU/12+t*.25,()=>shape('M0 0L-16 -240H16z','#ffe7b0',0));c.fillStyle='#fff';c.fillRect(0,164,200,60);
     const u=Math.max(0,Math.sin(t*2.6)),y=92-u*42;peng(84,172,.92,{band:1,wing:[1.2+u*1.5,1.2+u*1.5],shut:u>.6,cross:1});rope(`M34 ${y}H134`,'#6e4426',7);oval(34,y,20,20,'#fff');oval(134,y,20,20,'#fff')},seg(0,.4));
   panel('M190 10H350V186H172z',()=>{sky('#4a95e4','#cfe8fb');c.fillStyle='#fff';c.beginPath();c.moveTo(160,70);c.quadraticCurveTo(230,90,270,150);c.quadraticCurveTo(310,176,360,176);c.lineTo(360,200);c.lineTo(160,200);c.fill();pine(338,176,.8);
     const q=(t*.55)%1,x=lerp(190,372,q),yy=x<270?lerp(74,150,((x-160)/110)**1.4):lerp(150,176,(x-270)/90),fly=q>.55?Math.sin((q-.55)/.45*Math.PI)*46:0;
     at(x,yy-fly-4,1,q>.55?(q-.55)*14:.5,()=>{oval(0,0,30,7,'#d9a84a');peng(0,-2,.6,{band:1,wing:[1.9,1.9],mouth:1})})},seg(.5,.9));
   panel('M10 200H350V380H10z',()=>{sky('#6a58b4','#ffcaa4');mountain(270,330,.62,'#8a78b8','#7565a6','#ffe9df');c.fillStyle='#fff';c.fillRect(0,332,W,60);home(40,340,.8);home(330,342,.75,true,'#a68d74');
     const x=70+((t*34)%250),b=Math.abs(Math.sin(t*8))*5;rope(`M${x-26} ${330-b}L${x-74} 340`,'#8a5a33',3);shape(`M${x-122} 352H${x-74}Q${x-66} 352 ${x-68} 342M${x-118} 344H${x-76}`,null,4);oval(x-97,326,22,20,'#fff');peng(x,354-b,.86,{band:1,scarf:1,step:t*9,wing:[.5+Math.sin(t*9)*.5,.5-Math.sin(t*9)*.5],look:[.8,-.2]});
     peng(302,362,.72,{papaha:'#4a4038',tash:1,look:[-.8,0]});peng(338,366,.66,{specs:1,look:[-.8,0],wing:[1.4,.2]});bubble(276,254,L('Безумный!','Crazy!'),pop(1.9),16)},seg(1,1.4));
   once('p1',.05,()=>sfx.crunch());once('p2',.55,()=>sfx.crunch());once('p3',1.05,()=>sfx.crunch())}},
 {ru:'И <b>понемногу поднимался</b>. Сегодня до леса, завтра до облаков, потом ещё выше. Он не заметил одного: за ним увязались птенцы.',
  en:'And <b>little by little he climbed</b>. Today to the forest, tomorrow to the clouds, then higher still. He missed one thing: the chicks were following him.',
  draw(){const k=ease(seg(.2,5)),m=Math.round(k*4000/10)*10,storm=clamp((m-1800)/1600,0,1);
   sky(storm>.5?'#24356f':'#4a8fdd',storm>.5?'#7f95c8':'#bfe0fa','#eef6ff');mountain(250,300+k*10,1.25,'#8297c4','#6f83b3');
   const sl=x=>338-x*.52,sh=(t*30)%60;c.fillStyle='#dfe9fa';c.beginPath();c.moveTo(0,300);c.lineTo(W,120);c.lineTo(W,H);c.lineTo(0,H);c.fill();
   for(let i=-1;i<7;i++){const x=i*60-sh+20,y=300-x*.5;if(m<2600)pine(x,y+4,.75-m/9000,m>1600?'#5b8f86':'#2b7a5c');else shape(`M${x-18} ${y+6}L${x-6} ${y-18}L${x+10} ${y-10}L${x+20} ${y+2}z`,'#7484a6',2.5)}
   c.fillStyle='#fff';c.beginPath();c.moveTo(0,sl(0));c.lineTo(W,sl(W));c.lineTo(W,H);c.lineTo(0,H);c.fill();
   for(let i=0;i<6;i++){const x=218-i*30-((t*20)%30);oval(x,sl(x)+9,6,2.6,'#b9cbe8',0,-.48)}
   for(let i=0;i<3;i++){const x=104-i*36,h=Math.abs(Math.sin(t*7+i*1.3))*7;chick(x,sl(x)+6-h,.42,{step:t*9+i,look:[.8,-.4],a:-.1,wing:[1+Math.sin(t*9+i)*.5,1]})}
   peng(222,sl(222)+8,1.05,{hat:1,scarf:1,step:t*6,look:[.6,-.7],a:.12+storm*.1,wing:[.3+Math.sin(t*6)*.4,.9],cross:storm>.4});at(252,sl(252)-12,1,.2+Math.sin(t*6)*.08,()=>rope('M0 -46V36','#8a5a33',5));
   snow(24+storm*90,-30-storm*260,40+storm*40,2.4);
   c.textAlign='left';c.textBaseline='middle';c.font='900 34px system-ui,Roboto,sans-serif';c.lineJoin='round';c.lineWidth=7;c.strokeStyle=K;c.strokeText(m+L(' м',' m'),18,40);c.fillStyle='#fff';c.fillText(m+L(' м',' m'),18,40);
   once('w',1.5,()=>{shh('bandpass',400,900,2.4,.16,0,3)});once('s1',.4,()=>sfx.crunch());once('s2',1,()=>sfx.crunch());once('s3',1.7,()=>sfx.crunch())}},
 {ru:'На вершине из-под снега выглянули старые сани. <b>«Сто лет сюда никто не доходил! Ты что, безумный?» «Говорят, да».</b> «Отлично. Я тоже!»',
  en:'On the summit an old sled peeked out of the snow. <b>“No one has made it here in a hundred years! Are you crazy?” “So they say.”</b> “Great. Me too!”',
  draw(){sky('#1f3f96','#6f9fe0','#dcecff');mountain(80,300,.7,'#8aa0cf','#7389bd');mountain(330,310,.6,'#8aa0cf','#7389bd');c.globalAlpha=.8;for(const[x,y,r]of[[30,286,40],[110,296,52],[210,300,56],[310,290,50]])oval(x+Math.sin(t*.4)*6,y,r*1.5,r*.5,'#fff',0);c.globalAlpha=1;
   ground(292);at(38,300,1,-.04,()=>{shape('M-4 30H4V-166H-4z','#8a5a33');shape(`M4 -166H74L${64+Math.sin(t*6)*4} -151L74 -136H4z`,'#e23b3b');c.fillStyle='#fff';c.font='900 17px system-ui,Roboto,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(L('4243 м','4243 m'),9,-150)});
   const wake=seg(1.2,1.6),shake=t>1&&t<1.7?Math.sin(t*50)*4:0;sled(240+shake,276,.74,-.03,t<1.2?0:ease(wake),t>1.8&&t<3.2?Math.abs(Math.sin(t*11)):0);
   if(t<1.35)shape('M150 296Q156 214 206 212Q240 190 282 212Q340 214 352 296z','#fff',3);else for(let i=0;i<16;i++){const q=(t-1.35)*1.6,x=240+Math.cos(i*2.1)*q*150,y=230-Math.sin((i%5)/5*3)*q*130+q*q*190;if(q<1.6)oval(x,y,8-(i%4),8-(i%4),'#fff',0)}
   ground(330,'#e8f0fd',8);peng(104,366,1.02,{hat:1,scarf:1,look:[.9,-.4],wing:t>1.3&&t<2?[2,2]:[.3,.9],mouth:t>1.3&&t<2,a:t>1.3&&t<1.7?-.12:0});
   bubble(214,116,L('Ты что,\nбезумный?','Are you\ncrazy?'),pop(2)*(t<4.2?1:0),20);bubble(104,218,L('Говорят, да','So they say'),pop(3.2),6);bubble(226,116,L('Я тоже!','Me too!'),pop(4.2),14,'#fff6cf');snow(40,-60,40);
   once('wake',1.3,()=>{sfx.smash()});once('yo',2,()=>{tone(180,.3,'sawtooth',.07,420)});once('me',4.2,()=>fanfare())}},
 {ru:'Но метель заморозила птенцов по всему склону. Спасти их можно, только если мчаться <b>вниз. Очень быстро.</b> А тормозов у саней нет.',
  en:'But the blizzard had frozen the chicks all over the slope. The only way to save them is to race <b>down. Very fast.</b> And the sled has no brakes.',
  draw(){const q=t%4.2,pull=ease(clamp(q/1.5,0,1)),go=clamp((q-1.7)/1.1,0,1),e=go*go;sky('#2f66bd','#8fbdf0','#f0f7ff');mountain(70,214,.62,'#8aa0cf','#7389bd');home(292,196,.42);home(322,200,.38,true,'#a68d74');home(268,199,.34);pine(344,206,.5);
   const y=x=>150+x*.55;c.fillStyle='#d5e3f8';c.beginPath();c.moveTo(150,190);c.quadraticCurveTo(270,184,W,204);c.lineTo(W,H);c.lineTo(0,H);c.lineTo(0,150);c.fill();
   c.fillStyle='#fff';c.beginPath();c.moveTo(0,y(0));c.lineTo(W,y(W));c.lineTo(W,H);c.lineTo(0,H);c.fill();
   cube(216,y(216)-2,.72,{look:[-.6,-.4]});cube(292,y(292)-2,.8,{look:[-.7,-.5],mouth:1});cube(120,356,.8,{look:[0,-.8]});
   const x=74-pull*30+e*420,yy=y(x)-22-(go>0?Math.sin(Math.min(1,go*1.3)*Math.PI)*56:0);
   shape('M74 206V146H84V206z','#8a5a33');oval(79,144,8,8,'#d93636');rope(`M79 158L${go>0?79+Math.sin(q*40)*10*Math.exp(-(q-1.7)*4):x-18} ${go>0?176:yy+6}`,'#e2533f',6);
   if(go>0&&go<1){for(let i=0;i<5;i++)rope(`M${x-60-i*8} ${yy-20+i*12}L${x-110-i*14} ${yy-46+i*12}`,'#fff',4)}
   peng(x-14,yy-16,.62,{hat:1,scarf:1,look:[.8,0],wing:go>0?[2.2,2.2]:[.4,1.2],mouth:go>0,a:.42});sled(x+4,yy-6,.34,.46,1,go>0?1:0);snow(46,-50,46);
   once('boom',1.7,()=>sfx.launch())}}
];

/* ---------- книга ---------- */
function setPage(){const p=PAGES[page];t=0;said={};box.querySelector('.stT').innerHTML=S.lang==='en'?p.en:p.ru;box.querySelector('.stD').innerHTML=PAGES.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join('');
  box.querySelector('.stN').textContent=page===PAGES.length-1?L('ПОЕХАЛИ! 🛷',"LET'S GO! 🛷"):L('Дальше','Next');box.querySelector('.stB').style.visibility=page?'visible':'hidden'}
function paint(){const k=cv.width/W;c.setTransform(k,0,0,k,0,0);c.lineJoin=c.lineCap='round';PAGES[page].draw()}
/* старая страница переворачивается, под ней уже новая */
function turn(d){
  if(busy)return;const n=page+d;if(n<0)return;if(n>=PAGES.length){close();return}
  const old=box.querySelector('.stP'),leaf=old.cloneNode(true),lc=leaf.querySelector('canvas');lc.getContext('2d').drawImage(cv,0,0);leaf.classList.add('leaf',d>0?'fwd':'bak');
  page=n;setPage();paint();shh('bandpass',900,3200,.28,.14);if(calm)return;
  busy=true;box.querySelector('.stW').appendChild(leaf);setTimeout(()=>{leaf.remove();busy=false},window.__test?0:520);
}
function frame(now){if(!box)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  /* пока сверху идёт заставка, книга ждёт на первой странице */
  if(!document.getElementById('splash')){t+=dt;paint()}
  if(typeof ac!=='undefined'&&ac&&ac.state==='running')ambience(false,0,false);
  raf=requestAnimationFrame(frame)}
function close(){if(!box)return;cancelAnimationFrame(raf);box.remove();box=null;window.storyHold=false;S.story=true;save();const f=onEnd;onEnd=null;if(f)f()}
window.story=end=>{
  if(box)return;onEnd=end;page=0;busy=false;last=0;window.storyHold=true;
  box=document.createElement('div');box.id='story';
  box.innerHTML=`<button class="stS">${L('Пропустить','Skip')}</button><div class="stW"><div class="stP"><canvas></canvas><div class="stT"></div></div></div><div class="stD"></div><div class="stR"><button class="stB">‹</button><button class="stN"></button></div>`;
  document.body.appendChild(box);cv=box.querySelector('canvas');const d=Math.min(devicePixelRatio||1,2.5);cv.width=W*d;cv.height=H*d;c=cv.getContext('2d');setPage();paint();
  box.querySelector('.stS').onclick=close;box.querySelector('.stN').onclick=()=>turn(1);box.querySelector('.stB').onclick=()=>turn(-1);
  /* касание или свайп по странице тоже листает */
  let x0=null;const w=box.querySelector('.stW');w.addEventListener('pointerdown',e=>x0=e.clientX);w.addEventListener('pointerup',e=>{if(x0===null)return;const m=e.clientX-x0;x0=null;if(m>40)turn(-1);else if(m<-40||page<PAGES.length-1)turn(1)});
  if(!window.__test)raf=requestAnimationFrame(frame);
};
window.storyBack=()=>{if(!box)return false;if(page)turn(-1);else close();return true};
window.__st={step(s){t+=s;paint()},get page(){return page},get open(){return !!box},turn,n:PAGES.length};
/* первый запуск: книга, потом сразу рогатка. Тем, кто уже играл, один раз покажем и вернём в меню */
if(!S.story&&(!window.__test||window.__story))story(()=>{const go=()=>{if(!S.runs&&$('modal').classList.contains('hide'))toAim();else menuPopups()};nickNeed()&&$('modal').classList.contains('hide')?nickAsk(go):go()});
})();
