'use strict';
/* ---------- СТАТИСТИКА, РЕШЕНИЯ ХОЗЯИНА, ОБЪЯВЛЕНИЯ. Ходит в ту же базу, что и турнир (cup.js).
   Статистика включена сразу, но только после того, как игрок увидел строчку про неё; выключается в настройках. Что именно уходит, описано в legal.js: меняешь здесь, меняй и там.
   S.me: ok — считаем или нет (null: игрок ещё не видел строчку), sec — секунды в игре, n — заезды, uid — чья строка уже есть в базе, news — какое объявление видел */
const meNew=()=>({ok:null,sec:0,n:0,uid:'',news:0});
if(!S.me)S.me=meNew();
const CUP_FIRST=2972; /* первая неделя турнира: с неё стираем строки при удалении данных */
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const mePlat=()=>window.AppNative?'apk':isIOS?'iphone':'web';
let meTouch=Date.now(),meSent=0,meBusy=false,news=null;
const fStr=v=>({stringValue:String(v)}),fInt=v=>({integerValue:String(Math.round(v))}),fBool=v=>({booleanValue:!!v});
const NOW_T=k=>({fieldPath:k,setToServerValue:'REQUEST_TIME'});
/* строка базы → обычный объект */
const fRow=d=>{const o={id:d.name.split('/').pop()};for(const k in d.fields||{}){const v=d.fields[k];o[k]=v.integerValue!==undefined?+v.integerValue:v.timestampValue?Date.parse(v.timestampValue):v.stringValue!==undefined?v.stringValue:v.booleanValue}for(const k of['sec','n','ch','m','c','s','z','till'])if(k in o)o[k]=+o[k]||0;return o};
/* нет такой строки или нельзя смотреть (старые правила базы) → null; нет сети → ошибка */
async function dbGet(path){try{return fRow(await cupCall(FS+FDOC+'/'+path))}catch(e){if(e.code===404||e.code===403)return null;throw e}}
const dbCommit=writes=>cupCall(`${FS}${FDOC}:commit`,{writes});

/* время в игре: экран открыт и к нему касались за последние 2 минуты */
function meTick(sec){if(S.me.ok&&!document.hidden&&Date.now()-meTouch<12e4)S.me.sec+=sec}
if(!window.__test){addEventListener('pointerdown',()=>meTouch=Date.now(),{capture:true,passive:true});setInterval(()=>meTick(5),5000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.me.ok)meKeep()})}
/* при сворачивании пишем только минуты: остальное сохранение могла обновить другая вкладка */
function meKeep(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.rules===S.rules){o.me=S.me;localStorage.setItem(KEY,JSON.stringify(o))}}catch(e){}}
function meRun(){if(!S.me.ok)return;S.me.n++;if(Date.now()-meSent>12e4)meSend().catch(()=>{})}
async function meSend(){
  const q=S.me;if(!cupLive||!q.ok||meBusy)return;meBusy=true;
  try{
    await cupLogin();const uid=cupMe().uid;let first=false;
    if(q.uid!==uid){const d=await dbGet('users/'+uid);if(d){q.sec=Math.max(q.sec,d.sec);q.n=Math.max(q.n,d.n);q.uid=uid}else first=true}
    if(!S.me.ok||S.me!==q)return;
    const fields={name:fStr(S.nick.v),sec:fInt(q.sec),n:fInt(q.n),ch:fInt(S.max),v:fStr(VNAME.slice(0,6)),p:fStr(mePlat())};
    await dbCommit([{update:{name:`${FDOC}/users/${uid}`,fields},updateMask:{fieldPaths:Object.keys(fields)},updateTransforms:first?[NOW_T('f'),NOW_T('t')]:[NOW_T('t')],currentDocument:{exists:!first}}]);
    q.uid=uid;meSent=Date.now();save();
  }catch(e){if(e.code===404)q.uid='';throw e}finally{meBusy=false}
}
/* новый игрок читает про счёт прямо в окне ника (nick.js). Кто играл раньше и ещё не отвечал, один раз видит это окно; до него ничего не уходит.
   Кто когда-то ответил «Не надо», у того счёт так и остаётся выключен */
