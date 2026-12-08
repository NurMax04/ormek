/** Короткое уведомление внизу экрана. Shop.toast('Текст'); без ссылки на корзину — Shop.toast('Текст', { link: false }) */
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});
  var el = null;
  var timer = null;

  function build() {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML =
      '<span class="toast__text"></span>' +
      '<a class="toast__link" href="cart.html">' + Shop.t('cart.go') + '</a>';
    document.body.appendChild(el);
  }

  Shop.toast = function (message, options) {
    if (!el) build();
    el.querySelector('.toast__text').textContent = message;
    el.querySelector('.toast__link').hidden = Boolean(options && options.link === false);
    // перезапуск анимации, если тост уже показан
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');

    clearTimeout(timer);
    timer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3200);
  };
})();
