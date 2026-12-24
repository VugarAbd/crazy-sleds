'use strict';
/* Всё, что расширяется без переписывания игры: миры, прокачка, деревня, задания, магазин и баланс. */
const VER='24'; /* номер выпуска для автообновления: только целое и каждый раз больше */
const VNAME='23.1'; /* что видит игрок. Маленькие правки: 23.2, 23.3; большое: 24 */
const KEY='penguin-fly-v1', CHEST_MS=10*60*1000;
const M=2; // мировых единиц в одном метре

/* язык: L(рус, англ) для надписей в коде, tr(рус) для списков ниже. Новый язык = ещё один словарь */
const L=(ru,en)=>S.lang==='en'?en:ru;
const EN={"Монет за задания больше на 20%": "Quests pay 20% more coins", "Проскочи впритирку {n} раз": "Pass {n} obstacles up close", "Проедь {n} км": "Travel {n} km", "Собери {n} монет": "Collect {n} coins","Вершина":"The Summit","Закатное ущелье":"Sunset Gorge","Ночной перевал":"Night Pass","Лес и канатка":"Forest & Ski Lift","Аул и A-frame":"Village & A-frame","Сила":"Strength","Ловкость":"Agility","Выносливость":"Stamina","Удача":"Luck","После удара теряешь меньше скорости":"You lose less speed after a hit","Лучше рулишь на льду, в прыжке и при ветре":"Better steering on ice, in the air and in wind","Дольше защита после удара, на 10 — четвёртая жизнь":"Longer safety after a hit, a fourth life at 10","Больше монет за заезд":"More coins per run","Дойди до финиша {n} раза":"Reach the finish {n} times","Иглу": "Igloo","Чайхана": "Tea House","Мастерская": "Workshop","Каток": "Ice Rink","Маяк": "Lighthouse","+10% монет за уровень": "+10% coins per building level","Ящик открывается на 1 минуту раньше": "Chest opens 1 minute sooner","Турбо дольше на 0,4 с": "Turbo lasts 0.4 s longer","Скольжение легче на 3%": "Glide is 3% easier","Алмазов на трассе больше на 30%": "30% more gems on the track","Рогатка": "Slingshot","Скольжение": "Glide","Доход": "Income","Турбо": "Turbo","Пролети всего {n} м": "Travel {n} m in total","Собери {n} монет на трассе": "Collect {n} coins on the track","Сделай {n} сальто": "Do {n} flips","Сделай {n} прыжков": "Do {n} jumps","Сделай {n} запусков": "Launch {n} times","Улети за один раз на {n} м": "Go {n} m in one run","Разгонись до {n} км/ч": "Reach {n} km/h","Найди {n} алмаза на трассе": "Find {n} gems on the track","Спаси {n} птенцов": "Rescue {n} chicks","Перепрыгни или объедь {n} отары": "Jump or dodge {n} flocks","Пингвин": "Penguin","Летать не умеет, но очень старается": "Can't fly, but tries very hard","Секретный пассажир": "Secret passenger","Тюбинг": "Snow Tube","Классика": "A classic","Доска": "Board","Для пафоса": "For style","Ванна": "Bathtub","С уточкой": "Duck included","Бип": "Beep","Квадратный робот с экраном вместо лица": "A square robot with a screen for a face","Поднос": "Tray","Из чайханы, со стаканом чая": "From the tea house, with a glass of tea","Ой!": "Ouch!","Мой клюв!": "My beak!","Я нелетающая птица!": "I'm a flightless bird!","Кто тут это поставил?!": "Who put that here?!","МЕ-Е-Е-Е!": "BAA-A-A-A!","Я на это не подписывался!": "I didn't sign up for this!","Где тут тормоз?!": "Where are the brakes?!","Шапку держи!": "Hold my hat!","Я просто вышел за капустой…": "I only went out for cabbage…","Бип! Этого не было в плане!": "Beep! That wasn't in the plan!","Ошибка: слишком быстро!": "Error: too fast!","Перезагружаюсь…": "Rebooting…","Мой экран!": "My screen!","Где обновление тормозов?": "Where's the brake update?"};
const tr=s=>S.lang==='en'&&EN[s]||s;

