'use strict';
/* ---------- СВЯЗЬ ДЛЯ РЕЖИМА «ВДВОЁМ». Три способа, у всех одинаковые команды:
   rtNet   — Firebase Realtime Database через WebSocket, без библиотек (сайт и приложение);
   roomNet — комната Claude, чтобы проверять игру по приватной ссылке;
   botNet  — соперник Аркадий, живёт прямо в телефоне (в duobot.js).
   net.make(pal) → комната; net.join(code,pal) → комната или ошибка 'none' | 'full' | 'off'.
   Комната: code, side ('a' хозяин, 'b' гость), set(ключ, строка), leave(). pal(ключ, строка) — что прислал друг, ключ '' и null — друг вышел.
   Адрес базы вписан сюда, защищают её правила firebase/database.rules.json ---------- */
const DUO_DB='wss://crazy-sleds-default-rtdb.europe-west1.firebasedatabase.app', DUO_NS='crazy-sleds-default-rtdb';
const DUO_ABC='ABCEHKMPTX23456789'; /* без похожих знаков: такие буквы одинаковы в русской и английской раскладке */
const duoCode=()=>Array.from({length:4},()=>DUO_ABC[Math.random()*DUO_ABC.length|0]).join('');
const DUO_RU={А:'A',В:'B',С:'C',Е:'E',Н:'H',К:'K',М:'M',Р:'P',Т:'T',Х:'X'};
const duoCodeFix=v=>String(v||'').toUpperCase().replace(/./gu,c=>DUO_RU[c]||c).replace(new RegExp('[^'+DUO_ABC+']','g'),'').slice(0,4);
const duoErr=c=>Object.assign(Error(c),{duo:c}), duoWaitMs=ms=>new Promise(r=>setTimeout(r,ms));

const duoPeek=v=>{try{return JSON.parse(v)||{}}catch(e){return{}}}; /* настройки комнаты до входа: pt — комната на 3–4, to — уже играют вдвоём */

/* ---------- Firebase: маленький клиент ---------- */
const RT={ws:null,ready:false,n:0,cb:{},buf:null,skew:0,subs:new Map(),mine:new Map(),want:false,fails:0,wait:0,ping:0,ups:[]};
const rtNow=()=>Date.now()+RT.skew;
function rtSend(a,b,cb){if(!RT.ws||RT.ws.readyState!==1)return false;const r=++RT.n;if(cb)RT.cb[r]=cb;RT.ws.send(JSON.stringify({t:'d',d:{r,a,b}}));return true}
const rtAsk=(a,b)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(duoErr('off')),9000);if(!rtSend(a,b,m=>{clearTimeout(t);m.s==='ok'?ok(m.d):no(duoErr(m.s==='permission_denied'?'denied':'off'))})){clearTimeout(t);no(duoErr('off'))}});
function rtPath(o,parts,v){ /* положить значение глубоко внутрь копии данных */
  if(!parts.length)return v;const[k,...rest]=parts,q=o&&typeof o==='object'?{...o}:{},x=rtPath(q[k],rest,v);if(x===null||x===undefined)delete q[k];else q[k]=x;return Object.keys(q).length?q:null}
