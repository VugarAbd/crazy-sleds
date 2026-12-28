'use strict';
/* Всё, что расширяется без переписывания игры: миры, прокачка, деревня, задания, магазин и баланс. */
const VER='35'; /* номер выпуска для автообновления: только целое и каждый раз больше */
const VNAME='24.2.0', VTEST=0; /* VTEST — номер пробы для Vugi, при выпуске tools/release.py ставит 0. Номер версии поднимаем только перед выпуском. VNAME — что видит игрок. Маленькие правки: 23.2, 23.3; большое: 24 */
const KEY='penguin-fly-v1', CHEST_MS=60*60*1000, TEA_MS=5*60*1000;
const appApi=window.AppNative&&AppNative.api?AppNative.api():0; /* что умеет APK: 3 = ссылки, поделиться, уведомления (APK 1.3) */
const M=2; // мировых единиц в одном метре

/* язык: L(рус, англ) для надписей в коде, tr(рус) для списков ниже. Новый язык = ещё один словарь */
const L=(ru,en)=>S.lang==='en'?en:ru;
const EN={"Белый гребень":"The White Ridge","Ледяные башни":"Ice Towers","Ледяное море":"Sea of Ice","Красный поезд":"The Red Train","Шамони и озеро":"Chamonix & the Lake","Сенбернар Бруно":"Bruno the Saint Bernard","Преданный спасатель с Монблана. В бочонке какао":"A loyal rescue dog from Mont Blanc. Cocoa in the barrel","Гав! Я в порядке!":"Woof! I am fine!","Кого спасать? Меня?!":"Who needs rescuing? Me?!","Какао не пролил!":"Did not spill the cocoa!","Это была кошка?!":"Was that a cat?!","Две вершины":"Two Summits","Ледник с трещинами":"Crevasse Glacier","Туман и ратраки":"Fog & Snowcats","Вулкан просыпается":"The Volcano Wakes","Аул и Метель":"Village & Blizzard","Заберись на {n} крутых подъёма":"Get up {n} steep climbs","Заберись на {n} крутых подъёмов":"Get up {n} steep climbs","Перебрось санки через {n} трещины":"Get across {n} crevasses","Дойди до финиша без тормоза":"Reach the finish without braking","Притормози {n} раз":"Brake {n} times","Барс Эльбрусик":"Elbrusik the Leopard","Живёт на Эльбрусе и прыгает дальше всех":"Lives on Elbrus and jumps the farthest","Медведь Миша":"Misha the Bear","Спал в «Бочке», пока его не разбудил Аркадий":"Slept in a barrel hut until Arkady woke him up","Мяу… то есть Р-Р-Р!":"Meow… I mean ROAR!","Мой хвост!":"My tail!","Кошки падают на лапы! Обычно…":"Cats land on their feet! Usually…","Это не я, это камень!":"It was the rock, not me!","Ой, мёд пролил!":"Oops, spilled my honey!","Я ещё не проснулся!":"I am not awake yet!","Кто поставил сюда камень?!":"Who put a rock here?!","Всё, обратно в спячку!":"That is it, back to sleep!","Сильнее толчок на старте":"A stronger push at the start","Легче заезжаешь на подъёмы":"Climbs come easier","Крыша гор":"Roof of the Mountains","Ледяное ущелье":"Ice Gorge","Камнепад":"Rockfall","Альпийские луга":"Alpine Meadows","Дома-ступеньки":"Stairway Houses","Монет за задания больше на 20%": "Quests pay 20% more coins", "Проскочи впритирку {n} раз": "Pass {n} obstacles up close", "Проедь {n} км": "Travel {n} km", "Собери {n} монет": "Collect {n} coins","Вершина":"The Summit","Закатное ущелье":"Sunset Gorge","Ночной перевал":"Night Pass","Лес и канатка":"Forest & Ski Lift","Аул и A-frame":"Village & A-frame","Сила":"Strength","Ловкость":"Agility","Выносливость":"Stamina","Удача":"Luck","Лучше рулишь на льду, в прыжке и при ветре":"Better steering on ice, in the air and in wind","Больше монет за заезд":"More coins per run","Дойди до финиша {n} раза":"Reach the finish {n} times","Иглу": "Igloo","Чайхана": "Tea House","Мастерская": "Workshop","Каток": "Ice Rink","Маяк": "Lighthouse","+10% монет за уровень": "+10% coins per building level","Ящик открывается на 5 минут раньше": "Chest opens 5 minutes sooner","Турбо дольше на 0,2 с": "Turbo lasts 0.2 s longer","Скольжение легче на 3%": "Glide is 3% easier","Алмазов на трассе больше на 30%": "30% more gems on the track","Рогатка": "Slingshot","Скольжение": "Glide","Доход": "Income","Турбо": "Turbo","Пролети всего {n} м": "Travel {n} m in total","Собери {n} монет на трассе": "Collect {n} coins on the track","Сделай {n} сальто": "Do {n} flips","Сделай {n} прыжков": "Do {n} jumps","Сделай {n} запусков": "Launch {n} times","Улети за один раз на {n} м": "Go {n} m in one run","Разгонись до {n} км/ч": "Reach {n} km/h","Найди {n} алмаза на трассе": "Find {n} gems on the track","Спаси {n} птенцов": "Rescue {n} chicks","Перепрыгни или объедь {n} отары": "Jump or dodge {n} flocks","Пингвин": "Penguin","Летать не умеет, но очень старается": "Can't fly, but tries very hard","Секретный пассажир": "Secret passenger","Тюбинг": "Snow Tube","Классика": "A classic","Доска": "Board","Для пафоса": "For style","Ванна": "Bathtub","С уточкой": "Duck included","Бип": "Beep","Квадратный робот с экраном вместо лица": "A square robot with a screen for a face","Поднос": "Tray","Из чайханы, со стаканом чая": "From the tea house, with a glass of tea","Ой!": "Ouch!","Мой клюв!": "My beak!","Я нелетающая птица!": "I'm a flightless bird!","Кто тут это поставил?!": "Who put that here?!","МЕ-Е-Е-Е!": "BAA-A-A-A!","Я на это не подписывался!": "I didn't sign up for this!","Где тут тормоз?!": "Where are the brakes?!","Шапку держи!": "Hold my hat!","Я просто вышел за капустой…": "I only went out for cabbage…","Бип! Этого не было в плане!": "Beep! That wasn't in the plan!","Ошибка: слишком быстро!": "Error: too fast!","Перезагружаюсь…": "Rebooting…","Мой экран!": "My screen!","Где обновление тормозов?": "Where's the brake update?"};
const tr=s=>S.lang==='en'&&EN[s]||s;

