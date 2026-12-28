'use strict';
/* ---------- ОНЛАЙН НА 3–4: каждый сам за себя. Правила гонки те же, что в duo.js, здесь то, что нужно для нескольких соперников:
   комната, соперники на трассе, места, 30 секунд после первого и отсчёт 10…1, снежки от тех, кто уже на финише, пьедестал.
   RM.party — комната на 3–4, RM.pals — остальные игроки по местам a b c d, DUO.grid — кто едет в этой гонке ---------- */
const PT_MIN=3, PT_MAX=4, PT_REST=30, PT_COUNT=10, PT_COOL=5000, PT_X=[5.7,-5.7,11.4];
const ptHere=()=>Object.values(RM.pals).filter(P=>P.p); /* кто сейчас в комнате */
const ptPals=()=>DUO.on?(DUO.grid||[]):ptHere();
const ptMake=()=>duoEnterRoom(duoNet(),pal=>duoNet().make(pal,true));
function ptWatch(){const n=RM&&RM.party&&RM.side==='a'&&!RM.room.bot&&RM.net;if(!n||!n.watch)return;const rm=RM;n.watch(l=>{if(RM!==rm||DUO.on)return;duoOnline=l.map(o=>({id:String(o.id),n:cupClean(o.n)||'?',h:String(o.h)})).slice(0,30);if($('ptList'))ptListUI()}).catch(()=>{})}

/* ---------- что пришло ---------- */
function ptHear(k,v,side){
  if(!side||side===RM.side)return;const P=RM.pals[side]||(RM.pals[side]={side,evIn:0});
  if(k===''){if(DUO.on){P.lost=performance.now();return}clearTimeout(P.gone);const rm=RM;P.gone=setTimeout(()=>{if(RM===rm&&!DUO.on)ptGone(side)},side==='a'?25000:9000);P.away=true;ptRoom();return}
  if(k==='s'){duoPos(P,v);return}
  let o;try{o=JSON.parse(v)}catch(e){return}if(!o||typeof o!=='object')return;
  if(k==='p'){
    if(o.r===-1){if(DUO.on)P.left=performance.now();else ptGone(side);return}
    clearTimeout(P.gone);P.away=false;const was=P.p;P.p={n:cupClean(o.n)||'?',h:DUO_HERO.includes(o.h)?o.h:'penguin',r:o.r|0};if(!was&&!DUO.on){sfx.gem();RM.note='';if(RM.calls)delete RM.calls[P.p.n]}if(!DUO.on)ptRoom()}
  else if(k==='c'&&side==='a'){if((o.v|0)<=RM.cfg.v)return;if(!DUO.on&&!RM.over)RM.round=Math.max(RM.round,o.k|0);RM.cfg=duoCfgOf(o);if(o.to){if(o.to===RM.side)ptToDuo('a');else duoLeave(L('Хозяин выбрал гонку 1 на 1.','The host switched to 1 vs 1.'));return}if(!DUO.on)ptRoom()}
  else if(k==='g'&&side==='a'){const n=o.k|0,w=String(o.w||'').replace(/[^abcd]/g,'').slice(0,4);if(n<=RM.round)return;if(DUO.on){RM.late=n;return}
    if(!w.includes(RM.side)||!RM.ready){RM.round=n;RM.ready=false;RM.note=L('Гонка уже идёт. Подожди, следующая с тобой!','A race is on. Wait, you are in the next one!');duoMe();ptRoom();return}ptStart({k:n,at:o.at,w})}
  else if(k==='f'){if(Array.isArray(o)&&(o[0]|0)===RM.round&&!P.f){P.f={time:duoNum(o[1],-1,9999),flips:o[2]|0,hits:o[3]|0,crash:o[4]|0,m:duoNum(o[5],0,99999)};ptDone(P)}}
  else if(k==='e'&&Array.isArray(o))for(const e of o){if(!Array.isArray(e)||!(e[0]>P.evIn))continue;P.evIn=e[0];if(DUO.on){RM.from=side;duoEvent(e[1],e.slice(2))}}
}
function ptGone(side){const P=RM.pals[side];if(!P)return;clearTimeout(P.gone);
  if(side==='a'){duoLeave(L('Хозяин закрыл комнату.','The host closed the room.'));return}
  delete RM.pals[side];if(P.p)RM.note=`${duoIcon(P.p.h)} ${cupEsc(P.p.n)} ${L('вышел из комнаты.','left the room.')}`;ptRoom()}
