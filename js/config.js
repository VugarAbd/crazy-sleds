'use strict';
/* Всё, что расширяется без переписывания игры: миры, прокачка, деревня, задания, магазин и баланс. */
const VER='26'; /* номер выпуска для автообновления: только целое и каждый раз больше */
const VNAME='24'; /* что видит игрок. Маленькие правки: 23.2, 23.3; большое: 24 */
const KEY='penguin-fly-v1', CHEST_MS=60*60*1000, TEA_MS=5*60*1000;
const M=2; // мировых единиц в одном метре

/* язык: L(рус, англ) для надписей в коде, tr(рус) для списков ниже. Новый язык = ещё один словарь */
const L=(ru,en)=>S.lang==='en'?en:ru;
const EN={"Крыша гор":"Roof of the Mountains","Ледяное ущелье":"Ice Gorge","Камнепад":"Rockfall","Альпийские луга":"Alpine Meadows","Дома-ступеньки":"Stairway Houses","Монет за задания больше на 20%": "Quests pay 20% more coins", "Проскочи впритирку {n} раз": "Pass {n} obstacles up close", "Проедь {n} км": "Travel {n} km", "Собери {n} монет": "Collect {n} coins","Вершина":"The Summit","Закатное ущелье":"Sunset Gorge","Ночной перевал":"Night Pass","Лес и канатка":"Forest & Ski Lift","Аул и A-frame":"Village & A-frame","Сила":"Strength","Ловкость":"Agility","Выносливость":"Stamina","Удача":"Luck","После удара теряешь меньше скорости":"You lose less speed after a hit","Лучше рулишь на льду, в прыжке и при ветре":"Better steering on ice, in the air and in wind","Дольше защита после удара, на 10 — четвёртая жизнь":"Longer safety after a hit, a fourth life at 10","Больше монет за заезд":"More coins per run","Дойди до финиша {n} раза":"Reach the finish {n} times","Иглу": "Igloo","Чайхана": "Tea House","Мастерская": "Workshop","Каток": "Ice Rink","Маяк": "Lighthouse","+10% монет за уровень": "+10% coins per building level","Ящик открывается на 5 минут раньше": "Chest opens 5 minutes sooner","Турбо дольше на 0,4 с": "Turbo lasts 0.4 s longer","Скольжение легче на 3%": "Glide is 3% easier","Алмазов на трассе больше на 30%": "30% more gems on the track","Рогатка": "Slingshot","Скольжение": "Glide","Доход": "Income","Турбо": "Turbo","Пролети всего {n} м": "Travel {n} m in total","Собери {n} монет на трассе": "Collect {n} coins on the track","Сделай {n} сальто": "Do {n} flips","Сделай {n} прыжков": "Do {n} jumps","Сделай {n} запусков": "Launch {n} times","Улети за один раз на {n} м": "Go {n} m in one run","Разгонись до {n} км/ч": "Reach {n} km/h","Найди {n} алмаза на трассе": "Find {n} gems on the track","Спаси {n} птенцов": "Rescue {n} chicks","Перепрыгни или объедь {n} отары": "Jump or dodge {n} flocks","Пингвин": "Penguin","Летать не умеет, но очень старается": "Can't fly, but tries very hard","Секретный пассажир": "Secret passenger","Тюбинг": "Snow Tube","Классика": "A classic","Доска": "Board","Для пафоса": "For style","Ванна": "Bathtub","С уточкой": "Duck included","Бип": "Beep","Квадратный робот с экраном вместо лица": "A square robot with a screen for a face","Поднос": "Tray","Из чайханы, со стаканом чая": "From the tea house, with a glass of tea","Ой!": "Ouch!","Мой клюв!": "My beak!","Я нелетающая птица!": "I'm a flightless bird!","Кто тут это поставил?!": "Who put that here?!","МЕ-Е-Е-Е!": "BAA-A-A-A!","Я на это не подписывался!": "I didn't sign up for this!","Где тут тормоз?!": "Where are the brakes?!","Шапку держи!": "Hold my hat!","Я просто вышел за капустой…": "I only went out for cabbage…","Бип! Этого не было в плане!": "Beep! That wasn't in the plan!","Ошибка: слишком быстро!": "Error: too fast!","Перезагружаюсь…": "Rebooting…","Мой экран!": "My screen!","Где обновление тормозов?": "Where's the brake update?"};
const tr=s=>S.lang==='en'&&EN[s]||s;