const ME_NOTE=()=>L('Игра считает заезды и минуты, их видит только автор. Выключить можно в ⚙️.','The game counts rides and minutes, only the author sees them. You can turn it off in ⚙️.');
function meAsk(){
  if(!cupLive||S.me.ok!==null||st!=='menu'||!S.runs)return false;
  ask('📊 '+L('Теперь есть статистика','Statistics are here'),`<p>${ME_NOTE()}</p><p><small>${L('Ещё уходят ник, глава, версия игры и вид телефона. Имя, номер и почту игра не спрашивает.','Your nickname, chapter, game version and kind of phone are sent too. The game never asks for your name, number or email.')}</small></p>`,
    [L('Понятно','Got it'),L('Выключить','Turn off')],a=>{S.me.ok=a===0;save();if(S.me.ok)meSend().catch(()=>{});menuPopups()});
  return true;
}
/* решения хозяина про этого игрока: бан, снятый ник, обнулённые очки */
async function modCheck(){
  const m=await dbGet('mods/'+cupMe().uid),q=S.cup;
  q.ban=!!(m&&m.ban);
  if(m&&m.z&&m.z!==q.z){q.z=m.z;q.base=q.sent=null;q.pend={m:0,c:0,n:0}}
  if(m&&m.nick&&(m.nick===q.nick||m.nick===S.nick.v)){if(q.nick)q.re=true;q.nick='';Object.assign(S.nick,{v0:m.nick,v:'',ok:false,why:'mod'})}
  save();
}
/* объявление показываем один раз и только пока не вышел срок */
async function newsCheck(){news=await dbGet('news/main')}
function newsShow(){
  if(!news||!news.text||news.id===S.me.news||!(news.till>cupNow())||st!=='menu'||!$('modal').classList.contains('hide'))return false;
  S.me.news=news.id;save();modal('📢 '+L('Новости игры','Game news'),`<p class="nws">${cupEsc(news.text)}</p>`,()=>menuPopups());sfx.gem();return true;
}

/* ---------- окно «Конфиденциальность» ---------- */
let delAsk=0;
function legal(){
  const mine=cupLive&&(cupMe().uid||S.cup.nick)&&!S.nick.off;
  modal('🔒 '+L('Конфиденциальность','Privacy'),`<div class="lg">${LEGAL[S.lang==='en'?'en':'ru']}${cupLive?`<button id="lgDel" ${mine?'':'disabled'}>${L('Удалить мои данные','Delete my data')}</button><small id="lgS">${mine?L('Прогресс в телефоне останется, ник освободится.','Progress on your phone stays, the nickname becomes free.'):L('В базе нет твоих данных.','There is no data about you in the database.')}</small>`:''}</div>`);
  $('mB').scrollTop=0;delAsk=0;
  if($('lgDel'))$('lgDel').onclick=async()=>{const b=$('lgDel');if(!delAsk++){b.textContent=L('Точно? Очки турнира пропадут','Sure? Tournament points will be lost');return}
    b.disabled=true;b.textContent='…';const ok=await meForget().then(()=>1,()=>0);if(!b.isConnected)return;
    if(ok){b.textContent='✅ '+L('Удалено','Deleted');$('lgS').textContent=L('В базе больше нет твоих данных. Статистика и турнир выключены.','Your data is gone from the database. Statistics and tournament are off.')}
    else{b.disabled=false;delAsk=0;b.textContent=L('Удалить мои данные','Delete my data');$('lgS').textContent=L('Нет связи. Данные ещё в базе, попробуй позже.','No connection. The data is still there, try again later.')}};
}
async function meForget(){
  if(cupBusy)await cupBusy;const on=S.me.ok;S.me.ok=false;
  try{
    if(cupMe().rt){
      await cupLogin();const uid=cupMe().uid,del=[`users/${uid}`];for(let w=cupWeek();w>=CUP_FIRST&&del.length<400;w--)del.push(`weeks/${w}/players/${uid}`);
      if(S.nick.k)await dbCommit([{delete:`${FDOC}/names/${S.nick.k}`}]).catch(e=>{if(e.code!==403)throw e});
      await dbCommit(del.map(p=>({delete:`${FDOC}/${p}`})));
      /* сам безымянный вход тоже стираем; у хозяина оставляем, иначе он потеряет доступ к списку игроков */
      if(!S.boss){await cupCall((cupDb.id||'https://identitytoolkit.googleapis.com')+'/v1/accounts:delete?key='+cupDb.key,{idToken:cupTok.id}).catch(()=>{});localStorage.removeItem(NETKEY);cupTok=null}
    }
  }catch(e){S.me.ok=on;throw e}
  const seen=S.me.news,win=S.cup.win;S.cup=cupNew();S.cup.win=win;Object.assign(S.nick,{k:'',uid:'',ok:false,off:true});S.me=Object.assign(meNew(),{ok:false,news:seen});cupList=null;save();
}
