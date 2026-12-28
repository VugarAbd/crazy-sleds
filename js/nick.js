'use strict';
/* ---------- НИК. Каждый выбирает его один раз при первом входе (или жмёт 🎲). Двух одинаковых не бывает:
   ник занимает строку names/{ключ} в базе. Нет интернета — пускаем играть и проверяем при следующем запуске.
   S.nick: v — ник, k и uid — какая строка занята и кем, ok — занята, why — почему просим другой, off — игрок удалил свои данные */
if(!S.nick)S.nick={v:S.cup.nick||'',k:'',uid:'',ok:false,why:'',off:false};
/* одинаковые на вид ники считаются одним: большие и малые буквы, ё и е, русская «о» и латинская «o», пробелы и точки */
const NICK_LIKE={a:'а',b:'в',c:'с',e:'е',h:'н',k:'к',m:'м',o:'о',p:'р',t:'т',x:'х',y:'у','0':'о','ё':'е','й':'и'};
const nickKey=v=>cupClean(v).toLowerCase().normalize('NFD').replace(/[\p{M} _.-]/gu,'').replace(/./gu,c=>NICK_LIKE[c]||c);
const NICK_RU=[['Снежный','Быстрый','Дикий','Смелый','Лихой','Хитрый','Белый','Шустрый','Ледяной','Горный','Бешеный'],['Лис','Барс','Волк','Кот','Як','Орёл','Йети','Тур','Заяц','Ёж','Гусь','Жук']],
  NICK_EN=[['Snowy','Wild','Fast','Brave','Icy','Crazy','Sly','Lucky','Frosty'],['Fox','Yak','Wolf','Cat','Yeti','Goat','Owl','Bear','Hare']];