/* МОНЕТЫ ЗА ЗАЕЗД. Собранное на трассе платим сполна (payC за монету). Приз за сам заезд небольшой:
   новые метры (дальше своего рекорда) — payNew, уже знакомые — payOld, дешевле.
   Внизу навыки дороже, поэтому метр там стоит чуть больше (payUp за главу). near — доля от очков «впритирку» */
const BAL={payC:5,payNew:.5,payOld:.3,payUp:.2,payJump:5,payFlip:12,payAir:4,payTop:.25,payNear:.4,payFlock:10,payKid:20,g:19,slopeG:22,rub:3.6,drag:.0011,far:480,farSled:250,farSling:105,turboAcc:22,stop:5,half:9};
const RAMP={len:6,h:1.5,gap:170}; /* трамплин: длина, высота, самое малое расстояние между двумя */
const HERO_SCALE=.8, LIVES=3, TRACK=5;
const MAX_UP=4, KIDS=4, BIP_NEED=12; /* ступеней на навык за уровень; птенцов на главу (каждый один раз, всего 20); птенцов до Бипа */
/* турбо: одно на старте, второе набирается шкалой (сальто и «впритирку») */
const GAUGE_FLIPS=6, GAUGE_NEAR=.5, FLIP_SPEED=12;
/* на сколько санки отрываются от склона: быстрее едешь, выше прыжок, но с потолком */
const hopFor=v=>clamp(2+v*.2,5,11.5);
/* Гора и её главы: едем с вершины вниз. top — высота старта главы, len — длина спуска в метрах, mult — запас хода.
   Новая гора = ещё один такой список */