/* payM — монет за метр, payC — за монету с трассы (она одна на всю главу, поэтому дороже) */
const BAL={payM:.4,payC:5,payUp:.25,g:19,slopeG:22,rub:3.6,drag:.0011,far:480,farSled:250,farSling:105,turboAcc:22,stop:5,half:9};

/* внизу навыки дороже, а собранное не возвращается, поэтому метр там стоит больше */
const payM=()=>BAL.payM*(1+(S.level-1)*BAL.payUp);
const RAMP={len:6,h:1.5,gap:170}; /* трамплин: длина, высота, самое малое расстояние между двумя */
const HERO_SCALE=.8, LIVES=3, TRACK=5;
const MAX_UP=4, KIDS=4, BIP_NEED=12; /* ступеней на навык за уровень; птенцов на главу (каждый один раз, всего 20); птенцов до Бипа */
/* турбо: одно на старте, второе набирается шкалой (сальто и «впритирку») */
const GAUGE_FLIPS=6, GAUGE_NEAR=.5, FLIP_SPEED=12;
/* на сколько санки отрываются от склона: быстрее едешь, выше прыжок, но с потолком */
const hopFor=v=>clamp(2+v*.2,5,11.5);
/* Гора и её главы: едем с вершины вниз. top — высота старта главы, len — длина спуска в метрах, mult — запас хода.
   Новая гора = ещё один такой список */
const PEAK=4243;
const WORLDS=[
  {name:'Вершина',icon:'🏔️',len:800,mult:.62,lit:false,top:'#2f66bd',sky:0xc4dcf4,snow:0xf4faff,rock:0x64708c,rock2:0x4c5874,pine:0x2f8f86,leaf:0x9adf8a,groove:0x5f9fdc,hemi:0xe2efff,under:0x6f90c6,sun:0xfff4d6,peak:0x6d90c2,cap:0xf4fbff,orb:0xfff9c4,grass:0x8fb58a},
  {name:'Ночной перевал',icon:'🌙',len:830,mult:.68,lit:true,top:'#0a1134',sky:0x3a4c84,snow:0xc6d6f6,rock:0x50537a,rock2:0x3f4266,pine:0x24607c,leaf:0x3f8f8a,groove:0x6a8acc,hemi:0xaec0ff,under:0x34447e,sun:0xdbe6ff,peak:0x2a3b6c,cap:0x9fb2e0,orb:0xf5f7ff,grass:0x3f6a72},
  {name:'Лес и канатка',icon:'🚡',len:850,mult:.86,lit:false,top:'#4a95e4',sky:0xcde6fb,snow:0xf5f9ff,rock:0x9c7d6a,rock2:0x83695c,pine:0x2b8a63,leaf:0x93c656,groove:0x7fabe2,hemi:0xdfecff,under:0x84a2d8,sun:0xfff0d8,peak:0x8eafd8,cap:0xf7fbff,orb:0xfff3b0,grass:0x86b35a},
  {name:'Закатное ущелье',icon:'🌄',len:870,mult:1,lit:true,top:'#6a58b4',sky:0xffcaa4,snow:0xfff1ea,rock:0xa5634f,rock2:0x854d46,pine:0x3f7d55,leaf:0xdca43f,groove:0xb09fd4,hemi:0xffe4d8,under:0x9a86bc,sun:0xffc890,peak:0xa9719b,cap:0xffe4d8,orb:0xffd36b,grass:0xb09a4c},
  {name:'Аул и A-frame',icon:'🏘️',len:893,mult:1,lit:false,top:'#3f8fe0',sky:0xd6ecfb,snow:0xf8faff,rock:0xa88468,rock2:0x8b6b57,pine:0x2f9560,leaf:0xa6cf52,groove:0x86aee0,hemi:0xe6f0ff,under:0x8ea6cc,sun:0xfff0cf,peak:0x93b2d6,cap:0xf7fbff,orb:0xfff0a0,grass:0x7fb64c}];
{let t=PEAK;for(const w of WORLDS){w.top0=t;t-=w.len}}
const CHAPTERS=WORLDS.length;
const chapOf=l=>WORLDS[(l-1)%CHAPTERS];

