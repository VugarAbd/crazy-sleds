'use strict';
/* ---------- АДМИНКА: менять и сбрасывать прогресс на этом телефоне.
   Открыть: настройки ⚙️, семь раз коснуться строки с версией и ввести код (в игре лежит только его отпечаток ADM_HASH). Убрать из игры: удали js/admin.js из index.html и кнопку в settings() ---------- */
const UNDO=KEY+'-undo';
let admAsk='';
const ADM_HASH='427291b091872d743d7c8ac70183883d940ce8506c986d5ac707dc1cced4053e';
function admCode(){
  modal('🔒 '+L('Код','Code'),`<div class="adm"><input id="admC" autocomplete="off" autocapitalize="none" style="width:100%"><button class="wide" id="admGo">${L('Открыть','Open')}</button></div>`);
  $('admGo').onclick=async()=>{let ok=false;try{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode($('admC').value.trim().toLowerCase()),'PBKDF2',false,['deriveBits']);
    ok=[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('crazy-sleds'),iterations:200000},k,256))].map(b=>b.toString(16).padStart(2,'0')).join('')===ADM_HASH}catch(e){}
    if(ok){S.boss=true;save();sfx.gem();admin()}else{$('admC').value='';$('admC').placeholder=L('Не тот код','Wrong code')}};
}
/* перед каждым крупным изменением запоминаем, как было */
function admKeep(){try{localStorage.setItem(UNDO,JSON.stringify(S))}catch(e){}}
function admLoad(o){for(const k in S)delete S[k];Object.assign(S,fresh(),o);save()}
/* навыки, с какими обычно приходят в эту главу */
const admKit=n=>{const q=chapOf(n).no-1,v=deepAt(n)?q*2:Math.min(4,q);return{sled:v,sling:v,income:v,rocket:Math.min(7,q)}};
/* сделать главу n текущей: все до неё пройдены, все после неё закрыты */
function admChapter(n){
  S.ch[S.level]={best:S.best,got:S.got,took:S.took,ghost:S.ghost};S.kit=null;
  for(const k in S.ch)if(+k>n)delete S.ch[k];
  const mine=S.ch[n];delete S.ch[n];S.max=S.level=n;S.done=Array.from({length:n-1},(_,i)=>i+1);Object.assign(S,blank(),{up:admKit(n)},mine||{});if(chapOf(n).mt<2)S.elb0=-1;else if(S.elb0<0)S.elb0=S.chicks;if(chapOf(n).mt<3)S.mon0=-1;else if(S.mon0<0)S.mon0=S.chicks;
  S.tales=S.tales.filter(id=>MOUNTS.some(m=>m.id===id&&m.from<n)); /* книгу этой горы покажем снова */
}
function admin(){
  const again=!!$('mB').querySelector('.adm:not(.pl)')&&!$('modal').classList.contains('hide'),top=again?$('mB').scrollTop:0;if(!again)admAsk='';
  let undo=null;try{undo=localStorage.getItem(UNDO)}catch(e){}
  const h=heroX(),step=(id,name,v)=>`<div class="line"><span>${name}</span><button data-m="${id}" aria-label="− ${name}">−</button><b>${v}</b><button data-a="${id}" aria-label="+ ${name}">+</button></div>`,
    num=(id,name)=>`<div class="line"><span>${name}</span><input id="adm-${id}" data-n="${id}" type="number" inputmode="numeric" min="0" value="${S[id]}"></div>`,
    wide=(id,name,bad)=>`<button class="wide ${bad?'bad':''}" data-w="${id}">${admAsk===id?L('Точно? Нажми ещё раз','Sure? Tap again'):name}</button>`;
  modal('🛠 '+L('Админ','Admin'),`<div class="adm">
    <div class="big"><button id="admPl">👥 ${L('Игроки','Players')}</button><button id="admNw">📢 ${L('Объявление','Message')}</button><button id="admHl">🏛 ${L('Зал царей','Kings')}</button></div>
    <h3>${L('Мой прогресс на этом телефоне','My progress on this phone')}</h3>
    <h3>${L('Текущая глава','Current chapter')}</h3><small>${L('Все до неё станут пройденными, все после закроются','All before it become passed, all after it close')}</small>
    ${MOUNTS.map((m,mi)=>`<small>${L(...m.name)}</small><div class="chips">${WORLDS.map((w,i)=>w.mt===mi?`<button data-g="${i+1}" class="${i+1===S.max?'cur':''}">${w.no}</button>`:'').join('')}</div>`).join('')}
    <h3>${L('Навыки: ','Skills: ')+chapLabel(S.level)}</h3>${UPS.map(([k,i,n])=>step('up-'+k,i+' '+tr(n),S.up[k]+1)).join('')}
    ${wide('chap',L('Сбросить: ','Reset: ')+chapLabel(S.level))}
    <h3>${L('Кошелёк','Wallet')}</h3>${num('coins','🪙 '+L('Монеты','Coins'))}${num('gems','💎 '+L('Алмазы','Gems'))}${num('chicks','🐣 '+L('Птенцы','Chicks'))}${num('bank','🏦 '+L('Копилка деревни','Village bank'))}
    <h3>${L('Герой: ','Hero: ')+heroName()}</h3>${step('lv',L('Уровень','Level'),h.lv)}${step('pts',L('Свободные очки','Free points'),h.pts)}${wide('hero',L('Сбросить героя','Reset hero'))}
    <h3>${L('Ящик и задания','Chest and quests')}</h3>${wide('chest',L('Открыть ящик сейчас','Make the chest ready'))}${wide('quest',L('Новые задания','New quests'))}
    <h3>${L('Весь прогресс','All progress')}</h3>${wide('all',L('Сбросить всё, как новый игрок','Reset everything, like a new player'),1)}
    <button class="wide" data-w="undo" ${undo?'':'disabled'}>↩️ ${L('Вернуть, как было до сброса','Undo the last reset')}</button>${wide('hide',L('Спрятать админку','Hide admin'))}</div>`,()=>taleShow()); /* перешёл на новую гору — сразу книга */
  $('mB').scrollTop=top;$('admPl').onclick=()=>{sfx.gem();plGate(players)};$('admNw').onclick=()=>{sfx.gem();plGate(newsEdit)};$('admHl').onclick=()=>{sfx.gem();plGate(hallAdmin)};
  const done=()=>{save();toMenu();admin()},all=(q,f)=>$('mB').querySelectorAll(q).forEach(b=>b.onclick=()=>{sfx.coin();f(b)});
  const shift=(id,d)=>{const h=heroX();
    if(id==='pts')h.pts=Math.max(0,h.pts+d);
    else if(id==='lv'){const n=Math.max(1,h.lv+d);if(n>h.lv)h.pts++;else if(n<h.lv)h.pts=Math.max(0,h.pts-1);h.lv=n;h.xp=0}
    else{const k=id.slice(3);S.up[k]=clamp(S.up[k]+d,0,maxUp(k));S.part[k]=0}
    admAsk='';done()};
  all('[data-g]',b=>{admKeep();admAsk='';admChapter(+b.dataset.g);done()});
  all('[data-a]',b=>shift(b.dataset.a,1));all('[data-m]',b=>shift(b.dataset.m,-1));
  $('mB').querySelectorAll('[data-n]').forEach(e=>e.onchange=()=>{const v=Math.floor(+e.value);S[e.dataset.n]=Number.isFinite(v)?clamp(v,0,9999999):S[e.dataset.n];e.value=S[e.dataset.n];save();renderUI()});
  const sure=(id,f)=>{if(admAsk!==id){admAsk=id;admin();return}admAsk='';admKeep();f();done()};
  all('[data-w]',b=>{const w=b.dataset.w;
    if(w==='chap')sure(w,()=>Object.assign(S,blank()));
    else if(w==='hero')sure(w,()=>{delete S.hx[S.hero]});
    else if(w==='all')sure(w,()=>admLoad({rules:6,lang:S.lang,mute:S.mute,music:S.music,quality:S.quality,fps:S.fps,boss:true,story:S.story,cup:S.cup,me:S.me,nick:S.nick}));
    else if(w==='undo'){const now=JSON.stringify(S);const cp=S.cup,me=S.me,nk=S.nick;admLoad(JSON.parse(undo));S.cup=cp;S.me=me;S.nick=nk;try{localStorage.setItem(UNDO,now)}catch(e){}S.boss=true;admAsk='';done()}
    else if(w==='chest'){S.chest=0;admAsk='';done()}
    else if(w==='quest'){S.day='';S.week=-1;admAsk='';done()}
    else if(w==='hide'){S.boss=false;save();settings()}});
}
