/** Home — hero: запускает вступительную анимацию после загрузки главного фото */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  if (!hero) return;

  var image = hero.querySelector('.hero__image');
  var started = false;

  function start() {
    if (started) return;
    started = true;
    requestAnimationFrame(function () { hero.classList.add('is-loaded'); });
  }

  if (!image || image.complete) {
    start();
  } else {
    image.addEventListener('load', start, { once: true });
    image.addEventListener('error', start, { once: true });
    // не держим пользователя дольше 1.2 с, если сеть медленная
    setTimeout(start, 1200);
  }
})();