/* МОНЕТЫ ЗА ЗАЕЗД. Собранное на трассе платим сполна (payC за монету). Приз за сам заезд небольшой:
   новые метры (дальше своего рекорда) — payNew, уже знакомые — payOld, дешевле.
   Внизу навыки дороже, поэтому метр там стоит чуть больше (payUp за главу). near — доля от очков «впритирку» */
const BAL={payC:3,payNew:.2,payOld:.06,payUp:.12,payJump:3,payFlip:4,payAir:2,payTop:.1,deepK:1.6,deepPay:.67,payNear:.15,payFlock:6,payKid:15,g:19,slopeG:22,rub:3.6,drag:.0011,far:480,farSled:250,farSling:105,turboAcc:22,stop:4,half:9};
const RAMP={len:6,h:1.5,gap:170}; /* трамплин: длина, высота, самое малое расстояние между двумя */
const HERO_SCALE=.8, LIVES=1, TRACK=6;
const MAX_UP=4, MAX_NITRO=7, KIDS=4, BIP_NEED=12; /* ступеней на навык за уровень; птенцов на главу (каждый один раз, всего 20); птенцов до Бипа */
const FLIP_SPEED=12;
/* на сколько санки отрываются от склона: быстрее едешь, выше прыжок, но с потолком */
const hopFor=v=>clamp(2+v*.2,5,11.5);
/* Гора и её главы: едем с вершины вниз. top — высота старта главы, len — длина спуска в метрах, mult — запас хода.
   Новая гора = ещё один такой список */