/* после гонки: снова комната, кого потеряли — убираем */
function ptBack(){
  if(!RM)return;RM.over=false;RM.score=false;RM.ready=false;DUO.palOut=false;if(RM.late){RM.round=RM.late;RM.late=0}
  for(const s in RM.pals){const P=RM.pals[s];if(P.left||P.lost||P.out&&performance.now()-(P.seen||0)>9000){if(s==='a'){duoLeave(L('Хозяин закрыл комнату.','The host closed the room.'));return}delete RM.pals[s]}}
  duoMe();if(RM.side==='a')duoCfg({});ptRoom();ptWatch()}
/* вас двое, а третьего нет: та же комната становится дуэлью */
function ptToDuo(side){const P=RM.pals[side];duoLobbyOff();RM.only=side;RM.party=false;RM.pal=P||{};RM.pal.evIn=0;RM.evIn=(P&&P.evIn)||0;RM.side=RM.side==='a'?'a':'b';RM.ready=false;RM.pick='a';RM.note='';if(RM.side==='a')duoCfg({pt:0,to:side});duoMe();duoRoom()}

/* ---------- комната ---------- */
const ptReady=()=>ptHere().filter(P=>P.p.r===RM.round+1&&!P.away);
function ptRoom(){
  if(!RM||!RM.party||DUO.on||RM.over)return;const host=RM.side==='a',l=ptHere(),n=l.length+1,top=$('mB').scrollTop,open=!!$('ptCards'),rdy=ptReady().length,d=S.duo;
  const card=(p,ok,t)=>`<div class="pl ${ok?'ok':''}"><b>${p?duoIcon(p.h):'❔'}</b><span>${p?nickEsc(p.n):L('Свободно','Free')}</span><small>${t}</small></div>`;
  const wait=L('Выбирает…','Choosing…'),cards=[card({n:duoName(),h:d.hero},host||RM.ready,host?L('Ты, хозяин','You, the host'):RM.ready?'✅ '+L('Готов','Ready'):L('Это ты','You')),
    ...l.map(P=>{const r=P.p.r===RM.round+1;return card(P.p,(P.side==='a'||r)&&!P.away,P.away?'📵 '+L('нет связи','offline'):P.side==='a'?L('Хозяин','Host'):r?'✅ '+L('Готов','Ready'):wait)})];
  while(cards.length<PT_MAX)cards.push(card(null,false,''));
  const need=n<PT_MIN?n===2?L('Нужен ещё один','One more player needed'):L('Позови ещё двоих или троих','Invite two or three more'):'';
  duoHTML('👥 '+L('Комната на 3–4','Room for 3–4'),`${RM.note?`<p class="bad">${RM.note}</p>`:''}${n<PT_MAX?duoShare():''}
    <div class="four" id="ptCards">${cards.join('')}</div>${need?`<p><b>${need}</b></p>`:''}${host&&n===2?`<button class="big mode2" id="pTwo">⚔️ ${L('Сыграть 1 на 1','Play 1 vs 1')}</button>`:''}
    ${host&&n<PT_MAX?`<h3>🟢 ${L('Сейчас в игре','Online now')}</h3><div id="ptList"></div>`:''}
    ${duoSetup(host,L('выбирает хозяин','the host picks'))}
    ${host?`<button class="big" id="rGo" ${rdy>=PT_MIN-1?'':'disabled'}>${rdy>=PT_MIN-1?`${L('СТАРТ! Едут','START! Riders:')} ${rdy+1}`:need||L('Ждём, пока все нажмут «Готов»','Waiting for everyone to be ready')}</button>`
      :`<button class="big ${RM.ready?'wait':''}" id="rGo">${RM.ready?L('Ждём старт… (отменить)','Waiting for the start… (cancel)'):L('ГОТОВ!','READY!')}</button>`}<button class="out" id="rOut">${L('Выйти','Leave')}</button>`);
  $('mB').scrollTop=open?top:0;duoWire();if($('ptList'))ptListUI();
  duoClick('pTwo',()=>{const P=ptHere()[0];if(P)ptToDuo(P.side)});
  duoClick('rGo',()=>{if(host)return ptGo();RM.ready=!RM.ready;RM.note='';duoMe();ptRoom()});
}
function ptListUI(){
  const c=RM.calls||(RM.calls={}),now=performance.now();
  $('ptList').innerHTML=duoOnline.length?duoOnline.map((o,i)=>{const on=c[o.n]>now;return`<div class="pr"><span>${duoIcon(o.h)} ${nickEsc(o.n)}</span><button data-i="${i}" ${on?'disabled':''}>${on?L('Зовём…','Calling…'):'👋 '+L('Позвать','Invite')}</button></div>`}).join(''):`<small>${L('Сейчас никого нет. Отправь друзьям код!','Nobody right now. Send your friends the code!')}</small>`;
  $('ptList').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const o=duoOnline[b.dataset.i];if(!o)return;sfx.gem();c[o.n]=performance.now()+30000;const rm=RM;ptListUI();setTimeout(()=>{if(RM===rm&&$('ptList'))ptListUI()},30500);
    RM.net.call(o.id,RM.room.code,duoName()).catch(()=>{if(RM!==rm)return;delete c[o.n];RM.note=L('Вызов не дошёл. Отправь код.','The invitation did not go through. Send the code.');ptRoom()})})}
