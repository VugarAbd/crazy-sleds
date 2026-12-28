'use strict';
/* ---------- РЕЖИМ «ВДВОЁМ»: комната на двоих и гонка по всей горе. Связь в duonet.js, соперник Аркадий в duobot.js.
   На время гонки навыки, герой и глава в S подменяются, а потом возвращаются: прогресс игрока не меняется никогда ---------- */
const DUO_PTS=10, DUO_MAX=4, DUO_FAR=70, DUO_UPS=[['sling','🏹','Старт','Start'],['sled','🛷','Скорость','Speed'],['rocket','🚀','Турбо','Turbo'],['agi','🎯','Руль','Steering']];
const DUO_HERO=['penguin','goat','bip','bars','bear','bruno'];
if(!S.duo||typeof S.duo!=='object')S.duo={};
{const d=S.duo;if(!d.up||DUO_UPS.reduce((a,[k])=>a+(d.up[k]|0),0)>DUO_PTS||DUO_UPS.some(([k])=>!(d.up[k]>=0&&d.up[k]<=DUO_MAX)))d.up={sling:2,sled:3,rocket:3,agi:2};if(!DUO_HERO.includes(d.hero))d.hero=S.hero;d.w=d.w|0;d.l=d.l|0;if(d.run){d.run=0;d.l++;save()}if(d.calls===undefined)d.calls=true}
let RM=null; /* комната: net, room, pal — что известно о друге */
const duoIcon=h=>HERO_ICON[h]||'🐧', duoShut=()=>{$('modal').classList.add('hide');$('modal').classList.remove('must');onClose=null};
const duoHTML=(t,h)=>{modal(t,`<div class="duo">${h}</div>`);$('modal').classList.add('must')};
const duoClick=(id,f)=>{const b=$(id);if(b)b.onclick=()=>{sfx.coin();f(b)}};
const duoName=()=>S.nick.v||L('Игрок','Player');
const duoOpenNow=()=>!$('modal').classList.contains('hide')&&!!$('mB').querySelector('.duo');

/* ---------- кто в сети и вызовы ---------- */
let duoOnline=[],duoCall=null,lobbyOn=false,lobbyBusy=null;
async function duoLobby(){
  const net=duoNet();if(!net||lobbyOn||lobbyBusy||DUO.on||RM||!S.nick.v||!S.duo.calls)return;
  lobbyBusy=net.enter({n:duoName(),h:S.duo.hero},l=>{duoOnline=l.map(o=>({id:String(o.id),n:cupClean(o.n)||'?',h:String(o.h)})).slice(0,30);if($('duoList'))duoListUI()},c=>{duoCall={n:cupClean(c.n)||'?',code:c.code,till:performance.now()+35000}});
  try{await lobbyBusy;lobbyOn=true}catch(e){}lobbyBusy=null}
function duoLobbyOff(){lobbyOn=false;duoOnline=[];const n=duoNet();if(n)n.exit()}
window.duoRename=()=>{if(lobbyOn){duoLobbyOff();duoLobby()}};
/* вызов показываем, когда игрок в меню и ничем не занят */
setInterval(()=>{
  if(!duoCall)return;if(performance.now()>duoCall.till){duoCall=null;return}
  if(DUO.on||st!=='menu'||RM||window.splashHold||window.storyHold||!($('modal').classList.contains('hide')||$('duoList')||$('dTwo')))return;
  const c=duoCall;duoCall=null;sfx.alarm();if(navigator.vibrate)navigator.vibrate([60,50,60]);
  ask('⚔️ '+L('Вызов на гонку!','A race challenge!'),`<p><b>${cupEsc(c.n)}</b> ${L('зовёт тебя на гонку','wants to race you')}</p>`,[L('Едем!',"Let's go!"),L('Не сейчас','Not now')],a=>{if(!a)duoJoin(c.code)});
},700);

