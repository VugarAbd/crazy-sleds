/* Игра без интернета, когда она стоит иконкой на экране телефона. Номер и список файлов вписывает tools/release.py.
   Новая версия скачивается в фоне и включается, когда игру закрыли и открыли снова: старые и новые файлы не смешиваются. */
const V='35',NAME='crazy-sleds-'+V,FILES=['./','index.html','js/admin.js','js/aframe.js','js/app.js','js/audio.js','js/bazar.js','js/config.js','js/cup.js','js/duo.js','js/duobot.js','js/duonet.js','js/elbmodels.js','js/elbrus.js','js/extreme.js','js/fork.js','js/fx.js','js/gfx.js','js/ghost.js','js/install.js','js/karniz.js','js/legal.js','js/main.js','js/models.js','js/mont.js','js/montmodels.js','js/mountain.js','js/nick.js','js/party.js','js/players.js','js/splash.js','js/stats.js','js/story.js','js/terrain.js','js/ui.js','js/weather.js','js/world.js','privacy.html','style.css','three.min.js','manifest.webmanifest','icons/icon-192.png','icons/apple-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f+'?v='+V,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('crazy-sleds-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/version\.(txt|sig)$/.test(u.pathname))return;
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