function ptGo(){const r=ptReady();if(DUO.on||RM.side!=='a'||r.length<PT_MIN-1)return;const g={k:RM.round+1,at:RM.net.now?RM.net.now()+6500:0,w:'a'+r.map(P=>P.side).join('')};RM.room.set('g',JSON.stringify(g));ptStart(g)}
function ptStart(g){
  RM.note='';DUO.grid=[...g.w].filter(s=>s!==RM.side).map(s=>{const P=RM.pals[s]||(RM.pals[s]={side:s,evIn:0});if(!P.p)P.p={n:'?',h:'penguin',r:0};P.who={n:P.p.n,h:P.p.h};return P});duoStart(g)}

/* ---------- соперники на трассе ---------- */
const ptG=new THREE.Group();scene.add(ptG);
const ptCrown=new THREE.Sprite();ptCrown.scale.setScalar(1.6);scene.add(ptCrown);ptCrown.visible=false;
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='104px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('👑',64,72);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;ptCrown.material=new THREE.SpriteMaterial({map:t,transparent:true,fog:false,depthTest:false})}
function ptSling(x,color){const g=new THREE.Group();g.position.x=x;for(const s of[-1,1]){part(g,'cyl',0x8a5a33,s*2.7,1,-.5,.5,2.4,.5);part(g,'ball',color,s*2.7,2.3,-.5,.65)}const r=[-1,1].map(s=>({s,m:part(g,'box',0xd9b98a,0,0,0)}));ptG.add(g);return{g,r}}
function ptGrid(){
  ptClear();rival.visible=sling2.visible=false;const bar=$('duoBar');bar.querySelector('.h').classList.add('hide');
  DUO.grid.forEach((P,i)=>{const g=new THREE.Group();g.scale.setScalar(HERO_SCALE);ptG.add(g);const q=duoBody(g,P.who),sl=ptSling(PT_X[i],[0x2f7de0,0x39b54a,0xffc21a][i]),e=document.createElement('i');e.className='x';e.textContent=duoIcon(P.who.h);bar.insertBefore(e,bar.querySelector('.m'));
    P.view={g,...q,sl,x:PT_X[i],bar:e,icon:null}})}
