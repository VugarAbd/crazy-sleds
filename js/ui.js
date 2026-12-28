'use strict';
/* ---------- окна: задания, герои, деревня, настройки, меню ---------- */
let onClose=null,bt=0;
function modal(t,html,cb){$('modal').classList.remove('must');$('mT').textContent=t;$('mB').innerHTML=html;$('modal').classList.remove('hide');onClose=cb||null}
$('mOk').onclick=()=>{$('modal').classList.add('hide');const c=onClose;onClose=null;if(c)c();renderUI()};
function say(t){const b=$('bubble');b.textContent=t||tr(LINES[S.hero][Math.random()*LINES[S.hero].length|0]);b.classList.remove('hide');clearTimeout(bt);bt=setTimeout(()=>b.classList.add('hide'),1300)}
/* окно без кнопки «ОК»: закрыть можно только одним из ответов */
function ask(title,html,options,pick){
  modal(title,html+`<div class="choice">${options.map((o,i)=>`<button data-a="${i}">${o}</button>`).join('')}</div>`);
  $('modal').classList.add('must');
  $('mB').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{$('modal').classList.add('hide');$('modal').classList.remove('must');sfx.gem();pick(+b.dataset.a)});
}
/* шутка после нескольких заездов: спрашиваем один раз, настоящих денег и усложнения нет */
const ASK_AFTER=4;
function askLike(){
  ask(L('Понравилась игра?','Do you like the game?'),L('<p>Ответь честно 🙂</p>','<p>Be honest 🙂</p>'),[L('Да','Yes'),L('Нет','No')],a=>{
    if(a===0)ask(L('Сделай донат до 5 манат 😊','Donate up to 5 manat 😊'),L('<p>Сколько не жалко?</p>','<p>How much can you spare?</p>'),['1','2','3','4','5'],()=>{S.liked=true;save();showChest(true)});
    else{S.liked=true;save();modal(L('Тебя ждёт трудная игра! 😈','A hard game awaits you! 😈'),L('<p>(шутка)</p><p>В следующий раз подумай заранее 😉</p>','<p>(joke)</p><p>Next time, think ahead 😉</p>'),menuPopups)}
  });
}
const short=n=>n<10000?String(n):(n/1000).toFixed(1).replace('.',L(',','.'))+'K';
const plural=(n,a,b,c)=>S.lang==='en'?(n===1?a:c):n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
const hush=()=>$('bubble').classList.add('hide');
const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
/* номер дня по местному времени; неделя начинается в понедельник */
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5), weekNo=()=>Math.floor((dayNo()+3)/7);
const pick3=o=>Object.keys(o).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);
/* задание, которое уже не выполнить: такого больше нет или не осталось столько глав */
const questDead=(q,T)=>!T[q.id]||(!q.got&&q.p<q.n&&QUEST_AT[q.id]&&!QUEST_AT[q.id]())||(q.id==='levels'&&!q.got&&q.p<q.n&&q.n-q.p>CHAPTERS-S.done.length);
const questNew=(id,T)=>({id,n:id==='far'?Math.max(300,Math.round(S.best*.9/10)*10):id==='speed'?Math.max(70,Math.min(90,70)):T[id][1],p:0,got:false});
function daily(){
  let changed=false;const deal=T=>pick3(Object.fromEntries(Object.entries(T).filter(([id])=>!questDead(questNew(id,T),T)))).map(id=>questNew(id,T));
  if(S.week!==weekNo()){S.week=weekNo();S.wbonus=false;S.wq=deal(WEEKLY);changed=true}
  if(S.day!==today()){S.day=today();S.bonus=false;S.quests=deal(QUESTS);changed=true}
  /* негодное меняем на другое, сделанное остаётся сделанным */
  if(!allDone())for(const[l,T]of[[S.quests,QUESTS],[S.wq,WEEKLY]])l.forEach((q,i)=>{if(!questDead(q,T))return;const id=Object.keys(T).find(id=>!l.some(x=>x.id===id)&&!questDead(questNew(id,T),T)),n=questNew(id,T);n.got=q.got;if(q.p>=q.n)n.p=n.n;l[i]=n;changed=true});
  if(changed)save();
}
function progress(r){daily();for(const q of[...S.quests,...S.wq]){const v=r[q.id]||0;q.p=Math.min(q.n,q.id==='far'||q.id==='speed'?Math.max(q.p,v):q.p+v)}}
const questPay=p=>Math.round(gift(...p)*(1+bl('light')*.2)/5)*5;
const questReady=()=>[...S.quests,...S.wq].some(q=>!q.got&&q.p>=q.n);
function quests(){
  daily();
  const row=(q,i,T,key,pay)=>{const d=T[q.id][2]||1,f=v=>d>1?(v/d).toFixed(v%d?1:0).replace('.',L(',','.')):v,w=Math.floor(q.p/q.n*100);
    return `<div class="row"><div>${tr(T[q.id][0]).replace('{n}',f(q.n))}<br><b>${f(d>1?Math.floor(q.p/100)*100:q.p)}/${f(q.n)}</b><div class="bar"><i style="width:${w}%"></i></div></div>
    <button data-${key}="${i}" ${q.got||q.p<q.n?'disabled':''}>${q.got?'✓':'🪙 '+questPay(pay)}</button></div>`};
  /* гора пройдена: заданий больше нет, можно только забрать уже сделанное */
  if(allDone()){S.quests=S.quests.filter(q=>QUESTS[q.id]);S.wq=S.wq.filter(q=>WEEKLY[q.id])}
  const left=7-(dayNo()+3)%7,all=(n,done)=>`<p class="all">${done?'✅':'🎁'} ${L('Все три','All three')}: <b>💎 ${n}</b></p>`;
  const top=$('mB').scrollTop,again=!$('modal').classList.contains('hide');
  if(allDone())modal(L('Задания','Quests'),`<p>${L('🏁 Все горы пройдены, задания позади!<br>Новые появятся вместе с новой горой.','🏁 Every mountain complete, all quests are done!<br>New ones will come with the next mountain.')}</p>`+S.quests.map((q,i)=>!q.got&&q.p>=q.n?row(q,i,QUESTS,'q',PAY.day):'').join('')+S.wq.map((q,i)=>!q.got&&q.p>=q.n?row(q,i,WEEKLY,'w',PAY.week):'').join(''));
  else modal(L('Задания','Quests'),`<h3>${L('Сегодня','Today')}</h3>`+S.quests.map((q,i)=>row(q,i,QUESTS,'q',PAY.day)).join('')+all(PAY.dayGems,S.bonus)+
    `<h3>${L('На этой неделе','This week')}</h3><small>${L('Осталось дней','Days left')}: ${left}</small>`+S.wq.map((q,i)=>row(q,i,WEEKLY,'w',PAY.week)).join('')+all(PAY.weekGems,S.wbonus)+
    `<div class="row"><div>⚡ ${L('Побей рекорд скорости на 10 км/ч','Beat your speed record by 10 km/h')}<br><b>${L('Сейчас','Now')}: ${S.speed} ${L('км/ч','km/h')}</b></div><b>🪙 ${PAY.speed}</b></div>`);
  $('mB').scrollTop=again?top:0;
  const take=(list,key,pay,flag,gems)=>$('mB').querySelectorAll(`[data-${key}]`).forEach(b=>b.onclick=()=>{const q=list[b.dataset[key]];if(!q||q.got||q.p<q.n)return;q.got=true;S.coins+=questPay(pay);sfx.coin();
    if(!S[flag]&&list.every(x=>x.got)){S[flag]=true;S.gems+=gems;sfx.gem();fanfare();say('💎 +'+gems+'!')}save();renderUI();quests()});
  take(S.quests,'q',PAY.day,'bonus',PAY.dayGems);take(S.wq,'w',PAY.week,'wbonus',PAY.weekGems);
}
/* подарок за каждый день подряд; пропустил день — серия начинается сначала. true — окно показано */
function dailyGift(){
  const d=dayNo();if(!S.runs||S.days.last>=d)return false;
  const n=S.days.last===d-1?S.days.n%7+1:1,hat=n===7&&!S.hats.includes('papaha');
  S.days={n,last:d};S.coins+=GIFTS[n-1];if(hat){S.hats.push('papaha');S.hat='papaha';S.hero='penguin';if(S.board==='tray')S.board='tube';dressUp()}save();renderUI();
  modal(L('Подарок дня ','Daily gift: day ')+n+' 🎁',`<div class="days">${GIFTS.map((c,i)=>`<div class="${i+1<n?'past':i+1===n?'now':''}"><small>${L('день','day')} ${i+1}</small><b>${i===6?'👑':i+1<n?'✓':'🪙'}</b><small>${i===6?L('папаха','papakha'):c}</small></div>`).join('')}</div>
    <h3>🪙 +${GIFTS[n-1]}</h3><p>${hat?L('Редкая <b>папаха</b> для пингвина! Купить её нельзя. Снять можно в 🎭 «герои».','A rare <b>papakha</b> hat for the penguin! It can\'t be bought. Take it off in 🎭 heroes.'):n<7?L('Заходи завтра: подарок будет больше. На 7-й день — редкая папаха.','Come back tomorrow for a bigger gift. Day 7 brings a rare papakha hat.'):L('Неделя подряд, молодец! Завтра серия начнётся заново.','A full week, well done! A new streak starts tomorrow.')}</p>`);
  fanfare();return true;
}
/* новая гора: сначала книга с историей, потом коротко, что открылось. true — окно показано */
function taleShow(){
  const m=mountOf(S.max),mi=MOUNTS.indexOf(m),elb=m.id==='elbrus',mon=m.id==='mont';if(!mi||S.tales.includes(m.id)||S.done.includes(S.max)||S.max!==m.from||(window.__test&&!window.__tale))return false;
  const gift=!S.heroes.includes('goat'),coins=newMount>0?newMount:0;newMount=0;
  const after=()=>{if(gift){S.heroes.push('goat')}S.tales.push(m.id);S.mts=MOUNTS.length;save();if(S.level!==S.max){goChapter(S.max);toMenu()}
    modal('🏔️ '+L(...m.name),`<p>${L(`Новая гора: <b>${m.peak} м</b>, ${m.n} глав. Навыки и турбо снова с нуля, герой остаётся сильным.`,`A new mountain: <b>${m.peak} m</b>, ${m.n} chapters. Skills start from zero, your hero stays strong.`)}</p><p>${mon?L('🌬️ Гребень над пропастью, 🗼 падающие башни, 🚂 поезд: на крышу можно <b>запрыгнуть с трамплина</b>! А внизу злой баран 🐏. В конце каждой главы большой подъём: прокачай 🛷','🌬️ A ridge over the abyss, 🗼 falling towers, a 🚂 train: you can <b>jump onto its roof from the ramp</b>! And an angry ram 🐏 below. A big climb ends every chapter: upgrade 🛷')+`</p><p>🐶 ${L('Бруно','Bruno')}: 🐣 ${MON_NEED}<br><small>${L('Спаси столько птенцов на Монблане, и герой твой','Rescue that many chicks on Mont Blanc to unlock him')}</small>`:elb?L('🕳️ Трещины, 🌫️ туман, 🌋 вулкан. Слишком быстро? <b>Потяни палец вниз</b>, это тормоз. <b>В конце каждой главы большой подъём</b>: прокачай 🛷','🕳️ Crevasses, 🌫️ fog, a 🌋 volcano. Too fast? <b>Pull your finger down</b> to brake. <b>A big climb near the end of every chapter</b>: upgrade 🛷')+`</p><p>🐆 ${L('Барс','The leopard')}: 🐣 ${ELB_NEED.bars} &nbsp; 🐻 ${L('Миша','Misha')}: 🐣 ${ELB_NEED.bear}<br><small>${L('Спаси столько птенцов на Эльбрусе, и герой твой','Rescue that many chicks on Elbrus to unlock them')}</small>`:L('Наверху <b>лавины</b>: увидел, жми 🚀','<b>Avalanches</b> come down near the top. When you see one, hit 🚀!')}</p>${gift?`<p>🐐 ${L('Козёл Аркадий теперь с тобой! Выбрать его можно в 🎭','Arkady the Goat is with you now! Pick him in 🎭')}</p>`:''}${coins?`<p>🏦 ${coins} ${L('🪙 ушли в копилку деревни','🪙 went to the village bank')}</p>`:''}`,()=>menuPopups());fanfare();renderUI()};
  if(window.story)story(after,m.id);else after();return true;
}
/* вышло обновление с новой горой: один раз говорим всем, кто уже играл */
function mountNews(){
  if(S.mts>=MOUNTS.length||!S.runs||(window.__test&&!window.__tale)||!$('modal').classList.contains('hide'))return false;
  const m=MOUNTS[MOUNTS.length-1],left=Array.from({length:m.from-1},(_,i)=>i+1).filter(n=>!S.done.includes(n)).length;S.mts=MOUNTS.length;save();
  modal('🎉 '+L('Новая гора!','New mountain!'),`<p><b>${L(...m.name)}, ${m.peak} ${L('м','m')}</b><br>${L('5 новых глав и новая история','5 new chapters and a new story')}</p><p style="text-align:left">🌬️ ${L('Белый гребень над пропастью','A white ridge over the abyss')}<br>🗼 ${L('Ледяные башни падают на дорогу','Ice towers fall across the road')}<br>🚂 ${L('Красный поезд: запрыгни на крышу','A red train: jump onto its roof')}<br>🏅 ${L('Самый большой трамплин и озеро, где трещит лёд','The biggest ski jump and a lake with cracking ice')}<br>🐏 ${L('Злой баран внизу','An angry ram below')}<br>🐶 ${L('Новый герой: сенбернар Бруно','A new hero: Bruno the Saint Bernard')}<br>😈 ${L('Трудный режим со своим жетоном','A hard mode with its own token')}</p>${left?`<p>🔒 ${L('Пройди гору до неё, и она откроется. Осталось глав: ','Finish the mountain before it to unlock. Chapters left: ')}<b>${left}</b></p>`:''}`,()=>menuPopups());fanfare();return true;
}
/* новые правила: один раз говорим тем, кто играл раньше */
function rulesNews(){
  if(!newRules||(window.__test&&!window.__tale))return false;const who=newRules;newRules='';
  if(who==='deep'){modal('🏔️ '+L('Эльбрус вырос!','Elbrus has grown!'),`<p style="text-align:left">📏 ${L('Теперь до самого низа: 5642 м','Now all the way down: 5642 m')}<br>🔋 ${L('У навыков 10 уровней, каждая глава открывает ещё два','Skills have 10 levels, each chapter unlocks two more')}<br>⛰️ ${L('В конце каждой главы большой подъём: слабые санки 🛷 на него не заедут','A big climb near the end of every chapter: weak sleds 🛷 cannot make it')}<br>🤸 ${L('В трудном режиме сальто дают турбо','On hard, flips earn turbos')}</p><p>${L('Эльбрус проходим заново! Другие горы, герои, птенцы и алмазы остались, монеты теперь в копилке деревни.','Elbrus starts over! Other mountains, heroes, chicks and gems stay, coins are in the village bank.')}</p>`,menuPopups);return true}
  modal(L('Игра стала труднее! 😈','The game got harder! 😈'),`<p style="text-align:left">❤️ ${L('Жизнь теперь одна','Only one life now')}<br>🚀 ${L('Турбо одно на заезд, качается за 💎','One turbo per run, upgraded with 💎')}<br>🔋 ${L('Навыки не сбрасываются до новой горы, новый уровень стоит 1 💎','Skills last for the whole mountain, each new level costs 1 💎')}<br>🎭 ${L('Герой качается за 💎 и остаётся навсегда','Heroes are upgraded with 💎 and stay forever')}</p><p>${who==='baz'?L('Шахдаг остаётся пройденным, а Базардюзю стал новым: его проходим заново!','Shahdag stays completed, but Bazarduzu is all new: climb it again!'):L('Твои главы и герои остались с тобой!','Your chapters and heroes are still with you!')}</p>`,()=>menuPopups());sfx.gem();return true;
}
/* окна в меню по очереди: сначала вопрос-шутка, потом подарок дня */
/* уведомления: только в приложении и только после «да» */
const tellOn=()=>({yes:L('Вкл','On'),no:L('Выкл','Off'),blocked:L('Закрыты в телефоне','Blocked by phone')}[AppNative.tells()]);
function tellFlip(){const q=AppNative.tells();if(q==='blocked')AppNative.tellSettings();else AppNative.setTell(q==='no')}
window.appTell=()=>{if($('oU')&&!$('modal').classList.contains('hide'))settings()};
function tellAsk(){
  if(appApi<3||S.tell||S.runs<3||st!=='menu')return false;
  S.tell=1;save();if(AppNative.tells()==='yes')return false;
  ask('🏔️ '+L('Сказать, когда откроется новая гора?','Tell you when a new mountain opens?'),`<p>${L('Придёт одно уведомление, только когда в игре появится что-то новое. Ночью не разбудим.','One notification, only when something new appears in the game. Never at night.')}</p><small>${L('Выключить можно в ⚙️.','Turn it off any time in ⚙️.')}</small>`,[L('Да, скажи!','Yes, tell me!'),L('Не надо','No')],a=>{if(a===0)AppNative.setTell(true);menuPopups()});
  return true;
}
function menuPopups(){if(st!=='menu'||window.storyHold)return;if(nickNeed()){nickAsk(menuPopups);return}if(rulesNews()||taleShow()||mountNews())return;if(meAsk()||cupGift()||newsShow()||tellAsk())return;if(!S.liked&&S.runs>=ASK_AFTER)askLike();else if(!window.__test||window.__gift)dailyGift()}
const HERO_NAMES={bruno:['Сенбернар Бруно','Bruno the Saint Bernard'],bars:['Барс Эльбрусик','Elbrusik the Leopard'],bear:['Медведь Миша','Misha the Bear'],penguin:['Пингвин','Penguin'],goat:['Козёл Аркадий','Arkady the Goat'],bip:['Бип','Beep']};
const heroName=(id=S.hero)=>L(...HERO_NAMES[id]);
/* карточка героя: уровень, опыт и четыре характеристики. Светлая часть полоски врождённая, яркая — добавил игрок */
function heroCard(){
  const h=heroX(),c=heroCost();
  return `<div class="hero"><div class="hl"><b>${heroName()}</b><span>${L('уровень','level')} ${h.lv}</span></div>
    <p class="${h.pts?'pts':''}">${h.pts?L('Бесплатных очков: ','Free points: ')+h.pts:L('Качается алмазами и остаётся навсегда','Upgrade with gems, it stays forever')}</p>
    ${STATS.map(([k,i,n,d])=>`<div class="stat"><div><b>${i} ${tr(n)} ${stat(k)}</b><div class="pips">${Array.from({length:STAT_MAX},(_,j)=>`<i class="${j<INBORN[S.hero][k]?'in':j<stat(k)?'on':''}"></i>`).join('')}</div><small>${tr(d)}</small></div><button data-p="${k}" aria-label="+ ${tr(n)}" ${canHero(k)?'':'disabled'}>${h.pts||stat(k)>=STAT_MAX?'+':'💎'+c}</button></div>`).join('')}</div>`;
}
function shop(){
  const nw=unlockElb();if(unlockBip()||nw.length)save();
  const top=$('mB').scrollTop,again=!!$('mB').querySelector('.hero')&&!$('modal').classList.contains('hide');
  modal(L('Герои и транспорт','Heroes and rides'),(S.token.length?`<p><span class="tok">🏅 ${S.token.map(id=>L(...(MOUNTS.find(m=>m.id===id)||MOUNTS[2]).name)).join(', ')}</span>${devilOn()?` <span class="tok">😈 ${L('ещё','for')} ${Math.ceil((S.devil-Date.now())/864e5)} ${L('дн.','days')}</span>`:''}</p>`:'')+heroCard()+SHOP.map(([k,id,n,d,c],i)=>{const own=S[k].includes(id),cur=S[k==='heroes'?'hero':'board']===id;
    if(id==='goat'&&own){n=L('Козёл Аркадий','Arkady the Goat');d=L('Вышел за капустой. Что-то пошло не так','Went out for cabbage. Something went wrong')}
    const skill=k==='heroes'&&(id!=='goat'||own)?`<br><small><b>${SKILL[id]()}</b></small>`:'',locked=!own&&(typeof c==='string'||S.gems<c);
    return `<div class="row"><div><b>${tr(n)}</b><br>${tr(d)}${skill}</div><button data-s="${i}" ${cur||locked?'disabled':''}>${cur?'✓':own?L('Выбрать','Select'):c==='chicks'?'🐣 '+Math.min(bipChicks(),BIP_NEED)+'/'+BIP_NEED:c==='elb'?S.elb0<0?'🔒 '+L('Эльбрус','Elbrus'):'🐣 '+Math.min(elbChicks(),ELB_NEED[id])+'/'+ELB_NEED[id]:c==='mon'?S.mon0<0?'🔒 '+L('Монблан','Mont Blanc'):'🐣 '+Math.min(monChicks(),MON_NEED)+'/'+MON_NEED:'💎 '+c}</button></div>`}).join('')+(()=>{const own=S.hats.includes('papaha');return `<div class="row"><div><b>${L('Папаха','Papakha')}</b><br>${L('Редкая шапка пингвина. Подарок за 7 дней подряд','A rare penguin hat. A gift for 7 days in a row')}</div><button id="hatB" ${own?'':'disabled'}>${own?S.hat?L('Снять','Take off'):L('Надеть','Wear'):'📅 '+S.days.n+'/7'}</button></div>`})());
  $('mB').scrollTop=again?top:0;
  $('mB').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const k=b.dataset.p;if(!canHero(k))return;heroUp(k);sfx.gem();save();renderUI();shop()});
  $('hatB').onclick=()=>{if(!S.hats.includes('papaha'))return;S.hat=S.hat?'':'papaha';sfx.gem();save();dressUp();shop()};
  $('mB').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const[k,id,,,c]=SHOP[b.dataset.s];
    if(!S[k].includes(id)){if(typeof c==='string'||S.gems<c)return;S.gems-=c;S[k].push(id);if(id==='goat'){S.hero=id;sfx.voice();say(L('МЕ-Е-Е! Где моя капуста?',"BAA-A! Where's my cabbage?"))}else sfx.gem()}
    S[k==='heroes'?'hero':'board']=id;if(id==='bip')S.board='tray';save();dressUp();renderUI();shop()});
}
/* карта глав: у каждой горы своя страница, стрелки листают. Открытую главу можно выбрать, пройденная остаётся навсегда */
const MAP_ART={mont:['#ffe3d6','#8f93c8','M0 215L30 150l14-34 8 22 12-40 9 30 14-22 34-42 30-20 28 0 26 16 30 40 26 20 30 46 29 34z','M112 84l21-26 30-16 28 0 26 16 22 32-18 6-14-12-18 16-16-14-18 14-14-14-16 12z'],shah:['#bfe2fb','#7d93b8','M0 215L60 120l26 18 40-80 24-34 26 30 34 26 30 58 26-14 54 91z','M126 58l24-34 26 30 20 16-18 10-14-12-16 20-16-14-14 12z'],
  elbrus:['#cfe3f7','#7f9fd0','M0 215L34 150l30-14 34-54 28-36 18-6 18 10 18 22 16-4 16-18 20-6 20 12 30 48 28 44 18 57z','M98 82l28-36 18-6 18 10 18 22 16-4 16-18 20-6 20 12 14 24-16 10-14-14-14 18-18-16-16 14-16-16-18 20-16-14-16 14z'],
  bazar:['#d8c8ee','#7a6aa6','M0 215L40 150l24 10 38-66 26-30 22-44 14-8 18 14 24 40 30 22 34 62 24-10 26 65z','M118 76l32-56 14-8 18 14 26 42-16 14-14-16-16 26-18-20-12 18z']};
