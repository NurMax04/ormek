/** Home — editorial: лёгкий параллакс большого фото */
(function () {
  'use strict';

  var media = document.querySelector('.editorial__media');
  var image = media && media.querySelector('.editorial__image');
  if (!image || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var active = false;
  var ticking = false;

  function update() {
    var rect = media.getBoundingClientRect();
    var vh = window.innerHeight;
    // прогресс от -1 (снизу) до 1 (сверху)
    var progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
    var shift = Math.max(-1, Math.min(1, progress)) * -5; // ±5% высоты
    image.style.transform = 'translate3d(0,' + (shift - 5).toFixed(2) + '%,0)';
    ticking = false;
  }

  function onScroll() {
    if (active && !ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  new IntersectionObserver(function (entries) {
    active = entries[0].isIntersecting;
    if (active) update();
  }).observe(media);

  window.addEventListener('scroll', onScroll, { passive: true });
})();