function ptClear(){for(const c of[...ptG.children])c.traverse(o=>{if(o.isSprite&&o.material.map&&!Object.values(duoMats).includes(o.material)){o.material.map.dispose();o.material.dispose()}});ptG.clear();ptCrown.visible=false;$('duoBar').querySelectorAll('.x').forEach(e=>e.remove());$('duoBar').querySelector('.h').classList.remove('hide')}
/* на старте видно все рогатки */
function ptCam(){const x=DUO.grid.length>2?2.9:0;wantP.set(x,12+power,DUO.grid.length>2?34:29);wantL.set(x,-1,-6)}
const ptLive=P=>!P.out&&!P.left&&!P.f, ptAlone=()=>DUO.grid.every(P=>P.left||P.out);
/* в кого бросать: ближайший впереди, а если впереди никого, ближайший сзади (для ловушки) */
function ptAim(){const me=duoP();let a=null,b=null,x=1e9,y=1e9;for(const P of DUO.grid){if(!ptLive(P)||!P.view)continue;const d=duoPalP(P)-me;if(d>0&&d<x){x=d;a=P}if(d<=0&&-d<y){y=-d;b=P}}return a&&(x<=DUO_FAR||!b)?a:b}
const ptGap=()=>{const P=ptAim();return P?duoPalP(P)-duoP():999};
function ptAbove(k,t){const P=RM.pals[RM.from],V0=P&&P.view;if(!V0||!DUO.grid.includes(P))return;if(V0.icon)V0.g.remove(V0.icon.g);const g=duoPic(k,1.9);g.position.y=5.1;V0.g.add(g);V0.icon={g,t}}
/* места прямо сейчас: сначала приехавшие по времени, потом по метрам, вышедшие последними */
function ptOrder(){
  const me={me:true,n:duoName(),h:S.duo.hero,f:DUO.done,m:DUO.done&&DUO.done.m!==undefined?DUO.done.m:duoP(),out:DUO.kicked};
  const l=[me,...DUO.grid.map(P=>({P,n:P.who.n,h:P.who.h,f:P.f,m:P.f?P.f.m:Math.max(P.far||0,duoPalP(P)),out:P.out||!!P.left&&!P.f}))];
  const key=o=>o.f&&o.f.time<9000&&(o.f.time>=0||o.me)?[0,o.f.time,0]:o.out?[2,-o.m,0]:[1,-o.m,0];
  return l.sort((a,b)=>{const x=key(a),y=key(b);return x[0]-y[0]||x[1]-y[1]})}
function ptMove(dt){
  if(!RM||!DUO.on||!DUO.grid)return;
  const now=performance.now(),aim=st==='aim';
  for(const P of DUO.grid){const w=P.view,p=duoPalNow(P);if(!w)continue;if(p)P.far=Math.max(P.far||0,duoPalP(P));
    w.sl.g.visible=DUO.i===0&&(!run||run.s<60)&&!P.out;if(w.icon&&(w.icon.t-=dt)<=0){w.g.remove(w.icon.g);w.icon=null}
    if(aim){const z=p?clamp(-p.s,0,6):0,x=p?clamp(p.u,-2,2):0;w.g.visible=!P.left;w.g.position.set(w.x+x,0,z);w.g.rotation.set(0,Math.atan2(x,z+3)*.9,0);w.spin.rotation.set(0,0,0);w.tag.scale.set(4.6,1.03,1);rope2(x,.8+z,w.sl.r,w.x);duoPalPose(false,false,w.h);continue}
    if(w.sl.g.visible)rope2(0,p&&p.s<0?.8-p.s:-.5,w.sl.r,w.x);
    const quiet=DUO.t0?(now-Math.max(P.seen||0,DUO.t0))/1000:0;
    if(!p||P.out||P.left||p.i!==DUO.i||P.f&&quiet>1.5){w.g.visible=false;continue}
    const T=TR.fork&&p.way&&TR.both?TR.both[p.way===1?'L':'R']:TR,s=Math.max(-6,p.s),d=s-(run?run.s:0);
    w.g.visible=d>-26&&d<250&&p.w!==2&&!(p.w&&Math.floor(clock*8)%2);if(!w.g.visible)continue;
    w.g.position.set(T.C(s)+clamp(p.u+(DUO.i?0:w.x*(1-smooth((s-10)/90))),-10.5,10.5),T.H(s)+T.bank(s)*p.u+p.h,-s);w.g.rotation.set(0,-Math.atan(T.dC(Math.max(0,s))),0);w.spin.rotation.x=p.f||(p.h>.6?.1:Math.atan(T.slope(Math.max(0,s))));
    const z=clamp(d/45,1,3);w.tag.scale.set(5.2*z,1.17*z,1);duoPalPose(p.h>.6,true,w.h);
    if(p.h<.4&&p.v>6&&d<90&&Math.random()<.4)emit(w.g.position.x+R(-.6,.6),w.g.position.y+.2,-s+.6,R(-2,2),R(1,3),-p.v*.3,R(.3,.6),R(.3,.6),0xffffff,8,.8,.7)}
  if(aim||!run||!DUO.t0)return;
  if(!RM.over||DUO.wait)ptRules(now);
  /* корона над тем, кто едет первым */
  const lead=duoTime()>4&&!RM.over?ptOrder().find(o=>!o.f&&!o.out):null,at=lead&&(lead.me?!run.void&&!(run.wait>0)&&rider:lead.P.view.g.visible&&lead.P.view.g);
  ptCrown.visible=!!at;if(at)ptCrown.position.set(at.position.x,at.position.y+(lead.me?4.3:5.6)+Math.sin(clock*4)*.12,at.position.z);
}
/* связь, вышедшие, время после первого */
function ptRules(now){
  const wall=Date.now(),gap=(wall-(DUO.beat||wall))/1000;DUO.beat=wall;const up=RM.net===rtNet?RT.ready:RM.net===roomNet?claudeLink():true;if(up)DUO.off=0;else DUO.off=DUO.off||wall;const mine=DUO.off?(wall-DUO.off)/1000:0;
  if(!DUO.done&&(gap>DUO_WAIT||mine>DUO_WAIT)){duoFinish(9999);DUO.kicked=true;duoOver();return}
  if(!mine&&gap<2)for(const P of DUO.grid)if(!P.out&&!P.f&&(P.left||(now-Math.max(P.seen||0,DUO.t0))/1000>DUO_WAIT)){P.out=true;duoTip('👋 '+P.who.n+L(' вышел из гонки',' left the race'),2200)}
  if(!DUO.done&&ptAlone()&&!DUO.grid.some(P=>P.f&&P.f.time<9000)){duoFinish(-1);duoOver();return}
  /* первый на финише: остальным 30 секунд, потом большой отсчёт */
  if(!DUO.end&&(DUO.done&&DUO.done.time<9000||DUO.grid.some(P=>P.f&&P.f.time>=0&&P.f.time<9000)))DUO.end=now+(PT_REST+PT_COUNT)*1000;
  const left=DUO.end?(DUO.end-now)/1000:0,n=Math.ceil(left);
  if(DUO.end&&!DUO.done){const big=$('duoBig');
    if(left<=0){big.classList.add('hide');duoFinish(9500);duoTip('⌛ '+L('Время вышло!','Time is up!'));duoOver();return}
    if(n<=PT_COUNT&&n!==DUO.big){DUO.big=n;big.classList.remove('hide','sm');big.textContent=n;tone(n<4?660:440,.16,'square',.08)}}
  if(DUO.end&&left<-6)for(const P of DUO.grid)if(!P.f)P.out=true; /* его ответ так и не пришёл */
  if(RM.over)ptResult()}
