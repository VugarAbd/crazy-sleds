'use strict';
/* ---------- КНИГА: история перед первым запуском. Все рисунки сделаны кодом, страница = текст + функция рисунка.
   Новая страница = новая запись в PAGES (Шахдаг) или BAZAR. Книги гор собраны в BOOKS. Показать снова: настройки ⚙️ → История. Убрать: удали js/story.js из index.html ---------- */
(()=>{
const K='#17203a',TAU=Math.PI*2,W=360,H=390;
let PG=[],box=null,c=null,cv=null,page=0,t=0,raf=0,last=0,onEnd=null,busy=false,said={};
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
 {ru:'Но метель заморозила птенцов по всему склону. Спасти их можно, только если мчаться <b>вниз. Очень быстро.</b> А тормоз у саней один: <b>собственные лапы</b>.',
  en:'But the blizzard had frozen the chicks all over the slope. The only way to save them is to race <b>down. Very fast.</b> And the only brake is <b>your own feet</b>.',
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

/* козёл Аркадий: ушанка с рогами, борода, шарф. o: look, arm [левая, правая], step, mouth, wide (глаза на лбу), stick, rope */
function goat(x,y,k,o={}){const w='#f6eedb',fur='#8a5530',dk='#4a3a2c',[lx,ly]=o.look||[0,0],[a1,a2]=o.arm||[.25,.25],st=Math.sin(o.step||0)*(o.step?1:0);
  at(x,y,k,o.a||0,()=>{c.lineJoin=c.lineCap='round';
    for(const[s,v]of[[-1,st],[1,-st]])at(s*13,-4-Math.max(0,v)*7,1,0,()=>{shape('M-8 -14H8L10 3H-10z',w);shape('M-10 -3H10V5H-10z',dk,2.5)});
    for(const[s,v]of[[-1,a1],[1,a2]])at(s*27,-52,1,-s*v,()=>{oval(s*3,15,9,19,w,3,-s*.12);oval(s*5,33,7.5,7,dk,2.5)});
    oval(0,-38,31,33,w);for(let i=0;i<7;i++)rope(`M${-16+(i%4)*10} ${-44+(i%3)*12}q5 6 10 0`,'#d9ccb0',2.5);
    if(o.rope){rope('M-24 -58Q6 -48 26 -20',K,10);rope('M-24 -58Q6 -48 26 -20','#d9b98a',5)}
    oval(0,-64,25,8,'#e23b3b');shape(`M10 -62Q${28+Math.sin(t*6)*4} -64 44 ${-54+Math.sin(t*7)*6}L41 ${-43+Math.sin(t*7)*6}Q26 -52 8 -52z`,'#e23b3b');
    at(0,-88,1,o.tilt||0,()=>{
      for(const s of[-1,1])shape(`M${s*9} -20Q${s*14} -44 ${s*33} -46Q${s*25} -36 ${s*22} -18z`,'#c9a36a');
      oval(0,0,27,26,w);
      for(const s of[-1,1])at(s*26,-4,1,-s*(.12+Math.sin(t*5)*.06+(o.wide?.7:0)),()=>oval(s*2,10,8,17,fur));
      shape('M-28 -8Q-26 -34 0 -34Q26 -34 28 -8Q0 -18 -28 -8z',fur);shape('M-29 -6Q0 -18 29 -6L28 -14Q0 -26 -28 -14z','#ead9b8',2.5);oval(0,-17,4,4,'#e23b3b',2);
      for(const s of[-1,1]){const g=o.wide?1.45:1;oval(s*10,-1,7.5*g,8.5*g,'#fff',2.5);oval(s*10+lx*4,0+ly*4,o.wide?2.6:4,o.wide?3:4.6,K,0);if(!o.wide)oval(s*10+lx*4+1.4,-2+ly*4,1.5,1.7,'#fff',0)}
      const j=o.mouth?10:0;shape(`M-9 ${20+j}Q-9 ${34+j} 2 ${50+j}Q3 ${36+j} 9 ${20+j}z`,'#e6dcc3',2.5);rope(`M-2 ${26+j}Q-1 ${34+j} 1 ${40+j}`,'#b9ab8c',2);
      if(j)oval(0,22,9.5,11,'#5a1020',2.5);oval(0,12,12.5,12.5,'#fbe3d3');rope('M-6 8L-3 11M6 8L3 11M0 13V17M0 17Q-4 21 -8 18M0 17Q4 21 8 18',K,2.4)});
    if(o.stick)at(38,-34,1,.1,()=>rope('M0 -44V40',K,8)||rope('M0 -44V40','#8a5a33',4))})}
/* кочан капусты */
const cabbage=(x,y,k)=>at(x,y,k,0,()=>{oval(0,0,20,18,'#5fae4a');shape('M-20 2Q-26 -14 -8 -18Q-16 -4 -8 14z','#86cf62',2.5);shape('M20 2Q26 -14 8 -18Q16 -4 8 14z','#86cf62',2.5);oval(0,0,10,14,'#b6e88a',2.5);rope('M0 10V-8M0 0L-6 -6M0 0L6 -6','#5fae4a',2)});
/* Метель: злая снежная туча с лицом. blow 0..1 — дует */
function storm(x,y,k,blow=0){at(x,y,k,Math.sin(t*.8)*.04,()=>{
  for(let i=0;i<16;i++){const a=i/16*TAU+t*.35,q=1+.12*Math.sin(t*2+i*2);oval(Math.cos(a)*104*q,Math.sin(a)*46*q,40,30,i%2?'#8f9fd4':'#7686c0',0)}
  for(let i=0;i<12;i++){const a=-i/12*TAU-t*.5;oval(Math.cos(a)*76,Math.sin(a)*32-4,36,28,i%2?'#c3cff2':'#aebce8',0)}
  oval(0,0,84,46,'#dfe7fb',0);
  for(const s of[-1,1])rope(`M${s*120} ${-20+Math.sin(t*3+s)*6}q${s*40} -30 ${s*66} 4q${s*4} 22 ${s*-16} 18`,'#c3cff2',9);
  for(const s of[-1,1]){shape(`M${s*12} -8L${s*52} -24Q${s*56} 4 ${s*32} 6Q${s*16} 6 ${s*12} -8z`,'#2a2f6a',0);oval(s*32+Math.sin(t*1.3)*3,-6,5,5.5,'#7df0ff',0);rope(`M${s*6} -16L${s*58} -36`,'#5a68a8',7)}
  if(blow>.05)oval(0,25,12+blow*4,11+blow*5,'#2a2f6a',0);else shape('M-26 20Q0 34 26 20Q0 26 -26 20z','#2a2f6a',0)})}
const egg=(x,y,k,a)=>at(x,y,k,a,()=>{shape('M0 -24Q18 -12 18 6Q16 24 0 24Q-16 24 -18 6Q-18 -12 0 -24z','#fff3dc');oval(-6,-4,2.4,2,'#e7cfa6',0);oval(7,6,3,2.4,'#e7cfa6',0);oval(-3,13,2.4,2,'#e7cfa6',0)});
/* салют */
const burst=(x,y,at0,col)=>{const q=(t-at0)%3.2;if(q<0||q>1.1)return;c.globalAlpha=1-q/1.1;for(let i=0;i<12;i++){const a=i/12*TAU,d0=ease(q/1.1)*44;oval(x+Math.cos(a)*d0,y+Math.sin(a)*d0+q*q*14,3.4,3.4,col,0)}c.globalAlpha=1};
/* Базардюзю издали: широкая пирамида */
const bazarMt=(x,y,k)=>at(x,y,k,0,()=>{shape('M-210 0L-150 -54L-118 -50L-78 -106L-40 -132L0 -186L16 -190L58 -140L92 -120L134 -66L160 -60L216 0z','#7a6aa6',0);shape('M16 -190L58 -140L92 -120L134 -66L160 -60L216 0H70L46 -70L58 -104L26 -138z','#64558e',0);shape('M-78 -106L-40 -132L0 -186L16 -190L58 -140L92 -120L104 -104L84 -98L66 -114L48 -88L28 -118L8 -90L-10 -120L-30 -90L-46 -106L-62 -88z','#fff',0)});

const BAZAR=[
 {ru:'Шахдаг пройден! Все птенцы дома, аул гуляет до ночи. И только <b>один кубик льда</b> никак не тает.',
  en:'Shahdag is done! All the chicks are home and the village parties all night. Only <b>one ice cube</b> refuses to melt.',
  draw(){sky('#141d55','#54479a','#ff9f7a');mountain(188,232,1.05,'#5b5590','#494478','#e8def5');at(204,42,1,0,()=>{rope('M0 4V-22','#8a5a33',3);shape(`M0 -22H20L${16+Math.sin(t*6)*2} -16L20 -10H0z`,'#e23b3b',2)});
   burst(76,70,.3,'#ffd23f');burst(290,84,1.1,'#7df0ff');burst(180,54,2,'#ff7f9c');
   home(44,258,.95);home(118,246,.72,true,'#a08a78');home(312,258,1,true,'#a68d74');home(244,248,.7);ground(258,'#dfe6fb');ground(300,'#f3f6ff');
   rope('M-4 128Q90 178 180 146T364 126',K,3);for(let i=0;i<12;i++){const x=14+i*30,y=x<180?128+Math.sin(x/180*Math.PI)*28+x*.1:146-Math.sin((x-180)/184*Math.PI)*-8-(x-180)*.1,q=Math.sin(t*4+i)*2;shape(`M${x-8} ${y}H${x+8}L${x+q} ${y+18}z`,['#e23b3b','#ffc21a','#2f9df0','#2fb56a'][i%4],2)}
   const h=(i,v=8)=>Math.abs(Math.sin(t*v+i))*13;
   peng(58,318-h(0,5)*.4,.86,{papaha:'#4a4038',tash:1,a:Math.sin(t*5)*.1,wing:[1.6+Math.sin(t*5)*.8,1.6-Math.sin(t*5)*.8],shut:1});peng(306,318-h(1,5)*.4,.8,{specs:1,a:-Math.sin(t*5)*.1,wing:[1.6-Math.sin(t*5)*.8,1.6+Math.sin(t*5)*.8]});
   for(const[x,y,i]of[[112,336,0],[148,320,1],[252,338,2],[214,318,3]])chick(x,y-h(i),.5,{wing:[2+Math.sin(t*9+i),2-Math.sin(t*9+i)],mouth:Math.sin(t*4+i)>0});
   const g=.5+Math.sin(t*3)*.2;c.globalAlpha=g*.5;oval(182,344,64,46,'#8fdcff',0);c.globalAlpha=1;cube(182,376,.92,{look:[Math.sin(t*1.4),-.2]});
   bubble(182,262,'?',pop(2.2),0,'#fff6cf');snow(20,-8,24);once('b1',.3,()=>tone(700,.2,'triangle',.07,1300));once('b2',1.1,()=>tone(600,.2,'triangle',.07,1200));once('q',2.2,()=>sfx.coin())}},
 {ru:'Лёд треснул. Птенец отряхнулся и вытащил из-под крыла <b>обрывок карты</b>: снег, море и тысячи пингвинов. «Это же наш дом!»',
  en:'The ice cracked. The chick shook himself and pulled <b>a torn piece of a map</b> from under his wing: snow, sea and thousands of penguins. “That is our home!”',
  draw(){sky('#1d2a6b','#5f63b0','#c8b6e6');for(let i=0;i<14;i++)at(180,150,1,i*TAU/14+t*.12,()=>shape('M0 0L-20 -330H20z','#ffffff14',0));ground(318,'#e8eefd');
   const o=ease(seg(.9,1.5)),hy=ease(seg(1.3,2));
   if(hy>0)at(180,150-(1-hy)*-90,[hy,hy],Math.sin(t*1.2)*.03,()=>{const P0='M-132 -92L-60 -100L4 -92L70 -102L130 -92L124 -40L136 2L118 34L128 70L74 82L52 66L10 84L-40 74L-74 88L-134 78L-126 20L-138 -30z';shape(P0,'#f4e3b8',4);const p=new Path2D(P0);c.save();c.clip(p);
      shape('M-150 -110H150V-34Q100 -52 60 -34Q20 -16 -30 -36Q-80 -54 -150 -30z','#8fd0ef',0);for(let i=0;i<5;i++)rope(`M${-110+i*52} ${-72+(i%2)*16}q9 -8 18 0t18 0`,'#fff',3);
      shape('M-150 -26Q-80 -50 -30 -32Q20 -12 60 -30Q100 -48 150 -30V100H-150z','#fff',0);shape('M40 -62L62 -88L78 -70L92 -84L108 -58z','#d5ecfa',2.5);
      for(let i=0;i<30;i++){const x=-114+(i*.61803%1)*228,y=-12+i*2.5,j=Math.max(0,Math.sin(t*5+i*1.7))*4,z=.8+i*.013;at(x,y-j,z,0,()=>{oval(0,0,6.5,9.5,'#26304f',0);oval(0,2,4,6.5,'#fff',0);oval(0,-4,2.4,1.7,'#ffa51f',0)})}c.restore();
      rope('M-124 60Q-80 36 -58 54T-6 44','#e23b3b00',4);c.setLineDash([7,7]);rope('M126 64Q92 40 60 58T-14 50','#e23b3b',4);c.setLineDash([]);rope('M-26 42L-12 56M-12 42L-26 56','#e23b3b',5)});
   if(o<1){c.globalAlpha=1-o;cube(180,352,1.05,{look:[0,-.3]});c.globalAlpha=1;if(t>.5)rope('M160 300L178 316L170 334L190 350',K,3)}
   if(o>0){for(let i=0;i<10;i++){const q=(t-.9)*1.7;if(q<1.4)at(180+Math.cos(i*1.9)*q*110,310-Math.sin(i%4+1)*q*90+q*q*110,.6,q*6+i,()=>shape('M-14 -8L10 -14L14 10L-8 12z','#bfeaff',2))}
     chick(180,366-Math.abs(Math.sin(t*6))*6*o,1,{wing:[2.6,2.6],look:[0,-.8],mouth:1})}
   peng(66,372,.92,{hat:1,scarf:1,look:[.5,-.9],wing:t>2.4?[1.6,1.6]:[.3,.3],mouth:t>2.4});peng(300,372,.82,{papaha:'#4a4038',tash:1,look:[-.6,-.9],wing:[.2,.9]});
   bubble(92,268,L('Дом!','Home!'),pop(2.8),-10);snow(14,-6,20);once('cr',.5,()=>tone(900,.05,'square',.05,400));once('br',.9,()=>sfx.smash());once('mp',1.4,()=>sfx.gem())}},
 {ru:'«Этот берег видно только с горы повыше, — сказал козёл Аркадий. — <b>Базардюзю, 4466 метров!</b> Я с тобой. Там, говорят, растёт капуста».',
  en:'“You can only see that shore from a taller mountain,” said Arkady the goat. “<b>Bazarduzu, 4466 metres!</b> I am coming too. They say cabbage grows there.”',
  draw(){sky('#5a4aa6','#e48aa0','#ffd9a6');oval(300,84,30,30,'#ffe7a8',0);bazarMt(186,266,1.02+Math.sin(t*.5)*.005);for(const[x,y,q]of[[30,250,40],[130,262,50],[250,256,58],[344,248,44]])oval(x+Math.sin(t*.5+x)*5,y,q*1.4,q*.42,'#fff',0);
   const f=pop(1);if(f>0)at(200,74,f,0,()=>{rope('M0 0V-34',K,7);rope('M0 0V-34','#8a5a33',3);c.font='900 17px system-ui,Roboto,sans-serif';const tx=L('4466 м','4466 m');shape(`M0 -36H${70+Math.sin(t*6)*3}L${62+Math.sin(t*6)*3} -23L70 -10H0z`,'#e23b3b');c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.fillText(tx,6,-22)});
   ground(300);pine(16,308,.9);pine(346,312,1);
   goat(244,366,1.2,{look:[-.6,-.4],arm:[.3,2.3+Math.sin(t*3)*.12],mouth:t>.6&&t<4&&Math.sin(t*12)>0,stick:0});peng(112,370,1.12,{hat:1,scarf:1,look:[.6,-.9],wing:[.3,.3],tilt:.06});chick(176,380,.55,{look:[.5,-.8]});
   const m=pop(2.6);if(m>0){at(312,196,m,0,()=>{oval(0,0,38,30,'#fff');cabbage(0,2,.95+Math.sin(t*4)*.05)});oval(296,238,8*m,6.5*m,'#fff',2.5);oval(286,252,5*m,4*m,'#fff',2.5)}
   snow(14,-6,18);once('me',.6,()=>tone(300,.4,'sawtooth',.05,260));once('fl',1,()=>sfx.whoosh?sfx.whoosh():sfx.crunch());once('cb',2.6,()=>sfx.coin())}},
 {ru:'Шли три дня: по льду, по ущелью, по узкой тропе над пропастью. Аркадий тянул сани на верёвке и <b>пел</b>. Лучше бы он не пел.',
  en:'They walked for three days: over ice, through a gorge, along a narrow path above the abyss. Arkady pulled the sled on a rope and <b>sang</b>. He should not have.',
  draw(){sky('#20407a','#7db2dd','#dff2ff');shape('M0 0H96L78 60L104 120L74 190L98 260L60 390H0z','#33557c',0);shape('M0 0H52L38 80L60 160L30 260L40 390H0z','#274668',0);shape('M360 0H276L296 70L262 130L290 210L268 390H360z','#33557c',0);shape('M360 0H322L330 90L306 170L326 280L316 390H360z','#274668',0);
   for(const[x,y,h]of[[70,60,40],[88,122,30],[276,132,36],[300,72,28]])shape(`M${x-7} ${y}H${x+7}L${x} ${y+h}z`,'#bfeaff',2);
   c.globalAlpha=.5;for(let i=0;i<4;i++)oval(180+Math.sin(t*.5+i*2)*30,352+i*9,110,16,'#fff',0);c.globalAlpha=1;
   /* тропа */ shape('M-10 330L92 306L176 286L262 250L370 214V262L268 296L180 328L96 346L-10 372z','#52749c',3);shape('M-10 330L92 306L176 286L262 250L370 214V224L264 260L178 296L94 316L-10 341z','#fff',0);
   const y=x=>x<176?330-(x+10)*.237:286-(x-176)*.4,j=(t*26)%34,hx=246,sx=92+Math.sin(t*3)*3;
   for(let i=0;i<6;i++){const x=hx-30-i*34-j+34;if(x>0&&x<hx-14)oval(x,y(x)+6,5,2.4,'#b9cbe8',0,-.35)}
   rope(`M${hx-6} ${y(hx)-46}Q${(hx+sx)/2} ${y(170)-14+Math.sin(t*6)*3} ${sx+42} ${y(sx+42)-22}`,K,7);rope(`M${hx-6} ${y(hx)-46}Q${(hx+sx)/2} ${y(170)-14+Math.sin(t*6)*3} ${sx+42} ${y(sx+42)-22}`,'#d9b98a',3.5);
   peng(sx-12,y(sx)-20,.72,{hat:1,scarf:1,shut:1,wing:[2.9,2.9],a:-.22,cross:1});sled(sx,y(sx)-26,.36,-.24,1,0);
   const sing=Math.sin(t*5)>-.3;goat(hx,y(hx)+4,.96,{rope:1,step:t*6,a:.12,look:[.6,-.8],arm:[.6+Math.sin(t*6)*.4,1.9],mouth:sing,tilt:-.18});
   c.font='900 26px system-ui,Roboto,sans-serif';c.textAlign='center';for(let i=0;i<4;i++){const q=(t*.5+i*.25)%1;c.globalAlpha=Math.sin(q*Math.PI);c.lineWidth=5;c.strokeStyle=K;const nx=hx+22-q*54+Math.sin(q*9+i)*10,ny=150-q*96;c.strokeText(i%2?'♪':'♫',nx,ny);c.fillStyle='#ffd23f';c.fillText(i%2?'♪':'♫',nx,ny)}c.globalAlpha=1;
   bubble(150,124,L('МЕ-Е-Е-Е!','BAA-A-A-A!'),pop(.8)*(1+Math.sin(t*14)*.02),50);snow(40,-40,50);
   [.8,1.3,1.8,2.3].forEach((q,i)=>once('n'+i,q,()=>tone([392,330,440,294][i],.42,'sawtooth',.05,[380,350,410,300][i])))}},
 {ru:'А с неба за ними следила <b>Метель</b>. Это она когда-то украла пингвиньи яйца и разбросала по горам. Одно докатилось <b>до аула у Шахдага</b>…',
  en:'From the sky <b>the Blizzard</b> was watching them. Long ago she stole the penguin eggs and scattered them over the mountains. One rolled all the way <b>to a village near Shahdag</b>…',
  draw(){sky('#0c1138','#2d3677','#6a6fb0');const bl=clamp(Math.sin(t*1.1)*1.4,0,1);
   mountain(66,318,.62,'#4a5390','#3b4378','#cfd9f5');at(296,322,.6,0,()=>bazarMt(0,0,1));mountain(182,320,.42,'#4a5390','#3b4378','#cfd9f5');c.fillStyle='#c9d5f3';c.fillRect(0,312,W,90);ground(322,'#dfe7fa');
   home(270,350,.5);home(304,354,.55,true,'#a68d74');home(336,350,.48);
   for(let i=0;i<4;i++){const q=(t*.32+i*.27)%1,x=[70,150,232,322][i]+Math.sin(q*8+i)*18+q*10;c.globalAlpha=Math.min(1,q*5,(1-q)*6);egg(x,170+q*150,.62,q*9+i);c.globalAlpha=1}
   storm(180,96,1.04,bl);for(let i=0;i<7;i++){const q=(t*.7+i*.143)%1;c.globalAlpha=Math.sin(q*Math.PI)*.8;rope(`M${20+i*48} ${160+q*130}q18 -10 34 0t30 -4`,'#dfe7fb',3)}c.globalAlpha=1;
   const e=clamp(t/3.4,0,1),ex=20+ease(e)*206,ey=352-Math.abs(Math.sin(e*13))*18*(1-e);egg(ex,ey,1,ex*.06);if(e>=1)at(226,300,pop(3.5),0,()=>shape('M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4z','#ffd23f',2.5));
   snow(70,-70,60,2.4);once('w',.1,()=>shh('bandpass',380,820,3.4,.17,0,3));once('ov',3.5,()=>tone(520,.5,'triangle',.08,780))}},
 {ru:'Вершина! «Только тихо, — шепчет Аркадий. — <b>Здесь лавины</b>». И тут он увидел далеко внизу что-то зелёное…',
  en:'The summit! “Keep quiet,” whispers Arkady. “<b>There are avalanches here.</b>” And then, far below, he saw something green…',
  draw(){const sh=t>3.4,q=sh?Math.min(1,(t-3.4)/2):0,jx=sh?Math.sin(t*60)*3*(1-q*.5):0;c.save();c.translate(jx,0);sky('#2b2f86','#b98fd0','#ffe3da');mountain(306,300,.6,'#8d86c0','#7a72ae');
   shape('M-10 150L60 96L150 60L214 88L262 160L300 236L372 300V400H-10z','#7a6aa6',0);shape('M-10 150L60 96L150 60L214 88L262 160L300 236L372 300V330L290 268L250 190L200 116L150 92L70 128L-10 190z','#fff',0);
   at(150,64,1,sh?Math.sin(t*30)*.05-.2*q:0,()=>{rope('M0 0V-44',K,7);rope('M0 0V-44','#8a5a33',3);shape(`M0 -46H${66+Math.sin(t*6)*3}L${58+Math.sin(t*6)*3} -33L66 -20H0z`,'#e23b3b');c.fillStyle='#fff';c.font='900 16px system-ui,Roboto,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(L('4466 м','4466 m'),5,-32)});
   if(sh)for(let i=0;i<40;i++){const p=(i*.618%1),x=-20+p*250*q+i%5*12,y=108-Math.sin(p*3)*46*q+(i%7)*11*q+q*70*p,rr=(9+(i%4)*6)*Math.min(1,q*2);oval(x,y+Math.sin(t*14+i)*4,rr,rr*.92,i%3?'#fff':'#dbe6fb',2)}
   ground(330);ground(352,'#e8eefc',8);
   const see=t>2.2,yell=t>2.9;cabbage(336,366,.5+.04*Math.sin(t*6));if(see&&!sh)at(336,342,1,t,()=>shape('M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2z','#fff',0));
   goat(236,374-(yell?Math.abs(Math.sin(t*12))*8:0),1.25,{look:see?[1,.6]:[-.8,.1],wide:see,mouth:yell||(t>.4&&t<1.8&&Math.sin(t*9)>0),arm:yell?[2.4,2.4]:see?[.3,1.5]:[2.1,.3],a:yell?.08:0});
   peng(98,376,1.14,{hat:1,scarf:1,look:sh?[-.6,-.9]:[.7,-.2],wing:sh?[2.6,2.6]:yell?[.2,2.2]:[.3,.3],mouth:sh,shut:yell&&!sh});
   c.restore();
   if(!see)bubble(170,214,L('Тс-с-с…\nлавины','Shhh…\navalanches'),pop(.4),30);if(yell)bubble(176,sh?204:206,L('КАПУСТА-А-А!','CABBAGE!!!'),pop(2.9)*(1.12+Math.sin(t*22)*.04),44,'#e9ffd9');
   snow(40,-50,40);once('sh',.4,()=>shh('highpass',4000,5000,.5,.05));once('se',2.2,()=>sfx.gem());once('ye',2.9,()=>tone(360,.9,'sawtooth',.09,300));once('av',3.4,()=>{shh('lowpass',300,80,2.6,.35,0,1.2);tone(46,2.4,'sine',.2,34)})}}
];
/* Эльбрус издали: два купола */
const elbMt=(x,y,k)=>at(x,y,k,0,()=>{shape('M-220 0L-170 -48L-130 -96Q-96 -166 -58 -170Q-24 -168 -2 -126Q22 -152 48 -156Q86 -154 118 -92L166 -44L220 0z','#7f93c4',0);shape('M48 -156Q86 -154 118 -92L166 -44L220 0H60L40 -60L62 -104z','#6a7fb4',0);shape('M-130 -96Q-96 -166 -58 -170Q-24 -168 -2 -126Q22 -152 48 -156Q86 -154 118 -92L98 -74L78 -92L58 -62L34 -88L10 -58L-14 -86L-40 -56L-64 -84L-90 -58L-108 -78z','#fff',0)});
/* снежный барс. o: look, arm, mouth, laugh, a, tail */
function leo(x,y,k,o={}){const w='#e6e9f1',s0='#5b6382',[lx,ly]=o.look||[0,0],[a1,a2]=o.arm||[.25,.25];
  at(x,y,k,o.a||0,()=>{c.lineJoin=c.lineCap='round';const q=Math.sin(t*4)*10;
    rope(`M24 -16Q${62+q} -10 ${64+q} -46T${46+q} -84`,K,23);rope(`M24 -16Q${62+q} -10 ${64+q} -46T${46+q} -84`,w,16);c.setLineDash([5,13]);rope(`M24 -16Q${62+q} -10 ${64+q} -46T${46+q} -84`,s0,16);c.setLineDash([]);
    for(const s of[-1,1])oval(s*13,-3,12,7,w);for(const[s,v]of[[-1,a1],[1,a2]])at(s*25,-50,1,-s*v,()=>{oval(s*3,17,9,20,w,3,-s*.12);oval(s*3,8,2.6,3.4,s0,0);oval(s*4,20,2.6,3.4,s0,0)});
    oval(0,-35,28,32,w);oval(0,-30,17,23,'#fff',0);for(const[a,b]of[[-20,-46],[21,-44],[-22,-26],[23,-28]])oval(a,b,3.4,4.4,s0,0);
    oval(0,-62,23,8,'#ff8a1f');
    at(0,-86,1,o.tilt||0,()=>{for(const s of[-1,1]){oval(s*21,-21,9,9,w);oval(s*21,-20,4.5,4.5,'#ffb3c0',0)}oval(0,0,29,26,w);for(const[a,b]of[[0,-20],[-10,-16],[10,-16],[-23,-6],[23,-6],[-24,5],[24,5]])oval(a,b,2.8,2.6,s0,0);
      oval(-7,10,10,8,'#fff',0);oval(7,10,10,8,'#fff',0);
      if(o.laugh)for(const s of[-1,1]){c.lineWidth=3.2;c.strokeStyle=K;c.beginPath();c.arc(s*10,-1,5.5,Math.PI+.2,-.2);c.stroke()}else for(const s of[-1,1]){oval(s*10,-3,7,8,'#fff',2.4);oval(s*10+lx*3,-3+ly*4,3.8,4.8,K,0);oval(s*10+lx*3+1.3,-5+ly*4,1.4,1.6,'#fff',0)}
      if(o.mouth||o.laugh)shape('M-9 11Q0 17 9 11Q7 25 0 25Q-7 25 -9 11z','#7a2f3f',2.5);else rope('M0 8V12M0 12Q-4 16 -8 13M0 12Q4 16 8 13',K,2.4);oval(0,6,4,3,'#ff7f93',2);
      for(const s of[-1,1])rope(`M${s*17} 9L${s*34} 5M${s*17} 12L${s*34} 14`,K,1.8)})})}
/* медведь Миша в войлочной шляпе */
function misha(x,y,k,o={}){const w='#8f5d3a',d='#6d4329',m='#e3bd8e',[lx,ly]=o.look||[0,0],[a1,a2]=o.arm||[.2,.2];
  at(x,y,k,o.a||0,()=>{c.lineJoin=c.lineCap='round';for(const s of[-1,1])oval(s*20,-4,16,9,d);for(const[s,v]of[[-1,a1],[1,a2]])at(s*36,-60,1,-s*v,()=>oval(s*4,20,12,26,w,3,-s*.12));
    oval(0,-44,40,42,w);oval(0,-38,26,30,m,0);oval(0,-76,30,9,'#2f7de0');
    at(0,-106,1,o.tilt||0,()=>{for(const s of[-1,1]){oval(s*27,-20,10,10,w);oval(s*27,-19,5,5,m,0)}oval(0,0,36,31,w);oval(0,12,17,13,m,2.5);oval(0,5,6.5,4.6,'#2a1c14',0);
      if(o.shut)for(const s of[-1,1]){c.lineWidth=3;c.strokeStyle=K;c.beginPath();c.arc(s*13,-5,5.5,.2,Math.PI-.2);c.stroke()}else for(const s of[-1,1]){oval(s*13,-6,6.6,7.4,'#fff',2.4);oval(s*13+lx*3,-6+ly*3,3.6,4.4,K,0)}
      if(o.mouth)oval(0,19,7,6,'#5a1020',2.4);else rope('M0 10V15M-6 17Q0 21 6 17',K,2.4);
      if(!o.nohat){shape('M-42 -20Q0 -34 42 -20Q0 -12 -42 -20z','#f4efe4',2.8);shape('M-22 -23L-17 -46Q0 -52 17 -46L22 -23Q0 -29 -22 -23z','#f4efe4',2.8);shape('M-21 -24Q0 -30 21 -24L20 -30Q0 -36 -20 -30z','#b8323a',0)}})})}
const barrel=(x,y,k)=>at(x,y,k,0,()=>{shape('M-84 -4V-60Q-84 -92 -52 -92H60Q90 -92 90 -60V-4z','#e2412f');for(const a of[-50,-4,42])shape(`M${a} -92H${a+22}V-4H${a}z`,'#fff',0);shape('M-84 -4V-60Q-84 -92 -52 -92H60Q90 -92 90 -60V-4z',null,3);oval(-60,-48,27,43,'#cfd6e2');shape('M-74 -8V-44Q-60 -56 -46 -44V-8z','#4a2f1e');shape('M-60 -93Q0 -108 66 -93Q40 -86 0 -88Q-30 -86 -60 -93z','#fff',2.5);rope('M50 -92V-120',K,9);rope('M50 -92V-120','#8d93a3',5)});
const flag=(x,y,k,text)=>at(x,y,k,0,()=>{rope('M0 0V-46',K,7);rope('M0 0V-46','#8a5a33',3);shape(`M0 -48H${74+Math.sin(t*6)*3}L${66+Math.sin(t*6)*3} -34L74 -20H0z`,'#e23b3b');c.fillStyle='#fff';c.font='900 17px system-ui,Roboto,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(text,6,-33)});
const ELBRUS=[
 {ru:'С Базардюзю видно далеко. Аркадий смотрел в бинокль и вдруг замер: <b>над двуглавой горой кружит Метель</b>! А в лапах у неё яйца.',
  en:'You can see far from Bazarduzu. Arkady looked through his binoculars and froze: <b>the Blizzard was circling a mountain with two heads</b>! And she had the eggs.',
  draw(){sky('#2c3f86','#8d9be0','#ffd9c4');elbMt(196,262,.92);storm(220+Math.sin(t*.7)*22,72,.62,Math.sin(t*1.3)>0?1:0);for(let i=0;i<3;i++)egg(196+i*24+Math.sin(t*.7)*22,112+Math.sin(t*3+i)*5,.4,Math.sin(t*2+i)*.3);
   for(const[x,y,q]of[[30,256,44],[140,266,54],[262,258,60],[350,262,40]])oval(x+Math.sin(t*.5+x)*5,y,q*1.4,q*.4,'#fff',0);flag(143,104,pop(1.2),L('5642 м','5642 m'));
   ground(304);goat(112,372,1.2,{look:[.8,-.6],arm:[.3,2.1],wide:t>1.8,mouth:t>1.8&&Math.sin(t*12)>0});at(146,268,1,-.25,()=>{shape('M-20 -9H10V7H-20z','#33405e');shape('M10 -12H28V10H10z','#22304c');oval(28,-1,4,10,'#9fd8f5',2.5)});
   peng(256,374,1.1,{hat:1,scarf:1,look:[-.1,-.9],wing:t>2.4?[2.4,2.4]:[.3,.3],mouth:t>2.4});bubble(118,214,L('Это она!','That is her!'),pop(1.8),-6);snow(20,-10,20);once('w',.2,()=>shh('bandpass',380,820,2.6,.13,0,2));once('a',1.8,()=>sfx.alarm())}},
 {ru:'На вершине, на самом ветру, сидел <b>снежный барс Эльбрусик</b> и смеялся так, что падал в сугроб: «На санках? Отсюда?! Да тут даже я хожу пешком!»',
  en:'On the summit, right in the wind, sat <b>Elbrusik the snow leopard</b>, laughing so hard he fell into a drift: “On a sled? From here?! Even I walk down!”',
  draw(){sky('#1f4fae','#7fb2ec','#eaf5ff');mountain(40,310,.55,'#8aa0cf','#7389bd');mountain(330,314,.5,'#8aa0cf','#7389bd');for(const[x,y,q]of[[40,300,44],[170,310,60],[310,302,50]])oval(x+Math.sin(t*.5+x)*5,y,q*1.5,q*.4,'#fff',0);
   shape('M150 330Q196 190 252 184Q314 190 372 330z','#fff',0);shape('M252 184Q314 190 372 330H300Q300 240 252 184z','#dbe7fa',0);flag(276,212,.72,L('5642 м','5642 m'));
   const fall=t>3.2,q=Math.min(1,Math.max(0,(t-3.2)*2));leo(246-q*20,fall?234:206-Math.abs(Math.sin(t*9))*5,.94,{laugh:t>.5,arm:t>.5?[.9,1.4+Math.sin(t*14)*.3]:[.2,.2],a:fall?-1.2*q:Math.sin(t*9)*.05});
   ground(326,'#eef4ff');peng(84,376,1.05,{hat:1,scarf:1,look:[.8,-.7],cross:1,wing:[.2,.9]});goat(166,380,.98,{look:[.6,-.8],arm:[.3,.3],wide:t>.8});
   bubble(118,130,L('На санках?!\nХА-ХА-ХА!','On a sled?!\nHA-HA-HA!'),pop(.6)*(1+Math.sin(t*16)*.02),56);if(t>2.4)bubble(92,240,L('Ага. Садись.','Yep. Hop on.'),pop(2.4),-4,'#fff6cf');snow(60,-90,34);
   [.6,.8,1,1.2,1.4].forEach((a,i)=>once('h'+i,a,()=>tone(i%2?640:760,.1,'triangle',.08,500)));once('f',3.3,()=>sfx.fall())}},
 {ru:'Ниже стояли круглые домики, «Бочки». Аркадий увидел в одной <b>большой мохнатый мешок</b>. «Капуста!» — решил он и укусил. Мешок проснулся.',
  en:'Below stood round huts called the Barrels. In one of them Arkady saw <b>a big furry sack</b>. “Cabbage!” he decided, and took a bite. The sack woke up.',
  draw(){sky('#7f8fab','#c9d3e2','#eef3f8');elbMt(180,230,.66);ground(262);barrel(76,330,.96);barrel(318,300,.62);ground(330,'#f3f7fd');
   const up=ease(seg(2,2.5));if(up<1){at(214,374,1,Math.sin(t*2)*.02,()=>{oval(0,-26,56,32+Math.sin(t*2)*2,'#8f5d3a');for(let i=0;i<9;i++)rope(`M${-36+i*9} ${-40+(i%3)*12}l5 8`,'#6d4329',3)});c.fillStyle=K;c.font='900 22px system-ui';c.textAlign='center';for(let i=0;i<3;i++){const z=(t*.5+i*.33)%1;c.globalAlpha=1-z;c.fillText('Z',238+z*30,326-z*50)}c.globalAlpha=1}
   else misha(224,380,1.08,{look:[-1,.1],mouth:t<3.6,arm:[1.2,1.2],nohat:t<3.4,a:Math.sin(t*20)*.02*(t<3.2?1:0)});
   goat(122-up*18,378,1.08,{look:[1,.2],wide:up>0,arm:up>0?[2.4,2.4]:[.3,1.2],mouth:t>.6&&t<1.6||up>0,a:t>1.5&&t<2?.3:0});
   bubble(110,226,L('Капуста!','Cabbage!'),pop(.6)*(t<1.9?1:0),6,'#e9ffd9');if(t>2)bubble(244,196,L('КТО КУСАЕТСЯ?!','WHO IS BITING?!'),pop(2)*(1+Math.sin(t*20)*.03)*(t<4?1:0),0);if(t>4)bubble(232,196,L('Метель? Она и мой\nмёд заморозила! Я с вами','The Blizzard? She froze\nmy honey! I am in'),pop(4),4);snow(20,-20,24);
   once('b',1.7,()=>sfx.crunch());once('r',2.05,()=>tone(110,.8,'sawtooth',.16,60))}},
 {ru:'«Осторожно, — сказал Миша. — Там <b>трещины</b>, которых не видно, туман и ратраки с фарами. А внизу вулкан. Он спит. <b>Ну, почти.</b>»',
  en:'“Careful,” said Misha. “There are <b>crevasses</b> you cannot see, fog, and snowcats with headlights. And below is a volcano. It is asleep. <b>Well, almost.</b>”',
  draw(){c.fillStyle='#fff6e2';c.fillRect(0,0,W,H);const pan=(d,f,k)=>{if(k<=0)return;c.save();c.translate(0,(1-ease(k))*40);c.globalAlpha=ease(k);const p=new Path2D(d);c.save();c.clip(p);f();c.restore();c.lineJoin='round';c.lineWidth=5;c.strokeStyle=K;c.stroke(p);c.restore();c.globalAlpha=1};
   pan('M10 10H176L158 186H10z',()=>{sky('#4aa3d8','#dff6ff');c.fillStyle='#fff';c.fillRect(0,110,64,120);c.fillRect(116,118,90,120);shape('M64 110L74 150L68 200H112L108 150L116 118L100 126L86 118z','#1f4f86',0);shape('M64 110L74 150L68 200H60z','#8fd4f5',0);const q=(t*.6)%1.3,x=20+q*130,y=104-Math.sin(Math.min(1,q)*Math.PI)*44;at(x,y,1,-.2+q*.5,()=>{oval(0,0,24,6,'#ffc21a');peng(0,-2,.5,{hat:1,wing:[2,2],mouth:1})})},seg(0,.4));
   pan('M190 10H350V186H172z',()=>{sky('#8494ae','#dde5ee');c.fillStyle='#eef2f7';c.fillRect(160,140,200,60);const k=.55+((t*.3)%1)*.5;at(266,168,k,0,()=>{c.globalAlpha=.4;for(const s of[-1,1])shape(`M${s*26} -40L${s*110} 40H${s*10}z`,'#fff2a8',0);c.globalAlpha=1;shape('M-50 0V-34H50V0z','#e2412f');shape('M-34 -34V-74H34V-34z','#e2412f');shape('M-26 -40V-66H26V-40z','#9fd8f5',2.5);for(const s of[-1,1]){oval(s*28,-28,9,9,'#fff6c4');shape(`M${s*44-10} 10V-20H${s*44+10}V10z`,'#232a3a',2.5)}shape('M-64 14V-6H64V14z','#ffc21a')});c.globalAlpha=.55+Math.sin(t)*.1;for(let i=0;i<5;i++)oval(200+i*36+Math.sin(t+i)*8,120+(i%2)*30,46,18,'#eef2f7',0);c.globalAlpha=1},seg(.5,.9));
   pan('M10 200H350V380H10z',()=>{sky('#4a2f5e','#f2b394');shape('M60 400L148 262Q176 252 206 262L300 400z','#5e4a52',0);shape('M148 262Q176 252 206 262L196 276L180 268L164 280z','#ff8a2a',0);const p=Math.max(0,Math.sin(t*1.4));for(let i=0;i<7;i++){const z=((t*.5+i*.14)%1);c.globalAlpha=(1-z)*.8;oval(177+Math.sin(i*2+t)*16*z,256-z*70,10+z*22,8+z*16,i%3?'#d9cfdc':'#ff9a4a',0)}c.globalAlpha=1;c.fillStyle='#fff3ec';c.fillRect(0,352,W,40);
     misha(66,376,.72,{look:[.9,-.4],arm:[.2,1.6]});leo(300,376,.74,{look:[-.8,-.3]});bubble(246,232,p>.2?L('Бур-р-р…','Rumble…'):'Z-z-z…',pop(1.6),-40)},seg(1,1.4));
   once('p1',.05,()=>sfx.crunch());once('p2',.55,()=>tone(330,.3,'sawtooth',.05,326));once('p3',1.1,()=>{tone(44,1.4,'sine',.2,32)})}},
 {ru:'«Сейчас догоним!» — крикнул пингвин. Впятером не поместились, поехали по очереди. А тормозить теперь можно: <b>потяни палец вниз</b>, и лапы в снег!',
  en:'“We will catch her!” shouted the penguin. All five did not fit, so they took turns. And now you can brake: <b>pull your finger down</b> and dig your feet into the snow!',
  draw(){sky('#2f66bd','#9cc6f2','#f0f7ff');elbMt(214,210,.74);storm(300+Math.sin(t*.8)*14,84,.4,1);const y=x=>196+x*.42;c.fillStyle='#dbe7fa';c.beginPath();c.moveTo(0,170);c.lineTo(W,300);c.lineTo(W,H);c.lineTo(0,H);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,y(0));c.lineTo(W,y(W));c.lineTo(W,H);c.lineTo(0,H);c.fill();
   const j=Math.sin(t*9)*3,x=176;for(let i=0;i<7;i++){const q=(t*1.4+i*.14)%1;c.globalAlpha=1-q;oval(x-40-q*110,y(x)-6-q*46+(i%3)*9,7+q*13,6+q*11,'#fff',2);c.globalAlpha=1}
   at(0,j,1,0,()=>{misha(x-56,y(x-56)-16,.54,{a:.4,mouth:1,arm:[2.3,2.3]});peng(x-6,y(x)-26,.66,{hat:1,scarf:1,a:.4,wing:[2.4,2.4],mouth:1});leo(x+44,y(x+44)-22,.56,{a:.38,arm:[2.5,2.5],mouth:1});sled(x+8,y(x+8)-10,.5,.4,1,1)});
   goat(70,y(70)+92,.86,{step:t*12,a:.3,look:[.9,-.2],arm:[.4+Math.sin(t*12)*.7,2.2],mouth:1,wide:1});bubble(66,206,L('А Я?!','AND ME?!'),pop(1.4),8);
   const h=(t*.7)%1.4;at(300,314+Math.min(1,h)*34,1,0,()=>{shape('M-9 -26Q-9 -36 0 -36Q9 -36 9 -26V6Q20 4 20 16Q18 34 2 34Q-14 34 -18 14Q-18 6 -9 10z','#ffd9b8')});rope('M330 296V346M320 336L330 348L340 336','#e23b3b',5);snow(40,-60,44);once('go',.3,()=>sfx.launch());once('me',1.4,()=>tone(300,.4,'sawtooth',.06,420))}}
];
/* ---------- Монблан ---------- */
const montMt=(x,y,k)=>at(x,y,k,0,()=>{shape('M-220 0L-186 -70L-176 -52L-160 -112L-148 -74L-134 -140L-120 -92L-92 -116L-46 -160Q0 -188 44 -164L98 -112L134 -128L152 -78L220 0z','#8f93c8',0);shape('M44 -164L98 -112L134 -128L152 -78L220 0H70L52 -70L66 -112z','#7579b0',0);shape('M-120 -92L-92 -116L-46 -160Q0 -188 44 -164L98 -112L80 -96L58 -112L38 -84L14 -104L-12 -72L-40 -100L-70 -74L-92 -90z','#fff',0);for(const[a,b]of[[-186,-70],[-160,-112],[-134,-140],[134,-128]])shape(`M${a} ${b}l-7 24l7 -6l6 8z`,'#fff',0)});
/* сенбернар Бруно */
function bruno(x,y,k,o={}){const w='#fff',d='#b8622c',[lx,ly]=o.look||[0,0],[a1,a2]=o.arm||[.2,.2];
  at(x,y,k,o.a||0,()=>{c.lineJoin=c.lineCap='round';at(38,-30,1,Math.sin(t*(o.wag||9))*.35-.5,()=>{oval(12,-8,20,8,d,3,-.5)});for(const s of[-1,1])oval(s*17,-5,15,8,w);oval(0,-48,41,46,w);shape('M-39 -58Q-34 -92 0 -94Q34 -92 39 -58Q22 -70 0 -70Q-22 -70 -39 -58z',d,2.5);
    at(-34,-70,1,a1,()=>oval(-4,20,11,24,d));at(34,-70,1,-a2,()=>oval(4,20,11,24,d));
    shape('M-30 -84Q0 -70 30 -84L30 -74Q0 -60 -30 -74z','#e23b3b',2.5);at(0,-58,1,0,()=>{shape('M-19 -11H19Q23 0 19 11H-19Q-23 0 -19 -11z','#9a5a2c');shape('M-12 -11H-7V11H-12zM7 -11H12V11H7z','#ffc21a',1.5);shape('M-2 -6H2V-2H6V2H2V6H-2V2H-6V-2H-2z','#fff',0)});
    at(0,-112,1,o.tilt||0,()=>{oval(0,0,36,31,w);for(const s of[-1,1]){oval(s*20,-9,14,16,d,0);at(s*33,-16,1,s*(.15+Math.sin(t*3)*.04),()=>oval(s*3,16,10,20,'#5a3222'))}oval(0,0,36,31,'#0000',3);shape('M-6 -30Q0 -6 -10 6H10Q0 -6 6 -30z',w,0);
      for(const s of[-1,1])if(o.shut){c.lineWidth=3;c.strokeStyle=K;c.beginPath();c.arc(s*15,-6,5.5,Math.PI+.2,-.2);c.stroke()}else{oval(s*15,-6,6.6,7.4,'#fff',2.4);oval(s*15+lx*3,-6+ly*3,3.8,4.6,K,0)}
      oval(0,13,18,13,w,2.5);oval(0,5,7.5,5.4,'#241a18',0);if(o.mouth){oval(0,19,8,7,'#5a1020',2.4);oval(0,23,5,5,'#ff7f93',0)}else rope('M0 10V15M-7 17Q0 21 7 17',K,2.4)})})}
/* поезд сбоку, нос смотрит вправо */
const choo=(x,y,k,n=2)=>at(x,y,k,0,()=>{for(let i=n-1;i>=0;i--){const q=-i*168;at(q,0,1,0,()=>{shape(i?'M-160 -12V-82H0V-12z':'M-160 -12V-82H-26Q0 -80 4 -44V-12z','#d8322c');shape(i?'M-160 -34H0V-26H-160z':'M-160 -34H4V-26H-160z','#fff1d6',0);for(let j=0;j<4;j++)shape(`M${-150+j*33} -72H${-126+j*33}V-46H${-150+j*33}z`,'#9fd8f5',2.5);if(!i)oval(0,-24,5,5,'#fff6c4',2);for(const w of[-130,-98,-56,-24])oval(w,-8,10,10,'#232a3a',2.5)})}});
const eiffel=(x,y,k)=>at(x,y,k,0,()=>{shape('M-46 0Q-16 -60 -8 -190H8Q16 -60 46 0H26Q0 -40 -26 0z','#8a6a4a',3);shape('M-34 -40H34V-32H-34zM-19 -94H19V-87H-19z','#6b4f36',2);for(let i=0;i<5;i++)rope(`M${-24+i*3} ${-44-i*22}L${20-i*3} ${-62-i*22}`,'#6b4f36',2);rope('M0 -190V-212','#6b4f36',4)});
const MONT=[
 {ru:'Метель полетела на запад и спряталась в Альпах, на самой высокой горе: <b>Монблан, 4807 метров</b>. По дороге она обронила пёрышко. Замёрзшее.',
  en:'The Blizzard flew west and hid in the Alps, on the highest mountain there: <b>Mont Blanc, 4807 metres</b>. She dropped a feather on the way. A frozen one.',
  draw(){sky('#33459a','#c0a2dc','#ffd9c4');montMt(190,262,.98);storm(226+Math.sin(t*.7)*20,62,.58,Math.sin(t*1.3)>0?1:0);for(let i=0;i<3;i++)egg(202+i*24+Math.sin(t*.7)*20,98+Math.sin(t*3+i)*5,.38,Math.sin(t*2+i)*.3);
   for(const[x,y,q]of[[20,258,44],[120,268,52],[244,258,58],[350,266,42]])oval(x+Math.sin(t*.5+x)*5,y,q*1.4,q*.38,'#fff',0);flag(190,104,pop(1.1)*.9,L('4807 м','4807 m'));ground(304);
   misha(300,376,.98,{look:[-.6,-.8],arm:[.3,.3]});goat(66,376,1.08,{look:[.8,-.6],arm:[.3,2.1],wide:t>1.8});peng(182,378,1.05,{hat:1,scarf:1,look:[.2,-.9],wing:t>2.4?[2.4,2.4]:[.3,.3],mouth:t>2.4});
   bubble(92,212,L('Вон она!','There she is!'),pop(1.8),-10);snow(20,-10,20);once('w',.2,()=>shh('bandpass',380,820,2.6,.13,0,2))}},
 {ru:'Чтобы не идти пешком, все пришли на вокзал. «Я ведь <b>знаю французский</b>! — гордо сказал Аркадий. — Мон… Монпа… Вот! Наш поезд!»',
  en:'Nobody wanted to walk, so they went to the station. “I <b>speak French</b>, you know!” said Arkady proudly. “Mont… Montpa… Here! This is our train!”',
  draw(){sky('#7fb6ea','#e6f3ff');montMt(330,226,.42);c.fillStyle='#c9cfdb';c.fillRect(0,286,W,40);c.fillStyle='#8d93a3';c.fillRect(0,280,W,7);const q=ease(seg(.2,1.6));choo(-190+q*500,284,1,3);c.fillStyle='#e8dcc4';c.fillRect(0,318,W,H);c.fillStyle='#ffc21a';c.fillRect(0,318,W,7);
   rope('M206 0V60M326 0V60',K,5);shape('M176 46H350V116H176z','#22304c');c.fillStyle='#ffd23f';c.textAlign='center';c.textBaseline='middle';c.font='900 17px system-ui,Roboto,sans-serif';c.fillText('MONTPARNASSE',263,70);c.font='800 13px system-ui,Roboto,sans-serif';c.fillStyle='#fff';c.fillText(L('путь 3 · Париж','platform 3 · Paris'),263,96);
   goat(108,382,1.12,{look:[.8,-.7],arm:[.3,2.3+Math.sin(t*6)*.12],mouth:t>1.6&&Math.sin(t*13)>0});peng(196,382,1,{hat:1,scarf:1,look:[-.7,-.4],cross:t>3,wing:[.3,.3]});leo(262,382,.86,{look:[-.7,-.3]});misha(326,382,.86,{look:[-.7,-.3]});
   bubble(96,206,L('Мон! Значит,\nМонблан!','Mont! So it is\nMont Blanc!'),pop(1.6),6,'#e9ffd9');if(t>3.2)bubble(232,226,L('Ты точно знаешь?','Are you sure?'),pop(3.2),-20);
   once('t',.3,()=>{for(const w of[0,.45])for(const f of[523,659])tone(f,.36,'square',.05,f*.99,w)})}},
 {ru:'Поезд приехал… <b>в Париж</b>. Аркадий долго смотрел вверх. «Какая-то она железная, — сказал он. — И дырявая. И где на ней снег?»',
  en:'The train arrived… <b>in Paris</b>. Arkady looked up for a long time. “This mountain is made of iron,” he said. “It is full of holes. And where is the snow?”',
  draw(){sky('#f2a988','#ffd9b4','#fff0d8');for(let i=0;i<8;i++){const h=40+(i*37%30);shape(`M${i*48-8} 306V${306-h}H${i*48+36}V306z`,i%2?'#c9b7a8':'#b8a596',0);for(let j=0;j<2;j++){c.fillStyle='#ffe9b0';c.fillRect(i*48+2+j*16,306-h+12,8,10)}}eiffel(222,310,1.22);ground(312,'#a9c98a',6);
   goat(100,382,1.16,{look:[.8,-1],arm:[.3,t>1?2.2:.3],wide:1,mouth:t>1&&t<3});peng(270,380,.98,{hat:1,scarf:1,look:[-.9,-.1],cross:1});leo(326,382,.8,{look:[-.8,-.1],laugh:t>2.6,arm:t>2.6?[.9,1.4+Math.sin(t*14)*.3]:[.2,.2]});misha(204,384,.8,{look:[-.4,-.7]});
   bubble(92,190,L('Это и есть гора?\nКакая-то дырявая…','Is this the mountain?\nIt is full of holes…'),pop(1)*(t<4.2?1:0),6,'#e9ffd9');if(t>2.8)bubble(272,228,L('Аркадий!!!','Arkady!!!'),pop(2.8)*(1+Math.sin(t*18)*.02),4);if(t>4.2)bubble(96,206,L('Мон… пардон.','Mon… pardon.'),pop(4.2),4,'#e9ffd9');
   once('a',1,()=>{tone(392,.3,'sawtooth',.05,392);tone(523,.4,'sawtooth',.05,523,.32)});[2.8,3,3.2].forEach((a,i)=>once('h'+i,a,()=>tone(i%2?640:760,.1,'triangle',.08,500)))}},
 {ru:'До Шамони добрались только ночью. Там их и откопал из сугроба сенбернар <b>Бруно</b>. В бочонке у него был не лимонад, а <b>горячее какао</b>. На всех.',
  en:'They reached Chamonix only at night. There a Saint Bernard named <b>Bruno</b> dug them out of a snowdrift. His barrel held no lemonade but <b>hot cocoa</b>. For everyone.',
  draw(){sky('#1f2a66','#5a569a','#c79ac0');montMt(210,236,.7);for(let i=0;i<22;i++)oval((i*67)%W,(i*41)%130,1.4,1.4,'#fff',0);home(52,284,.92,true,'#8a5430');home(318,280,.84,true,'#74441f');ground(290,'#e6ebff');
   const up=ease(seg(1.4,2));goat(210+up*6,392-up*14,1,{look:[1,-.1],wide:1,arm:up?[2.2,2.2]:[.2,.2]});shape(`M130 400Q150 ${330+up*34} 214 ${322+up*40}Q286 ${330+up*34} 306 400z`,'#fff',0);if(up<1)for(let i=0;i<6;i++){const z=(t*2+i*.17)%1;oval(150-z*40,350-z*50+(i%3)*8,6,5,'#fff',2)}
   bruno(92,382,1.12,{look:[.9,.1],arm:up<1?[.3,1.1+Math.sin(t*22)*.5]:[.3,.9],mouth:t>2,wag:t>2?16:9});peng(300,380,.94,{hat:1,scarf:1,look:[-.8,0],wing:t>2.4?[2.2,2.2]:[.3,.3]});
   if(t>2.2)bubble(98,196,L('Гав! Держите какао.\nГора вон там','Woof! Have some cocoa.\nThe mountain is there'),pop(2.2),-4);if(t>4)bubble(262,268,L('Беру двойное!','Double for me!'),pop(4),-30,'#e9ffd9');snow(30,-12,24);once('d',.4,()=>sfx.crunch());once('w',2,()=>{for(const w of[0,.22]){tone(260,.13,'sawtooth',.12,150,w);shh('lowpass',900,300,.12,.2,w)}})}},
 {ru:'«Там гребень над пропастью, <b>падающие башни</b> и злой баран! — предупредил Бруно. — Но если что, я откопаю». И все полезли на сани. Опять.',
  en:'“There is a ridge over the abyss, <b>falling towers</b> and an angry ram!” Bruno warned. “But if anything happens, I will dig you out.” And they all climbed onto the sled. Again.',
  draw(){sky('#2f6fd0','#a8ccf4','#f2f8ff');montMt(214,206,.72);storm(306+Math.sin(t*.8)*14,70,.38,1);const y=x=>190+x*.4;c.fillStyle='#dbe7fa';c.beginPath();c.moveTo(0,168);c.lineTo(W,292);c.lineTo(W,H);c.lineTo(0,H);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,y(0));c.lineTo(W,y(W));c.lineTo(W,H);c.lineTo(0,H);c.fill();
   const j=Math.sin(t*9)*3,x=178;for(let i=0;i<7;i++){const q=(t*1.4+i*.14)%1;c.globalAlpha=1-q;oval(x-60-q*110,y(x)-16-q*46+(i%3)*9,7+q*13,6+q*11,'#fff',2);c.globalAlpha=1}
   at(0,j,1,0,()=>{misha(x-76,y(x-76)-14,.5,{a:.4,mouth:1,arm:[2.3,2.3]});goat(x-34,y(x-34)-20,.56,{a:.4,arm:[2.3,2.3],mouth:1,wide:1});peng(x+4,y(x+4)-24,.6,{hat:1,scarf:1,a:.4,wing:[2.4,2.4],mouth:1});leo(x+44,y(x+44)-20,.5,{a:.38,arm:[2.5,2.5],mouth:1});sled(x+2,y(x+2)-8,.56,.4,1,1)});
   bruno(276,384,1,{look:[-.8,-.5],arm:[.3,2.2+Math.sin(t*8)*.2],mouth:Math.sin(t*10)>0});bubble(276,232,L('Если что, я рядом!','I am right here!'),pop(1.2),0);snow(40,-60,44);once('go',.3,()=>sfx.launch())}}
];
const BOOKS={shah:PAGES,bazar:BAZAR,elbrus:ELBRUS,mont:MONT};

/* ---------- книга ---------- */
function setPage(){const p=PG[page];t=0;said={};box.querySelector('.stT').innerHTML=S.lang==='en'?p.en:p.ru;box.querySelector('.stD').innerHTML=PG.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join('');
  box.querySelector('.stN').textContent=page===PG.length-1?L('ПОЕХАЛИ! 🛷',"LET'S GO! 🛷"):L('Дальше','Next');box.querySelector('.stB').style.visibility=page?'visible':'hidden'}
function paint(){const k=cv.width/W;c.setTransform(k,0,0,k,0,0);c.lineJoin=c.lineCap='round';PG[page].draw()}
/* старая страница переворачивается, под ней уже новая */
function turn(d){
  if(busy)return;const n=page+d;if(n<0)return;if(n>=PG.length){close();return}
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
window.story=(end,id)=>{
  if(box)return;PG=BOOKS[id]||PAGES;onEnd=end;page=0;busy=false;last=0;window.storyHold=true;
  box=document.createElement('div');box.id='story';
  box.innerHTML=`<button class="stS">${L('Пропустить','Skip')}</button><div class="stW"><div class="stP"><canvas></canvas><div class="stT"></div></div></div><div class="stD"></div><div class="stR"><button class="stB">‹</button><button class="stN"></button></div>`;
  document.body.appendChild(box);cv=box.querySelector('canvas');const d=Math.min(devicePixelRatio||1,2.5);cv.width=W*d;cv.height=H*d;c=cv.getContext('2d');setPage();paint();
  box.querySelector('.stS').onclick=close;box.querySelector('.stN').onclick=()=>turn(1);box.querySelector('.stB').onclick=()=>turn(-1);
  /* касание или свайп по странице тоже листает */
  let x0=null;const w=box.querySelector('.stW');w.addEventListener('pointerdown',e=>x0=e.clientX);w.addEventListener('pointerup',e=>{if(x0===null)return;const m=e.clientX-x0;x0=null;if(m>40)turn(-1);else if(m<-40||page<PG.length-1)turn(1)});
  if(!window.__test)raf=requestAnimationFrame(frame);
};
window.storyBack=()=>{if(!box)return false;if(page)turn(-1);else close();return true};
window.__st={step(s){t+=s;paint()},get page(){return page},get open(){return !!box},turn,get n(){return PG.length}};
/* первый запуск: книга, потом сразу рогатка. Тем, кто уже играл, один раз покажем и вернём в меню */
if(!S.story&&(!window.__test||window.__story))story(()=>{const go=()=>{if(!S.runs&&$('modal').classList.contains('hide'))toAim();else menuPopups()};nickNeed()&&$('modal').classList.contains('hide')?nickAsk(go):go()});
})();
