/* Игра без интернета, когда она стоит иконкой на экране телефона. Номер и список файлов вписывает tools/release.py.
   Новая версия скачивается в фоне и включается, когда игру закрыли и открыли снова: старые и новые файлы не смешиваются. */
const V='43',NAME='crazy-sleds-'+V,FILES=['./','game.js','index.html','js/legal.js','js/memdata.js','privacy.html','style.css','three.min.js','manifest.webmanifest','icons/icon-192.png','icons/apple-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f+'?v='+V,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('crazy-sleds-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/version\.(txt|sig)$/.test(u.pathname))return;
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