function ptDone(P){
  if(!DUO.on||!DUO.grid.includes(P)||!run||DUO.done)return;if(P.f.time>=0&&P.f.time<9000)duoTip('🏁 '+P.who.n+L(' на финише! Доезжай!',' has finished! Keep going!'),3000)}
function ptBar(){
  const b=$('duoBar'),a=duoP(),t=b.querySelector('b');b.querySelector('.m').style.left=a/DUO.total*100+'%';for(const P of DUO.grid)if(P.view){P.view.bar.style.left=(P.f&&P.f.time<9000?1:duoPalP(P)/DUO.total)*100+'%';P.view.bar.style.opacity=P.out?.25:.9}
  if(!DUO.t0){t.textContent=DUO.grid.map(P=>P.who.n).join(', ');b.classList.remove('low');return}
  const l=ptOrder(),i=l.findIndex(o=>o.me),up=l[i-1],down=l[i+1],left=DUO.end?Math.max(0,Math.ceil((DUO.end-performance.now())/1000)):0;
  t.textContent=`${i+1}${L(' место',['st','nd','rd','th'][i])}${left?` · ⏳ ${left}`:up&&!up.f?` · ${L('до','to')} ${up.n} ${Math.max(1,Math.round(up.m-a))} ${L('м','m')}`:!i&&down&&!down.out?` · ${L('отрыв','lead')} ${Math.max(0,Math.round(a-down.m))} ${L('м','m')}`:''}`;b.classList.toggle('low',i>0)}