function rtPush(p,d,merge){
  const at=p.split('/').filter(Boolean);
  for(const[path,s]of RT.subs){const own=path.split('/');if(!own.every((k,i)=>at[i]===k))continue;
    const sub=at.slice(own.length);if(merge)for(const k in d)s.v=rtPath(s.v,[...sub,...k.split('/')],d[k]);else s.v=rtPath(s.v,sub,d);s.fn(s.v)}
}
function rtMsg(text){
  if(RT.buf){RT.buf.s+=text;if(--RT.buf.n>0)return;text=RT.buf.s;RT.buf=null}
  else if(text.length<=6&&/^\d+$/.test(text)){RT.buf={n:+text,s:''};return}
  let m;try{m=JSON.parse(text)}catch(e){return}
  if(m.t==='c'){const c=m.d||{};
    if(c.t==='h'){RT.skew=(c.d.ts||Date.now())-Date.now();rtHello()}
    else if(c.t==='r'){RT.host=String(c.d);RT.ws.close()} /* база просит перейти на другой адрес */
    else if(c.t==='s'||c.t==='e')RT.ws.close();
    return}
  const d=m.d;if(!d)return;
  if(d.r!==undefined){const f=RT.cb[d.r];delete RT.cb[d.r];if(f)f(d.b||{});return}
  if(d.a==='d'||d.a==='m')rtPush(String(d.b.p),d.b.d===undefined?null:d.b.d,d.a==='m');
  else if(d.a==='ac'){cupTok=null;RT.ws.close()}
}
function rtBack(p,n=0){const v=RT.mine.get(p);if(!v||!RT.ready)return;rtSend('o',{p:'/'+p,d:null});rtSend('p',{p:'/'+p,d:v},m=>{if(m.s==='permission_denied'&&n<12)setTimeout(()=>rtBack(p,n+1),2000)})}
async function rtHello(){
  const ws=RT.ws;
  try{await cupLogin();if(ws!==RT.ws)return;await rtAsk('auth',{cred:cupTok.id})}catch(e){if(ws===RT.ws)ws.close();return}
  if(ws!==RT.ws)return;RT.ready=true;RT.fails=0;
  for(const[p]of RT.mine)rtBack(p)
  for(const[p]of RT.subs)rtSend('q',{p:'/'+p,h:''});
  RT.ups.splice(0).forEach(f=>f(true));
}
function rtOpen(){
  RT.want=true;if(RT.ws)return;clearTimeout(RT.wait);
  const test=cupTest&&cupTest.rt;let ws;
  try{ws=RT.ws=new WebSocket(test||(RT.host?'wss://'+RT.host:DUO_DB)+'/.ws?v=5&ns='+DUO_NS)}catch(e){RT.ws=null;RT.ups.splice(0).forEach(f=>f(false));return}
  const slow=setTimeout(()=>{if(!RT.ready)ws.close()},10000);
  ws.onmessage=e=>{if(ws===RT.ws)rtMsg(String(e.data))};
  ws.onclose=()=>{clearTimeout(slow);if(ws!==RT.ws)return;RT.ws=null;RT.ready=false;RT.buf=null;const cb=RT.cb;RT.cb={};for(const k in cb)cb[k]({s:'closed'});
    RT.ups.splice(0).forEach(f=>f(false));if(!RT.subs.size&&!RT.mine.size)RT.want=false;if(RT.want)RT.wait=setTimeout(rtOpen,Math.min(20000,600*2**RT.fails++))};
  clearInterval(RT.ping);RT.ping=setInterval(()=>{if(RT.ws&&RT.ws.readyState===1)RT.ws.send('0')},40000);
}
function rtClose(){RT.want=false;clearTimeout(RT.wait);clearInterval(RT.ping);RT.subs.clear();RT.mine.clear();const w=RT.ws;RT.ws=null;RT.ready=false;RT.cb={};if(w)w.close()}
/* готова ли связь: ждём одну попытку */
const rtUp=async()=>{if(RT.ready)return;await new Promise((ok,no)=>{RT.ups.push(y=>y?ok():no(duoErr('off')));rtOpen()})};
function rtOn(p,fn){RT.subs.set(p,{v:null,fn});return rtAsk('q',{p:'/'+p,h:''})}
function rtOff(p){if(RT.subs.delete(p))rtSend('n',{p:'/'+p})}
/* своя строка: при обрыве база стирает её сама, после возврата кладём снова */
async function rtOwn(p,v){await rtAsk('p',{p:'/'+p,d:v});rtSend('o',{p:'/'+p,d:null});RT.mine.set(p,v)}
function rtDrop(p){if(!RT.mine.delete(p))return;rtSend('oc',{p:'/'+p,d:null});rtSend('p',{p:'/'+p,d:null})}

