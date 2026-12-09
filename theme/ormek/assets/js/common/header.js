/** Шапка: скрытие при прокрутке вниз, мобильное меню, счётчик корзины */
(function () {
  'use strict';

  var header = document.querySelector('.header');
  if (!header) return;

  var nav = header.querySelector('.nav');
  var burger = header.querySelector('.header__burger');
  var counter = header.querySelector('.header__cart-count');

  /* --- hide on scroll --- */
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 8);

    var menuOpen = nav && nav.classList.contains('is-open');
    if (!menuOpen) {
      header.classList.toggle('is-hidden', y > lastY && y > 240);
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  /* --- mobile menu --- */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-menu-open', open);
    header.classList.remove('is-hidden');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', Shop.t(open ? 'menu.close' : 'menu.open'));
    document.body.classList.toggle('is-locked', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false);
    });

    window.matchMedia('(min-width: 901px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* --- cart counter --- */
  function renderCount(bump) {
    if (!counter || !window.Shop || !Shop.cart) return;
    var count = Shop.cart.count();
    counter.textContent = count > 99 ? '99+' : String(count);
    counter.classList.toggle('is-filled', count > 0);
    counter.closest('a').setAttribute('aria-label', Shop.t('cart.label', { count: count }));

    if (bump && count > 0) {
      counter.classList.remove('is-bumped');
      void counter.offsetWidth;
      counter.classList.add('is-bumped');
    }
  }

  renderCount(false);
  document.addEventListener('cart:change', function () { renderCount(true); });
})();
