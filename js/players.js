'use strict';
/* ---------- АДМИНКА: ИГРОКИ И ОБЪЯВЛЕНИЯ. Открывается из admin.js.
   Код админки только прячет кнопки. Чужие данные защищает сама база: список отдаёт лишь тому, чей номер есть в коллекции admins ---------- */
let plList=null,plSort='t',plAsk='',plTotal=0;
const DAY=864e5,PL_MAX=500;
const plDemo=()=>[['Аркадий','apk',4380,61,5,.02,6],['Снежок','iphone',2650,38,4,.2,5],['','apk',610,9,1,.4,1],['Бип-2','web',1900,27,3,1.6,6],['Лавина','apk',5400,80,5,3,20],['','iphone',95,2,1,9,9]]
  .map(([name,p,sec,n,ch,t,f],i)=>({id:'demo'+i*37,name,p,sec,n,ch,v:VNAME,t:Date.now()-t*DAY,f:Date.now()-f*DAY,row:name?{m:n*400,c:n*300,s:n*700,n,name}:null}));
const plName=r=>r.name||(r.row&&r.row.name)||L('Гость ','Guest ')+([...r.id].reduce((a,c)=>(a*31+c.charCodeAt(0))%9000,7)+1000);
const plTime=s=>{const m=Math.round(s/60);return m<60?`${m} ${L('мин','min')}`:`${Math.floor(m/60)} ${L('ч','h')} ${m%60} ${L('мин','min')}`};
/* у игрока может стоять версия новее, с горами, которых здесь ещё нет */
const plChap=n=>n>=1&&n<=CHAPTERS?chapLabel(n):L('глава ','chapter ')+n;
/* дни считаем по Баку, как и турнир */
const plDay=ms=>Math.floor((ms+144e5)/DAY);
function plWhen(ms){if(!ms)return'—';const d=plDay(cupNow())-plDay(ms),b=new Date(ms+144e5).toISOString();return d<=0?L('сегодня ','today ')+b.slice(11,16):d===1?L('вчера','yesterday'):d<7?`${d} ${L(plural(d,'день','дня','дней')+' назад','days ago')}`:b.slice(8,10)+'.'+b.slice(5,7)+'.'+b.slice(0,4)}
const PLAT={apk:['🤖','Android'],iphone:['🍏','iPhone'],web:['🌐','сайт']},plPlat=p=>PLAT[p]?PLAT[p][0]+' '+(p==='web'?L('сайт','website'):PLAT[p][1]):'❔';
const plOpen=()=>!$('modal').classList.contains('hide')&&!!$('mB').querySelector('.pl');
const plBack=f=>`<button class="wide gray" data-b="${f}">‹ ${L('Назад','Back')}</button>`;
function plShow(title,html){modal(title,`<div class="adm pl">${cupDemo?`<p class="demo">${L('ПРИМЕР: игроки выдуманы','SAMPLE: made-up players')}</p>`:''}${html}</div>`);$('mB').scrollTop=0;$('mB').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sfx.coin();({admin,players:()=>plDraw()})[b.dataset.b]()})}
const plMsg=(t,back='admin')=>plShow('👥 '+L('Игроки','Players'),`<p>${t}</p>${plBack(back)}`);

