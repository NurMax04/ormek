/**
 * Появление элементов при прокрутке.
 * <div data-reveal>…</div>; задержка — data-reveal-delay="0.1" (сек.)
 * Для групп: data-reveal-stagger на родителе — дети получают нарастающую задержку.
 */
(function () {
  'use strict';

  document.querySelectorAll('[data-reveal-stagger]').forEach(function (group) {
    var step = parseFloat(group.getAttribute('data-reveal-stagger')) || 0.08;
    Array.prototype.forEach.call(group.querySelectorAll('[data-reveal]'), function (el, index) {
      el.style.setProperty('--reveal-delay', (index % 8) * step + 's');
    });
  });

  var items = document.querySelectorAll('[data-reveal]');

  items.forEach(function (el) {
    var delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', delay + 's');
  });

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  items.forEach(function (el) { observer.observe(el); });
})();