const rtNet={
  now:rtNow,
  async room(code,side,pal){
    const at=`rooms/${code}/`,mine=at+side,his=at+(side==='a'?'b':'a');let old={},had=false;
    const hear=v=>{v=v&&typeof v==='object'?v:{};if(!v.u){if(had){had=false;old={};pal('',null)}return}had=true;for(const k in v)if(k!=='u'&&v[k]!==old[k])pal(k,String(v[k]));old=v};
    return{code,side,hear,his,
      set(k,v){const o=RT.mine.get(mine);if(!o)return;o[k]=v;if(RT.ready)rtSend('p',{p:`/${mine}/${k}`,d:v})},
      leave(){rtOff(his);rtDrop(mine)}}},
  /* комната на 3–4: слушаем всех остальных, pal получает третьим, от кого пришло */
  async many(code,side,pal){
    const mine=`rooms/${code}/${side}`,rest=[...'abcd'].filter(s=>s!==side),ear=s=>{let old={},had=false;return v=>{v=v&&typeof v==='object'?v:{};if(!v.u){if(had){had=false;old={};pal('',null,s)}return}
      if(had&&old.u!==v.u){old={};pal('',null,s)}had=true;for(const k in v)if(k!=='u'&&v[k]!==old[k])pal(k,String(v[k]),s);old=v}};
    return{code,side,party:true,async listen(){for(const s of rest)await rtOn(`rooms/${code}/${s}`,ear(s))},
      set(k,v){const o=RT.mine.get(mine);if(!o)return;o[k]=v;if(RT.ready)rtSend('p',{p:`/${mine}/${k}`,d:v})},
      leave(){for(const s of rest)rtOff(`rooms/${code}/${s}`);rtDrop(mine)}}},
  async make(pal,party){
    await rtUp();
    if(party)for(let i=0;i<6;i++){const code=duoCode(),r=await rtNet.many(code,'a',pal);try{await rtOwn(`rooms/${code}/a`,{u:cupMe().uid})}catch(e){if(e.duo==='denied'&&i<5)continue;throw duoErr('off')}await r.listen();return r}
    for(let i=0;i<6;i++){const code=duoCode(),r=await rtNet.room(code,'a',pal);try{await rtOwn(`rooms/${code}/a`,{u:cupMe().uid})}catch(e){if(e.duo==='denied'&&i<5)continue;throw duoErr('off')}await rtOn(r.his,r.hear);return r}
    throw duoErr('off')},
  async join(code,pal){
    await rtUp();const r=await rtNet.room(code,'b',pal);let first=null;const queue=[];
    await rtOn(r.his,v=>{if(first===null)first=v||false;queue.push(v);if(r.go)r.hear(v)});
    if(!first){rtOff(r.his);throw duoErr('none')}
    const c=duoPeek(first.c);if(c.to){rtOff(r.his);throw duoErr('full')}
    if(c.pt){rtOff(r.his);for(const s of'bcd'){try{await rtOwn(`rooms/${code}/${s}`,{u:cupMe().uid})}catch(e){if(e.duo==='denied')continue;throw duoErr('off')}const q=await rtNet.many(code,s,pal);await q.listen();return q}throw duoErr('full4')}
    try{await rtOwn(`rooms/${code}/b`,{u:cupMe().uid})}catch(e){rtOff(r.his);throw duoErr(e.duo==='denied'?'full':'off')}
    r.go=true;setTimeout(()=>r.hear(queue[queue.length-1]));return r},
  /* кто сейчас в игре и вызовы */
  lobby:null,
  async enter(me,list,call){
    await rtUp();const uid=cupMe().uid;rtNet.lobby={uid};
    await rtOwn('on/'+uid,me);
    await rtOn('on',v=>{if(rtNet.lobby)list(Object.entries(v||{}).filter(([k,o])=>k!==uid&&o&&o.n).map(([k,o])=>({id:k,n:o.n,h:o.h})))});
    await rtOn('inv/'+uid,v=>{if(!v||!v.code||!rtNet.lobby)return;rtSend('p',{p:'/inv/'+uid,d:null});if(rtNow()-v.t<40000)call({n:v.n,code:duoCodeFix(v.code)})})},
  /* только смотреть, кто в игре: хозяин комнаты на 3–4 */
  async watch(list){await rtUp();const uid=cupMe().uid;rtNet.lobby={uid};await rtOn('on',v=>{if(rtNet.lobby)list(Object.entries(v||{}).filter(([k,o])=>k!==uid&&o&&o.n).map(([k,o])=>({id:k,n:o.n,h:o.h})))})},
  exit(){if(!rtNet.lobby)return;const{uid}=rtNet.lobby;rtNet.lobby=null;rtOff('on');rtOff('inv/'+uid);rtDrop('on/'+uid)},
  call:(id,code,n)=>rtAsk('p',{p:'/inv/'+id,d:{from:cupMe().uid,n,code,t:{'.sv':'timestamp'}}}),
  stop(){rtNet.exit();rtClose()}
};

/* ---------- комната Claude: та же игра по приватной ссылке, на двух своих устройствах ---------- */
let claudeRoom=null;
const claudeUp=()=>claudeRoom||(claudeRoom=(async()=>{const r=window.claude&&claude.use?await Promise.race([claude.use('room'),duoWaitMs(9000)]):null;if(!r){claudeRoom=null;throw duoErr('off')}
  for(let i=0;i<25&&!r.connected();i++)await duoWaitMs(200);if(!r.connected()){claudeRoom=null;throw duoErr('off')}roomNet.top=r;return r})());