const WORLDS=[
  {name:'Вершина',icon:'🏔️',len:800,mult:1.19,lit:false,top:'#2f66bd',sky:0xc4dcf4,snow:0xf4faff,rock:0x64708c,rock2:0x4c5874,pine:0x2f8f86,leaf:0x9adf8a,groove:0x5f9fdc,hemi:0xe2efff,under:0x6f90c6,sun:0xfff4d6,peak:0x6d90c2,cap:0xf4fbff,orb:0xfff9c4,grass:0x8fb58a},
  {name:'Ночной перевал',icon:'🌙',len:830,mult:1.01,lit:true,top:'#0a1134',sky:0x3a4c84,snow:0xc6d6f6,rock:0x50537a,rock2:0x3f4266,pine:0x24607c,leaf:0x3f8f8a,groove:0x6a8acc,hemi:0xaec0ff,under:0x34447e,sun:0xdbe6ff,peak:0x2a3b6c,cap:0x9fb2e0,orb:0xf5f7ff,grass:0x3f6a72},
  {name:'Лес и канатка',icon:'🚡',len:850,mult:.88,lit:false,top:'#4a95e4',sky:0xcde6fb,snow:0xf5f9ff,rock:0x9c7d6a,rock2:0x83695c,pine:0x2b8a63,leaf:0x93c656,groove:0x7fabe2,hemi:0xdfecff,under:0x84a2d8,sun:0xfff0d8,peak:0x8eafd8,cap:0xf7fbff,orb:0xfff3b0,grass:0x86b35a},
  {name:'Закатное ущелье',icon:'🌄',len:870,mult:.83,lit:true,top:'#6a58b4',sky:0xffcaa4,snow:0xfff1ea,rock:0xa5634f,rock2:0x854d46,pine:0x3f7d55,leaf:0xdca43f,groove:0xb09fd4,hemi:0xffe4d8,under:0x9a86bc,sun:0xffc890,peak:0xa9719b,cap:0xffe4d8,orb:0xffd36b,grass:0xb09a4c},
  {name:'Аул и A-frame',icon:'🏘️',len:893,mult:.98,lit:false,top:'#3f8fe0',sky:0xd6ecfb,snow:0xf8faff,rock:0xa88468,rock2:0x8b6b57,pine:0x2f9560,leaf:0xa6cf52,groove:0x86aee0,hemi:0xe6f0ff,under:0x8ea6cc,sun:0xfff0cf,peak:0x93b2d6,cap:0xf7fbff,orb:0xfff0a0,grass:0x7fb64c},
  /* Базардюзю. lav — на какой доле главы сходит лавина (только наверху), fork — развилка на две дороги, zig — змейка из двух заборов перед финишем, hard — сложность */
  {name:'Крыша гор',icon:'🌨️',hills:[.26,.78],face:true,len:870,mult:1.51,hard:1.4,lav:.5,lit:false,top:'#45408f',sky:0xf0cfdc,snow:0xffffff,rock:0x6d5b78,rock2:0x544660,pine:0x3a7a86,leaf:0x9adf8a,groove:0x9aa0dc,hemi:0xe6e6fb,under:0x8288c0,sun:0xffeadc,peak:0x7a6aa6,cap:0xfff2f6,orb:0xffe9d0,grass:0x8fb58a},
  {name:'Ледяное ущелье',icon:'🧊',hills:[.7,.84],len:930,mult:1.35,hard:1.45,lav:.52,fork:true,zig:true,lit:false,top:'#0f4f80',sky:0xbfe4f0,snow:0xeefaff,rock:0x4d6c84,rock2:0x3a566e,pine:0x25707a,leaf:0x8fdccb,groove:0x4fa6cf,hemi:0xd8f2ff,under:0x4f86a8,sun:0xf2fbff,peak:0x4f82a6,cap:0xeafaff,orb:0xf4ffff,grass:0x6fa58a},
  {name:'Камнепад',icon:'🪨',hills:[.3,.7],len:880,mult:1.05,hard:1.5,lit:false,top:'#6d86b6',sky:0xdfe4ec,snow:0xfffdfa,rock:0xa35a3c,rock2:0x823f2c,pine:0x3f7d50,leaf:0xc3b04a,groove:0xa3afc6,hemi:0xe9eef8,under:0x8d93a8,sun:0xfff0d8,peak:0xa58474,cap:0xfaf0e2,orb:0xfff1c4,grass:0xa3a35a},
  {name:'Альпийские луга',icon:'🌼',hills:[.28,.68],len:890,mult:1.07,hard:1.55,lit:false,top:'#2f8fe0',sky:0xcff0f8,snow:0xfafdff,rock:0x8f8a72,rock2:0x736f5a,pine:0x349a58,leaf:0xb4d84f,groove:0x8cc0dc,hemi:0xe4f1fd,under:0x86a8b4,sun:0xfff6d8,peak:0x86aebc,cap:0xf6fdf8,orb:0xfff3a8,grass:0x86c24f},
  {name:'Дома-ступеньки',icon:'🏚️',hills:[.3,.7],len:896,mult:1.4,zig:true,hard:1.6,lit:true,top:'#3c3178',sky:0xf6ab80,snow:0xfff8f2,rock:0xa8754f,rock2:0x875a3c,pine:0x477f55,leaf:0xe0ab42,groove:0xada2d4,hemi:0xf3e0e8,under:0x8a7ca8,sun:0xffd0a0,peak:0x9a6a94,cap:0xffe6d6,orb:0xffcf6a,grass:0xb39a4c},
  /* Эльбрус. saddle — седловина между вершинами, rat — ратраки, fogs — туман, vents — пар, erupt — извержение перед финишем, gond — низкие кабинки, ski — лыжники на дороге,
     metel — Метель летит впереди и роняет лёд, stove — печка с хычинами. hillsH и multH — для трудного режима */
  {name:'Две вершины',icon:'🏔️',saddle:true,hills:[.36,.6,.84],hillsH:[.32,.5,.68,.86],len:1120,mult:2.8,multH:2.46,hard:1.5,lit:false,top:'#1f4fae',sky:0xcfe3f7,snow:0xffffff,rock:0x5c6784,rock2:0x46506c,pine:0x2f8f86,leaf:0x9adf8a,groove:0x6fa3e0,hemi:0xe6f1ff,under:0x6f8fca,sun:0xfff6e0,peak:0x7f9fd0,cap:0xffffff,orb:0xfffbe0,grass:0x8fb58a},
  {name:'Ледник с трещинами',icon:'🕳️',hills:[.27,.54,.82],hillsH:[.22,.42,.63,.84],len:1130,mult:1.95,multH:1.7,hard:1.5,lit:false,top:'#1b6d92',sky:0xbfe9ee,snow:0xf2fcff,rock:0x4f7288,rock2:0x3b5a70,pine:0x25707a,leaf:0x8fdccb,groove:0x55b4d2,hemi:0xdaf5ff,under:0x4f8fa8,sun:0xf4fffb,peak:0x5b93b0,cap:0xf0fdff,orb:0xf4ffff,grass:0x6fa58a},
  {name:'Туман и ратраки',icon:'🚜',rat:true,fogs:true,ski:true,hills:[.25,.52,.8],hillsH:[.21,.41,.62,.83],len:1130,mult:2,multH:2.4,hard:1.5,lit:true,top:'#8494ae',sky:0xdde5ee,snow:0xf7faff,rock:0x757c8e,rock2:0x5c6375,pine:0x3d7a68,leaf:0xa9b87a,groove:0xa9b9d2,hemi:0xeaf0f8,under:0x8a98b0,sun:0xfff2dc,peak:0x9aa8c0,cap:0xf4f8fd,orb:0xfff6dc,grass:0x8fa57a},
  {name:'Вулкан просыпается',icon:'🌋',vents:true,erupt:true,gond:true,hills:[.24,.48,.73],hillsH:[.19,.37,.55,.73],len:1130,mult:1.72,multH:1.8,hard:1.55,lit:true,top:'#4a2f5e',sky:0xf2b394,snow:0xfff3ec,rock:0x5e4a52,rock2:0x473841,pine:0x4a7a58,leaf:0xd0a04a,groove:0xb99cc0,hemi:0xffe6da,under:0x8a6a90,sun:0xffc08a,peak:0x7d5a78,cap:0xffe4d6,orb:0xff9a5a,grass:0xa58a52},
  {name:'Аул и Метель',icon:'🌪️',metel:true,stove:true,gond:true,ski:true,hills:[.25,.5,.74],hillsH:[.2,.38,.56,.74],len:1132,mult:2.5,multH:2.8,hard:1.6,lit:true,top:'#2c3f86',sky:0xb9c8ec,snow:0xf6f9ff,rock:0x857f92,rock2:0x6a6478,pine:0x2f8060,leaf:0xb9c052,groove:0x8fa6dc,hemi:0xe2eaff,under:0x7888b8,sun:0xffeecb,peak:0x7f8cba,cap:0xf4f8ff,orb:0xfff3c4,grass:0x7fa552},
  /* Монблан. fix — участки на своих местах (доля пути), para — парапланеристы садятся на дорогу */
  {name:'Белый гребень',icon:'🌬️',falls:true,fix:[[.14,'ridge'],[.45,'ridge'],[.87,'ridge']],hills:[.3,.6,.74],hillsH:[.26,.4,.6,.74],len:961,mult:2.4,multH:2.4,hard:1.45,lit:false,top:'#3f6fd0',sky:0xffdccb,snow:0xffffff,rock:0x6a6f92,rock2:0x52567a,pine:0x2f8f86,leaf:0x9adf8a,groove:0x8fa8e4,hemi:0xf0ebff,under:0x8f97cc,sun:0xffe6cc,peak:0x8f93c8,cap:0xfff6f0,orb:0xffeccf,grass:0x8fb58a},
  {name:'Ледяные башни',icon:'🗼',fix:[[.15,'serac'],[.42,'serac'],[.64,'serac'],[.88,'serac']],hills:[.28,.54,.74],hillsH:[.24,.36,.54,.74],len:961,mult:1.6,multH:1.8,hard:1.5,lit:false,top:'#1a86b8',sky:0xc4f0f5,snow:0xf4feff,rock:0x4f7f96,rock2:0x3b657c,pine:0x25707a,leaf:0x8fdccb,groove:0x55bcd8,hemi:0xdcf8ff,under:0x4f94ac,sun:0xfafff4,peak:0x5fa0bc,cap:0xf2ffff,orb:0xf8ffff,grass:0x6fa58a},
  {name:'Ледяное море',icon:'🌊',fix:[[.15,'glac'],[.38,'grot'],[.64,'glac'],[.87,'grot']],hills:[.27,.54,.74],hillsH:[.23,.35,.54,.74],len:961,mult:1.3,multH:1.4,hard:1.5,lit:false,top:'#15508c',sky:0xb4d8f4,snow:0xf0f9ff,rock:0x5c7a94,rock2:0x476078,pine:0x2f7a70,leaf:0x9fd0a0,groove:0x4f9ce0,hemi:0xdcecff,under:0x4f7fb4,sun:0xf6f8ff,peak:0x5c86b8,cap:0xecf7ff,orb:0xffffff,grass:0x7fa57a},
  {name:'Красный поезд',icon:'🚂',para:true,fix:[[.1,'road'],[.15,'rail'],[.42,'cross'],[.46,'road'],[.5,'mtun'],[.83,'rail']],hills:[.25,.73],hillsH:[.25,.36,.47,.73],len:962,mult:1.7,multH:2,hard:1.5,lit:false,top:'#3f97e4',sky:0xdcf1fb,snow:0xfafdff,rock:0x94866f,rock2:0x786b56,pine:0x2f8f58,leaf:0xc2d050,groove:0x8abce4,hemi:0xe8f4ff,under:0x86a4bc,sun:0xfff4d4,peak:0x8fb0c8,cap:0xf8fdff,orb:0xfff4b0,grass:0x86c050},
  {name:'Шамони и озеро',icon:'⛸️',para:true,fix:[[.14,'road'],[.3,'tremplin'],[.55,'road'],[.58,'village'],[.845,'flake']],hills:[.22,.5,.73],hillsH:[.22,.5,.62,.73],len:962,mult:2.5,multH:2.3,hard:1.55,lit:true,top:'#2f2f7c',sky:0xf4a9a0,snow:0xfff6f6,rock:0x8a7488,rock2:0x6e5a70,pine:0x357a5c,leaf:0xd8a84a,groove:0xa79ee0,hemi:0xf0def0,under:0x7f74b0,sun:0xffcfa4,peak:0x8a72ac,cap:0xffe6e2,orb:0xffd27a,grass:0x9a9a52}];