/* ---------- финиш: ждём остальных и кидаем снежки, потом пьедестал ---------- */
const ptSay=t=>{const e=$('ptN');if(e){e.textContent=t;setTimeout(()=>{if(e.textContent===t)e.textContent=''},1600)}};
function ptToss(P){const now=performance.now();if(now<DUO.cool||!ptLive(P))return;DUO.cool=now+PT_COOL;duoSend('b','snow',1.1,P.side);sfx.jump();ptSay('❄️ '+L('Летит!','On its way!'));ptResult()}
function ptResult(){
  const now=performance.now(),l=ptOrder(),i=l.findIndex(o=>o.me),open=DUO.grid.filter(ptLive),a=DUO.done,ok=a.time<9000&&!DUO.kicked;
  if(open.length&&!DUO.kicked){ /* кто-то ещё едет */
    const key=open.map(P=>P.side).join('')+i,can=ok&&a.time>=0;
    if(DUO.wait!==key||!$('ptW')){DUO.wait=key;
      duoHTML(can?['🥇','🥈','🥉','4️⃣'][i]+' '+L('Ты на финише!','You finished!'):'🏳️ '+L('Ждём остальных','Waiting for the others'),`<div id="ptW"><p>${L('Место: ','Place: ')}<b>${i+1}</b>${can?` &nbsp; ⏱️ <b>${duoClock(a.time)}</b>`:''}</p><div class="clock" id="ptC"></div>
        ${can?`<p>${L('Кинь снежок в тех, кто ещё едет! Раз в 5 секунд.','Throw snowballs at those still riding! One every 5 seconds.')}</p>`:''}${open.map(P=>`<div class="pr"><span>${duoIcon(P.who.h)} ${cupEsc(P.who.n)}</span><small data-m="${P.side}"></small>${can?`<button data-t="${P.side}">❄️</button>`:''}</div>`).join('')}<p><b id="ptN">&nbsp;</b></p></div><button class="out" id="oOut">${L('Выйти в меню','To the menu')}</button>`);
      $('mB').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const P=RM.pals[b.dataset.t];if(P)ptToss(P)});duoClick('oOut',ptQuit)}
    $('ptC').textContent=DUO.end?'⏳ '+Math.max(0,Math.ceil((DUO.end-now)/1000)):'';
    for(const P of open){const e=$('mB').querySelector(`[data-m="${P.side}"]`),b=$('mB').querySelector(`[data-t="${P.side}"]`),t=Math.max(0,Math.round(DUO.total-duoPalP(P)))+' '+L('м до финиша','m to go');if(e&&e.textContent!==t)e.textContent=t;if(b){const c=Math.ceil((DUO.cool-now)/1000),x=c>0?'❄️ '+c:'❄️ '+L('Кинуть','Throw');b.disabled=c>0;if(b.textContent!==x)b.textContent=x}}
    return}
  if(DUO.wait==='end')return;DUO.wait='end';RM.score=true;const win=i===0;if(win){fanfare();confetti(rider.position.x,rider.position.y,rider.position.z-3,0)}else sfx.voice();
  const host=RM.side==='a'||!RM.pals.a||!(RM.pals.a.left||RM.pals.a.out),spot=(o,k)=>o?`<div class="p${k}"><b>${duoIcon(o.h)}</b><span>${cupEsc(o.n)}</span><u>${k}</u></div>`:'';
  duoHTML(DUO.kicked?'📵 '+L('Ты вышел из гонки','You left the race'):win?'🏆 '+L('ПОБЕДА!','YOU WIN!'):`${['','🥈','🥉','🙂'][i]} ${L('Твоё место: ','Your place: ')}${i+1}`,`<div class="pod">${spot(l[1],2)}${spot(l[0],1)}${spot(l[2],3)}${spot(l[3],4)}</div>
    ${l.map((o,k)=>`<div class="pr"><b>${k+1}</b><span>${duoIcon(o.h)} ${nickEsc(o.n)}</span><small>${o.f&&o.f.time>=0&&o.f.time<9000?'⏱️ '+duoClock(o.f.time):o.f&&o.f.time<0?'🏁':o.out?L('вышел','left'):Math.round(o.m)+' '+L('м','m')}${o.f?` · 🤸 ${o.f.flips} · 🎯 ${o.f.hits}`:''}</small></div>`).join('')}
    ${!DUO.kicked&&host?`<button class="big" id="oAg">🔁 ${L('Реванш','Rematch')}</button>`:DUO.kicked?`<p>${L('Игру свернули или пропала связь больше чем на 15 секунд.','The game was closed or offline for over 15 seconds.')}</p>`:`<p>${L('Хозяин вышел, комната закрыта.','The host left, the room is closed.')}</p>`}<button class="out" id="oOut">${L('Выйти в меню','To the menu')}</button>`);
  duoClick('oAg',()=>{duoRestore();ptBack()});duoClick('oOut',ptQuit)}
function ptQuit(){if(RM)RM.over=false;duoLeave(null)}
