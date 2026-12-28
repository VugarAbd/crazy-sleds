'use strict';
/* ---------- ТУРНИР НЕДЕЛИ. База: Firebase Firestore, без библиотек, обычными запросами.
   Очки = метры + монеты за неделю (монеты без бонусов навыка «Доход», иглу и удачи, чтобы новичок и старый игрок были равны).
   Неделя начинается в понедельник в 00:00 по Баку. Пройденные главы («свободный заезд») не считаются.
   Адрес базы вписать сюда. Ключ открытый, так и задумано у Firebase: защищают правила firebase/firestore.rules ---------- */
const CUP_DB={project:'crazy-sleds',key:'AIzaSyCs-OxgyyEEmkreY3BUrC8WeO2w7L5e2ig'};
const CUP_PRIZE=[[5,1000],[3,600],[2,300]]; /* алмазы и монеты за 1, 2, 3 место */
const CUP_TOP=50, WEEK_MS=6048e5, WEEK_0=3312e5; /* сдвиг: понедельник, 00:00 UTC+4. Такие же числа в правилах базы */
const cupTest=window.__cup, cupSite=location.hostname.endsWith('github.io');
const cupDb=cupTest||CUP_DB, cupOld=!!window.AppNative&&typeof AppNative.api!=='function'; /* APK 1.1 не пускает к базе */
const cupLive=!!cupTest||(cupSite&&!!CUP_DB.key&&!cupOld), cupDemo=!cupLive&&!cupSite; /* по ссылке Claude сеть закрыта: там показываем пример */
const cupShown=cupLive||cupDemo||(cupOld&&!!CUP_DB.key);
const FS=(cupDb.fs||'https://firestore.googleapis.com')+'/v1/', FDOC=`projects/${cupDb.project}/databases/(default)/documents`;
let cupSkew=0, cupTok=null, cupBusy=null, cupPrize=null, cupList=null, cupState='', cupSeen=false;
const cupNow=()=>Date.now()+cupSkew, cupWeek=(ms=cupNow())=>Math.floor((ms-WEEK_0)/WEEK_MS);
/* S.cup: ник, неделя, что уже в базе (base), что ещё не ушло (pend), что отправляем сейчас (sent), победители прошлой недели */
const cupNew=()=>({nick:'',w:0,base:null,pend:{m:0,c:0,n:0},sent:null,dirty:false,owe:0,win:null});
if(!S.cup||!S.cup.pend)S.cup=cupNew();
const cupClean=t=>String(t||'').normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12);
const cupEsc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HERO_ICON={penguin:'🐧',goat:'🐐',bip:'🤖',bars:'🐆',bear:'🐻',bruno:'🐶'};