/* ГОРЫ по порядку. deep — 10 уровней навыка, каждая глава открывает ещё два, без прокачки до финиша не доехать (так на Эльбрусе и на всех следующих). n — сколько глав, их длины в сумме дают высоту peak. Новая гора = запись здесь + её главы в WORLDS + участки в terrain.js */
const MOUNTS=[{id:'shah',peak:4243,n:5,name:['Шахдаг','Shahdag']},{id:'bazar',peak:4466,n:5,name:['Базардюзю','Bazarduzu']},{id:'elbrus',peak:5642,n:5,deep:true,name:['Эльбрус','Elbrus']},{id:'mont',peak:4807,n:5,deep:true,name:['Монблан','Mont Blanc']}];
const NEXT_MOUNT=['Денали','Denali'];
{let i=0;MOUNTS.forEach((m,mt)=>{m.from=i+1;let t=m.peak;for(let k=1;k<=m.n;k++){const w=WORLDS[i++];w.top0=t;t-=w.len;w.mt=mt;w.no=k}})}
const CHAPTERS=WORLDS.length;
const chapOf=l=>WORLDS[(l-1)%CHAPTERS];
const mountOf=(l=S.level)=>MOUNTS[chapOf(l).mt], mountName=(l=S.level)=>L(...mountOf(l).name);
/* «глава 3» на той же горе, «Базардюзю, глава 1» — если это другая гора */
const chapLabel=(l,from=0)=>(from&&chapOf(l).mt===chapOf(from).mt?'':mountName(l)+', ')+L('глава ','chapter ')+chapOf(l).no;

/* характеристики героя: остаются навсегда. У каждого героя свои врождённые, остальное добавляет игрок */
const STATS=[['str','💪','Сила','Сильнее толчок на старте'],['agi','🎯','Ловкость','Лучше рулишь на льду, в прыжке и при ветре'],['end','❤️','Выносливость','Легче заезжаешь на подъёмы'],['luck','🍀','Удача','Больше монет за заезд']];
const INBORN={penguin:{str:1,agi:3,end:1,luck:2},goat:{str:4,agi:1,end:2,luck:0},bip:{str:2,agi:2,end:3,luck:0},bars:{str:1,agi:4,end:1,luck:1},bear:{str:4,agi:0,end:3,luck:0},bruno:{str:2,agi:1,end:4,luck:1}};
const STAT_MAX=12;
/* у каждого героя своя обычная скорость */
const HERO_PACE={penguin:1,goat:.97,bip:.95,bars:1,bear:.9,bruno:.97};

