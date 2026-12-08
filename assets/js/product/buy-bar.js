/** Product — липкая панель «В корзину» на мобильных, когда основная кнопка ушла за экран */
(function () {
  'use strict';

  var bar = document.querySelector('.buy-bar');
  var target = document.querySelector('.product-info__buy');
  if (!bar || !target || !('IntersectionObserver' in window)) return;

  var button = bar.querySelector('.buy-bar__button');
  var footer = document.querySelector('.footer');
  var buyVisible = true;
  var footerVisible = false;

  function update() {
    var show = !buyVisible && !footerVisible;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    button.tabIndex = show ? 0 : -1;
  }

  new IntersectionObserver(function (entries) {
    // показываем только когда кнопка ушла ВВЕРХ, а не ещё не доскроллена
    var entry = entries[0];
    buyVisible = entry.isIntersecting || entry.boundingClientRect.top > 0;
    update();
  }).observe(target);

  if (footer) {
    new IntersectionObserver(function (entries) {
      footerVisible = entries[0].isIntersecting;
      update();
    }).observe(footer);
  }

  button.addEventListener('click', function () {
    if (window.Shop && Shop.productForm) Shop.productForm.submit();
  });
})();