/* ---------- сеть ---------- */
async function cupCall(url,body,form){
  const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);
  try{
    const h={};if(body)h['Content-Type']=form?'application/x-www-form-urlencoded':'application/json';if(cupTok&&cupTok.till>Date.now()&&!form&&url.startsWith(FS))h.Authorization='Bearer '+cupTok.id;
    const r=await fetch(url,{method:body?'POST':'GET',headers:h,body:body?(form?body:JSON.stringify(body)):undefined,signal:a.signal,cache:'no-store'});
    const j=await r.json().catch(()=>null);if(!r.ok){const e=Error('http '+r.status);e.code=r.status;throw e}return j;
  }finally{clearTimeout(t)}
}
/* безымянный вход: телефон получает свой номер, никаких почт и паролей */
const NETKEY=KEY+'-net';
const cupMe=()=>{try{return JSON.parse(localStorage.getItem(NETKEY))||{}}catch(e){return{}}};
async function cupLogin(){
  if(cupTok&&cupTok.till>Date.now())return;
  const me=cupMe(),k='?key='+cupDb.key,keep=(uid,id,rt,sec)=>{cupTok={id,till:Date.now()+(sec-120)*1000};localStorage.setItem(NETKEY,JSON.stringify({uid,rt}))};
  if(me.rt)try{const j=await cupCall((cupDb.st||'https://securetoken.googleapis.com')+'/v1/token'+k,'grant_type=refresh_token&refresh_token='+encodeURIComponent(me.rt),true);keep(j.user_id,j.id_token,j.refresh_token,+j.expires_in);return}
    catch(e){if(e.code!==400)throw e}
  const j=await cupCall((cupDb.id||'https://identitytoolkit.googleapis.com')+'/v1/accounts:signUp'+k,{returnSecureToken:true});keep(j.localId,j.idToken,j.refreshToken,+j.expiresIn);S.cup.base=null;
}
const cupRow=d=>{const f=d.fields,n=k=>+(f[k]&&f[k].integerValue||0);return{uid:d.name.split('/').pop(),name:cupClean(f.name&&f.name.stringValue)||'?',h:f.h&&f.h.stringValue,m:n('m'),c:n('c'),s:n('s'),n:n('n')}};
async function cupQuery(w,limit){
  const j=await cupCall(`${FS}${FDOC}/weeks/${w}:runQuery`,{structuredQuery:{from:[{collectionId:'players'}],orderBy:[{field:{fieldPath:'s'},direction:'DESCENDING'}],limit}});
  for(const r of j)if(r.readTime){cupSeen=true;cupSkew=Date.parse(r.readTime)-Date.now();break} /* время берём у сервера, а не с телефона */
  return j.filter(r=>r.document).map(r=>cupRow(r.document));
}
/* началась новая неделя: счёт с нуля, а за прошлую надо проверить приз (owe) */
function cupRoll(){const q=S.cup,w=cupWeek();if(q.w===w)return w;if(q.w&&(q.base||q.sent||q.pend.n))q.owe=q.w;q.w=w;q.base=null;q.sent=null;q.pend={m:0,c:0,n:0};q.dirty=true;save();return w}
/* герой в таблице, «!» — неделю после трудного Эльбруса у ника стоит 😈. Старые правила базы знают только трёх героев: тогда шлём похожего */
let cupOldRules=false;
const cupHero=()=>cupOldRules?(['penguin','goat','bip'].includes(S.hero)?S.hero:'penguin'):S.hero+(devilOn()?'!':'');
/* отправить накопленное. Нет сети: очки ждут в телефоне и уйдут позже, но только до конца недели */
function cupSync(){return cupBusy||(cupBusy=cupSend().then(()=>cupState='',e=>{cupState=e.code===403||e.code===429?'busy':'off'}).finally(()=>cupBusy=null))}
async function cupSend(){
  const q=S.cup;if(!cupLive||!q.nick)return;
  const w=cupRoll();
  if(q.base&&!q.pend.n&&!q.dirty)return;
  await cupLogin();await modCheck();if(q.ban||!q.nick)return;
  const path=`${FDOC}/weeks/${w}/players/${cupMe().uid}`,cut=(a,b)=>{for(const k in a)a[k]=Math.max(0,a[k]-b[k])};
  if(!q.base){
    let d=null;try{d=cupRow(await cupCall(FS+path))}catch(e){if(e.code!==404)throw e}
    q.base=d?{m:d.m,c:d.c,n:d.n}:{m:0,c:0,n:0};
    if(d&&q.sent&&d.n>=q.sent.to)cut(q.pend,q.sent); /* прошлый раз запись дошла, а ответ потерялся */
    q.sent=null;save();if(d&&!q.pend.n&&!q.dirty)return;
  }
  const b=q.base,p={...q.pend};
  /* база берёт не больше 40 заездов за раз: долго катался без сети — остальное уйдёт следом */
  if(p.n>40){const k=40/p.n;p.m=Math.floor(p.m*k);p.c=Math.floor(p.c*k);p.n=40}
  const m=b.m+p.m,c=b.c+p.c,n=b.n+p.n,i=v=>({integerValue:String(v)}),nick=q.nick;
  q.sent={...p,to:p.n?n:1e9};q.base=null;save();
  const push=()=>cupCall(`${FS}${FDOC}:commit`,{writes:[{update:{name:path,fields:{name:{stringValue:nick},h:{stringValue:cupHero()},m:i(m),c:i(c),s:i(m+c),n:i(n)}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}]});
  try{await push()}catch(e){if(e.code!==403||cupOldRules||['penguin','goat','bip'].includes(cupHero()))throw e;cupOldRules=true;await push()}
  q.base={m,c,n};cut(q.pend,p);q.sent=null;if(q.nick===nick)q.dirty=false;save();cupList=null;
}
/* монеты для турнира: свои цены, они не меняются, когда меняется баланс игры, иначе недели нельзя сравнить */
const cupCoins=(u,m,top)=>[m*.15,u.picked*4,u.jumps*12,u.flips*30,u.airSum*10,Math.max(0,top-50)*.6,u.nearCoins,u.flocks*25,u.saved*20].reduce((a,v)=>a+(v>=1?Math.round(v):0),0);
/* после заезда: m — метры, c — монеты без бонусов */
function cupRun(m,c){
  const q=S.cup;if(!cupLive||!q.nick||q.ban||m<1)return'';
  m=Math.min(m,930);c=Math.min(c,1900,m*3); /* после финиша санки ещё катятся, а база больше 950 м за заезд не примет */
  cupRoll();q.pend.m+=m;q.pend.c+=c;q.pend.n++;save();
  cupSync();return `🏆 +${m+c} ${L('очков в турнир','tournament points')}`;
}
/* ---------- победители и призы ---------- */
async function cupWinners(){
  const last=cupWeek()-1;if(cupSeen&&S.cup.win&&S.cup.win.w===last)return; /* первый раз спрашиваем всегда: заодно узнаём точное время */
  const l=await cupQuery(last,3),w=cupWeek()-1;if(w!==last)return cupWinners();
  const was=cupChamp();S.cup.win={w,l:l.filter(r=>r.s>0)};save();cupRibbon(cupChamp()!==was);
}
async function cupClaim(){
  const q=S.cup;if(q.nick)cupRoll();if(!q.owe)return;
  const l=q.win&&q.win.w===q.owe?q.win.l:await cupQuery(q.owe,3),i=l.findIndex(r=>r.uid===cupMe().uid&&r.s>0);
  q.owe=0;if(i>=0){S.gems+=CUP_PRIZE[i][0];S.coins+=CUP_PRIZE[i][1];cupPrize={i,s:l[i].s}}save();
}
/* окно с призом; true — окно показано */
function cupGift(){
  if(!cupPrize||st!=='menu'||!$('modal').classList.contains('hide'))return false;
  const{i,s}=cupPrize,[g,c]=CUP_PRIZE[i];cupPrize=null;
  modal(i?['🥇','🥈','🥉'][i]+' '+(i+1)+L(' место в турнире!',' place!'):'🏆 '+L('Ты Царь Горы!','You are King of the Mountain!'),`<p>${L('Прошлая неделя: ','Last week: ')}<b>${s}</b> ${L('очков','points')}</p><h3>💎 +${g} &nbsp; 🪙 +${c}</h3>${i?'':`<p>${L('Всю неделю твоё имя на ленте у всех игроков, а рядом с ником кубок 🏆','All week your name is on every player’s ribbon, with a cup 🏆 by your nickname')}</p>`}`,()=>menuPopups());
  fanfare();renderUI();return true;
}
const CUP_SAMPLE=[['Аркадий','goat',9840,11200],['Снежок','bars!',8120,9650],['Бип-2','bip',7300,8100],['Лавина','penguin',4100,4700],['Каспий','goat',2050,2300]].map(([name,h,m,c],i)=>({uid:'x'+i,name,h,m,c,s:m+c}));
const cupChamp=()=>cupDemo?CUP_SAMPLE[0].name:cupLive&&S.cup.win&&S.cup.win.w===cupWeek()-1&&S.cup.win.l[0]?S.cup.win.l[0].name:'';
/* лента с именем победителя: бежит вверху меню и висит над трассой */
function cupRibbon(fresh){
  const n=cupChamp(),r=$('ribbon'),t=n?`🏆 ${L('Царь Горы','King of the Mountain')}: ${n}`:'';
  if(r.dataset.t!==t){r.dataset.t=t;const s=r.querySelector('span');s.textContent='';for(let i=0;i<4;i++){const b=document.createElement('b');b.textContent=t;s.appendChild(b)}}
  r.classList.toggle('hide',!t);document.body.classList.toggle('rib',!!t);
  if(fresh&&st==='menu'&&!window.storyHold&&$('modal').classList.contains('hide')){banners.forEach(b=>scene.remove(b));banners.length=0;toMenu()}
}
/* кубок у ника неделю носит только первый. Ники в игре не повторяются, поэтому хватает сравнить имя */
const isKing=n=>{const k=cupChamp();return!!k&&!!n&&nickKey(n)===nickKey(k)}, nickEsc=n=>cupEsc(n)+(isKing(n)?' 🏆':'');
const cupBanner=()=>{const n=cupChamp();return n?'🏆 '+n+' 🏆':''};

/* ---------- таблица ---------- */
function cupLeft(){let s=Math.max(0,Math.floor(((cupWeek()+1)*WEEK_MS+WEEK_0-cupNow())/6e4));const d=Math.floor(s/1440),h=Math.floor(s%1440/60);return d?`${d} ${L('д','d')} ${h} ${L('ч','h')}`:`${h} ${L('ч','h')} ${s%60} ${L('мин','min')}`}
function cupTable(l,me){
  const row=(r,i)=>`<div class="cr ${r.uid===me?'me':''}"><i>${['🥇','🥈','🥉'][i]||(i<0?'·':i+1)}</i><div><b>${HERO_ICON[String(r.h).replace('!','')]||'🐧'} ${nickEsc(r.name)}${String(r.h).endsWith('!')?' 😈':''}</b><small>${r.m} ${L('м','m')} + ${r.c} 🪙</small></div><b>${r.s}</b></div>`;
  l=l.filter(r=>r.s>0||r.uid===me); /* кто вступил, но ещё не ездил, другим не показываем */
  let h=l.map(row).join('');const q=S.cup;
  if(cupLive&&q.nick&&!l.some(r=>r.uid===me)&&q.w===cupWeek()){const b=q.base||{m:0,c:0},m=b.m+q.pend.m,c=b.c+q.pend.c;h+=row({uid:me,name:q.nick,h:cupHero(),m,c,s:m+c},-1)}
  return h||`<p>${L('Пока никого. Проедь первым!','Nobody yet. Be the first!')}</p>`;
}
function cup(){
  const q=S.cup,open=()=>!$('modal').classList.contains('hide')&&!!$('mB').querySelector('.cup'),me=cupDemo?'':cupMe().uid;
  if(cupOld){modal('🏆 '+L('Турнир недели','Weekly tournament'),`<div class="cup"><p>${L('Для турнира поставь новую версию приложения. Прогресс останется.','Install the new app version to join the tournament. Your progress stays.')}</p></div>`);return}
  if(q.ban){modal('🏆 '+L('Турнир недели','Weekly tournament'),`<div class="cup"><p>${L('Автор игры закрыл тебе турнир. Кататься самому можно дальше!','The author has closed the tournament for you. You can still ride on your own!')}</p></div>`);if(cupLive)cupLogin().then(modCheck).then(()=>{if(!q.ban&&open())cup()}).catch(()=>{});return}
  const prizes=CUP_PRIZE.map(([g,c],i)=>`<span>${['🥇','🥈','🥉'][i]} 💎${g} 🪙${c}</span>`).join('');
  const nm=cupEsc(S.nick.v||q.nick),join=q.nick&&!cupDemo?`<p class="nk">${L('Ты играешь как','You play as')} <b>${nm}</b> <button id="cupRe">${L('Сменить','Change')}</button></p>`
    :`<div class="join"><button id="cupGo">${nm?L('Участвовать как ','Join as ')+nm:L('Участвовать','Join')}</button></div><small>${L('Ник и очки увидят все игроки.','Every player sees your nickname and points.')} <u id="cupLaw">${L('Правила и данные','Rules and data')}</u></small>`;
  modal('🏆 '+L('Турнир недели','Weekly tournament'),`<div class="cup">${cupDemo?`<p class="demo">${L('ПРИМЕР: игроки выдуманы. Настоящий турнир в приложении и на сайте игры','SAMPLE: made-up players. The real one is in the app and on the game site')}</p>`:''}
    <p>⏳ ${L('До конца','Time left')}: <b id="cupT">${cupLeft()}</b></p><div class="pz">${prizes}</div>${join}<div id="cupL">${cupDemo?cupTable(CUP_SAMPLE,''):cupList?cupTable(cupList,me):`<p>${L('Загружаю…','Loading…')}</p>`}</div>
    <small>${L('Очки = метры + монеты за неделю. Монеты считаются без бонусов прокачки, чтобы у всех были равные шансы. Считается самая дальняя глава. Первый целую неделю Царь Горы: имя на ленте у всех и кубок 🏆 у ника!','Points = metres + coins this week. Coins are counted without upgrade bonuses, so everyone has equal chances. Only your furthest chapter counts. The winner is King of the Mountain for a week: on the ribbon and with a cup 🏆!')}</small></div>`);
  $('mB').scrollTop=0;
  const load=async()=>{
    if(!cupLive)return;if(!cupSeen)await cupWinners().catch(()=>{});await cupSync();
    try{const l=await cupQuery(cupWeek(),CUP_TOP);cupList=l;if(open()){$('cupL').innerHTML=cupTable(l,cupMe().uid)+(cupState?`<small>${L('Твои последние очки ещё не ушли, отправлю позже.','Your latest points are waiting to be sent.')}</small>`:'');$('cupT').textContent=cupLeft();const d=await dbGet('news/hall').catch(()=>null);if(d&&d.open){if(!hallL)await hallLoad();if(open()&&hallL.length)$('cupL').insertAdjacentHTML('beforeend',`<h3>🏛 ${L('Зал царей','Hall of Kings')}</h3>`+hallHTML())}}}
    catch(e){if(open())$('cupL').innerHTML=`<p>${L('Нет связи с турниром. Очки сохранены в телефоне и уйдут, когда появится интернет.','No connection. Your points are saved and will be sent when you are online.')}</p>`}};
  if($('cupLaw'))$('cupLaw').onclick=legal;
  if($('cupRe'))$('cupRe').onclick=()=>nickAsk(cup,cup);
  if($('cupGo'))$('cupGo').onclick=()=>{
    if(cupDemo){say(L('Это пример 🙂','Just a sample 🙂'));return}
    const go=()=>{q.nick=S.nick.v;q.dirty=true;save();sfx.gem();cup()};
    if(!S.nick.v||S.nick.why)nickAsk(go,cup);else if(S.nick.ok)go();else{$('cupGo').disabled=true;nickTake(S.nick.v).catch(()=>'?').then(s=>{if(s==='taken'){S.nick.why='taken';save();nickAsk(go,cup)}else{nickSet(S.nick.v,s==='mine');go()}})}};
  load();
}
/* ---------- ЗАЛ ЦАРЕЙ: кто был первым в каждой неделе. Пока его видит только хозяин в админке.
   Открыть всем: кнопка там же пишет news/hall {open:true}, и список появится у всех в окне турнира ---------- */
let hallL=null,hallOpen=false;
const hallDay=w=>{const f=ms=>new Date(ms+144e5).toISOString().slice(5,10).split('-').reverse().join('.'),a=w*WEEK_MS+WEEK_0;return f(a)+' – '+f(a+WEEK_MS-1)};
async function hallLoad(){
  if(cupDemo){hallL=[['Аркадий',21040],['Снежок',18300],['Аркадий',17950]].map(([name,s],i)=>({w:cupWeek()-1-i,name,s,uid:name,h:'goat'}));return}
  const last=cupWeek()-1,first=Math.max(CUP_FIRST,last-29),l=await Promise.all(Array.from({length:Math.max(0,last-first+1)},(_,i)=>cupQuery(last-i,1).then(r=>r[0]&&r[0].s>0?{...r[0],w:last-i}:null)));
  hallL=l.filter(Boolean)}
const hallHTML=()=>{const cnt={};for(const r of hallL)cnt[r.uid]=(cnt[r.uid]||0)+1;
  return hallL.length?hallL.map(r=>`<div class="cr"><i>🏆</i><div><b>${HERO_ICON[String(r.h).replace('!','')]||'🐧'} ${cupEsc(r.name)}${cnt[r.uid]>1?` ×${cnt[r.uid]}`:''}</b><small>${hallDay(r.w)}</small></div><b>${r.s}</b></div>`).join(''):`<p>${L('Первый царь появится, когда закончится неделя.','The first king appears when the week ends.')}</p>`};
/* окно хозяина */
async function hallAdmin(){
  await hallLoad();if(!cupDemo){const d=await dbGet('news/hall');hallOpen=!!(d&&d.open)}if(!plOpen())return;
  plShow('🏛 '+L('Зал царей','Hall of Kings'),`<p>${hallOpen?L('Сейчас его видят <b>все</b> игроки в окне турнира.','<b>Everyone</b> can see it in the tournament window now.'):L('Сейчас его видишь <b>только ты</b>.','Only <b>you</b> can see it now.')}</p><div class="cup">${hallHTML()}</div><button class="wide" id="hlGo">${hallOpen?L('Спрятать','Hide'):L('Показать всем','Show to everyone')}</button>${plBack('admin')}`);
  $('hlGo').onclick=async()=>{const b=$('hlGo');b.disabled=true;b.textContent='…';try{if(!cupDemo)await dbCommit([{update:{name:`${FDOC}/news/hall`,fields:{open:fBool(!hallOpen)}}}]);hallOpen=!hallOpen;sfx.gem();if(plOpen())await hallAdmin()}catch(e){if(b.isConnected){b.disabled=false;b.textContent=L('Не вышло. Ещё раз','Failed. Try again')}}}}
/* при запуске и раз в 10 минут в меню: победители, приз, недосланные очки */
async function cupBoot(){
  if(!cupLive)return;
  try{await cupWinners();if(cupMe().rt){await cupLogin();await modCheck()}await cupClaim();await cupSync()}catch(e){}
  await nickBoot().catch(()=>{});await newsCheck().catch(()=>{});await meSend().catch(()=>{});
  if(st==='menu'&&!window.splashHold&&$('modal').classList.contains('hide')&&(nickNeed()||cupPrize||(news&&news.id!==S.me.news)||S.me.ok===null&&S.runs))menuPopups();
}
$('cupBtn').classList.toggle('hide',!cupShown);$('cupBtn').onclick=cup;