const WORLDS=[
  {name:'Вершина',icon:'🏔️',len:800,mult:.62,lit:false,top:'#2f66bd',sky:0xc4dcf4,snow:0xf4faff,rock:0x64708c,rock2:0x4c5874,pine:0x2f8f86,leaf:0x9adf8a,groove:0x5f9fdc,hemi:0xe2efff,under:0x6f90c6,sun:0xfff4d6,peak:0x6d90c2,cap:0xf4fbff,orb:0xfff9c4,grass:0x8fb58a},
  {name:'Ночной перевал',icon:'🌙',len:830,mult:.7,lit:true,top:'#0a1134',sky:0x3a4c84,snow:0xc6d6f6,rock:0x50537a,rock2:0x3f4266,pine:0x24607c,leaf:0x3f8f8a,groove:0x6a8acc,hemi:0xaec0ff,under:0x34447e,sun:0xdbe6ff,peak:0x2a3b6c,cap:0x9fb2e0,orb:0xf5f7ff,grass:0x3f6a72},
  {name:'Лес и канатка',icon:'🚡',len:850,mult:.92,lit:false,top:'#4a95e4',sky:0xcde6fb,snow:0xf5f9ff,rock:0x9c7d6a,rock2:0x83695c,pine:0x2b8a63,leaf:0x93c656,groove:0x7fabe2,hemi:0xdfecff,under:0x84a2d8,sun:0xfff0d8,peak:0x8eafd8,cap:0xf7fbff,orb:0xfff3b0,grass:0x86b35a},
  {name:'Закатное ущелье',icon:'🌄',len:870,mult:.96,lit:true,top:'#6a58b4',sky:0xffcaa4,snow:0xfff1ea,rock:0xa5634f,rock2:0x854d46,pine:0x3f7d55,leaf:0xdca43f,groove:0xb09fd4,hemi:0xffe4d8,under:0x9a86bc,sun:0xffc890,peak:0xa9719b,cap:0xffe4d8,orb:0xffd36b,grass:0xb09a4c},
  {name:'Аул и A-frame',icon:'🏘️',len:893,mult:1.2,lit:false,top:'#3f8fe0',sky:0xd6ecfb,snow:0xf8faff,rock:0xa88468,rock2:0x8b6b57,pine:0x2f9560,leaf:0xa6cf52,groove:0x86aee0,hemi:0xe6f0ff,under:0x8ea6cc,sun:0xfff0cf,peak:0x93b2d6,cap:0xf7fbff,orb:0xfff0a0,grass:0x7fb64c},
  /* Базардюзю. lav — на какой доле главы сходит лавина (только наверху), fork — развилка на две дороги, zig — змейка из двух заборов перед финишем, hard — сложность */
  {name:'Крыша гор',icon:'🌨️',len:870,mult:.67,hard:1.4,lav:.5,lit:false,top:'#45408f',sky:0xf0cfdc,snow:0xffffff,rock:0x6d5b78,rock2:0x544660,pine:0x3a7a86,leaf:0x9adf8a,groove:0x9aa0dc,hemi:0xe6e6fb,under:0x8288c0,sun:0xffeadc,peak:0x7a6aa6,cap:0xfff2f6,orb:0xffe9d0,grass:0x8fb58a},
  {name:'Ледяное ущелье',icon:'🧊',len:930,mult:.92,hard:1.45,lav:.52,fork:true,zig:true,lit:false,top:'#0f4f80',sky:0xbfe4f0,snow:0xeefaff,rock:0x4d6c84,rock2:0x3a566e,pine:0x25707a,leaf:0x8fdccb,groove:0x4fa6cf,hemi:0xd8f2ff,under:0x4f86a8,sun:0xf2fbff,peak:0x4f82a6,cap:0xeafaff,orb:0xf4ffff,grass:0x6fa58a},
  {name:'Камнепад',icon:'🪨',len:880,mult:1.02,hard:1.5,lit:false,top:'#6d86b6',sky:0xdfe4ec,snow:0xfffdfa,rock:0xa35a3c,rock2:0x823f2c,pine:0x3f7d50,leaf:0xc3b04a,groove:0xa3afc6,hemi:0xe9eef8,under:0x8d93a8,sun:0xfff0d8,peak:0xa58474,cap:0xfaf0e2,orb:0xfff1c4,grass:0xa3a35a},
  {name:'Альпийские луга',icon:'🌼',len:890,mult:1.05,hard:1.55,lit:false,top:'#2f8fe0',sky:0xcff0f8,snow:0xfafdff,rock:0x8f8a72,rock2:0x736f5a,pine:0x349a58,leaf:0xb4d84f,groove:0x8cc0dc,hemi:0xe4f1fd,under:0x86a8b4,sun:0xfff6d8,peak:0x86aebc,cap:0xf6fdf8,orb:0xfff3a8,grass:0x86c24f},
  {name:'Дома-ступеньки',icon:'🏚️',len:896,mult:1.28,zig:true,hard:1.6,lit:true,top:'#3c3178',sky:0xf6ab80,snow:0xfff8f2,rock:0xa8754f,rock2:0x875a3c,pine:0x477f55,leaf:0xe0ab42,groove:0xada2d4,hemi:0xf3e0e8,under:0x8a7ca8,sun:0xffd0a0,peak:0x9a6a94,cap:0xffe6d6,orb:0xffcf6a,grass:0xb39a4c}];
/* ГОРЫ по порядку. n — сколько глав, их длины в сумме дают высоту peak. Новая гора = запись здесь + её главы в WORLDS + участки в terrain.js */
const MOUNTS=[{id:'shah',peak:4243,n:5,name:['Шахдаг','Shahdag']},{id:'bazar',peak:4466,n:5,name:['Базардюзю','Bazarduzu']}];
const NEXT_MOUNT=['Эльбрус','Elbrus'];
{let i=0;MOUNTS.forEach((m,mt)=>{m.from=i+1;let t=m.peak;for(let k=1;k<=m.n;k++){const w=WORLDS[i++];w.top0=t;t-=w.len;w.mt=mt;w.no=k}})}
const CHAPTERS=WORLDS.length;
const chapOf=l=>WORLDS[(l-1)%CHAPTERS];
const mountOf=(l=S.level)=>MOUNTS[chapOf(l).mt], mountName=(l=S.level)=>L(...mountOf(l).name);
/* «глава 3» на той же горе, «Базардюзю, глава 1» — если это другая гора */
const chapLabel=(l,from=0)=>(from&&chapOf(l).mt===chapOf(from).mt?'':mountName(l)+', ')+L('глава ','chapter ')+chapOf(l).no;