const VILLAGE=[
  {id:'igloo',icon:'🛖',name:'Иглу',bonus:'+10% монет за уровень',need:[1,3,8],cost:[60,300,1000],at:[-4.4,13]},
  {id:'tea',icon:'🍵',name:'Чайхана',bonus:'Ящик открывается на 5 минут раньше',need:[2,5,10],cost:[120,450,1300],at:[4.6,15]},
  {id:'shop',icon:'🔧',name:'Мастерская',bonus:'Турбо дольше на 0,2 с',need:[3,6,11],cost:[200,650,1750],at:[-6.6,23]},
  {id:'rink',icon:'⛸️',name:'Каток',bonus:'Скольжение легче на 3%',need:[4,8,12],cost:[300,900,2250],at:[6.6,25]},
  {id:'light',icon:'🗼',name:'Маяк',bonus:'Монет за задания больше на 20%',need:[5,9,14],cost:[450,1250,3000],at:[1.8,36]}];

const UPS=[['sling','🏹','Рогатка'],['sled','🛷','Скольжение'],['income','💰','Доход'],['rocket','🚀','Турбо']];

/* монеты и птенцы на трассе берутся один раз, поэтому заданий на них нет */
const QUESTS={dist:['Пролети всего {n} м',1500],flips:['Сделай {n} сальто',3],jumps:['Сделай {n} прыжков',5],
  runs:['Сделай {n} запусков',5],far:['Улети за один раз на {n} м',450],speed:['Разгонись до {n} км/ч',70],near:['Проскочи впритирку {n} раз',5],sheep:['Перепрыгни или объедь {n} отары',2],
  climbs:['Заберись на {n} крутых подъёма',3],crev:['Перебрось санки через {n} трещины',3],smooth:['Дойди до финиша без тормоза',1],brake:['Притормози {n} раз',5]};
/* задания, которые можно выполнить не везде: подъёмы есть с Базардюзю, трещины только на леднике Эльбруса */
const QUEST_AT={climbs:()=>chapOf(S.max).mt>0,crev:()=>['Ледник с трещинами','Ледяное море'].includes(chapOf(S.max).name)};

/* задания на неделю: [текст, сколько нужно, во сколько раз делить для показа] */
const WEEKLY={dist:['Проедь {n} км',15000,1000],flips:['Сделай {n} сальто',40],levels:['Дойди до финиша {n} раза',2],jumps:['Сделай {n} прыжков',40],near:['Проскочи впритирку {n} раз',50],climbs:['Заберись на {n} крутых подъёмов',20]};
/* награды: алмазы только за все три задания, на трассе и за победу */
const PAY={day:[1,20,60],week:[3,60,200],dayGems:2,weekGems:5,record:15,speed:25,flips:10,joke:40};
/* подарки за 7 дней подряд, на седьмой день ещё и папаха */
const GIFTS=[15,20,25,30,40,50,75];

const SHOP=[['heroes','penguin','Пингвин','Летать не умеет, но очень старается',0],['heroes','goat','???','Секретный пассажир',10],
  ['boards','tube','Тюбинг','Классика',0],['boards','board','Доска','Для пафоса',6],['boards','bath','Ванна','С уточкой',15],
  ['heroes','bip','Бип','Квадратный робот с экраном вместо лица','chicks'],['heroes','bars','Барс Эльбрусик','Живёт на Эльбрусе и прыгает дальше всех','elb'],['heroes','bear','Медведь Миша','Спал в «Бочке», пока его не разбудил Аркадий','elb'],['heroes','bruno','Сенбернар Бруно','Преданный спасатель с Монблана. В бочонке какао','mon'],['boards','tray','Поднос','Из чайханы, со стаканом чая','chicks']];

const LINES={penguin:['Ой!','Мой клюв!','Я нелетающая птица!','Кто тут это поставил?!'],goat:['МЕ-Е-Е-Е!','Я на это не подписывался!','Где тут тормоз?!','Шапку держи!','Я просто вышел за капустой…'],bip:['Бип! Этого не было в плане!','Ошибка: слишком быстро!','Перезагружаюсь…','Мой экран!','Где обновление тормозов?'],bars:['Мяу… то есть Р-Р-Р!','Мой хвост!','Кошки падают на лапы! Обычно…','Это не я, это камень!'],bear:['Ой, мёд пролил!','Я ещё не проснулся!','Кто поставил сюда камень?!','Всё, обратно в спячку!'],bruno:['Гав! Я в порядке!','Кого спасать? Меня?!','Какао не пролил!','Это была кошка?!']};

/* ---------- сохранение (старые сохранения подхватываются) ---------- */
const clamp0=(v,a,b)=>Math.max(a,Math.min(b,v|0||a));
/* приложение 1.0 хранило прогресс в другом месте: забираем его один раз, если здесь ещё пусто */
try{const old=window.AppNative&&AppNative.takeOld();if(old&&old!=='null'&&!localStorage.getItem(KEY))localStorage.setItem(KEY,JSON.parse(old))}catch(e){}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
/* чистое сохранение: с него начинает новый игрок */
const fresh=()=>({coins:0,gems:0,level:1,up:{sling:0,sled:0,income:0,rocket:0},part:{sling:0,sled:0,income:0,rocket:0},lang:'ru',chest:0,day:'',quests:[],bonus:false,
  heroes:['penguin'],boards:['tube'],hero:'penguin',board:'tube',best:0,speed:0,mute:false,music:true,quality:'auto',fps:false,chicks:0,town:{},got:0,took:[],tales:[],week:-1,wq:[],wbonus:false,days:{n:0,last:0},hats:[],hat:'',hx:{},max:1,done:[],ch:{},
  ghost:null,showGhost:true,runs:0,liked:false,story:false,bank:0,bipFrom:0,kit:null,mode:'',hdone:[],token:[],devil:0,elb0:-1,mon0:-1,hdonM:[],tell:0,qver:'',brk:0,mts:MOUNTS.length,rules:0}); /* mts — о скольких горах игроку уже рассказали */
