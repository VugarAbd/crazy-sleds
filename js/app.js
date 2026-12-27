'use strict';
/* ---------- игра как приложение ----------
   Android: пауза при сворачивании, кнопка «назад», сигнал «запустилась без ошибок» (AppNative из MainActivity.java)
   Сайт на GitHub Pages: sw.js, чтобы игра с иконки на экране (iPhone, Android) открывалась и без интернета */
if(!window.AppNative&&!window.__test&&location.hostname.endsWith('github.io')&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
/* турнир: проверить сразу после запуска и потом раз в 10 минут */
if(!window.__test){setTimeout(cupBoot,2500);setInterval(()=>{if(st==='menu'&&!document.hidden)cupBoot()},6e5)}
if(window.AppNative)(()=>{
  const css=document.createElement('style');
  css.textContent='#top{top:calc(20px + env(safe-area-inset-top))}*{-webkit-user-select:none;user-select:none}';
  document.head.appendChild(css);
  const pause=()=>{if(st==='run'&&!paused&&!DUO.on){paused=true;modal(L('Пауза','Paused'),L('Нажми ОК и лети дальше','Press OK and keep going'),()=>paused=false)}};
  window.appPause=()=>{dropDrag();pause();if(ac)ac.suspend()};
  window.appResume=()=>{if(ac)ac.resume()};
  /* true — игра сама разобралась с «назад», false — можно выходить */
  window.appBack=()=>{
    if(window.splashSkip&&splashSkip())return true;
    if(window.storyBack&&storyBack())return true;
    if(!$('modal').classList.contains('hide')){if(!$('modal').classList.contains('must'))$('mOk').click();return true}
    if(DUO.on){duoGiveUp();return true}
    if(st==='run'){pause();return true}
    if(st==='aim'){toMenu();return true}
    if(st==='chest'){if(!$('rewardOk').classList.contains('hide'))$('rewardOk').click();else if(chestS&&!chestS.phase)toMenu();return true}
    return st!=='menu';
  };
  /* можно ли прямо сейчас перезагрузить игру ради новой версии */
  window.appFree=()=>st==='menu'&&$('modal').classList.contains('hide')&&!window.storyHold&&!window.splashHold;
  AppNative.ready();
})();
