'use strict';
/* ---------- КОНФИДЕНЦИАЛЬНОСТЬ И ПРАВИЛА. Один текст для окна в игре и для страницы privacy.html.
   Меняешь, что игра отправляет в базу (cup.js, stats.js), поменяй и текст, и дату ---------- */
const LEGAL_MAIL='https://github.com/vugarabd/crazy-sleds/issues';
const LEGAL={
ru:`<p><b>Коротко:</b> игра не знает, кто ты. Она не спрашивает имя, номер, почту и место, не показывает рекламу и ничего не продаёт.</p>
<h3>1. Кто сделал игру</h3><p>«Безумные Сани» (Crazy Sleds) сделал VugiSoft. Это бесплатная любительская игра. Вопрос или просьба: <span class="ml">${LEGAL_MAIL.slice(8)}</span></p>
<h3>2. Что остаётся в телефоне</h3><p>Прогресс, монеты, герои и настройки хранятся только на твоём устройстве.</p>
<h3>3. Ник и турнир</h3><p>Чтобы двух одинаковых ников не было, в базу уходят твой ник, день, когда ты его выбрал, и случайный номер, который игра выдаёт телефону. Если ты сам вступил в турнир, ещё и герой, значок за трудный режим, метры, монеты, число заездов и время отправки. Ники и таблицу турнира могут видеть все. Не пиши в нике настоящее имя и фамилию.</p>
<h3>4. Статистика</h3><p>Только если ты разрешил. Уходят: сколько минут и заездов, самая дальняя глава, версия игры, вид устройства (Android, iPhone или сайт), первый и последний день в игре, ник и тот же случайный номер. Это видит только автор, чтобы понимать, сколько людей играет и что чинить.</p>
<h3>5. Чего игра не собирает</h3><p>Имя, телефон, почту, пароли, место, контакты, фото, звук с микрофона. Рекламы и рекламных счётчиков нет.</p>
<h3>6. Где это хранится</h3><p>В Google Firebase. Игра и обновления лежат на GitHub. Как и любой сайт, Google и GitHub видят IP-адрес, с которого пришёл запрос. Их серверы могут быть в другой стране.</p>
<h3>7. Сколько хранится и как удалить</h3><p>Пока ты не удалишь. Статистику можно выключить в настройках, а кнопка «Удалить мои данные» стирает твои строки из базы и освобождает ник. Удали данные до того, как удалишь игру: потом мы не сможем понять, какая строка твоя. Если автор закрыл тебе турнир, останется только отметка об этом со случайным номером.</p>
<h3>8. Дети</h3><p>Играть можно без турнира и без статистики, а ник придумает кнопка 🎲. Если ты ещё маленький, спроси родителей, прежде чем включать их. Родители могут всё выключить и удалить в настройках.</p>
<h3>9. Правила турнира</h3><p>Играй честно. Грубый ник автор может убрать, накрученные очки обнулить, а за обман закрыть турнир. Кататься это не мешает. Призы только внутри игры, на деньги их обменять нельзя.</p>
<h3>10. Права</h3><p>© 2026 VugiSoft. Все права защищены. Игру, её название, иконку, героев и код нельзя копировать, продавать и выдавать за свои без разрешения автора. Делиться ссылкой на игру можно и нужно. Внутри работает библиотека three.js (© Three.js Authors, лицензия MIT).</p>
<h3>11. Ответственность</h3><p>Игра даётся бесплатно и «как есть»: в ней могут быть ошибки. Это не отменяет прав, которые даёт тебе закон твоей страны.</p>
<h3>12. Изменения</h3><p>Если игра начнёт отправлять что-то новое, этот текст изменится, и она спросит снова. Дата: 24.12.2026.</p>`,
en:`<p><b>In short:</b> the game does not know who you are. It never asks for your name, number, email or location, shows no ads and sells nothing.</p>
<h3>1. Who made the game</h3><p>Crazy Sleds («Безумные Сани») is made by VugiSoft. It is a free hobby game. Questions and requests: <span class="ml">${LEGAL_MAIL.slice(8)}</span></p>
<h3>2. What stays on your phone</h3><p>Progress, coins, heroes and settings are kept only on your device.</p>
<h3>3. Nickname and tournament</h3><p>So that no two nicknames are the same, the database gets your nickname, the day you chose it and a random number the game gives your phone. If you choose to join the tournament, also your hero, metres, coins, number of runs and time of sending. Anyone can see nicknames and the tournament table. Do not use your real full name.</p>
<h3>4. Statistics</h3><p>Only if you allowed it. Sent: minutes and runs played, furthest chapter, game version, kind of device (Android, iPhone or website), first and last day in the game, your nickname and the same random number. Only the author sees it, to know how many people play and what to fix.</p>
<h3>5. What the game never collects</h3><p>Name, phone number, email, passwords, location, contacts, photos, microphone. There are no ads and no ad trackers.</p>
<h3>6. Where it is stored</h3><p>In Google Firebase. The game and its updates are on GitHub. Like any website, Google and GitHub see the IP address a request comes from. Their servers may be in another country.</p>
<h3>7. How long, and how to delete</h3><p>Until you delete it. You can turn statistics off in settings, and “Delete my data” removes your rows from the database and frees your nickname. Do it before you uninstall the game: afterwards we cannot tell which row is yours. If the author closed the tournament for you, only that mark with the random number remains.</p>
<h3>8. Children</h3><p>You can play without the tournament and without statistics, and the 🎲 button makes up a nickname. If you are a child, ask your parents before turning them on. Parents can turn off and delete everything in settings.</p>
<h3>9. Tournament rules</h3><p>Play fair. The author may remove a rude nickname, reset cheated points and close the tournament to cheaters. You can still ride. Prizes exist only inside the game and cannot be exchanged for money.</p>
<h3>10. Rights</h3><p>© 2026 VugiSoft. All rights reserved. The game, its name, icon, heroes and code may not be copied, sold or passed off as your own without the author's permission. Sharing the link is welcome. The game uses three.js (© Three.js Authors, MIT licence).</p>
<h3>11. Liability</h3><p>The game is free and provided “as is”: it may have bugs. This does not take away the rights your local law gives you.</p>
<h3>12. Changes</h3><p>If the game starts sending something new, this text will change and it will ask you again. Date: 24 December 2026.</p>`};
