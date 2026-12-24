'use strict';
/* ---------- iPhone: подсказка «поставь игру на экран». Только на сайте и только если игру открыли в браузере, а не с иконки.
   Показываем до игры: у иконки своё сохранение, прогресс из Safari в неё не переходит ---------- */
function iosHint(kind){ /* safari | chrome | inapp */
  const box=document.createElement('div');box.id='ios';
  const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const steps=kind==='inapp'?[L('Открой эту страницу в <b>Safari</b>: нажми <b>⋯</b> или значок компаса','Open this page in <b>Safari</b>: tap <b>⋯</b> or the compass icon'),L('Там появится такая же подсказка','You will see this guide again there')]
    :[L(`Нажми <b>Поделиться</b> ${share}. Не видно? Сначала нажми <b>⋯</b>`,`Tap <b>Share</b> ${share}. Can't see it? Tap <b>⋯</b> first`),L('Выбери <b>На экран «Домой»</b> (список можно листать вниз)','Choose <b>Add to Home Screen</b> (scroll the list down)'),L('Нажми <b>Добавить</b> и открой игру с иконки','Tap <b>Add</b> and open the game from its icon')];
  box.innerHTML=`<div class="ib"><img src="icons/apple-180.png" alt=""><h2>${L('Поставь игру на iPhone','Put the game on your iPhone')}</h2><ol>${steps.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>
    <small>${L('Сначала поставь, потом играй: прогресс отсюда в иконку не переходит.','Add it first, then play: progress made here does not move to the icon.')}</small><button>${L('Играть так','Play here')}</button></div>${kind==='inapp'?'':`<i class="${kind==='chrome'||innerWidth>700?'up':''}">${kind==='chrome'||innerWidth>700?'⬆':'⬇'}</i>`}`;
  document.body.appendChild(box);
  box.querySelector('button').onclick=()=>{box.remove();try{localStorage.setItem(KEY+'-ios',Date.now())}catch(e){}};
}
function iosCheck(){
  if(!isIOS||window.AppNative||navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)return;
  let at=0;try{at=+localStorage.getItem(KEY+'-ios')||0}catch(e){}if(Date.now()-at<3*864e5)return;
  const u=navigator.userAgent;iosHint(/CriOS|EdgiOS|FxiOS/.test(u)?'chrome':/Version\/.*Safari\//.test(u)?'safari':'inapp');
}
if(cupSite&&!window.__test)iosCheck();