/* характеристики героя: остаются навсегда. У каждого героя свои врождённые, остальное добавляет игрок */
const STATS=[['str','💪','Сила','После удара теряешь меньше скорости'],['agi','🎯','Ловкость','Лучше рулишь на льду, в прыжке и при ветре'],['end','❤️','Выносливость','Дольше защита после удара, на 10 — четвёртая жизнь'],['luck','🍀','Удача','Больше монет за заезд']];
const INBORN={penguin:{str:1,agi:3,end:1,luck:2},goat:{str:4,agi:1,end:2,luck:0},bip:{str:2,agi:2,end:3,luck:0}};
const STAT_MAX=12, LIFE4=10;

const VILLAGE=[
  {id:'igloo',icon:'🛖',name:'Иглу',bonus:'+10% монет за уровень',need:[1,3,8],cost:[60,300,1000],at:[-4.4,13]},
  {id:'tea',icon:'🍵',name:'Чайхана',bonus:'Ящик открывается на 5 минут раньше',need:[2,5,10],cost:[120,450,1300],at:[4.6,15]},
  {id:'shop',icon:'🔧',name:'Мастерская',bonus:'Турбо дольше на 0,4 с',need:[3,6,11],cost:[200,650,1750],at:[-6.6,23]},
  {id:'rink',icon:'⛸️',name:'Каток',bonus:'Скольжение легче на 3%',need:[4,8,12],cost:[300,900,2250],at:[6.6,25]},
  {id:'light',icon:'🗼',name:'Маяк',bonus:'Монет за задания больше на 20%',need:[5,9,14],cost:[450,1250,3000],at:[1.8,36]}];

const UPS=[['sling','🏹','Рогатка'],['sled','🛷','Скольжение'],['income','💰','Доход'],['rocket','🚀','Турбо']];

/* монеты и птенцы на трассе берутся один раз, поэтому заданий на них нет */
const QUESTS={dist:['Пролети всего {n} м',1500],flips:['Сделай {n} сальто',3],jumps:['Сделай {n} прыжков',5],
  runs:['Сделай {n} запусков',5],far:['Улети за один раз на {n} м',450],speed:['Разгонись до {n} км/ч',80],near:['Проскочи впритирку {n} раз',5],sheep:['Перепрыгни или объедь {n} отары',2]};

/* задания на неделю: [текст, сколько нужно, во сколько раз делить для показа] */
const WEEKLY={dist:['Проедь {n} км',15000,1000],flips:['Сделай {n} сальто',40],levels:['Дойди до финиша {n} раза',2],jumps:['Сделай {n} прыжков',40],near:['Проскочи впритирку {n} раз',50]};
/* награды: алмазы только за все три задания, на трассе и за победу */
const PAY={day:[2,40,160],week:[6,120,480],dayGems:2,weekGems:5,record:15,speed:25,flips:20,joke:100};
/* подарки за 7 дней подряд, на седьмой день ещё и папаха */
const GIFTS=[30,40,50,60,80,100,150];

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
  heroes:['penguin'],boards:['tube'],hero:'penguin',board:'tube',best:0,speed:0,mute:false,music:true,quality:'auto',fps:false,chicks:0,town:{},got:0,took:[],tales:[],week:-1,wq:[],wbonus:false,days:{n:0,last:0},hats:[],hat:'',hx:{},max:1,done:[],ch:{},
  ghost:null,showGhost:true,runs:0,liked:false,story:false,bank:0,bipFrom:0,mts:MOUNTS.length,rules:0}); /* mts — о скольких горах игроку уже рассказали */