/* ---------- первый экран: вдвоём или на 3–4 ---------- */
function duoHome(msg){
  if(RM)return duoRoom();if(!S.nick.v){nickAsk(()=>duoHome());return}
  const net=duoNet();
  duoHTML('⚔️ '+L('Онлайн','Online'),`${msg?`<p class="bad">${msg}</p>`:''}
    <button class="big mode2" id="dTwo">⚔️ ${L('1 на 1','1 vs 1')}<small>${L('дуэль с другом или с Аркадием','a duel with a friend or Arkady')}</small></button>
    ${net?`<button class="big mode4" id="dFour">👥 ${L('3–4 игрока','3–4 players')}<small>${L('каждый сам за себя','everyone for themselves')}</small></button>
    <h3>${L('Тебе прислали код?','Got a code?')}</h3><div class="join"><input id="dCode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${L('Код комнаты','Room code')}"><button id="dGo">${L('Войти','Join')}</button></div>`
    :`<p class="bad">${L('Здесь нет связи с другими игроками.','No connection to other players here.')}</p>`}
    <button class="out" id="dOut">${L('Закрыть','Close')}</button>`);
  duoClick('dTwo',()=>duoTwo());duoClick('dFour',()=>ptMake());duoClick('dOut',duoShut);
  duoClick('dGo',()=>{const c=duoCodeFix($('dCode').value);if(c.length<4){$('dCode').focus();return}duoJoin(c)});if($('dCode'))$('dCode').onkeydown=e=>{if(e.key==='Enter')$('dGo').click()};
  if(net)duoLobby();
}
function duoTwo(msg){
  const net=duoNet(),d=S.duo;
  duoHTML('⚔️ '+L('1 на 1','1 vs 1'),`${msg?`<p class="bad">${msg}</p>`:''}<p>${L('Гонка по всей горе с другом. Код или вызов, и поехали!','Race a friend down the whole mountain. A code or a challenge, and go!')}${d.w+d.l?`<br><b>🏆 ${d.w} : ${d.l}</b>`:''}</p>
    ${net?`<button class="big" id="dNew">➕ ${L('Создать комнату','Create a room')}</button><div class="join"><input id="dCode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${L('Код друга',"Friend's code")}"><button id="dGo">${L('Войти','Join')}</button></div>`
    :`<p class="bad">${L('Здесь нет связи с другими игроками.','No connection to other players here.')}</p>`}
    <button class="big goat" id="dBot">🐐 ${L('Гонка с Аркадием','Race Arkady')}</button>
    ${net?`<h3>🟢 ${L('Сейчас в игре','Online now')}</h3><div id="duoList"></div><label class="tog"><span>${L('Меня могут вызывать','Others may challenge me')}</span><button id="dCalls">${d.calls?L('Да','Yes'):L('Нет','No')}</button></label>`:''}
    <button class="out" id="dOut">${L('Назад','Back')}</button>`);
  duoClick('dNew',()=>duoMake());duoClick('dGo',()=>{const c=duoCodeFix($('dCode').value);if(c.length<4){$('dCode').focus();return}duoJoin(c)});
  duoClick('dBot',()=>duoMake(null,botNet));duoClick('dOut',()=>duoHome());
  duoClick('dCalls',()=>{d.calls=!d.calls;save();if(!d.calls)duoLobbyOff();duoTwo()});
  if($('dCode'))$('dCode').onkeydown=e=>{if(e.key==='Enter')$('dGo').click()};
  if(net){duoListUI();duoLobby().then(()=>{if($('duoList'))duoListUI()})}
}
function duoListUI(){
  $('duoList').innerHTML=!S.duo.calls?`<small>${L('Включи вызовы, чтобы видеть, кто в игре','Turn challenges on to see who is online')}</small>`:duoOnline.length?duoOnline.map((o,i)=>`<div class="row"><div><b>${duoIcon(o.h)} ${nickEsc(o.n)}</b></div><button data-i="${i}">⚔️ ${L('Вызвать','Challenge')}</button></div>`).join(''):`<small>${lobbyOn?L('Сейчас никого нет. Позови друга кодом!','Nobody right now. Invite a friend with a code!'):L('Смотрю, кто в игре…','Looking for players…')}</small>`;
  $('duoList').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{sfx.gem();duoMake(duoOnline[b.dataset.i])});
}
const duoBusy=t=>duoHTML('⚔️ '+L('Онлайн','Online'),`<p>${t}</p>`);
const DUO_WHY={none:()=>L('Такой комнаты нет. Проверь код: друг должен быть в комнате.','No such room. Check the code: your friend must be in the room.'),full:()=>L('Комната занята: там уже двое.','The room is full: two players are already in.'),full4:()=>L('Комната полная!','The room is full!'),off:()=>L('Нет связи. Проверь интернет и попробуй ещё раз.','No connection. Check the internet and try again.')};
let duoTry=0;
async function duoEnterRoom(net,open){
  const my=++duoTry,pal={k:{}},early=[];let r=null;
  duoBusy(L('Соединяю…','Connecting…'));
  try{r=await open((k,v,s)=>{if(RM&&RM.pal0===pal)(RM.party?ptHear:duoFrom)(k,v,s);else early.push([k,v,s])})}catch(e){if(my===duoTry)duoHome((DUO_WHY[e.duo]||DUO_WHY.off)());return false}
  if(my!==duoTry){r.leave();return false}
  duoLobbyOff();
  RM={net,room:r,side:r.side,pal,pal0:pal,party:!!r.party,pals:{},cfg:{v:0,mt:chapOf(S.max).mt,mode:'gate'},pick:'a',round:0,ready:false,evIn:0,evOut:[],evN:0};
  if(RM.party){if(RM.side==='a')duoCfg({pt:1});duoMe();early.forEach(e=>ptHear(...e));sfx.gem();duoRoom();ptWatch();return true}
  if(RM.side==='a')duoCfg({});duoMe();early.forEach(e=>duoHear(...e));sfx.gem();duoRoom();return true}
async function duoMake(who,net=duoNet()){
  if(!await duoEnterRoom(net,pal=>net.make(pal))||!who)return;RM.who=who.n;duoRoom();const rm=RM;setTimeout(()=>{if(RM===rm&&!DUO.on&&RM.who&&!RM.pal.p){RM.who='';RM.note=L('Не отвечает. Отправь код или вызови другого.','No answer. Send the code or challenge someone else.');duoRoom()}},36000);
  net.call(who.id,RM.room.code,duoName()).catch(()=>{if(RM){RM.who='';RM.note=L('Вызов не дошёл. Отправь другу код.','The challenge did not go through. Send the code instead.');duoRoom()}})}
const duoJoin=code=>{const net=duoNet();if(!net)return duoHome();return duoEnterRoom(net,pal=>net.join(code,pal))};
function duoLeave(msg){duoTry++;if(RM){if(RM.party)duoLobbyOff();const r=RM.room;clearTimeout(RM.gone);r.set('p',JSON.stringify({n:duoName(),h:S.duo.hero,r:-1}));setTimeout(()=>r.leave(),DUO.on?900:350);RM=null} /* итог гонки должен успеть дойти до друга */S.duo.run=0;if(DUO.on)duoRestore();if(msg===null){duoShut();duoLobby()}else duoHome(msg)}

/* ---------- что рассказываем друг другу ---------- */
const duoMe=()=>RM.room.set('p',JSON.stringify({n:duoName(),h:S.duo.hero,r:RM.ready?RM.round+1:0}));
function duoCfg(o){Object.assign(RM.cfg,o);RM.cfg.v++;RM.cfg.k=RM.round;RM.room.set('c',JSON.stringify(RM.cfg))}
function duoSend(...e){RM.evN=Math.max(RM.evN+1,Date.now()%1e10);RM.evOut=[...RM.evOut,[RM.evN,...e]].slice(-6);RM.room.set('e',JSON.stringify(RM.evOut))}
const duoNum=(v,a,b)=>clamp(+v||0,a,b);
/* где друг: точка из его сообщения */
function duoPos(P,v){const a=v.split(',').map(Number);if(a.length<9||a.some(n=>!Number.isFinite(n)))return;P.lost=0;P.seen=performance.now();
    const d=P.seen-a[0];P.off=P.off===undefined||d<P.off?d:P.off+(d-P.off)*.01;
    const q=P.q||(P.q=[]);if(q.length&&a[0]<=q[q.length-1].t)return;
    q.push({t:a[0],i:duoNum(a[1],0,9)|0,s:duoNum(a[2],-20,2400),u:duoNum(a[3],-12,14),h:duoNum(a[4],0,40),v:duoNum(a[5],0,90),f:duoNum(a[6],0,60),w:a[7]|0,way:a[8]|0});if(q.length>14)q.shift()}
/* комната на 3–4 превратилась в дуэль: слушаем только одного */
const duoFrom=(k,v,s)=>{if(!RM.only||s===RM.only)duoHear(k,v)};
/* всё, что пришло от друга, проверяем: чужие данные не должны сломать игру */
function duoHear(k,v){
  const P=RM.pal;
  if(k===''){if(DUO.on){P.lost=performance.now();return}
    if(RM.ready){RM.ready=false;duoMe()}RM.note=L('У друга пропала связь, ждём…','Your friend lost connection, waiting…');clearTimeout(RM.gone);const rm=RM;RM.gone=setTimeout(()=>{if(RM===rm&&!DUO.on)duoGone()},25000);duoRoom();return}
  if(k==='s'){duoPos(P,v);return}
  let o;try{o=JSON.parse(v)}catch(e){return}if(!o||typeof o!=='object')return;
  if(k==='p'){if(o.r===-1){if(DUO.on)P.lost=P.left=performance.now();else duoGone();return}clearTimeout(RM.gone);if(P.p)RM.note='';P.left=0;const was=P.p;P.p={n:cupClean(o.n)||'?',h:DUO_HERO.includes(o.h)?o.h:'penguin',r:o.r|0};if(!was){sfx.gem();RM.who='';RM.note=''}if(!DUO.on)duoRoom();duoGoMaybe()}
  else if(k==='c'){if((o.v|0)<=RM.cfg.v)return;if(!DUO.on&&!RM.over&&RM.side==='b')RM.round=o.k|0;RM.cfg=duoCfgOf(o);if(!DUO.on)duoRoom()}
  else if(k==='g'){if((o.k|0)===RM.round+1&&RM.side==='b')duoStart(o)}
  else if(k==='f'){if(Array.isArray(o)&&(o[0]|0)===RM.round){P.f={time:duoNum(o[1],-1,9999),flips:o[2]|0,hits:o[3]|0,crash:o[4]|0};duoPalDone()}}
  else if(k==='e'&&Array.isArray(o))for(const e of o){if(!Array.isArray(e)||!(e[0]>RM.evIn))continue;RM.evIn=e[0];if(DUO.on)duoEvent(e[1],e.slice(2))}
}
const duoCfgOf=o=>({v:o.v|0,mt:duoNum(o.mt,0,MOUNTS.length-1)|0,mode:o.mode==='all'?'all':'gate',hard:o.hard?1:0});
/* друг ушёл: хозяин ждёт следующего, гость выходит */
function duoGone(){
  if(RM.side==='b'){duoLeave(L('Друг закрыл комнату.','Your friend closed the room.'));return}
  Object.assign(RM.pal,{p:null,f:null,q:[]});RM.ready=false;RM.over=false;RM.pick='a';RM.note=L('Друг вышел. Можно позвать другого.','Your friend left. You can invite someone else.');RM.room.set('g','');duoCfg({});duoMe();duoRoom()}
function duoGoMaybe(){if(!RM||RM.side!=='a'||!RM.ready||!RM.pal.p||DUO.on)return;const k=RM.round+1;if(RM.pal.p.r!==k&&!RM.room.bot)return;
  const g={k,at:RM.net.now?RM.net.now()+6500:0};RM.room.set('g',JSON.stringify(g));duoStart(g)}

/* ---------- экран комнаты ---------- */
const DUO_URL='https://vugarabd.github.io/crazy-sleds/';
function duoInvite(){return L(`Погнали наперегонки в «Безумных Санях»! 🛷\nКод комнаты: ${RM.room.code}\nВ игре: ⚔️ Онлайн → впиши код.\nИли по ссылке: ${DUO_URL}?duo=${RM.room.code}`,`Race me in Crazy Sleds! 🛷\nRoom code: ${RM.room.code}\nIn the game: ⚔️ online → enter the code.\nOr open: ${DUO_URL}?duo=${RM.room.code}`)}
async function duoCopy(t){if(appApi>2){AppNative.copy(t);return true}try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:0;top:0;opacity:.01;user-select:text;-webkit-user-select:text';document.body.append(a);a.focus();a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
/* общее для обеих комнат: гора, режим, герой, прокачка */
function duoSetup(mine,who){const d=S.duo,c=RM.cfg,left=DUO_PTS-DUO_UPS.reduce((a,[k])=>a+d.up[k],0);
  return`<h3>🏔️ ${L('Гора','Mountain')} ${mine?'':`<small>${who}</small>`}</h3><div class="seg">${MOUNTS.map((m,i)=>`<button data-mt="${i}" class="${c.mt===i?'cur':''}" ${mine?'':'disabled'}>${L(...m.name)}<small>${m.peak} ${L('м','m')}</small></button>`).join('')}</div>
    <div class="seg"><button data-md="gate" class="${c.mode==='gate'?'cur':''}" ${mine?'':'disabled'}>🚩 ${L('С воротами','With a gate')}<small>${L('чуть легче','a bit easier')}</small></button><button data-md="all" class="${c.mode==='all'?'cur':''}" ${mine?'':'disabled'}>🏔️ ${L('Вся гора','Whole mountain')}<small>${L('труднее','harder')}</small></button></div>
    ${c.mt>=2?`<div class="seg"><button data-hd="0" class="${c.hard?'':'cur'}" ${mine?'':'disabled'}>🙂 ${L('Обычный','Normal')}</button><button data-hd="1" class="${c.hard?'cur':''}" ${mine?'':'disabled'}>😈 ${L('Трудный','Hard')}</button></div>`:''}
    <h3>🎭 ${L('Герой','Hero')}</h3><div class="hs">${DUO_HERO.map(h=>`<button data-h="${h}" class="${h===d.hero?'cur':''}" aria-label="${heroName(h)}">${duoIcon(h)}</button>`).join('')}</div><small>${SKILL[d.hero]()}</small>
    <h3>${L('Прокачка','Upgrades')}: ${left?`<span class="lf">${L('осталось очков','points left')} ${left}</span>`:'✓'}</h3>${DUO_UPS.map(([k,i,ru,en])=>`<div class="up"><span>${i} ${L(ru,en)}</span><button data-a="${k}" data-d="-1" ${d.up[k]?'':'disabled'} aria-label="−">−</button><em>${'●'.repeat(d.up[k])}${'○'.repeat(DUO_MAX-d.up[k])}</em><button data-a="${k}" data-d="1" ${left&&d.up[k]<DUO_MAX?'':'disabled'} aria-label="+">+</button></div>`).join('')}`}
function duoWire(){
  const d=S.duo,all=(s,f)=>$('mB').querySelectorAll(s).forEach(b=>b.onclick=()=>{sfx.coin();f(b.dataset);duoRoom()});
  const calm=()=>{if(RM.ready){RM.ready=false}duoMe()};
  all('[data-mt]',q=>{duoCfg({mt:+q.mt});if(RM.ready)calm()});all('[data-md]',q=>{duoCfg({mode:q.md});if(RM.ready)calm()});all('[data-hd]',q=>{duoCfg({hard:+q.hd});if(RM.ready)calm()});
  all('[data-h]',q=>{d.hero=q.h;save();calm()});all('[data-a]',q=>{d.up[q.a]+=+q.d;save();if(RM.ready)calm()});
  duoClick('rOut',()=>duoLeave());
  duoClick('rCp',async b=>{const ok=await duoCopy(duoInvite());if(b.isConnected)b.textContent=ok?'✅ '+L('Скопировано, вставь в WhatsApp','Copied, paste it into WhatsApp'):L('Код: ','Code: ')+RM.room.code});
  duoClick('rWa',()=>{const u='https://wa.me/?text='+encodeURIComponent(duoInvite());appApi>2?AppNative.open(u):window.open(u,'_blank','noopener')})}
const duoShare=()=>`<div class="code">${RM.room.code}</div><div class="two">${window.AppNative&&appApi<3?'':`<button id="rWa" class="wa">WhatsApp</button>`}<button id="rCp">📋 ${L('Скопировать приглашение','Copy invitation')}</button></div>`;
function duoRoom(){
  if(!RM||DUO.on||RM.over)return;if(RM.party)return ptRoom();const d=S.duo,P=RM.pal.p,mine=RM.pick===RM.side,top=$('mB').scrollTop,bot=RM.room.bot;
  const card=(p,r,me)=>`<div class="pl ${r?'ok':''}"><b>${p?duoIcon(p.h):'❔'}</b><span>${p?nickEsc(p.n):RM.who?L('Зовём: ','Calling: ')+cupEsc(RM.who):L('Ждём друга…','Waiting…')}</span><small>${p?r?'✅ '+L('Готов','Ready'):me?L('Это ты','You'):bot?L('Жуёт капусту','Chewing cabbage'):L('Выбирает…','Choosing…'):''}</small></div>`;
  duoHTML('⚔️ '+L('Комната','Room'),`${RM.note?`<p class="bad">${RM.note}</p>`:''}${bot||P?'':duoShare()}
    <div class="vs">${card({n:duoName(),h:d.hero},RM.ready,true)}<i>VS</i>${card(P,P&&!bot&&P.r===RM.round+1)}</div>
    ${duoSetup(mine,L('выбирает друг','your friend picks'))}
    <button class="big ${RM.ready?'wait':''}" id="rGo" ${P?'':'disabled'}>${RM.ready?L('Ждём друга… (отменить)','Waiting… (cancel)'):P?L('ГОТОВ!','READY!'):L('Ждём друга…','Waiting for a friend…')}</button><button class="out" id="rOut">${L('Выйти','Leave')}</button>`);
  $('mB').scrollTop=top;duoWire();duoClick('rGo',()=>{RM.ready=!RM.ready;duoMe();duoRoom();duoGoMaybe()});
}

/* ================= ГОНКА ================= */
const DUO_KEEP=['level','max','done','ch','up','part','kit','best','got','took','ghost','showGhost','hero','board','hx','mode','runs','quests','wq','day','week','bonus','wbonus','speed'];
const duoTime=()=>(performance.now()-DUO.t0)/1000;
const duoP=()=>run?DUO.base[DUO.i]+Math.max(0,Math.min(run.s/M,DUO.len[DUO.i])):0; /* сколько метров от вершины */
const duoAt=p=>{let i=0;while(i<DUO.n-1&&p>=DUO.base[i+1])i++;return{i,s:(p-DUO.base[i])*M}};
const duoLast=()=>DUO.i===DUO.n-1;
function duoStart(g){
  if(DUO.on)return;duoShut();RM.over=false;RM.round=g.k;RM.ready=false;for(const P of RM.party?Object.values(RM.pals):[RM.pal])Object.assign(P,{f:null,q:[],off:undefined,lost:0,left:0,seen:0,out:false,far:0});RM.score=false;
  duoLobbyOff();hush();
  const m=MOUNTS[RM.cfg.mt],d=S.duo,keep={};for(const k of DUO_KEEP)keep[k]=S[k];
  if(!RM.room.bot&&!RM.party)d.run=1;save();DUO.on=true;DUO.keep=keep;
  Object.assign(DUO,{k:g.k,from:m.from,n:m.n,i:0,mode:RM.cfg.mode,t0:0,at:performance.now()+(g.at&&RM.net.now?clamp(g.at-RM.net.now(),2500,9000):6500),len:[],base:[],total:0,ammo:['snow'],trick:0,earn:[0,0],gate:false,hits:0,gotHit:0,crash:0,flips:0,done:null,out:false,balls:[],traps:[],inc:null,num:9,acc:0,splat:0,heart:false,roar:false,icon:null,said:0,palOut:false,kicked:false,end:0,cool:0,incQ:[],big:0,wait:'',beat:0,off:0,cnt:0,quiet:0});
  for(let i=0;i<m.n;i++){DUO.base.push(DUO.total);DUO.len.push(chapOf(m.from+i).len);DUO.total+=DUO.len[i]}
  Object.assign(S,{level:m.from,max:CHAPTERS,done:Array.from({length:CHAPTERS},(_,i)=>i+1),ch:{},up:{sling:d.up.sling,sled:d.up.sled,income:0,rocket:Math.round(d.up.rocket*1.75)},part:{sling:0,sled:0,income:0,rocket:0},kit:null,best:0,got:0,took:[],ghost:null,showGhost:false,
    hero:d.hero,board:d.hero==='bip'?'tray':d.hero==='goat'?'bath':'tube',hx:{[d.hero]:{xp:0,lv:1,pts:0,add:{str:0,agi:d.up.agi*2,end:0,luck:0}}},mode:RM.cfg.hard&&RM.cfg.mt>=2?'hard':'easy',runs:g.k,quests:[],wq:[]});
  document.body.classList.add('duo-on');toMenu();duoField();RM.party?ptGrid():duoRival();if(RM.room.bot)BOT.start();
  toAim();pal.visible=false;$('back').classList.add('hide');$('top').classList.add('hide');$('duoBar').classList.remove('hide');$('duoBar').querySelector('.m').textContent=duoIcon(d.hero);if(!RM.party)$('duoBar').querySelector('.h').textContent=duoIcon(RM.pal.p.h);
  $('hint').textContent=L('Тяни вниз и держи до старта! 👇','Pull down and hold until the start! 👇');$('duoBig').classList.remove('hide');duoBar();
}
/* гонка закончена или брошена: всё, что было у игрока, возвращается */
function duoRestore(){
  if(!DUO.on)return;for(const k of DUO_KEEP)S[k]=DUO.keep[k];DUO.on=false;document.body.classList.remove('duo-on');save();
  ptClear();duoWipe();for(const id of['duoBar','duoSnow','duoTrick','duoBig','life2'])$(id).classList.add('hide');$('duoSplat').style.opacity=0;$('duoFade').style.opacity=0;
  town.visible=true;if(finish)finish.visible=true;rival.visible=sling2.visible=false;toMenu();duoLobby();
}
/* ---------- что лежит на дороге: свои вещи у каждого, у друга на экране такие же ---------- */
const duoG=new THREE.Group();scene.add(duoG);
const DUO_PIC={turbo:['🚀','#f2702d'],heart:['❤️','#ffffff'],shield:['🛡️','#3f7fe0'],snow:['❄️','#58b9ee'],bomb:['💣','#ffd23f'],gold:['💖','#ffe27a']}, duoMats={};
function duoPic(k,size=2.5){
  const m=duoMats[k]||(duoMats[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),[e,bg]=DUO_PIC[k]||[k,'#ffffff'];
    x.beginPath();x.arc(64,64,58,0,7);x.fillStyle='#22304c';x.fill();x.beginPath();x.arc(64,64,51,0,7);x.fillStyle=bg;x.fill();x.font='64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,70);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,transparent:true,fog:false})})());
  const s=new THREE.Sprite(m);s.scale.setScalar(size);return s}
const DUO_OK=['slope','village','field','forest','track','steep','rollers','flat','scree','vents','land','glac'];
/* ровное место рядом с нужным: без моста, прыжка, подъёма, лавины, трещины и развилки */
function duoSpot(s0){
  const g=goalDist()*M,free=s=>{if(s<120||s>g-130)return false;for(let q=s-26;q<=s+12;q+=4){const e=TR.segAt(q);if(!DUO_OK.includes(e.type)||e.type==='land'&&q-e.s0<36)return false}
    return!TR.crevs.some(c=>s>c.s0-34&&s<c.s1+24)&&!(TR.fork&&s>TR.fork.s0-50&&s<TR.fork.e+30)&&!DUO.spots.some(o=>Math.abs(o-s)<46)};
  for(let o=0;o<700;o+=4){if(free(s0+o)){DUO.spots.push(s0+o);return s0+o}if(free(s0-o)){DUO.spots.push(s0-o);return s0-o}}return 0}
const duoClear=s=>DUO.spots&&DUO.spots.some(o=>s>o-24&&s<o+12);
function duoWipe(){duoG.clear();DUO.things=[];DUO.balls=[];DUO.spots=[];duoRing.visible=false}
function duoField(){
  duoWipe();const g=goalDist()*M,rnd=mulberry(TR.seed*5+DUO.k*977),i=DUO.i;TR.need(g);
  const thing=(kind,s,u,o={})=>{const q={kind,s,u,...o};q.g=o.mesh||duoPic(kind,o.size);duoG.add(q.g);DUO.things.push(q);return q};
  if(DUO.mode==='gate'&&i===(DUO.n>>1)){const s=duoSpot(g*.5);if(s)thing('gate',s,0,{mesh:duoGate()})}
  /* ряд бустов: поперёк дороги, взять можно только один. На «Всей горе» сердце лежит не в каждом ряду */
  const s=duoSpot(g*(.3+rnd()*.3));if(s){const set=['turbo','shield',DUO.mode==='gate'||i%2?'heart':'snow'].map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);set.forEach((k,j)=>thing(k,s,(j-1)*6,{row:s,hard:k==='turbo'||k==='heart'}))}
  /* одно светящееся сердце на двоих, во второй половине горы */
  if(DUO.mode==='gate'&&i===DUO.n-2&&!DUO.heart){const q=duoSpot(g*.72);if(q)thing('gold',q,rnd()<.5?-7.4:7.4,{size:3.2,hard:true})}
  for(const at of[.13,.26,.46,.64,.85]){const q=duoSpot(g*at);if(q)thing(rnd()<.3?'bomb':'snow',q,(rnd()-.5)*12,{ammo:true,size:1.9})}
  town.visible=false;if(finish)finish.visible=duoLast();
}
function duoGate(){const g=new THREE.Group();for(const q of[-1,1]){part(g,'cyl',0xd93636,q*9.4,4,0,.7,8,.7);part(g,'hball',0xffffff,q*9.4,8.2,0,1.2)}part(g,'box',0xd93636,0,7.4,0,18.8,1.9,.35);part(g,'box',0xffffff,0,7.4,.02,18,1.3,.38);const p=duoPic('heart',3);p.position.set(0,7.5,.6);g.add(p);return g}
const duoTrapMesh=k=>{const g=new THREE.Group();
  if(k==='ice'){part(g,'cyl',0x8fdcff,0,.06,0,5.4,.1,5.4);part(g,'cyl',0xd9f5ff,.5,.09,-.4,3.2,.1,2.6);part(g,'box',0xffffff,-.7,.15,.6,2,.03,.12,0,.6)}
  else{part(g,'hball',0x232a3a,0,1,0,2);part(g,'hball',0xffffff,-.1,1.65,0,1.2,.7,1.2);part(g,'cyl',0xd9b98a,.35,2.2,0,.13,.7,.13,0,0,-.5);const f=part(g,'hball',0xff7a1a,.55,2.6,0,.4);f.material=new THREE.MeshBasicMaterial({color:0xffb02a})}
  return g};
const duoRing=new THREE.Mesh(new THREE.RingGeometry(1.5,2.1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));scene.add(duoRing);duoRing.visible=false;
const duoTip=(t,ms=1800)=>{const h=$('hint');h.textContent=t;setTimeout(()=>{if(h.textContent===t)h.textContent=''},ms)};
const duoPoof=(q,c)=>burst(TR.C(q.s)+q.u,TR.H(q.s)+1.4,-q.s,c||[0xffffff,0xffe27a],14,run.v*.6,.45);

/* ---------- запасы ---------- */
function duoAmmo(k){if(DUO.ammo.length>=2)return false;DUO.ammo.push(k);duoSnowUI();return true}
function duoGet(k,why){const u=run;
  if(k==='turbo'){if(u.charges<2){u.charges++;turboUI()}else u.v+=8;say('🚀 '+L('Турбо!','Turbo!'))}
  else if(k==='shield'){u.shield=1;livesUI();sfx.shield();say('🛡️ '+L('Щит!','Shield!'))}
  else if(k==='snow'||k==='bomb'){if(!duoAmmo(k)){duoTip(L('В руках уже два! ❄️','Your hands are full! ❄️'));return false}say(k==='snow'?'❄️ +1':'💣 +1')}
  else{if(u.hearts<2){u.hearts++;livesUI();say('❤️ +1')}else if(duoAmmo('snow'))say('❤️ '+L('полно, держи ❄️','is full, take ❄️'));else{u.shield=1;livesUI();say('🛡️ '+L('Щит!','Shield!'))}}
  sfx.gem();if(why)duoSend('k',k);return true}
function duoSnowUI(){const b=$('duoSnow'),n=DUO.ammo.length;b.firstChild.textContent=DUO.ammo[0]==='bomb'?'💣':'❄️';b.querySelector('b').textContent='×'+n;const far=DUO.t0&&n?RM.party?ptGap():duoPalP()-duoP():0,t=!n?'':far>DUO_FAR?L('далеко','far'):far>0?L('кинуть','throw'):L('ловушка','trap');if(b.lastChild.textContent!==t)b.lastChild.textContent=t;b.classList.toggle('off',!n||far>DUO_FAR)}
function duoTrickUI(){const l=duoEarnLeft();$('duoTrick').classList.toggle('off',!l);$('duoTrick').querySelector('b').textContent='🚀×'+l;$('duoTrick').querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i<DUO.trick))}
/* турбо за сальто: четыре за гору; с воротами два до них и два после */
const duoEarnLeft=()=>DUO.mode==='gate'?2-DUO.earn[DUO.gate?1:0]:4-DUO.earn[0]-DUO.earn[1];
function duoTrickPay(){if(DUO.trick>=4&&duoEarnLeft()>0&&run.charges<2){DUO.trick=0;DUO.earn[DUO.gate?1:0]++;run.charges++;turboUI();fanfare();duoTip('🚀 '+L('Заработал турбо!','Turbo earned!'));duoSend('k','turbo')}duoTrickUI()}
function duoFlips(n){DUO.flips+=n;if(n>=4){run.shield=1;livesUI();duoTip('🛡️ '+L('ЧЕТЫРЕ сальто! Щит в подарок','FOUR flips! A free shield'))}if(duoEarnLeft()>0)DUO.trick=Math.min(4,DUO.trick+(n>=3?4:n));duoTrickPay()}

/* ---------- снежки и ловушки ---------- */
function duoThrow(){
  const u=run,b=$('duoSnow');if(st!=='run'||!DUO.on||u.won)return;b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');if(u.wait>0||u.dead>0){duoTip(L('Сначала вернись на дорогу','Get back on the road first'));return}if(!DUO.ammo.length){duoTip(L('Снежки кончились: подбери ❄️ на дороге','No snowballs: grab ❄️ on the road'));return}
  let to=null;if(RM.party){to=ptAim();if(!to){duoTip(L('Рядом никого нет','Nobody is around'));return}}
  if(DUO.palOut){duoTip(L('Друга нет на трассе','Your friend is not on the track'));return}
  const p=duoPalP(to||RM.pal),gap=p-duoP();
  if(gap>0){ /* друг впереди: бросаем */
    if(gap>DUO_FAR){duoTip(L('Далеко! Ближе ','Too far! Get within ')+DUO_FAR+L(' м, и кидай',' m and throw'));return}
    const k=DUO.ammo.shift();duoSnowUI();const T=+(1.1+gap/DUO_FAR*.3).toFixed(2);duoSend('b',k,T,to&&to.side);sfx.jump();const m=duoTrapMesh('bomb');if(k==='snow'){m.clear();part(m,'hball',0xffffff,0,0,0,1.1)}else m.scale.setScalar(.6);duoG.add(m);DUO.balls.push({m,t:0,T,s:u.s,u:u.u,to:to?to.view.g:rival})}
  else{ /* друг сзади: оставляем ловушку */
    const k=DUO.ammo.shift()==='bomb'?'bomb':'ice',s=Math.round(u.s-3),x=+u.u.toFixed(1);duoSnowUI();duoSend('t',k,DUO.i,s,x,u.way==='L'?1:u.way==='R'?2:0);
    const m=duoTrapMesh(k);duoG.add(m);DUO.traps.push({k,i:DUO.i,s,u:x,m,mine:true,way:0});sfx.crunch();say(k==='ice'?'🧊 '+L('Лёд на дороге!','Ice for you!'):'💣 '+L('Сюрприз!','Surprise!'))}
}
function duoEvent(t,a){
  const u=run;
  const by=RM.party?RM.from:undefined;if(RM.party&&(t==='b'&&a[2]!==RM.side||t==='h'&&a[1]!==RM.side||t==='m'&&a[0]!==RM.side))return;
  if(t==='b'){if(st!=='run'||u.won)return;if(RM.party&&DUO.inc){if(DUO.incQ.length<2)DUO.incQ.push([by,a]);return}const k=a[0]==='bomb'?'bomb':'snow',m=duoTrapMesh('bomb');if(k==='snow'){m.clear();part(m,'hball',0xffffff,0,0,0,1.5)}else m.scale.setScalar(.8);duoG.add(m);
    if(DUO.inc)duoG.remove(DUO.inc.m);m.visible=false;DUO.inc={k,t:-Math.max(0,duoNum(a[1],0,2.5)-1.1),T:1.15,u:null,m,by}}
  else if(t==='t'){const i=duoNum(a[1],0,9)|0;if(i<DUO.i||DUO.traps.length>20)return;const k=a[0]==='bomb'?'bomb':'ice',m=duoTrapMesh(k);m.visible=false;duoG.add(m);DUO.traps.push({k,i,s:duoNum(a[2],0,2000),u:duoNum(a[3],-9,9),way:a[4]|0,m,by})}
  else if(t==='h'){DUO.hits++;duoTip(a[0]===2?'🎯 '+L('Попался в ловушку!','Your trap worked!'):'🎯 '+L('Попал!','Hit!'));if(RM.party)ptSay('🎯 '+L('Попал!','Hit!'));sfx.gem()}
  else if(t==='m'){duoTip(L('Мимо! 😅','Missed! 😅'),1000);if(RM.party)ptSay(L('Мимо! 😅','Missed! 😅'))}
  else if(t==='k'&&DUO_PIC[a[0]])duoAbove(a[0]);
  else if(t==='g'){DUO.heart=true;const q=DUO.things.find(o=>o.kind==='gold');if(q&&!q.off){q.off=true;q.g.visible=false;duoTip('💔 '+L('Друг забрал светящееся сердце!','Your friend took the glowing heart!'))}}
  else if(t==='y'){if(a[0]===DUO.i){ME.busy=true;if(!u||!u.train)duoTip('🚂 '+L('Крышу поезда уже заняли!','The train roof is taken!'),1800)}}
  else if(t==='x')colPal(a[0],a[1]);
  else if(t==='v')duoTip('🏔️ '+L('От взрыва на друга сошла лавина!','The blast sent an avalanche after your friend!'),2600);
  else if(t==='c'){duoAbove('🥬',3);duoTip('🐐 «'+L('КАПУСТА!!! Подожди, я быстро…','CABBAGE!!! Wait, one second…')+'»',3000);if(Math.abs(duoPalP()-duoP())<120)sfx.bleat()}
}
function duoAbove(k,t=2.2){if(RM.party)return ptAbove(k,t);if(DUO.icon)rival.remove(DUO.icon.g);const g=duoPic(k,1.9);g.position.y=5.1;rival.add(g);DUO.icon={g,t}}
function duoShielded(u){if(!u.shield)return false;u.shield=0;u.safe=1;livesUI();sfx.shield();say(L('🛡️ Щит отбил!','🛡️ Shield blocked it!'));return true}

/* ---------- удар, возврат на дорогу ---------- */
function duoHit(u){if(u.safe>0||u.wait>0||u.dead>0||u.won)return;DUO.crash++;u.hearts=Math.max(0,u.hearts-1);u.dead=.55;u.tumble=1.4;u.turbo=0;u.slip=null;DUO.trick=Math.floor(DUO.trick/2);duoTrickUI();livesUI();sfx.fall();say(L('Ой-ой! 💥','Uh-oh! 💥'))}
/* зовёт end() вместо конца заезда */
function duoDown(u){
  if(u.won){duoOver();return}
  const hill=u.back||u.roll>0,fell=u.fell||u.inCrev;let s=u.s;
  if(fell){DUO.crash++;u.hearts=Math.max(0,u.hearts-1)}
  if(hill){const h=[...TR.hills,...TR.climbs].find(q=>s>q.s0-10&&s<q.s1+6);if(h)s=h.s1+5}
  for(const c of TR.crevs)if(s>c.s0-3&&s<c.s1+3)s=c.s1+4;
  s=colSkip(s);if(fell&&TR.fork&&u.way==='L')s=Math.max(s,TR.fork.d+FK.back+48);
  for(let g=TR.segAt(s);g.type==='cliff'||g.type==='kick';g=TR.segAt(s))s=g.s1+6;
  avReset();u.none=u.hearts<=0&&!hill;
  Object.assign(u,{s,u:['bridge','ridge'].includes(TR.kind(s))?0:clamp(u.u,-4,4),vx:0,vy:0,v:0,air:false,void:0,fell:false,inCrev:false,dead:0,lives:1,back:false,roll:0,peak:0,crash:0,tumble:0,flip:0,spin:0,jumpT:0,turbo:0,on:null,slip:null,skid:0,butt:0,train:0,tramp:0,sunk:false,wait:(u.none?2:1.5)*(S.hero==='bruno'?.6:1)});
  u.y=TR.H(s);targetU=u.u;tBreak=true;st='run';spin.rotation.set(0,0,0);tilt.rotation.set(0,0,0);livesUI();duoCam(u);
}
/* камера сразу встаёт на новое место, без пролёта через гору */
function duoCam(u){camY=u.y+9;camFloor=TR.H(u.s-15)+3.2;lookY=u.y;camAir=0;runBlend=1;camWay=u.way==='L'?0:u.way==='R'?1:.5}
/* true — кадр уже посчитан: герой ждёт возврата */
function duoStep(u,dt){
  if(!(u.wait>0))return false;u.wait-=dt;const x=TR.C(u.s)+u.u;rider.position.set(x,u.y,-u.s);rider.rotation.set(0,-Math.atan(TR.dC(u.s)),0);tilt.rotation.x=Math.atan(TR.slope(u.s));
  $('hint').textContent=u.none?`💔 ${L('Сердец нет. Ждём','No hearts. Wait')} ${Math.ceil(u.wait)}`:`${L('Возвращаемся','Coming back')}… ${Math.ceil(u.wait)}`;populate(u.s+230);decorate(u.s+250);
  if(u.wait<=0){$('hint').textContent='';u.safe=2;u.slow=u.none?5:0;u.v=u.none?11:20;powder(x,u.y,-u.s,16,6,5,8,1.1);sfx.launch()}
  duoBar();return true}
/* прокачка меняет только скорость: до финиша доезжает любой. Без сердец несколько секунд едешь медленнее */
function duoSpeed(u,kind){
  if(u.slow>0&&u.turbo<=0)u.v=Math.min(u.v,20);if(u.dead>0||u.won)return;
  const low=brakeK>0?9:13;if(u.v<low&&!(kind==='hill'&&TR.slope(u.s)>.04))u.v=low}
/* глава кончилась: сразу начинается следующая, сани не останавливаются */
function duoNext(u){
  if(duoLast())return false;DUO.i++;S.level=DUO.from+DUO.i;
  avReset();resetTrack();duoField();clearTrail();recLine.visible=stopFlag.visible=pal.visible=sling.visible=sling2.visible=false;
  Object.assign(u,{s:30,u:clamp(u.u,-5,5),vy:0,air:false,jumpT:0,flip:0,spin:0,tumble:0,on:null,road:null,hill:null,way:undefined,forkHint:0,bendHint:0,zigHint:0,crash:0,dead:0,roll:0,back:false,peak:0,void:0,slip:null,butt:0,train:0,tramp:0,v:Math.max(18,Math.min(u.v,34)),safe:Math.max(u.safe,1),crev:0});
  u.y=TR.H(u.s);rider.position.set(TR.C(u.s)+u.u,u.y,-u.s);tilt.rotation.set(0,0,0);spin.rotation.set(0,0,0);duoCam(u);DUO.fade=1;$('duoFade').querySelector('b').innerHTML=`${L('Глава','Chapter')} ${theme().no}<br><small>${theme().icon} ${tr(theme().name)}</small>`;
  if(DUO.inc){DUO.inc=null}for(const t of DUO.traps)if(t.i>=DUO.i&&!t.mine)duoG.add(t.m);DUO.traps=DUO.traps.filter(t=>t.i>=DUO.i&&!t.mine);return true}

/* ---------- каждый кадр ---------- */
function duoTick(dt){
  if(RM&&RM.room.bot)BOT.tick(dt);
  if(st==='aim'){ /* отсчёт общий для двоих */
    if(RM.party?ptAlone():RM.pal.left){S.duo.run=0;duoRestore();RM.party?ptBack():duoGone();return}
    const left=(DUO.at-performance.now())/1000,n=Math.ceil(left);if(RM.room.bot)BOT.aim(left);
    if((DUO.acc+=dt)>.11){DUO.acc=0;RM.room.set('s',[Math.round(performance.now()),0,(-pull.z).toFixed(1),pull.x.toFixed(1),0,0,0,0,0].join(','))} /* друг видит, как мы тянем */
    if(n!==DUO.num){DUO.num=n;$('duoBig').textContent=n>3?L('Приготовься!','Get ready!'):n>0?n:'';$('duoBig').classList.toggle('sm',n>3);if(n>0&&n<4)tone(440,.18,'square',.08)}
    if(left<=0){DUO.t0=DUO.at;if(power<.5){power=.5;pull.z=Math.max(pull.z,power*pullLen())}launch();drag=null;Object.assign(run,{hearts:2,wait:0,slow:0});livesUI();for(const id of['duoSnow','duoTrick'])$(id).classList.remove('hide');duoSnowUI();duoTrickUI();
      $('duoBig').textContent=L('ПОЕХАЛИ!','GO!');$('duoBig').classList.add('sm');tone(880,.5,'square',.09);setTimeout(()=>$('duoBig').classList.add('hide'),700);if(!RM.party&&RM.pal.f){duoPalDone();return}}
  }
  duoPalMove(dt);
  const u=run;if(!u||!DUO.t0)return;
  /* рассказываем, где мы: 9 раз в секунду */
  if((DUO.acc+=dt)>.11){DUO.acc=0;RM.room.set('s',[Math.round(performance.now()),DUO.i,Math.max(-9,u.s).toFixed(1),u.u.toFixed(1),Math.max(0,u.void?0:u.y-TR.H(u.s)).toFixed(1),(u.wait>0?0:u.v).toFixed(1),u.flip.toFixed(1),u.wait>0||u.void?2:u.dead>0?1:0,u.way==='L'?1:u.way==='R'?2:0].join(','))}
  /* снежная дымка между главами */
  const g=goalDist()*M;let f=DUO.fade>0?(DUO.fade-=dt*1.5):st==='run'&&!duoLast()?smooth((u.s-g+26)/22):0;$('duoFade').style.opacity=clamp(f,0,1);if(f<=0||u.s>g-30&&!(DUO.fade>0))$('duoFade').querySelector('b').textContent='';
  if(DUO.splat>0)DUO.splat-=dt;$('duoSplat').style.opacity=clamp(DUO.splat*2.5,0,1);
  if(DUO.icon&&(DUO.icon.t-=dt)<=0){rival.remove(DUO.icon.g);DUO.icon=null}
  if(st!=='run')return;if(u.slow>0)u.slow-=dt;if(DUO.trick>=4)duoTrickPay();if((DUO.ui=(DUO.ui||0)-dt)<0){DUO.ui=.15;duoSnowUI()}
  const x0=TR.C(u.s)+u.u,near=Math.max(1.5,u.v*dt),busy=u.wait>0||u.dead>0||u.void||u.won,wayOk=q=>!TR.fork||q<TR.fork.d||!!u.way;
  for(const q of DUO.things){
    if(q.off)continue;const d=q.s-u.s;if(d>235||d<-22||!wayOk(q.s)){q.g.visible=false;continue}
    q.g.visible=true;const y=TR.H(q.s);
    if(q.kind==='gate'){q.g.position.set(TR.C(q.s),y,-q.s);if(d<0&&!busy){q.off=true;DUO.gate=true;duoTrickUI();duoGet('heart');fanfare();confetti(x0,u.y,-u.s-6,u.v*.7);duoTip('🚩 '+L('Ворота! Дальше снова можно заработать турбо','The gate! You can earn a turbo again'),2400)}continue}
    if(q.hard&&!q.rock&&d<200&&u.s<q.s-18){q.rock=true;add('rock',q.s-15,clamp(q.u,-7.2,7.2))} /* к ценному ведёт дорога в обход камня */
    q.g.position.set(TR.C(q.s)+q.u,y+(q.ammo?1.2:1.7)+Math.sin(clock*4+q.u)*.16,-q.s);if(q.kind==='gold'){q.g.scale.setScalar(3.1+Math.sin(clock*7)*.45);if(Math.random()<.5)emit(q.g.position.x+R(-1.4,1.4),y+R(.4,3),-q.s,0,R(1,3),0,R(.25,.5),.6,0xff5a7a,0,0)}
    if(busy||Math.abs(d)>near||Math.abs(q.u-u.u)>(q.row?2.3:2)||u.y-y>3.4)continue;
    if(q.kind==='gold'){DUO.heart=true;duoSend('g');duoGet('heart');q.off=true;q.g.visible=false;duoPoof(q,[0xff5a7a,0xffffff]);continue}
    if(duoGet(q.kind,true)===false){q.off=true;continue}
    q.off=true;q.g.visible=false;duoPoof(q);if(q.row)for(const o of DUO.things)if(o.row===q.row&&!o.off){o.off=true;o.g.visible=false;duoPoof(o,[0xffffff])} /* взял один — остальные исчезли */
  }
  /* ловушки */
  for(const t of DUO.traps){
    if(t.off||t.i!==DUO.i){t.m.visible=false;continue}const d=t.s-u.s;if(d>240||d<-30||!wayOk(t.s)){t.m.visible=false;continue}
    if(t.way&&u.way&&t.way!==(u.way==='L'?1:2)&&TR.fork&&t.s>TR.fork.d&&t.s<TR.fork.e){t.off=true;continue}
    if(t.k==='bomb'&&!t.mine)t.x=Math.sin(clock*1.7+t.s)*1.6;const x=TR.C(t.s)+t.u+(t.x||0),y=TR.H(t.s);t.m.visible=true;t.m.position.set(x,y,-t.s);t.m.rotation.x=t.k==='ice'?Math.atan(TR.slope(t.s)):0;
    if(t.k==='bomb'&&d<140&&Math.random()<.5)emit(x+.5,y+2.7,-t.s,R(-.6,.6),R(1.5,3.5),0,R(.35,.7),R(.5,.9),0x6a7082,0,1,.7);
    if(t.mine||busy||u.safe>0||Math.abs(d)>near||Math.abs(t.u+(t.x||0)-u.u)>(t.k==='ice'?2.9:2.7)||u.y-y>2.2)continue;
    t.off=true;if(duoShielded(u))continue;DUO.gotHit++;duoSend('h',2,t.by);
    if(t.k==='ice'){u.slip={t:1.25,dir:u.u>0?1:-1,u:u.u};if(u.u*u.slip.dir>5)u.slip.dir*=-1;sfx.shield();tone(1200,.5,'sine',.06,500);duoTip(u.slip.dir>0?'◀◀ '+L('СКОЛЬЗИШЬ! Рули влево','SLIDING! Steer left'):L('СКОЛЬЗИШЬ! Рули вправо','SLIDING! Steer right')+' ▶▶',1200);if(navigator.vibrate)navigator.vibrate(120)}
    else{t.m.visible=false;duoBoom(u,x,y,-t.s)}
  }
  /* на льду тянет вбок: удержал — едешь, не удержал — упал */
  if(u.slip&&!busy){const q=u.slip;q.t-=dt;u.vx+=q.dir*210*dt;u.skid=Math.max(u.skid,.1);if((u.u-q.u)*q.dir>4.2){u.slip=null;say(L('Не удержался! 🧊','Slipped! 🧊'));duoHit(u)}else if(q.t<=0){u.slip=null;$('hint').textContent='';say(L('Удержался! 😎','You held on! 😎'));sfx.gem()}}
  /* снежок летит в нас: красный круг показывает, куда */
  const b=DUO.inc;if(b){b.t+=dt;if(b.t>=0&&b.u===null){b.u=clamp(u.u+u.vx*.25,-8,8);b.m.visible=duoRing.visible=true;tone(1500,1.1,'sine',.07,420);duoTip(b.k==='snow'?'❄️ '+L('Летит снежок! В сторону!','Snowball! Dodge!'):'💣 '+L('Летит бомба! В сторону!','Bomb! Dodge!'),1100);if(navigator.vibrate)navigator.vibrate(40)}}
  if(b&&b.u!==null){const q=clamp(b.t/b.T,0,1),s=u.s-9*(1-q),x=TR.C(u.s)+lerp(b.u*.6,b.u,q);b.m.position.set(x,TR.H(u.s)+.8+(1-q)*4+Math.sin(q*3.14)*4.5,-s);b.m.rotation.x-=dt*8;
    const n=duoRing;n.position.set(TR.C(u.s)+b.u,TR.H(u.s)+.14,-u.s);n.rotation.x=Math.atan(TR.slope(u.s));n.scale.setScalar((b.k==='bomb'?1.5:1.1)*(1.9-.9*q));
    if(q>=1){DUO.inc=null;duoG.remove(b.m);n.visible=false;const y=TR.H(u.s);burst(TR.C(u.s)+b.u,y+1,-u.s,b.k==='bomb'?[0xff7a1a,0xffd23f,0x555b6e]:[0xffffff,0xe6effc],26,u.v*.7,.7);
      if(!busy&&u.safe<=0&&Math.abs(u.u-b.u)<(b.k==='bomb'?2.9:2)&&u.y-y<5){if(!duoShielded(u)){DUO.gotHit++;duoSend('h',1,b.by);if(b.k==='bomb')duoBoom(u,x,y,-u.s);else{DUO.splat=1.5;u.v*=.72;sfx.smash();shakeT=.25;say(L('Снежок в лицо! ❄️','Snowball in the face! ❄️'));if(navigator.vibrate)navigator.vibrate(120)}}}
      else{duoSend('m',b.by);sfx.crunch();say(L('Увернулся! 😎','Dodged! 😎'))}}}
  if(!DUO.inc&&DUO.incQ.length){const[f,a]=DUO.incQ.shift();RM.from=f;duoEvent('b',a)}
  /* наш снежок летит вперёд, к другу */
  for(const q of DUO.balls){q.t+=dt;const k=clamp(q.t/q.T,0,1),to=q.to.visible?q.to.position:null;V.set(TR.C(q.s+120*k)+q.u,TR.H(q.s+120*k)+1,-(q.s+120*k));if(to)V.set(lerp(TR.C(q.s)+q.u,to.x,k),lerp(TR.H(q.s)+1,to.y+1,k),lerp(-q.s,to.z,k));q.m.position.set(V.x,V.y+Math.sin(k*3.14)*6,V.z);if(k>=1){duoG.remove(q.m);burst(V.x,V.y,V.z,[0xffffff,0xe6effc],14,u.v*.6,.5)}}
  DUO.balls=DUO.balls.filter(q=>q.t<q.T);
}
function duoBoom(u,x,y,z){burst(x,y+1,z,[0xff7a1a,0xffd23f,0xffffff,0x555b6e],40,u.v*.7,1);sfx.smash();sfx.stone();shakeT=.5;u.v*=.55;u.vx+=(u.u>0?-1:1)*30;targetU=clamp(u.u+(u.u>0?-5:5),-8,8);u.skid=.7;land=1;if(!u.air)takeoff(u,TR.slope(u.s)*u.v+7);say(L('БАБАХ! 💣','BOOM! 💣'));setTimeout(()=>{if(DUO.on&&run===u&&st==='run'&&!(u.wait>0)&&u.dead<=0&&!u.void&&!u.won)duoRoar(u)},650);if(navigator.vibrate)navigator.vibrate([80,40,120])}

/* ---------- рогатка друга: стоит рядом, видно, как он тянет ---------- */
const DUO_X=6.4, sling2=new THREE.Group();scene.add(sling2);sling2.visible=false;sling2.position.x=DUO_X;
for(const s of[-1,1]){part(sling2,'cyl',0x8a5a33,s*2.7,1,-.5,.5,2.4,.5);part(sling2,'ball',0x2f7de0,s*2.7,2.3,-.5,.65)}
const ropes2=[-1,1].map(s=>({s,m:part(sling2,'box',0xd9b98a,0,0,0)}));
function rope2(x,z,rs=ropes2,X=DUO_X){for(const r of rs){const p=r.s*2.7,len=Math.hypot(p-x,z+.5),th=.16*clamp(1.25-(len-2.7)*.13,.5,1.25);r.m.position.set((p+x)/2,.8,(z-.5)/2);r.m.scale.set(th,th,len);r.m.lookAt(V.set(x+X,.8,z))}}
/* бомба взорвалась высоко в снегу: от грохота сходит лавина и гонится за тем, кто подорвался. Раз за гонку и только там,
   где впереди честная дорога: без моста, подъёма, поворота и трещины */
const DUO_ROAR=2500, DUO_NOAV=['bridge','hill','dip','cave','bend','dive','fork','ledge','out','slide','cliff','kick','roofs','road',...MONT_NO];
function duoRoar(u){
  if(DUO.roar||AV.st||altAt(u.s)<DUO_ROAR||u.s<70||u.s>goalDist()*M-300||u.shield)return false;
  for(let s=u.s;s<u.s+230;s+=6)if(DUO_NOAV.includes(TR.kind(s)))return false;
  if(TR.crevs.some(c=>c.s1>u.s&&c.s0<u.s+240)||TR.slide&&u.s<TR.slide.s1&&u.s>TR.slide.s0-330)return false;
  DUO.roar=true;AV.fake={s0:u.s-10,s1:u.s+225};Object.assign(AV,{st:'look',t:0,s:u.s-96,ref:Math.max(26,u.v),ran:false,rum:0});u.charges=Math.min(3,u.charges+1);turboUI();$('rocket').classList.add('nudge');
  duoTip(L('💣 → ❄️ ЛАВИНА от взрыва! Жми 🚀!','💣 → ❄️ The blast started an AVALANCHE! Hit 🚀!'),2600);sfx.alarm();if(navigator.vibrate)navigator.vibrate([90,60,90]);duoSend('v');return true}
/* ---------- друг на трассе ---------- */
const rival=new THREE.Group();scene.add(rival);rival.visible=false;rival.scale.setScalar(HERO_SCALE);let rivalIn=null,rivalSpin=null,rivalTag=null;
function duoBody(g,p){
  const hat=S.hat;g.clear();S.hat='';let h,b;try{h=makeHero(p.h);b=makeBoard(p.h==='bip'?'tray':p.h==='goat'?'bath':'tube')}finally{S.hat=hat}
  h.position.y=p.h==='goat'?.5:.15;const spin=new THREE.Group(),low=new THREE.Group();spin.position.y=.8;low.position.y=-.8;low.add(b,h);spin.add(low);g.add(spin);
  const nm=isKing(p.n)?'🏆 '+p.n:p.n,c=document.createElement('canvas');c.width=320;c.height=72;const x=c.getContext('2d');let k=44;do{x.font=`900 ${k--}px sans-serif`}while(x.measureText(nm).width>280);const w=x.measureText(nm).width+36;x.fillStyle='#c0392bdd';x.beginPath();x.roundRect?x.roundRect(160-w/2,6,w,60,30):x.rect(160-w/2,6,w,60);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(nm,160,38);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false,depthTest:false}));tag.scale.set(5.2,1.17,1);tag.position.y=3.6;g.add(tag);g.visible=false;return{h,spin,tag}}
function duoRival(){DUO.icon=null;if(rivalTag){rivalTag.material.map.dispose();rivalTag.material.dispose()}const q=duoBody(rival,RM.pal.p);rivalIn=q.h;rivalSpin=q.spin;rivalTag=q.tag}
/* КТО ВЫШЕЛ, ТОТ ПРОИГРАЛ. Сам вышел — сразу; пропала связь, свернул или закрыл игру — ждём 15 секунд.
   Если связи нет у нас самих, отсчёт идёт для нас, а не для друга. true — гонка только что закончилась */
const DUO_WAIT=15;
function duoAway(quiet){
  const P=RM.pal,now=Date.now(),gap=(now-(DUO.beat||now))/1000;DUO.beat=now;if(DUO.done&&(P.f||DUO.palOut))return false;
  const up=RM.net===rtNet?RT.ready:claudeLink();if(up)DUO.off=0;else DUO.off=DUO.off||now;const mine=DUO.off?(now-DUO.off)/1000:0;
  if(!DUO.done&&(gap>DUO_WAIT||mine>DUO_WAIT)){duoFinish(9999);DUO.kicked=true;duoOver();return true}
  if(P.f)return false;
  if(P.left||!mine&&quiet>DUO_WAIT){DUO.palOut=true;if(DUO.done)duoResult();else{duoFinish(-1);duoOver()}return true}
  const left=Math.ceil(DUO_WAIT-Math.max(mine,quiet));if(!DUO.done&&Math.max(mine,quiet)>3&&left!==DUO.cnt){DUO.cnt=left;duoTip(mine>3?'📵 '+L('У тебя нет связи… ','You are offline… ')+left:'📵 '+L('Ждём друга… ','Waiting for your friend… ')+left,1300)}
  return false}
/* между точками, которые прислал друг, двигаем его плавно: показываем с задержкой 0,2 с */
function duoPalNow(P=RM&&RM.pal){
  const q=P&&P.q;if(!q||!q.length)return null;const t=performance.now()-P.off-200;let b=q.length-1;while(b>0&&q[b-1].t>t)b--;
  const B=q[b],A=q[b-1];if(A&&t<B.t&&A.i===B.i&&B.s-A.s<60&&B.s-A.s>-20){const f=clamp((t-A.t)/(B.t-A.t),0,1);return{...B,s:lerp(A.s,B.s,f),u:lerp(A.u,B.u,f),h:lerp(A.h,B.h,f),f:Math.abs(A.f-B.f)<4?lerp(A.f,B.f,f):B.f}}
  if(t<B.t)return B;const e=Math.min(.6,(t-B.t)/1000);return{...B,s:B.s+(B.w?0:B.v*e)}}
const duoPalP=(P=RM&&RM.pal)=>{const p=duoPalNow(P);if(P&&P.f&&P.f.time<9000)return DUO.total;return p?(DUO.base[Math.min(p.i,DUO.n-1)]||0)+clamp(p.s/M,0,DUO.len[Math.min(p.i,DUO.n-1)]):0};
function duoPalMove(dt){
  if(RM&&RM.party)return ptMove(dt);
  if(!RM||!RM.pal.p)return;const p=duoPalNow(),P=RM.pal;
  sling2.visible=DUO.i===0&&(!run||run.s<60);
  if(st==='aim'){const z=p?clamp(-p.s,0,6):0,x=p?clamp(p.u,-2,2):0;rival.visible=true;rival.position.set(DUO_X+x,0,z);rival.rotation.set(0,Math.atan2(x,z+3)*.9,0);rivalSpin.rotation.set(0,0,0);rivalTag.scale.set(5.2,1.17,1);rope2(x,.8+z);duoPalPose(false,false);return}
  if(sling2.visible)rope2(0,p&&p.s<0?.8-p.s:-.5);
  const quiet=DUO.t0?(performance.now()-Math.max(P.seen||0,DUO.t0))/1000:0;DUO.quiet=quiet;
  if(DUO.t0&&!RM.room.bot&&duoAway(quiet))return;
  if(!p||p.i!==DUO.i||P.f&&P.f.time<9000&&!RM.room.bot&&quiet>2){rival.visible=false;return}
  const T=TR.fork&&p.way&&TR.both?TR.both[p.way===1?'L':'R']:TR,s=Math.max(-6,p.s),d=s-(run?run.s:0);
  rival.visible=d>-26&&d<250&&p.w!==2&&!(p.w&&Math.floor(clock*8)%2);if(!rival.visible)return;
  rival.position.set(T.C(s)+clamp(p.u+(DUO.i?0:DUO_X*(1-smooth((s-10)/90))),-9.5,9.5),T.H(s)+T.bank(s)*p.u+p.h,-s);rival.rotation.set(0,-Math.atan(T.dC(Math.max(0,s))),0);rivalSpin.rotation.x=p.f||(p.h>.6?.1:Math.atan(T.slope(Math.max(0,s))));
  rivalTag.scale.set(5.2*clamp(d/45,1,3),1.17*clamp(d/45,1,3),1);duoPalPose(p.h>.6,true);
  if(p.h<.4&&p.v>6&&d<90&&Math.random()<.5)emit(rival.position.x+R(-.6,.6),rival.position.y+.2,-s+.6,R(-2,2),R(1,3),-p.v*.3,R(.3,.6),R(.3,.6),0xffffff,8,.8,.7)}
function duoPalPose(air,go,h=rivalIn){const a=h&&h.userData;if(!a)return;for(const{g,s}of a.arms)g.rotation.z=air?s*(1.6+Math.sin(clock*22)*.5):go?s*(.2+Math.sin(clock*5)*.15):s*(1.4+Math.sin(clock*9)*.5);a.head.position.y=1+Math.sin(clock*(go?11:4))*.02;if(a.jaw)a.jaw.rotation.x=air?.4:Math.max(0,Math.sin(clock*7))*.12}
/* полоска сверху: кто где на горе */
function duoBar(){
  if(RM.party)return ptBar();
  const b=$('duoBar'),a=duoP(),p=duoPalP(),d=Math.round(a-p);b.querySelector('.m').style.left=a/DUO.total*100+'%';b.querySelector('.h').style.left=p/DUO.total*100+'%';
  b.querySelector('b').textContent=!DUO.t0?RM.pal.p.n:DUO.palOut?L('друг вышел','friend left'):DUO.quiet>3&&!RM.pal.f?L('у друга нет связи…','friend is offline…'):RM.pal.f?RM.pal.f.time<9000?RM.pal.p.n+' 🏁':RM.pal.p.n+' 🏳️':d>=0?`▲ ${L('впереди на','ahead by')} ${d} ${L('м','m')}`:`▼ ${L('позади на','behind by')} ${-d} ${L('м','m')}`;b.classList.toggle('low',d<0)}

/* ---------- финиш ---------- */
function duoFinish(time){if(DUO.done)return;DUO.done={time:time||duoTime(),flips:DUO.flips,hits:DUO.hits,crash:DUO.crash};RM.room.set('f',JSON.stringify([DUO.k,+DUO.done.time.toFixed(2),DUO.done.flips,DUO.done.hits,DUO.done.crash,Math.round(duoP())]));if(DUO.inc)duoG.remove(DUO.inc.m);DUO.inc=null;duoRing.visible=false}
function duoPalDone(){if(!DUO.on)return;const f=RM.pal.f;if(!run)return;if(!DUO.done){if(f.time<0){duoFinish(9999);DUO.kicked=true;duoOver();return}if(f.time>=9000){if(!DUO.t0)return;duoFinish(-1);duoOver();return}duoTip('🏁 '+RM.pal.p.n+L(' уже на финише! Доезжай!',' has finished! Keep going!'),3000)}if(RM.over)duoResult()}
function duoGiveUp(){if(!DUO.on||RM.over)return;if(st==='aim'){return}
  if(!$('modal').classList.contains('hide'))return;ask('🏳️ '+L('Сдаёшься?','Give up?'),`<p>${L('Гонка идёт, остальные едут дальше!','The race is on, the others keep riding!')}</p>`,[L('Нет, еду!','No, riding!'),L('Да','Yes')],a=>{if(!a||!DUO.on||DUO.done)return;duoFinish(9999);duoOver()})}
function duoOver(){avReset();st='end';finishT=0;run.wait=0;run.void=0;rider.position.set(TR.C(run.s)+run.u,TR.H(run.s),-run.s);RM.over=true;run.turbo=0;for(const id of['rocket','speed','prog','quit','joy','airbox','lives','duoSnow','duoTrick','duoBig'])$(id).classList.add('hide');$('hint').textContent='';duoResult()}
const duoClock=t=>t>=9000||t<0?'—':Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
function duoResult(){
  if(RM.party)return ptResult();
  const a=DUO.done,f=RM.pal.f,out=DUO.palOut&&!f,known=!!f||out||a.time>=9000||a.time<0,win=a.time<9000&&(!f||a.time<=f.time),me=duoName(),he=RM.pal.p.n;
  if(known&&!RM.score){RM.score=true;const d=S.duo;if(!RM.room.bot){win?d.w++:d.l++;d.run=0}RM.pick=win?(RM.side==='a'?'b':'a'):RM.side;if(RM.room.bot)RM.pick='a';if(win){fanfare();confetti(rider.position.x,rider.position.y,rider.position.z-3,0)}else sfx.voice()}
  const row=(n,x,y)=>`<div class="rs"><b>${x}</b><span>${n}</span><b>${y}</b></div>`,v=(k)=>f?f[k]:'…';
  duoHTML(DUO.kicked?'📵 '+L('Ты вышел из гонки','You left the race'):known?win?'🏆 '+L('ПОБЕДА!','YOU WIN!'):'😅 '+L('Победил ','Winner: ')+cupEsc(he):'🏁 '+L('Ты на финише!','You finished!'),`<div class="vs">${`<div class="pl ${known&&win?'ok':''}"><b>${duoIcon(S.duo.hero)}</b><span>${cupEsc(me)}</span></div><i>VS</i><div class="pl ${known&&!win?'ok':''}"><b>${duoIcon(RM.pal.p.h)}</b><span>${cupEsc(he)}</span></div>`}</div>
    ${row('⏱️ '+L('время','time'),duoClock(a.time),f?duoClock(f.time):out?L('вышел','left'):'…')}${row('🤸 '+L('сальто','flips'),a.flips,v('flips'))}${row('🎯 '+L('попаданий','hits'),a.hits,v('hits'))}${row('💥 '+L('падений','crashes'),a.crash,v('crash'))}
    ${known?RM.room.bot?`<p>${win?L('🐐 «Это всё из-за капусты!»','🐐 “It was the cabbage!”'):L('🐐 «МЕ-Е-Е! Учись, пока я жив!»','🐐 “BAA! Watch and learn!”')}</p>`:DUO.kicked?`<p>${L('Игру свернули или пропала связь больше чем на 15 секунд. Поражение.','The game was closed or offline for over 15 seconds. This counts as a loss.')}</p>`:DUO.palOut?`<p>${L('Друг вышел из гонки. Победа твоя!','Your friend left the race. The win is yours!')}</p>`:f&&f.time>=9000&&win?`<p>${L('Друг сдался!','Your friend gave up!')}</p>`:`<p>${win?L('Гору для реванша выбирает друг.','Your friend picks the mountain for the rematch.'):L('Гору для реванша выбираешь ты!','You pick the mountain for the rematch!')}</p>`:`<p>${a.time<9000?L('Друг ещё едет…','Your friend is still riding…'):''}</p>`}
    ${known&&!out&&!DUO.kicked?`<button class="big" id="oAg">🔁 ${L('Реванш','Rematch')}</button>`:''}<button class="out" id="oOut">${L('Выйти в меню','To the menu')}</button>`);
  duoClick('oAg',()=>{const lost=!RM.room.bot&&(DUO.palOut||RM.pal.left||RM.pal.lost);duoRestore();RM.over=false;RM.score=false;DUO.palOut=false;if(lost){duoGone();return}duoRoom()});
  duoClick('oOut',()=>{if(RM)RM.over=false;duoLeave(null)});
}
$('duoSnow').addEventListener('pointerdown',e=>{e.preventDefault();duoThrow()});
addEventListener('keydown',e=>{if(DUO.on&&(e.key==='x'||e.key==='ч'))duoThrow()});
$('duoBtn').onclick=()=>duoHome();
/* свернул игру: выходим из списка «в сети», вернулся — снова там. Комната живёт дальше */
document.addEventListener('visibilitychange',()=>{if(RM||DUO.on)return;if(document.hidden){lobbyOn=false;duoOnline=[];const n=duoNet();if(n)n.stop()}else setTimeout(duoLobby,800)});
/* пришли по ссылке с кодом комнаты */
const duoLink=duoCodeFix((new URLSearchParams(location.search)).get('duo'));
if(!window.__test||window.__duo){let n=0;const t=setInterval(()=>{if(++n>400){clearInterval(t);return}if(window.splashHold||window.storyHold||st!=='menu')return;
  if(duoLink.length<4){if(n>12){clearInterval(t);duoLobby()}return}
  if(!$('modal').classList.contains('hide'))return;clearInterval(t);try{history.replaceState(null,'',location.pathname)}catch(e){}if(!S.nick.v)nickAsk(()=>duoJoin(duoLink));else duoJoin(duoLink)},500)}
/* вещи на дороге нужны и трудному режиму: первая расстановка была до загрузки этого файла */
window.duoReady=true;if(hardOn())toMenu();