/* поле испорчено (не тот тип) — берём начальное, чтобы игра всегда открывалась */
const S=(()=>{const f=fresh(),o=load(),kind=v=>Array.isArray(v)?'list':typeof v;if(!o||kind(o)!=='object')return f;for(const k in f)if(k in o&&f[k]!==null&&(o[k]===null||kind(o[k])!==kind(f[k])))delete o[k];const r=Object.assign(f,o);if(!('mts' in o)&&r.runs)r.mts=1;return r})();
/* режим «Вдвоём» (duo.js). Пока едет гонка, в S лежат временные навыки, поэтому ничего не сохраняем */
const DUO={on:false};
function save(){if(DUO.on)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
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
const deepAt=l=>!!MOUNTS[chapOf(l).mt].deep, capAt=l=>deepAt(l)?chapOf(l).no*2:MAX_UP;
/* у каждой главы свои навыки, рекорд и призрак; пройденную главу можно открыть снова и ничего не потерять */
const blank=()=>({up:{sling:0,sled:0,income:0,rocket:0},part:{sling:0,sled:0,income:0,rocket:0},best:0,got:0,took:[],ghost:null});
/* глава пройдена ещё в старой версии, навыков не осталось: даём хорошие, чтобы было на чём кататься */
const passedKit=(l=1)=>{const v=deepAt(l)?10:4;return{up:{sling:v,sled:v,income:v,rocket:7}}};
/* в v16 таким главам давали по 3, до финиша чуть не хватало */
{const old=o=>Object.values(o).every(v=>v===3);if(S.level<S.max&&old(S.up))Object.assign(S,passedKit());for(const n in S.ch)if(+n<S.max&&S.ch[n].up&&old(S.ch[n].up))Object.assign(S.ch[n],passedKit())}
if(S.rules<4){
  const none=o=>!Object.values(o).some(v=>v);
  if(S.level<S.max&&none(S.up))Object.assign(S,passedKit());
  for(const n in S.ch)if(+n<S.max&&none(S.ch[n].up))Object.assign(S.ch[n],passedKit());
  S.rules=4;save();
}
/* v25: одна жизнь, навыки на всю гору, алмазы за уровни. Шахдаг остаётся как был: главы, рекорды, алмазы. Кто уже на Базардюзю, проходит его заново с нулевыми навыками, монетами и алмазами. Копия старого сохранения остаётся */
let newRules='';
if(S.rules<6){
  const top=MOUNTS[0].n;let o=S;
  if(S.rules<5){if(S.runs)try{localStorage.setItem(KEY+'-v24',localStorage.getItem(KEY))}catch(e){}}
  else try{const b=JSON.parse(localStorage.getItem(KEY+'-v24'));if(b&&b.max>=S.max&&Array.isArray(b.done)&&b.ch&&b.up)o=Object.assign({},S,b,{gems:S.gems,coins:S.coins})}catch(e){} /* проверочная версия обнулила и Шахдаг: возвращаем из копии */
  if(S.rules<5||o!==S){
    const max=clamp0(Math.max(o.max,o.level),1,CHAPTERS),baz=max>top||o.done.includes(top),ch={};
    for(let n=1;n<=Math.min(max,top);n++){const c=n===o.level?o:o.ch[n]||{};ch[n]={best:+c.best||0,got:c.got|0,took:Array.isArray(c.took)?c.took:[],ghost:null}}
    if(S.runs)newRules=baz?'baz':'shah';
    if(baz){if(max<=top)S.bank+=S.coins;Object.assign(S,blank(),{coins:0,gems:0,level:top+1,max:top+1,ch})}
    else{ /* навыки теперь общие на гору: не меньше, чем нужно в этой главе */
      const k=max===o.level?o:o.ch[max]||blank(),up=Object.assign(blank().up,k.up),part=Object.assign(blank().part,k.part);
      for(const q of['sled','sling'])up[q]=Math.max(up[q],Math.min(4,max-1));for(const q in up)if(q==='rocket'||up[q]>=4)part[q]=0;
      const c=ch[max];delete ch[max];Object.assign(S,{level:max,max,ch,up,part},c)}
    Object.assign(S,{kit:null,done:Array.from({length:S.max-1},(_,i)=>i+1),day:'',week:-1,quests:[],wq:[]});
  }
  S.rules=6;save();
}
/* Эльбрус вырос, и у навыков теперь 10 уровней: гору проходят заново. Прежние горы, герои, птенцы, алмазы и жетон остаются, монеты уходят в копилку деревни */
if(S.rules<7){
  const e0=MOUNTS[2].from,mx=clamp0(Math.max(S.max,S.level),1,CHAPTERS);
  if(mx>=e0){
    const here=S.level>=e0,old={...S.ch};if(here)old[S.level]={got:S.got};
    for(const n in S.ch)if(+n>=e0)delete S.ch[n];
    for(const n in old)if(+n>=e0)S.ch[n]={best:0,got:(old[n].got|0)&~3,took:[],ghost:null}; /* спасённые птенцы второй раз не считаются, алмазы лежат снова */
    S.bank+=S.coins;S.coins=0;S.kit=null;S.hdone=[];S.max=e0;S.done=S.done.filter(n=>n<e0);
    if(here){const c=S.ch[e0]||{};delete S.ch[e0];Object.assign(S,blank(),c,{level:e0})}
    if(S.runs)newRules='deep';
  }
  S.rules=7;save();
}
S.max=clamp0(Math.max(S.max,S.level),1,CHAPTERS);S.level=clamp0(S.level,1,S.max);
function goChapter(n){
  if(n<1||n>S.max||n===S.level)return false;
  /* навыки одни на всю гору. На горах, которые уже пройдены, всё прокачано */
  const top=chapOf(S.max).mt;S.ch[S.level]={best:S.best,got:S.got,took:S.took,ghost:S.ghost};
  if(chapOf(S.level).mt===top)S.kit={up:S.up,part:S.part};
  Object.assign(S,blank(),chapOf(n).mt===top?S.kit||{}:passedKit(n),S.ch[n]);if(chapOf(n).mt===top)S.kit=null;delete S.ch[n];S.level=n;save();return true;
}
const allDone=()=>S.done.length>=CHAPTERS;
/* прошёл все прежние горы, а теперь появилась новая: открываем её первую главу. Монеты, как при любом переходе, уходят в копилку деревни */
let newMount=0;
if(S.max<CHAPTERS&&S.done.includes(S.max)){newMount=S.coins;S.bank+=S.coins;S.coins=0;S.max++;S.kit=null;S.mode='';goChapter(S.max);newMount=newMount||-1}
if(chapOf(S.max).mt>=2&&S.elb0<0){S.elb0=S.chicks;save()}
if(chapOf(S.max).mt>=3&&S.mon0<0){S.mon0=S.chicks;save()}
/* вышла новая версия: невыполненные задания раздаём заново, взятые остаются */
if(S.qver!==VER){if(S.quests.every(q=>!q.got&&q.p<q.n))S.day='';if(S.wq.every(q=>!q.got&&q.p<q.n))S.week=-1;S.qver=VER;save()}
/* свободный заезд в пройденной главе: свои старые навыки, но на трассе ни монет, ни алмазов, ни птенцов, не идут опыт и задания. Платит только самая дальняя открытая глава, а когда пройдены все, свободные заезды везде */
const isReplay=()=>S.level<S.max||allDone();
/* взятый алмаз больше не появляется; в пройденной главе считается, что собрано всё */
const gemTaken=i=>isReplay()||i===0&&hardOn()||!!(S.got>>i&1);
/* птенцы: биты S.got после двух алмазов. Монеты: место на трассе в S.took. Собрал один раз — в этой главе больше нет */
const kidTaken=i=>isReplay()||!!(S.got>>(2+i)&1), kidsLeft=()=>[...Array(KIDS).keys()].filter(i=>!kidTaken(i)).length;
const coinTaken=s=>isReplay()||S.took.includes(Math.round(s));
const bl=id=>S.town[id]||0;
const chestMs=()=>CHEST_MS-bl('tea')*TEA_MS;
/* сколько ждать ящика; часы телефона перевели назад — отсчёт начинается заново, а не застревает на сутки */
const chestLeft=()=>{const n=Date.now();if(S.chest>n)S.chest=n;return S.chest+chestMs()-n};
const theme=()=>chapOf(S.level);
/* трудный режим есть на Эльбрусе и Монблане. hdoneOf — какие главы горы пройдены в нём */
const hardOn=()=>theme().mt>=2&&S.mode==='hard', hdoneOf=mt=>mt===3?S.hdonM:S.hdone;
const rangeK=()=>hardOn()?theme().multH:theme().mult;
/* высота над морем в точке трассы s. Берём главу самой трассы: после финиша S.level уже следующая, а мы ещё стоим на этой */
const altAt=(s,l=TR.level)=>chapOf(l).top0-Math.max(0,s)/M;
const goalDist=()=>theme().len+(BAL.goalAdd||0);
const hardness=()=>(theme().hard||Math.min(1.65,.75+(S.level-1)*.18))*(hardOn()?1.42:1);
/* глубокая гора: 10 уровней вместо 4, в физике 10-й равен прежнему 4-му. На большой подъём в конце главы заезжают только санки не ниже deepNeed(): на Эльбрусе 2n-1, с Монблана нужен потолок главы 2n */
const deepOn=()=>!DUO.on&&deepAt(S.level), upK=()=>deepOn()?.4:1;
const deepNeed=()=>deepOn()?theme().no*2-(theme().mt>2?0:1):0, deepLack=()=>Math.max(0,deepNeed()-S.up.sled);
const tierOf=k=>k==='rocket'?Math.min(MAX_UP,Math.ceil(S.up[k]*4/7)):deepOn()?[1,3,5,10].filter(v=>S.up[k]>=v).length:Math.min(MAX_UP,S.up[k]);
const maxUp=k=>k==='rocket'?MAX_NITRO:DUO.on?MAX_UP:capAt(S.level); /* каждая ступень меняет вид */
/* прокачка как батарейка: 5 делений, и только с последним навык переходит на новый уровень */
const CELLS=5;
/* каждое следующее деление дороже */
const PRICE=[[30,40,50,60,70],[90,105,120,135,150],[190,220,250,280,310],[350,390,430,470,510]];
/* цена первого деления на каждом из 10 уровней */
const PRICE_DEEP=[34,40,47,49,51,53,55,57,59,62];
const price=(up,part,lv)=>deepAt(lv)?Math.round(PRICE_DEEP[Math.min(up,9)]*(1+Math.min(part,CELLS-1)*.12)*BAL.deepK/5)*5:Math.round(PRICE[Math.min(up,MAX_UP-1)][Math.min(part,CELLS-1)]*(1+chapOf(lv).mt*.3)/5)*5;
/* монеты — за деления батарейки. Полная батарейка: переход на новый уровень стоит 1 алмаз. Нитро качается только алмазами */
const gemCost=k=>S.up[k]>=maxUp(k)?0:k==='rocket'||S.part[k]>=CELLS?1:0; /* на глубокой горе алмаз стоит только первый из двух уровней главы, второй закрепляется сам (charge5). Санки всегда только за монеты: без них главу не пройти, и без алмаза игрок застрял бы */
const cost=k=>gemCost(k)?0:price(S.up[k],S.part[k],S.level);
const canUp=k=>S.up[k]<maxUp(k)&&S.gems>=gemCost(k)&&S.coins>=cost(k);
/* ПОДАРКИ (ящик, задания) считаются от цены самого дешёвого деления в самой дальней главе: в начале главы, когда навыки
   с нуля, подарок маленький, потом растёт вместе с ценами. Так одним ящиком новую главу не прокачать */
function giftBase(){const c=chapOf(S.level).mt===chapOf(S.max).mt?S:S.kit||blank(),l=allDone()?[]:Object.keys(c.up).filter(k=>k!=='rocket'&&c.up[k]<capAt(S.max)).map(k=>price(c.up[k],c.part[k],S.max));return l.length?Math.min(...l):75}
const gift=(k,lo,hi)=>Math.round(clamp(giftBase()*k,lo,hi)/5)*5;
/* застрял: батарейка полная, а алмазов нет. Тогда алмаз лежит в ящике */
const chestGem=()=>!S.gems&&!isReplay()&&['sled','sling','income'].some(k=>S.up[k]<maxUp(k)&&S.part[k]>=CELLS)?1:0;
const chestPay=()=>gift(.7+Math.random()*.3,15,90);
/* доход, иглу и удача складываются, а не умножаются друг на друга */
/* каждое деление батарейки уже немного помогает, алмаз закрепляет уровень */
const lvl=k=>k==='rocket'?S.up[k]:(S.up[k]+S.part[k]*.16)*upK();
const payMult=()=>1+lvl('income')*.15+bl('igloo')*.1+stat('luck')*.03;
/* true — батарейка заполнилась, навык стал сильнее */
function charge5(k){if(gemCost(k)){S.gems--;S.part[k]=0;S.up[k]++;return true}S.coins-=cost(k);S.part[k]++;if(deepOn()&&S.part[k]>=CELLS&&(k==='sled'||S.up[k]%2)){S.part[k]=0;S.up[k]++;return true}return false}
const turboTime=()=>2.5+S.up.rocket*.3+bl('shop')*.2;
/* обычный ход: сначала неспешно, со скольжением на каждый уровень чуть быстрее. Дальность от него не меняется, только скорость */
const pace=()=>(.8+lvl('sled')*.04)*HERO_PACE[S.hero];
/* прокачка героя: только алмазами, понемногу, остаётся навсегда. Очки, заработанные раньше опытом, можно потратить даром */
const heroX=(id=S.hero)=>S.hx[id]||(S.hx[id]={xp:0,lv:1,pts:0,add:{str:0,agi:0,end:0,luck:0}});
const stat=(k,id=S.hero)=>INBORN[id][k]+heroX(id).add[k];
const heroCost=(id=S.hero)=>2+Math.floor(Math.max(0,heroX(id).buy||0)/3);
const canHero=k=>stat(k)<STAT_MAX&&(heroX().pts>0||S.gems>=heroCost());
function heroUp(k){const h=heroX();if(h.pts>0)h.pts--;else{S.gems-=heroCost();h.buy=(h.buy||0)+1;h.lv++}h.add[k]++}
const push=()=>1+stat('str')*.006, uphill=()=>1/(1+stat('end')*.025);
const grip=()=>(1+stat('agi')*.03)*(S.hero==='goat'?1.12:1), windHold=()=>1-Math.min(.7,stat('agi')*.05), maxLives=()=>DUO.on?2:LIVES;
/* у каждого героя свой маленький плюс. Щит Бипа спасает жизнь, но скорость падает втрое */
const hopK=()=>S.hero==='bars'?1.2:1, carveK=()=>S.hero==='goat'||S.hero==='bars'?.5:1;
const glide=()=>S.hero==='penguin'?.94:1, SHIELD_KEEP=.33, SHIELD_TIME=1.6;
const SKILL={
  penguin:()=>L('Скользит чуть дальше других','Glides a little farther than the others'),
  goat:()=>L('Лучше рулит и держится в поворотах','Steers better and holds the turns'),
  bip:()=>L('Щит: один раз за заезд спасает от удара, но скорость резко падает','Shield: saves you from one hit per run, but you lose most of your speed'),
  bars:()=>L('Прыгает дальше и после прыжка едет быстрее. На поворотах теряет мало скорости','Jumps farther and lands faster. Loses little speed in turns'),
  bear:()=>L('Пробивает пузом снеговиков, комья и лёд, но теряет скорость. Едет медленнее. Камни и трещины опасны и для него','Smashes snowmen, snowballs and ice with his belly but loses speed. Slower than others. Rocks and crevasses still get him'),
  bruno:()=>L('Раз за заезд выкапывается из снега после удара и едет дальше. Приносит монеты, мимо которых проехал рядом. В пропасть лучше не падать','Once per run digs himself out after a crash and rides on. Fetches coins you pass nearby. Falling into the abyss still ends the run')};
const bipChicks=()=>S.chicks;
/* барс и медведь живут на Эльбрусе: открываются за птенцов, спасённых именно там */
const ELB_NEED={bars:4,bear:10}, elbChicks=()=>S.elb0<0?0:Math.max(0,S.chicks-S.elb0);
function unlockElb(){if(S.elb0<0&&chapOf(S.max).mt>=2){S.elb0=S.chicks;save()}return Object.keys(ELB_NEED).filter(id=>!S.heroes.includes(id)&&S.elb0>=0&&elbChicks()>=ELB_NEED[id]&&S.heroes.push(id)).concat(unlockMon())}
/* сенбернар живёт на Монблане */
const MON_NEED=6, monChicks=()=>S.mon0<0?0:Math.max(0,S.chicks-S.mon0);
function unlockMon(){if(S.mon0<0&&chapOf(S.max).mt>=3){S.mon0=S.chicks;save()}if(S.heroes.includes('bruno')||S.mon0<0||monChicks()<MON_NEED)return[];S.heroes.push('bruno');return['bruno']}
function unlockBip(){if(S.heroes.includes('bip')||bipChicks()<BIP_NEED)return false;S.heroes.push('bip');S.boards.push('tray');return true}
const kmh=v=>Math.round(v*1.8);