/* характеристики героя: остаются навсегда. У каждого героя свои врождённые, остальное добавляет игрок */
const STATS=[['str','💪','Сила','После удара теряешь меньше скорости'],['agi','🎯','Ловкость','Лучше рулишь на льду, в прыжке и при ветре'],['end','❤️','Выносливость','Дольше защита после удара, на 10 — четвёртая жизнь'],['luck','🍀','Удача','Больше монет за заезд']];
const INBORN={penguin:{str:1,agi:3,end:1,luck:2},goat:{str:4,agi:1,end:2,luck:0},bip:{str:2,agi:2,end:3,luck:0}};
const STAT_MAX=12, LIFE4=10;

const VILLAGE=[
  {id:'igloo',icon:'🛖',name:'Иглу',bonus:'+10% монет за уровень',need:[1,3,8],cost:[120,600,2000],at:[-4.4,13]},
  {id:'tea',icon:'🍵',name:'Чайхана',bonus:'Ящик открывается на 1 минуту раньше',need:[2,5,10],cost:[250,900,2600],at:[4.6,15]},
  {id:'shop',icon:'🔧',name:'Мастерская',bonus:'Турбо дольше на 0,4 с',need:[3,6,11],cost:[400,1300,3500],at:[-6.6,23]},
  {id:'rink',icon:'⛸️',name:'Каток',bonus:'Скольжение легче на 3%',need:[4,8,12],cost:[600,1800,4500],at:[6.6,25]},
  {id:'light',icon:'🗼',name:'Маяк',bonus:'Монет за задания больше на 20%',need:[5,9,14],cost:[900,2500,6000],at:[1.8,36]}];

const UPS=[['sling','🏹','Рогатка'],['sled','🛷','Скольжение'],['income','💰','Доход'],['rocket','🚀','Турбо']];

/* монеты и птенцы на трассе берутся один раз, поэтому заданий на них нет */
const QUESTS={dist:['Пролети всего {n} м',1500],flips:['Сделай {n} сальто',3],jumps:['Сделай {n} прыжков',5],
  runs:['Сделай {n} запусков',5],far:['Улети за один раз на {n} м',450],speed:['Разгонись до {n} км/ч',80],near:['Проскочи впритирку {n} раз',5],sheep:['Перепрыгни или объедь {n} отары',2]};

/* задания на неделю: [текст, сколько нужно, во сколько раз делить для показа] */
const WEEKLY={dist:['Проедь {n} км',15000,1000],flips:['Сделай {n} сальто',40],levels:['Дойди до финиша {n} раза',2],jumps:['Сделай {n} прыжков',40],near:['Проскочи впритирку {n} раз',50]};
/* награды: алмазы только за все три задания, на трассе и за победу */
const PAY={day:100,week:400,dayGems:2,weekGems:5,record:30,speed:60,flips:40};
/* подарки за 7 дней подряд, на седьмой день ещё и папаха */
const GIFTS=[50,80,120,160,200,260,400];

const SHOP=[['heroes','penguin','Пингвин','Летать не умеет, но очень старается',0],['heroes','goat','???','Секретный пассажир',10],
  ['boards','tube','Тюбинг','Классика',0],['boards','board','Доска','Для пафоса',6],['boards','bath','Ванна','С уточкой',15],
  ['heroes','bip','Бип','Квадратный робот с экраном вместо лица','chicks'],['boards','tray','Поднос','Из чайханы, со стаканом чая','chicks']];

const LINES={penguin:['Ой!','Мой клюв!','Я нелетающая птица!','Кто тут это поставил?!'],goat:['МЕ-Е-Е-Е!','Я на это не подписывался!','Где тут тормоз?!','Шапку держи!','Я просто вышел за капустой…'],bip:['Бип! Этого не было в плане!','Ошибка: слишком быстро!','Перезагружаюсь…','Мой экран!','Где обновление тормозов?']};