function chapters(mi){
  if(typeof mi!=='number')mi=chapOf(S.level).mt;const P=[[150,34],[196,78],[112,112],[206,150],[128,188]],mo=MOUNTS[mi],art=MAP_ART[mo.id]||MAP_ART.shah,list=WORLDS.map((w,i)=>[w,i+1]).filter(([w])=>w.mt===mi),shut=mo.from>S.max;
  const dot=([w,n],i)=>{const done=S.done.includes(n),open=n<=S.max,cur=n===S.level,[x,y]=P[i];return `<g data-c="${n}" style="cursor:${open?'pointer':'default'}"><circle cx="${x}" cy="${y}" r="${cur?17:14}" fill="${done?'#39b54a':open?'#f0a820':'#8b99ad'}" stroke="#fff" stroke-width="${cur?5:3}"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${open?w.no:'🔒'}</text></g>`};
  const nav=(k,t)=>`<button data-m="${mi+k}" aria-label="${t}" ${MOUNTS[mi+k]?'':'disabled'}>${t}</button>`;
  modal('🗺️ '+L('Карта','Map'),`<div class="mnav">${nav(-1,'‹')}<b>${shut?'🔒 ':''}${L(...mo.name)}<small>${mo.peak} ${L('м','m')} · ${L('гора','mountain')} ${mi+1}</small></b>${nav(1,'›')}</div><svg viewBox="0 0 320 215" class="map" aria-hidden="true"><rect width="320" height="215" fill="${art[0]}"/><path d="${art[2]}" fill="${art[1]}"/><path d="${art[3]}" fill="#fff"/><path d="M0 215Q70 168 150 172T320 176V215z" fill="#8fc26a"/><path d="M0 215Q90 190 180 192T320 196V215z" fill="#eef5ff"/>
    <path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#3f6090" stroke-width="2.5" stroke-dasharray="5 6" stroke-linejoin="round"/>${list.map(dot).join('')}</svg>`+
    list.map(([w,n])=>{const done=S.done.includes(n),open=n<=S.max,cur=n===S.level;
      return `<div class="row ${open?'':'lock'}"><div><b>${w.icon} ${w.no}. ${tr(w.name)}</b> ${done?'✅':''}<br><small>${w.top0} → ${w.top0-w.len} ${L('м','m')}${w.lav?' · '+L('лавины','avalanches'):''}${w.mt>=2&&hdoneOf(w.mt).includes(w.no)?' · 😈':''}</small></div><button data-c="${n}" ${cur||!open?'disabled':''}>${!open?'🔒':cur?L('Здесь','Here'):done?L('Ещё раз','Replay'):L('Играть','Play')}</button></div>`}).join('')+
    (MOUNTS[mi+1]?'':`<div class="row lock"><div><b>⛰️ ${L(...NEXT_MOUNT)}</b><br><small>${L('Следующая гора, скоро!','Next mountain, coming soon!')}</small></div><button disabled>${L('Скоро','Soon')}</button></div>`));
  if(mi>=2&&!shut)$('mB').insertAdjacentHTML('beforeend',`<div class="row"><div><b>${S.mode==='hard'?'😈 '+L('Трудный режим','Hard mode'):'🙂 '+L('Обычный режим','Normal mode')}</b><br><small>${L('Пройдено в трудном: ','Finished on hard: ')}${S.token.includes(mo.id)&&!hdoneOf(mi).length?'🏅':hdoneOf(mi).length+'/5'}</small></div><button id="mapMode">${L('Сменить','Change')}</button></div>`);
  if($('mapMode'))$('mapMode').onclick=()=>modePick();
  $('mB').scrollTop=0;
  $('mB').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sfx.coin();chapters(+b.dataset.m)});
  $('mB').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(!goChapter(+b.dataset.c))return;sfx.gem();toMenu();$('modal').classList.add('hide')});
}
const canBuild=b=>{const l=bl(b.id);return l<3&&S.chicks>=b.need[l]&&S.coins+S.bank>=b.cost[l]};
function village(){
  modal(L('🏘️ Деревня','🏘️ Village'),`<p>${L('Спасено птенцов','Chicks rescued')}: <b>${S.chicks}</b><br><small>${L('Разбивай ледяные кубики на трассе','Smash the ice cubes on the track')}</small><br>🏦 ${L('Копилка деревни','Village bank')}: <b>${S.bank}</b> 🪙</p>`+VILLAGE.map((b,i)=>{const l=bl(b.id);
    return `<div class="row"><div><b>${b.icon} ${tr(b.name)}</b> ${'★'.repeat(l)}${'☆'.repeat(3-l)}<br>${tr(b.bonus)}${l<3&&S.chicks<b.need[l]?`<br><small>${L('нужно птенцов','chicks needed')}: ${b.need[l]}</small>`:''}</div>
    <button data-v="${i}" ${canBuild(b)?'':'disabled'}>${l<3?'🪙 '+b.cost[l]:'✓'}</button></div>`}).join(''));
  $('mB').querySelectorAll('[data-v]').forEach(q=>q.onclick=()=>{const b=VILLAGE[q.dataset.v];if(!canBuild(b))return;const c=b.cost[bl(b.id)],fromBank=Math.min(S.bank,c);S.bank-=fromBank;S.coins-=c-fromBank;S.town[b.id]=bl(b.id)+1;save();fanfare();buildTown();renderUI();village()});
}
let verTaps=0;
function settings(){
  const row=(n,label,id)=>`<div class="row"><div><b>${n}</b></div><button id="${id}">${label}</button></div>`,on=v=>v?L('Вкл','On'):L('Выкл','Off');
  modal(L('Настройки','Settings'),row('👤 '+L('Ник','Nickname')+': '+cupEsc(S.nick.v||'—'),L('Сменить','Change'),'oN')+row('🌐 Язык / Language',S.lang==='en'?'English':'Русский','oL')+row(L('Звуки','Sounds'),on(!S.mute),'oS')+row(L('Музыка','Music'),on(S.music),'oM')+`<div class="row"><div><b>${L('Призрак рекорда','Record ghost')}</b><br><small>${L('Это ты сам: твой лучший прошлый заезд на этом уровне. Можно выключить.',"It's you: your best past run on this level. You can turn it off.")}</small></div><button id="oG">${on(S.showGhost)}</button></div>`+
    row(L('Качество','Quality'),{auto:L('Авто','Auto'),high:L('Высокое','High'),low:L('Эконом','Low')}[S.quality],'oQ')+row(L('Счётчик FPS','FPS counter'),on(S.fps),'oF')+(window.story?MOUNTS.map((m,i)=>m.from<=S.max?row('📖 '+L('История','Story')+': '+L(...m.name),L('Смотреть','Watch'),'oH'+(i||'')):'').join(''):''));
  if(window.story)MOUNTS.forEach((m,i)=>{const b=$('oH'+(i||''));if(b)b.onclick=()=>{$('modal').classList.add('hide');story(null,m.id)}});
  $('mB').insertAdjacentHTML('beforeend',(S.boss?row('🛠 '+L('Админ','Admin'),L('Открыть','Open'),'oA'):'')+(cupLive?row('📊 '+L('Статистика','Statistics'),on(S.me.ok),'oT'):'')+(appApi>2?row('🔔 '+L('Уведомления о новых горах','News about new mountains'),tellOn(),'oU'):'')+row('🔒 '+L('Конфиденциальность и правила','Privacy and rules'),L('Читать','Read'),'oP')+`<p id="ver">${L('Безумные Сани','Crazy Sleds')} · v${VNAME}${VTEST?' · '+L('проба','test')+' '+VTEST:''}<br>© 2026 VugiSoft</p>`);
  $('oP').onclick=legal;$('oN').onclick=()=>nickAsk(settings,settings);if($('oT'))$('oT').onclick=()=>{S.me.ok=!S.me.ok;save();if(S.me.ok)meSend().catch(()=>{});settings()};
  if($('oU'))$('oU').onclick=tellFlip;
  /* семь касаний по версии открывают админку */
  if(S.boss)$('oA').onclick=admin;$('ver').onclick=()=>{if(++verTaps>=7){verTaps=0;if(S.boss)admin();else admCode()}};
  const set=f=>()=>{f();save();audioStart();renderUI();settings()};
  $('oL').onclick=()=>{S.lang=S.lang==='en'?'ru':'en';save();applyLang();sfx.gem();settings()};
  $('oS').onclick=set(()=>S.mute=!S.mute);$('oM').onclick=set(()=>S.music=!S.music);$('oF').onclick=set(()=>S.fps=!S.fps);$('oG').onclick=set(()=>S.showGhost=!S.showGhost);
  $('oQ').onclick=set(()=>{S.quality={auto:'high',high:'low',low:'auto'}[S.quality];quality()});
}
/* надписи из index.html и надписи, нарисованные в 3D */
function applyLang(){if(appApi>2)AppNative.lang(S.lang);
  document.documentElement.lang=S.lang;
  document.querySelectorAll('[data-en]').forEach(e=>{if(!e.dataset.ru)e.dataset.ru=e.textContent;e.textContent=e.dataset[S.lang]});
  banners.forEach(b=>scene.remove(b));banners.length=0;toMenu();
}
function renderUI(){
  daily();
  $('coins').textContent=short(S.coins);$('gems').textContent=S.gems;$('lvl').textContent=theme().no;$('fps').classList.toggle('hide',!S.fps);
  $('goal').innerHTML=`${mountName()} · ${tr(theme().name)}<br>⛰ ${theme().top0} → ${theme().top0-theme().len} ${L('м','m')}`;$('heroBtn').classList.toggle('ready',heroX().pts>0);$('heroLv').textContent=L('ур. ','lv. ')+heroX().lv;
  /* в пройденной главе навыки закреплены: покупать нельзя, чтобы не тратить монеты новой главы */
  const free=isReplay();$('free').classList.toggle('hide',!free);$('free').innerHTML=free&&allDone()?L('🏁 Все горы пройдены! Свободный заезд','🏁 Every mountain complete! Free ride')+(S.level===S.max?'<br>'+L('Здесь идут очки в турнир 🏆','Tournament points count here 🏆'):''):free?L('Свободный заезд: просто катайся!<br>Монеты и алмазы: ','Free ride: just have fun!<br>Coins and gems: ')+chapLabel(S.max,S.level):'';
  $('cards').innerHTML=UPS.map(([k,i,n])=>{const max=S.up[k]>=maxUp(k),n7=k==='rocket',deep=!n7&&deepOn(),lock=deep&&max&&S.up[k]<10,size=n7?MAX_NITRO:CELLS,cells=max?size:n7?S.up[k]:S.part[k],gem=gemCost(k);
    return `<button class="card c-${k} ${free?'fix':max?'max':!canUp(k)?'no':gem?'gem':''}" data-u="${k}"><u>${n7?S.up[k]+'/'+MAX_NITRO:deep?S.up[k]+'/'+maxUp(k):L('ур.','lv.')+' '+(S.up[k]+1)}</u><b>${i}</b>${tr(n)}<span class="bat">${Array.from({length:size},(_,j)=>`<i class="${j<cells?'on':''}"></i>`).join('')}</span><em>${free?'✓':lock?'🔒 '+L('гл. ','ch. ')+(theme().no+1):max?L('МАКС','MAX'):gem?'💎 '+gem:'🪙 '+short(cost(k))}</em></button>`}).join('');
  $('cards').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u;if(isReplay()||S.up[k]>=maxUp(k))return;if(!canUp(k)){if(gemCost(k))say(L('Нужен 1 💎: на трассе или в заданиях','You need 1 💎: on the track or in quests'));return}const full=charge5(k);save();
    if(full){dressUp();styleSling();fanfare();say('🔋 '+tr(UPS.find(q=>q[0]===k)[2])+': '+L('уровень','level')+' '+(S.up[k]+(k==='rocket'||deepOn()?0:1))+'! ✨')}else tone(500+S.part[k]*130,.14,'square',.05,900+S.part[k]*130);renderUI()});
  cupRibbon();modeUI();
  $('townN').textContent='🐣 '+S.chicks;$('townBtn').classList.toggle('ready',VILLAGE.some(canBuild));
  $('questBtn').classList.toggle('ready',questReady());$('gemN').innerHTML=isReplay()?'✅ '+L('всё собрано','all collected'):'💎 '+(hardOn()?[1]:[0,1]).filter(i=>!gemTaken(i)).length+(hardOn()?'/1 ':'/2 ')+' &nbsp;🐣 '+kidsLeft()+'/'+KIDS;tickChest();
}
function tickChest(){const left=chestLeft();$('chestT').textContent=left>0?fmt(left):L('открыть!','open!');$('chestBtn').classList.toggle('ready',left<=0)}
setInterval(tickChest,1000);