function nickMake(num){
  const[a,b]=S.lang==='en'?NICK_EN:NICK_RU,one=l=>l[Math.random()*l.length|0];
  for(let i=0;i<60;i++){const v=one(a)+' '+one(b)+(num?' '+(2+Math.random()*98|0):'');if(v.length<=12)return v}
  return one(b)+' '+(100+Math.random()*900|0);
}
/* free, mine, taken или ? (нет сети, старые правила базы) */
async function nickState(k){
  if(cupDemo)return CUP_SAMPLE.some(r=>nickKey(r.name)===k)?'taken':'free';
  if(!cupLive)return'?';
  try{const d=fRow(await cupCall(`${FS}${FDOC}/names/${encodeURIComponent(k)}`));return d.uid&&d.uid===cupMe().uid?'mine':'taken'}catch(e){return e.code===404?'free':'?'}
}
/* занять ник; старый освобождаем */
async function nickTake(v){
  const k=nickKey(v);let s=await nickState(k);if(cupDemo)return s;
  if(s==='free')try{
    await cupLogin();
    await dbCommit([{update:{name:`${FDOC}/names/${k}`,fields:{uid:fStr(cupMe().uid),nick:fStr(v)}},updateTransforms:[NOW_T('t')],currentDocument:{exists:false}}]);s='mine';
  }catch(e){s=await nickState(k);if(s==='free')s='?'} /* кто-то успел раньше */
  if(s==='mine'){const q=S.nick,old=q.uid===cupMe().uid?q.k:'';Object.assign(q,{k,uid:cupMe().uid});if(old&&old!==k)dbCommit([{delete:`${FDOC}/names/${old}`}]).catch(()=>{})}
  return s;
}
let nickNote=false;
function nickSet(v,ok){
  const q=S.nick,c=S.cup;Object.assign(q,{v,ok,why:'',off:false});
  if(S.me.ok===null&&nickNote)S.me.ok=true;nickNote=false; /* строчку про счёт игрок только что видел */
  if(c.nick||c.re){if(c.nick!==v)c.dirty=true;c.nick=v;c.re=false}
  save();if(window.duoRename)duoRename();if(cupLive){if(c.nick)cupSync();meSend().catch(()=>{})}
}
const nickNeed=()=>(!S.nick.v||!!S.nick.why)&&(!window.__test||!!window.__nick);
/* окно выбора. back — куда вернуться по «Отмене»; без него отменить нельзя */
function nickAsk(done,back){
  const must=!back;nickNote=S.me.ok===null&&(cupLive||cupDemo);
  const q=S.nick,why={taken:L('Такой ник уже есть у другого игрока. Выбери новый.','Another player already has this nickname. Pick a new one.'),mod:L('Автор игры убрал твой ник. Выбери другой.','The author removed your nickname. Pick another one.')}[q.why]||'';
  modal('👤 '+(must&&!why?L('Как тебя зовут на горе?','What is your sled name?'):L('Твой ник','Your nickname')),`<div class="cup nick">${why?`<p class="demo">${why}</p>`:''}
    <div class="join"><input id="nkI" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="${L('Придумай ник','Make up a nickname')}" value="${why?'':cupEsc(q.v)}"><button id="nkR" aria-label="${L('Придумать за меня','Random nickname')}">🎲</button></div>
    <p id="nkS">${L('От 2 до 12 букв. Или нажми 🎲','2 to 12 letters. Or tap 🎲')}</p><button id="nkGo">${must?L('Поехали!',"Let's go!"):L('Сохранить','Save')}</button>${must?'':`<button id="nkB">${L('Отмена','Cancel')}</button>`}
    <small>${L('Ник увидят другие игроки. Настоящее имя и фамилию не пиши.','Other players will see it. Do not use your real full name.')} <u id="nkL">${L('Правила и данные','Rules and data')}</u></small>${nickNote?`<small id="nkN">📊 ${ME_NOTE()}</small>`:''}</div>`);
  $('modal').classList.add('must');if(back)$('nkB').onclick=()=>{$('modal').classList.add('hide');$('modal').classList.remove('must');back()};
  const inp=$('nkI'),out=$('nkS'),go=$('nkGo');let seq=0,t=0;
  const tell=(s,c)=>{out.textContent=s;out.className=c||''};
  const bad=v=>v.length<2||nickKey(v).length<2?L('Слишком коротко: нужно хотя бы 2 буквы','Too short: at least 2 letters'):S.nick.why==='mod'&&q.v0&&nickKey(v)===nickKey(q.v0)?L('Этот ник нельзя, придумай другой','This one is not allowed, pick another'):'';
  const taken=()=>tell('❌ '+L('Занят. Попробуй другой или нажми 🎲','Taken. Try another or tap 🎲'),'no');
  const look=async()=>{const v=cupClean(inp.value),my=++seq;if(!v){tell(L('От 2 до 12 букв. Или нажми 🎲','2 to 12 letters. Or tap 🎲'));return}
    const b=bad(v);if(b){tell(b,'no');return}tell('…');const s=await nickState(nickKey(v));if(my!==seq||!inp.isConnected)return;
    s==='taken'?taken():s==='?'?tell(L('Нет связи: проверю позже','Offline: will check later')):tell('✅ '+L('Свободен','Available'),'yes')};
  inp.oninput=()=>{seq++;clearTimeout(t);t=setTimeout(look,450)};
  inp.onkeydown=e=>{if(e.key==='Enter')go.click()};
  $('nkR').onclick=async()=>{sfx.coin();const my=++seq;clearTimeout(t);
    for(let i=0;i<6;i++){const v=nickMake(i>2);inp.value=v;tell('…');const s=await nickState(nickKey(v));if(my!==seq||!inp.isConnected)return;if(s!=='taken'){s==='?'?tell(L('Нет связи: проверю позже','Offline: will check later')):tell('✅ '+L('Свободен','Available'),'yes');return}}taken()};
  go.onclick=async()=>{const v=cupClean(inp.value),b=bad(v);clearTimeout(t);if(b){tell(b,'no');inp.focus();return}
    seq++;go.disabled=true;go.textContent='…';const s=await nickTake(v).catch(()=>'?');if(!go.isConnected)return;
    if(s==='taken'){go.disabled=false;go.textContent=must?L('Поехали!',"Let's go!"):L('Сохранить','Save');taken();return}
    nickSet(v,s!=='?');sfx.gem();$('modal').classList.add('hide');$('modal').classList.remove('must');onClose=null;renderUI();if(done)done()};
  $('nkL').onclick=()=>{legal();onClose=()=>nickAsk(done,back)};
}
/* при запуске с интернетом: занять ник, выбранный без сети или в старой версии игры */
async function nickBoot(){
  const q=S.nick;if(!cupLive||!q.v||q.why||q.off)return;
  if(q.ok&&q.uid===cupMe().uid)return;
  const s=await nickTake(q.v);if(s==='mine'){q.ok=true;save()}else if(s==='taken'){q.ok=false;q.why='taken';save()}
}