/* ---------- сохранение (старые сохранения подхватываются) ---------- */
const clamp0=(v,a,b)=>Math.max(a,Math.min(b,v|0||a));
/* приложение 1.0 хранило прогресс в другом месте: забираем его один раз, если здесь ещё пусто */
try{const old=window.AppNative&&AppNative.takeOld();if(old&&old!=='null'&&!localStorage.getItem(KEY))localStorage.setItem(KEY,JSON.parse(old))}catch(e){}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
/* чистое сохранение: с него начинает новый игрок */
const fresh=()=>({coins:0,gems:0,level:1,up:{sling:0,sled:0,income:0,rocket:0},part:{sling:0,sled:0,income:0,rocket:0},lang:'ru',chest:0,day:'',quests:[],bonus:false,
  heroes:['penguin'],boards:['tube'],hero:'penguin',board:'tube',best:0,speed:0,mute:false,music:true,quality:'auto',fps:false,chicks:0,town:{},got:0,took:[],week:-1,wq:[],wbonus:false,days:{n:0,last:0},hats:[],hat:'',hx:{},max:1,done:[],ch:{},
  ghost:null,showGhost:true,runs:0,liked:false,story:false,bank:0,bipFrom:0,rules:0});
const S=Object.assign(fresh(),load());
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* новые правила уровней: старое сохранение начинает с 1-го уровня, монеты уходят в копилку деревни, копия старого остаётся */
let freshRules=false;
if(S.rules<2){
  let old=null;try{old=localStorage.getItem(KEY)}catch(e){}
  if(old){try{localStorage.setItem(KEY+'-old',old)}catch(e){}
    S.bank+=S.coins;S.coins=0;S.level=1;S.up={sling:0,sled:0,income:0,rocket:0};S.part={sling:0,sled:0,income:0,rocket:0};S.best=0;S.got=0;S.ghost=null;freshRules=true}
  S.bipFrom=S.chicks;S.rules=2;save();
}
/* главы Шахдага: прежний уровень стал открытой главой, монеты и навыки на месте. Трасса новая, поэтому рекорд с нуля */
if(S.rules<3){
  if(S.runs)freshRules=true;
  S.max=S.level=clamp0(S.level,1,CHAPTERS);S.done=Array.from({length:S.max-1},(_,i)=>i+1);S.ch={};S.best=0;S.got=0;S.ghost=null;S.rules=3;save();
}
/* у каждой главы свои навыки, рекорд и призрак; пройденную главу можно открыть снова и ничего не потерять */
const blank=()=>({up:{sling:0,sled:0,income:0,rocket:0},part:{sling:0,sled:0,income:0,rocket:0},best:0,got:0,took:[],ghost:null});
/* глава пройдена ещё в старой версии, навыков не осталось: даём хорошие, чтобы было на чём кататься */
const passedKit=()=>({up:{sling:4,sled:4,income:4,rocket:4}});
/* в v16 таким главам давали по 3, до финиша чуть не хватало */
{const old=o=>Object.values(o).every(v=>v===3);if(S.level<S.max&&old(S.up))Object.assign(S,passedKit());for(const n in S.ch)if(+n<S.max&&S.ch[n].up&&old(S.ch[n].up))Object.assign(S.ch[n],passedKit())}
if(S.rules<4){
  const none=o=>!Object.values(o).some(v=>v);
  if(S.level<S.max&&none(S.up))Object.assign(S,passedKit());
  for(const n in S.ch)if(+n<S.max&&none(S.ch[n].up))Object.assign(S.ch[n],passedKit());
  S.rules=4;save();
}
function goChapter(n){
  if(n<1||n>S.max||n===S.level)return false;
  S.ch[S.level]={up:S.up,part:S.part,best:S.best,got:S.got,took:S.took,ghost:S.ghost};
  Object.assign(S,blank(),S.ch[n]||(S.done.includes(n)?passedKit():{}));delete S.ch[n];S.level=n;save();return true;
}
const allDone=()=>S.done.length>=CHAPTERS;
/* свободный заезд в пройденной главе: свои старые навыки, но на трассе ни монет, ни алмазов, ни птенцов, не идут опыт и задания. Платит только самая дальняя открытая глава, а когда пройдены все, свободные заезды везде */
const isReplay=()=>S.level<S.max||allDone();
/* взятый алмаз больше не появляется; в пройденной главе считается, что собрано всё */
const gemTaken=i=>isReplay()||!!(S.got>>i&1);
/* птенцы: биты S.got после двух алмазов. Монеты: место на трассе в S.took. Собрал один раз — в этой главе больше нет */
const kidTaken=i=>isReplay()||!!(S.got>>(2+i)&1), kidsLeft=()=>[...Array(KIDS).keys()].filter(i=>!kidTaken(i)).length;
const coinTaken=s=>isReplay()||S.took.includes(Math.round(s));
S.chest=Math.min(S.chest,Date.now()); /* часы телефона перевели назад: ящик не застрянет */
const bl=id=>S.town[id]||0;
const chestMs=()=>CHEST_MS-bl('tea')*60000;
const theme=()=>chapOf(S.level);
/* высота над морем в точке трассы s */
const altAt=(s,l=S.level)=>chapOf(l).top0-Math.max(0,s)/M;
const goalDist=()=>theme().len+(BAL.goalAdd||0);
const hardness=()=>Math.min(1.65,.75+(S.level-1)*.18);
const tierOf=k=>Math.min(MAX_UP,S.up[k]); /* каждая ступень меняет вид */
/* прокачка как батарейка: 5 делений, и только с последним навык переходит на новый уровень */
const CELLS=5;
/* каждое следующее деление дороже: шаг 10, 10, 25, 45 */
const PRICE=[[20,30,40,50,60],[60,70,80,90,100],[110,135,160,185,210],[230,275,320,365,410]];
const cost=k=>Math.round(PRICE[Math.min(S.up[k],MAX_UP-1)][Math.min(S.part[k],CELLS-1)]*(1+(S.level-1)*.15)/5)*5;
/* true — батарейка заполнилась, навык стал сильнее */
function charge5(k){S.coins-=cost(k);S.part[k]++;if(S.part[k]<CELLS)return false;S.part[k]=0;S.up[k]++;return true}
const turboTime=()=>3+S.up.rocket*.6+bl('shop')*.4;
/* прокачка героя: опыт и очки у каждого героя свои */
const heroX=(id=S.hero)=>S.hx[id]||(S.hx[id]={xp:0,lv:1,pts:0,add:{str:0,agi:0,end:0,luck:0}});
const stat=(k,id=S.hero)=>INBORN[id][k]+heroX(id).add[k];
const needXp=lv=>250*lv;
/* сколько опыта даёт заезд; возвращает, сколько уровней прибавилось */
const runXp=(m,u,won)=>Math.round(m/10+u.flips*8+u.near*3+u.saved*15+(won?100:0));
function gainXp(xp){const h=heroX();let up=0;h.xp+=xp;while(h.xp>=needXp(h.lv)){h.xp-=needXp(h.lv);h.lv++;h.pts++;up++}return up}
const soften=keep=>1-(1-keep)*(1-Math.min(.6,stat('str')*.045)); /* сила: меньше потеря скорости */
const grip=()=>1+stat('agi')*.03, windHold=()=>1-Math.min(.7,stat('agi')*.05), safeTime=()=>1.5+stat('end')*.08, luckMult=()=>1+stat('luck')*.03, maxLives=()=>LIVES+(stat('end')>=LIFE4?1:0);
/* особая способность героя растёт с его уровнем */
const flipBoost=()=>S.hero==='penguin'?Math.min(1.45,1.12+(heroX().lv-1)*.04):1;
const ramKeep=()=>Math.min(1,.82+(heroX().lv-1)*.03);
const shieldKeep=()=>Math.min(1,.8+(heroX().lv-1)*.04), shieldTime=()=>Math.min(3,1.6+(heroX().lv-1)*.2);
const SKILL={
  penguin:()=>(p=>L(`Акробат: сальто крутятся на ${p}% быстрее`,`Acrobat: flips spin ${p}% faster`))(Math.round((Math.min(1.45,1.12+(heroX('penguin').lv-1)*.04)-1)*100)),
  goat:()=>L(`Таран: сбивает снеговиков${heroX('goat').lv>2?' и снежные комы':''} без потери жизни`,`Ram: smashes snowmen${heroX('goat').lv>2?' and snowballs':''} without losing a life`),
  bip:()=>L(`Щит: один раз за заезд гасит удар, защита ${Math.min(3,1.6+(heroX('bip').lv-1)*.2).toFixed(1).replace('.',',')} с`,`Shield: absorbs one hit per run, ${Math.min(3,1.6+(heroX('bip').lv-1)*.2).toFixed(1)} s of safety`)};
const bipChicks=()=>S.chicks;
function unlockBip(){if(S.heroes.includes('bip')||bipChicks()<BIP_NEED)return false;S.heroes.push('bip');S.boards.push('tray');return true}
const kmh=v=>Math.round(v*1.8);