/* поле испорчено (не тот тип) — берём начальное, чтобы игра всегда открывалась */
const S=(()=>{const f=fresh(),o=load(),kind=v=>Array.isArray(v)?'list':typeof v;if(!o||kind(o)!=='object')return f;for(const k in f)if(k in o&&f[k]!==null&&(o[k]===null||kind(o[k])!==kind(f[k])))delete o[k];const r=Object.assign(f,o);if(!('mts' in o)&&r.runs)r.mts=1;return r})();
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
  S.max=S.level=clamp0(S.level,1,MOUNTS[0].n);S.done=Array.from({length:S.max-1},(_,i)=>i+1);S.ch={};S.best=0;S.got=0;S.ghost=null;S.rules=3;save();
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
S.max=clamp0(Math.max(S.max,S.level),1,CHAPTERS);S.level=clamp0(S.level,1,S.max);
function goChapter(n){
  if(n<1||n>S.max||n===S.level)return false;
  S.ch[S.level]={up:S.up,part:S.part,best:S.best,got:S.got,took:S.took,ghost:S.ghost};
  Object.assign(S,blank(),S.ch[n]||(S.done.includes(n)?passedKit():{}));delete S.ch[n];S.level=n;save();return true;
}
const allDone=()=>S.done.length>=CHAPTERS;
/* прошёл все прежние горы, а теперь появилась новая: открываем её первую главу. Монеты, как при любом переходе, уходят в копилку деревни */
let newMount=0;
if(S.max<CHAPTERS&&S.done.includes(S.max)){newMount=S.coins;S.bank+=S.coins;S.coins=0;S.max++;goChapter(S.max);newMount=newMount||-1}
/* свободный заезд в пройденной главе: свои старые навыки, но на трассе ни монет, ни алмазов, ни птенцов, не идут опыт и задания. Платит только самая дальняя открытая глава, а когда пройдены все, свободные заезды везде */
const isReplay=()=>S.level<S.max||allDone();
/* взятый алмаз больше не появляется; в пройденной главе считается, что собрано всё */
const gemTaken=i=>isReplay()||!!(S.got>>i&1);
/* птенцы: биты S.got после двух алмазов. Монеты: место на трассе в S.took. Собрал один раз — в этой главе больше нет */
const kidTaken=i=>isReplay()||!!(S.got>>(2+i)&1), kidsLeft=()=>[...Array(KIDS).keys()].filter(i=>!kidTaken(i)).length;
const coinTaken=s=>isReplay()||S.took.includes(Math.round(s));
const bl=id=>S.town[id]||0;
const chestMs=()=>CHEST_MS-bl('tea')*TEA_MS;
/* сколько ждать ящика; часы телефона перевели назад — отсчёт начинается заново, а не застревает на сутки */
const chestLeft=()=>{const n=Date.now();if(S.chest>n)S.chest=n;return S.chest+chestMs()-n};
const theme=()=>chapOf(S.level);
/* высота над морем в точке трассы s. Берём главу самой трассы: после финиша S.level уже следующая, а мы ещё стоим на этой */
const altAt=(s,l=TR.level)=>chapOf(l).top0-Math.max(0,s)/M;
const goalDist=()=>theme().len+(BAL.goalAdd||0);
const hardness=()=>theme().hard||Math.min(1.65,.75+(S.level-1)*.18);
const tierOf=k=>Math.min(MAX_UP,S.up[k]); /* каждая ступень меняет вид */
/* прокачка как батарейка: 5 делений, и только с последним навык переходит на новый уровень */
const CELLS=5;
/* каждое следующее деление дороже */
const PRICE=[[25,35,45,55,65],[80,95,115,130,145],[160,195,225,260,295],[320,380,440,500,560]];
const price=(up,part,lv)=>Math.round(PRICE[Math.min(up,MAX_UP-1)][Math.min(part,CELLS-1)]*(1+(lv-1)*.15)/5)*5;
const cost=k=>price(S.up[k],S.part[k],S.level);
/* ПОДАРКИ (ящик, задания) считаются от цены самого дешёвого деления в самой дальней главе: в начале главы, когда навыки
   с нуля, подарок маленький, потом растёт вместе с ценами. Так одним ящиком новую главу не прокачать */
function giftBase(){const c=S.level===S.max?S:S.ch[S.max]||blank(),l=allDone()?[]:Object.keys(c.up).filter(k=>c.up[k]<MAX_UP).map(k=>price(c.up[k],c.part[k],S.max));return l.length?Math.min(...l):75}
const gift=(k,lo,hi)=>Math.round(clamp(giftBase()*k,lo,hi)/5)*5;
const chestPay=()=>gift(1.5+Math.random()*.5,40,200);
/* доход, иглу и удача складываются, а не умножаются друг на друга */
const payMult=()=>1+S.up.income*.15+bl('igloo')*.1+stat('luck')*.03;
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
const grip=()=>1+stat('agi')*.03, windHold=()=>1-Math.min(.7,stat('agi')*.05), safeTime=()=>1.5+stat('end')*.08, maxLives=()=>LIVES+(stat('end')>=LIFE4?1:0);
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