/* хозяин ли этот телефон: true — да, строка — почему нет */
async function plOwner(){
  if(cupDemo)return true;await cupLogin();
  try{await cupCall(`${FS}${FDOC}/admins/${cupMe().uid}`);return true}catch(e){if(e.code===404)return'id';if(e.code===403)return'rules';throw e}
}
function plNeed(why){
  if(why==='rules')return plMsg(L('База ещё живёт по старым правилам. Опубликуй новые правила в Firebase и зайди сюда снова.','The database still has the old rules. Publish the new rules in Firebase and come back.'));
  const id=cupMe().uid;
  plShow('🔑 '+L('Это твой телефон?','Is this your phone?'),`<p>${L('База пока не знает, что ты хозяин. Один раз добавь номер этого телефона:','The database does not know you are the owner yet. Add this phone number once:')}</p>
    <div class="line"><input id="plId" readonly value="${cupEsc(id)}"><button id="plCopy" style="width:auto;font-size:14px;padding:0 12px">${L('Копировать','Copy')}</button></div>
    <ol><li>${L('Firebase → Firestore → <b>Начать коллекцию</b>','Firebase → Firestore → <b>Start collection</b>')}</li><li>${L('Имя коллекции: <b>admins</b>','Collection ID: <b>admins</b>')}</li><li>${L('Document ID: вставь номер','Document ID: paste the number')}</li><li>${L('Field: <b>name</b>, Value: <b>Vugi</b> → Save','Field: <b>name</b>, value: <b>Vugi</b> → Save')}</li></ol>
    <button class="wide" id="plTry">${L('Готово, проверить','Done, check')}</button>${plBack('admin')}`);
  $('plCopy').onclick=async()=>{const i=$('plId');i.focus();i.select();i.setSelectionRange(0,99);let ok=false;try{await navigator.clipboard.writeText(id);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e){}}$('plCopy').textContent=ok?'✅':L('Выдели сам','Select it')};
  $('plTry').onclick=()=>plGate(players);
}
async function plGate(next){
  if(cupOld||(!cupLive&&!cupDemo))return plMsg(L('Здесь нет связи с базой. Открой игру из приложения или с сайта.','No database here. Open the app or the website.'));
  plMsg(L('Загружаю…','Loading…'));
  try{const o=await plOwner();if(!plOpen())return;o===true?await next():plNeed(o)}
  catch(e){if(plOpen())plMsg(L('Нет связи с базой. Проверь интернет и попробуй снова.','No connection. Check the internet and try again.'))}
}
/* ---------- список ---------- */
async function plAll(path,id,field){
  const j=await cupCall(`${FS}${FDOC}${path}:runQuery`,{structuredQuery:{from:[{collectionId:id}],...(field?{orderBy:[{field:{fieldPath:field},direction:'DESCENDING'}]}:{}),limit:PL_MAX}});
  for(const r of j)if(r.readTime){cupSkew=Date.parse(r.readTime)-Date.now();break}
  return j.filter(r=>r.document).map(r=>fRow(r.document));
}
async function plLoad(){
  if(cupDemo){plList=plList||plDemo();return}
  const[users,rows,mods,names]=await Promise.all([plAll('','users','t'),plAll('/weeks/'+cupWeek(),'players','s'),plAll('','mods'),plAll('','names','t').catch(()=>[])]);
  const by={};for(const u of users)by[u.id]=u;
  /* в турнире, но статистику не разрешил: видны только очки. Забаненные без строки тоже остаются в списке, иначе их не разбанить */
  for(const r of rows){const u=by[r.id]||(by[r.id]={id:r.id,none:true,t:r.t,f:0,n:r.n,sec:0,name:''});u.row=r}
  /* выбрал ник, а статистику не разрешил: видно только, что такой игрок есть */
  for(const m of names){const u=by[m.uid]||(by[m.uid]={id:m.uid,none:true,t:m.t,f:m.t,n:0,sec:0,name:''});if(u.none&&!u.f)u.f=m.t;u.key=m.id;if(!u.name&&!mods.some(x=>x.id===m.uid&&x.nick===m.nick))u.name=m.nick}
  for(const m of mods){const u=by[m.id]||(m.ban?by[m.id]={id:m.id,none:true,t:m.t,f:0,n:0,sec:0,name:''}:null);if(u)u.mod=m}
  /* чужой ник в таблице или очков больше, чем можно наездить: повод посмотреть, а не приговор */
  const own={};for(const m of names)own[m.id]=m.uid;
  for(const u of Object.values(by)){const w=u.row,o=w&&own[nickKey(w.name)];u.odd=w?(o&&o!==u.id?L('Ник занят другим игроком','This nickname belongs to another player'):w.n&&w.s/w.n>2400?L('Слишком много очков за заезд','Too many points per ride'):''):''}
  plList=Object.values(by);
}
const players=async()=>{await plLoad();if(plOpen())plDraw()};
function plDraw(){
  const l=plList,now=cupNow(),st=l.filter(r=>!r.none),cnt=f=>l.filter(f).length,tile=(n,t)=>`<div><b>${n}</b><small>${t}</small></div>`;
  const sorts=[['t',L('Недавно','Recent')],['sec',L('Минуты','Minutes')],['n',L('Заезды','Rides')]];
  l.sort((a,b)=>(b[plSort]||0)-(a[plSort]||0));
  plShow('👥 '+L('Игроки','Players'),`<div class="tl">${tile(l.length+(l.length>=PL_MAX?'+':''),L('всего','total'))}${tile(cnt(r=>plDay(r.t)===plDay(now)),L('сегодня','today'))}${tile(cnt(r=>r.t>now-7*DAY),L('за 7 дней','7 days'))}${tile(cnt(r=>r.f>now-7*DAY),L('новых за 7 дней','new, 7 days'))}</div>
    <p class="mix">${Object.keys(PLAT).map(p=>plPlat(p)+': <b>'+cnt(r=>r.p===p)+'</b>').join(' &nbsp; ')}<br>${L('Всего накатали','Played in total')}: <b>${plTime(st.reduce((a,r)=>a+r.sec,0))}</b></p>
    <div class="chips">${sorts.map(([k,n])=>`<button data-o="${k}" class="${k===plSort?'cur':''}">${n}</button>`).join('')}</div>
    ${l.map((r,i)=>`<button class="pr" data-r="${i}"><b>${r.mod&&r.mod.ban?'🚫 ':''}${r.odd?'⚠️ ':''}${r.id===cupMe().uid?'👑 ':''}${cupEsc(plName(r))}</b><small>${r.none?(r.row?L('только турнир','tournament only'):L('минуты скрыты','minutes hidden')):`${plTime(r.sec)} · ${plChap(r.ch)}`} · ${r.n} ${L(plural(r.n,'заезд','заезда','заездов'),r.n===1?'ride':'rides')}<br>${r.none?'':plPlat(r.p)+' · '}${plWhen(r.t)}</small></button>`).join('')||`<p>${L('Пока никого.','Nobody yet.')}</p>`}
    <small>${L('Минуты, главы и телефон видны у тех, кто ответил «Можно» на вопрос про статистику. Вопрос приходит после первого заезда. Кто ни разу не открыл игру с интернетом, не виден.','Minutes, chapters and device are shown for those who answered “Yes” to the statistics question. It comes after the first ride. Players who never went online are not shown.')}</small>
    <button class="wide" id="plRe">🔄 ${L('Обновить','Refresh')}</button>${plBack('admin')}`);
  $('plRe').onclick=()=>plGate(players);
  $('mB').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{plSort=b.dataset.o;sfx.coin();plDraw()});
  $('mB').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{sfx.coin();plAsk='';plCard(plList[+b.dataset.r])});
}
/* ---------- карточка игрока ---------- */
function plCard(r,note=''){
  const w=r.row,ban=!!(r.mod&&r.mod.ban),nick=r.name||(w&&w.name)||'',line=(a,b)=>`<div class="sum"><span>${a}</span><b>${b}</b></div>`,
    btn=(id,t,bad)=>`<button class="wide ${bad?'bad':''}" data-w="${id}">${plAsk===id?L('Точно? Нажми ещё раз','Sure? Tap again'):t}</button>`;
  const boss=!cupDemo&&r.id===cupMe().uid;
  plShow((ban?'🚫 ':'')+(boss?'👑 ':'')+plName(r),`${r.odd?`<p class="demo">⚠️ ${r.odd}</p>`:''}${r.none?`<p>${L('Пока не разрешил статистику: минут, главы и телефона не видно.','Did not allow statistics, minutes and chapter are hidden.')}</p>`:line(L('Играл','Played'),plTime(r.sec))+line(L('Заездов','Rides'),r.n)+line(L('Самая дальняя глава','Furthest chapter'),plChap(r.ch))+line(L('Устройство','Device'),plPlat(r.p))+line(L('Версия игры','Game version'),cupEsc(r.v))+line(L('Первый раз','First seen'),plWhen(r.f))}
    ${line(L('Последний раз','Last seen'),plWhen(r.t))}${w?line(L('Турнир недели','Weekly tournament'),`${w.s} = ${w.m} ${L('м','m')} + ${w.c} 🪙`)+line(L('Заездов в турнире','Tournament rides'),w.n):''}
    ${note?`<p class="note">${note}</p>`:''}<h3>${L('Действия','Actions')}</h3>
    ${nick&&nick!=='Игрок'?btn('nick','✏️ '+L('Убрать ник','Remove nickname')):''}${w&&w.s?btn('zero','0️⃣ '+L('Обнулить очки недели','Reset weekly points')):''}
    ${boss?`<p>${L('Это ты, хозяин. Забанить тебя нельзя.','This is you, the owner. You cannot be banned.')}</p>`:''}${boss?'':ban?btn('unban','✅ '+L('Разбанить','Unban')):btn('ban','🚫 '+L('Забанить в турнире','Ban from the tournament'),1)}${boss?'':btn('del','🗑 '+L('Удалить из списка','Delete from the list'),1)}
    <small>${L('Бан убирает из турнира и таблицы. Кататься самому игрок сможет.','A ban removes the player from the tournament and the table. They can still ride on their own.')} ${L('«Удалить» стирает строку и освобождает ник: нужно, если человек сменил телефон.','“Delete” removes the row and frees the nickname: for someone who changed phones.')}</small>${plBack('players')}`);
  $('mB').querySelectorAll('[data-w]').forEach(b=>b.onclick=async()=>{const id=b.dataset.w;sfx.coin();
    if(plAsk!==id&&id!=='unban'){const y=$('mB').scrollTop;plAsk=id;plCard(r);$('mB').scrollTop=y;return}
    plAsk='';b.disabled=true;b.textContent='…';let t;
    try{await plAct(r,id,nick);t='✅ '+{nick:L('Ник убран. Игрок выберет новый.','Nickname removed. The player will pick a new one.'),zero:L('Очки обнулены.','Points reset.'),ban:L('Забанен.','Banned.'),unban:L('Снова в турнире.','Back in the tournament.')}[id];if(id==='del'){plList=plList.filter(x=>x!==r);if(plOpen())plDraw();return}}
    catch(e){t='⚠️ '+(e.code===403?L('База не разрешила. Проверь правила и номер хозяина.','The database refused. Check the rules and the owner number.'):L('Нет связи, ничего не изменилось. Попробуй снова.','No connection, nothing changed. Try again.'))}
    if(plOpen())plCard(r,t)});
}
async function plAct(r,id,nick){
  const m=Object.assign({ban:false,nick:'',z:0},r.mod),W=[],now=Math.round(cupNow()),wk=cupWeek(),row=(w,f)=>({update:{name:`${FDOC}/weeks/${w}/players/${r.id}`,fields:f},updateMask:{fieldPaths:Object.keys(f)},currentDocument:{exists:true}});
  if(id==='nick'){m.nick=nick;if(!r.none&&r.name)W.push({update:{name:`${FDOC}/users/${r.id}`,fields:{name:fStr('')}},updateMask:{fieldPaths:['name']},currentDocument:{exists:true}});if(r.row)W.push(row(wk,{name:fStr('Игрок')}))}
  if(id==='zero'){m.z=now;W.push(row(wk,{m:fInt(0),c:fInt(0),s:fInt(0),n:fInt(0)}))}
  if(id==='ban'){m.ban=true;for(const w of[wk,wk-1])W.push({delete:`${FDOC}/weeks/${w}/players/${r.id}`})}
  if(id==='unban')m.ban=false;
  if(id==='del'){for(const p of[`users/${r.id}`,`weeks/${wk}/players/${r.id}`,`names/${r.key||nickKey(nick)||'-'}`])W.push({delete:`${FDOC}/${p}`})}
  else W.push({update:{name:`${FDOC}/mods/${r.id}`,fields:{ban:fBool(m.ban),nick:fStr(m.nick),z:fInt(m.z)}},updateTransforms:[NOW_T('t')]});
  if(!cupDemo)await dbCommit(W);
  r.mod=m;if(id==='nick'){r.name='';if(r.row)r.row.name='Игрок'}if(id==='zero')Object.assign(r.row,{m:0,c:0,s:0,n:0});if(id==='ban')r.row=null;
  cupList=null;
}
/* ---------- объявление всем ---------- */
let nwDays=3;
async function newsEdit(note=''){
  let cur=null;if(!cupDemo)cur=await dbGet('news/main');else cur=news;if(!plOpen())return;
  const live=cur&&cur.text&&cur.till>cupNow(),draft=$('nwT')?$('nwT').value:'';
  plShow('📢 '+L('Объявление всем','Message to everyone'),`${live?`<p>${L('Сейчас висит','Now showing')} (${L('до','until')} ${new Date(cur.till+144e5).toISOString().slice(5,10).split('-').reverse().join('.')}):</p><p class="nws">${cupEsc(cur.text)}</p><button class="wide bad" id="nwOff">${L('Убрать объявление','Remove it')}</button>`:`<p>${L('Каждый игрок увидит его один раз в меню, когда откроет игру с интернетом.','Every player sees it once in the menu when online.')}</p>`}
    <textarea id="nwT" maxlength="160" rows="4" placeholder="${L('Например: новая глава уже в игре!','For example: a new chapter is out!')}">${cupEsc(draft)}</textarea>
    <div class="chips">${[1,3,7].map(d=>`<button data-d="${d}" class="${d===nwDays?'cur':''}">${d} ${L(plural(d,'день','дня','дней'),d===1?'day':'days')}</button>`).join('')}</div>
    <button class="wide" id="nwGo">${L('Отправить всем','Send to everyone')}</button>${note?`<p class="note">${note}</p>`:''}${plBack('admin')}`);
  $('mB').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{nwDays=+b.dataset.d;$('mB').querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('cur',x===b))});
  const put=async(text,days,ok)=>{const n=Math.round(cupNow()),o={text,id:n,till:n+days*DAY};
    try{if(!cupDemo)await dbCommit([{update:{name:`${FDOC}/news/main`,fields:{text:fStr(text),id:fInt(o.id),till:fInt(o.till)}}}]);news=o;S.me.news=o.id;save();$('nwT').value='';if(plOpen())await newsEdit(ok)}
    catch(e){if(plOpen()&&$('nwGo')){$('nwGo').disabled=false;$('nwGo').textContent='⚠️ '+L('Не ушло. Ещё раз','Not sent. Retry')}}};
  let sure=0;$('nwGo').onclick=()=>{const t=$('nwT').value.replace(/\s+/g,' ').trim();if(!t){$('nwT').focus();return}if(!sure++){$('nwGo').textContent=L('Точно? Увидят все','Sure? Everyone will see it');return}sure=0;$('nwGo').disabled=true;put(t,nwDays,'✅ '+L('Отправлено.','Sent.'))};
  if($('nwOff'))$('nwOff').onclick=()=>{$('nwOff').disabled=true;put('',0,'✅ '+L('Убрано.','Removed.'))};
}