const claudeLink=()=>!roomNet.top||roomNet.top.connected();
const roomNet={
  top:null,
  now:null,
  async open(code,side,pal){
    const top=await claudeUp(),r=await top.join('duo-'+code.toLowerCase()).catch(()=>{throw duoErr('off')});let old={},had=false,who='';
    const others=()=>r.peers().filter(p=>!p.sameTab&&p.kind==='viewer');
    const hear=()=>{const l=others(),p=l.find(q=>q.peer===who)||l.find(q=>q.presence.side&&q.presence.side!==side);if(!p){if(had){had=false;who='';old={};pal('',null)}return}
      who=p.peer;had=true;for(const k in p.presence)if(k!=='side'&&p.presence[k]!==old[k])pal(k,String(p.presence[k]));old=p.presence};
    return{code,side,others,hear,un:null,room:r,set(k,v){r.presence({[k]:v}).catch(()=>{})},leave(){if(this.un)this.un();r.leave().catch(()=>{})}}},
  async many(code,side,pal){
    const top=await claudeUp(),r=await top.join('duo-'+code.toLowerCase()).catch(()=>{throw duoErr('off')}),was={};
    const others=()=>r.peers().filter(p=>!p.sameTab&&p.kind==='viewer');
    const q={code,side,others,party:true,un:null,room:r,set(k,v){r.presence({[k]:v}).catch(()=>{})},leave(){if(this.un)this.un();r.leave().catch(()=>{})},
      hear(){for(const s of'abcd'){if(s===q.side)continue;const p=others().find(o=>o.presence.side===s),w=was[s];if(w&&(!p||p.peer!==w.peer)){delete was[s];pal('',null,s)}
        if(p){const old=was[s]?was[s].v:{};was[s]={peer:p.peer,v:p.presence};for(const k in p.presence)if(k!=='side'&&p.presence[k]!==old[k])pal(k,String(p.presence[k]),s)}}}};return q},
  async make(pal,party){if(party){const r=await roomNet.many(duoCode(),'a',pal);r.set('side','a');r.un=r.room.onPeers(r.hear);return r}
    const r=await roomNet.open(duoCode(),'a',pal);r.set('side','a');r.un=r.room.onPeers(r.hear);return r},
  async join(code,pal){const r=await roomNet.open(code,'b',pal);let host=null;
    for(let i=0;i<20;i++){await duoWaitMs(200);host=r.others().find(p=>p.presence.side==='a');if(host&&i>5)break}
    if(!host){r.leave();throw duoErr('none')}const c=duoPeek(host.presence.c);if(c.to){r.leave();throw duoErr('full')}
    if(c.pt){const q=await roomNet.many(code,'',pal),free=()=>[...'bcd'].find(s=>!q.others().some(p=>p.presence.side===s));q.side=free();if(!q.side){q.leave();throw duoErr('full4')}q.set('side',q.side);
      await duoWaitMs(700);const me=q.room.peers().find(p=>p.sameTab);if(me&&q.others().some(p=>p.presence.side===q.side&&p.peer<me.peer)){q.side=free();if(!q.side){q.leave();throw duoErr('full4')}q.set('side',q.side)} /* двое вошли разом */
      q.un=q.room.onPeers(q.hear);return q}
    if(r.others().some(p=>p.presence.side==='b')){r.leave();throw duoErr('full')}
    r.set('side','b');r.un=r.room.onPeers(r.hear);return r},
  un:null,
  async enter(me,list,call){const top=await claudeUp();let seen='';await top.presence({n:me.n,h:me.h,call:null});if(roomNet.un)roomNet.un();
    roomNet.un=top.onPeers(({peers})=>{const my=peers.find(p=>p.sameTab);list(peers.filter(p=>!p.sameTab&&p.presence.n).map(p=>({id:p.peer,n:p.presence.n,h:p.presence.h})));
      for(const p of peers){const c=p.presence.call;if(my&&!p.sameTab&&c&&c.to===my.peer&&c.id!==seen){seen=c.id;call({n:p.presence.n,code:duoCodeFix(c.code)})}}})},
  async watch(list){const top=await claudeUp();if(roomNet.un)roomNet.un();roomNet.un=top.onPeers(({peers})=>list(peers.filter(p=>!p.sameTab&&p.presence.n).map(p=>({id:p.peer,n:p.presence.n,h:p.presence.h}))))},
  exit(){if(roomNet.un){roomNet.un();roomNet.un=null}claudeRoom&&claudeRoom.then(t=>t.presence({n:null})).catch(()=>{})},
  async call(id,code,n){const t=await claudeUp();await t.presence({n,call:{to:id,code,id:code+Date.now()}});setTimeout(()=>t.presence({call:null,n:null}).catch(()=>{}),15000)},
  stop(){roomNet.exit()}
};
const duoNet=()=>cupLive?rtNet:window.claude?roomNet:null;
