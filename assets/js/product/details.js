/** Product — плавное раскрытие аккордеона (<details>) */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.accordion__item').forEach(function (item) {
    var summary = item.querySelector('.accordion__summary');
    var content = item.querySelector('.accordion__content');
    var animation = null;

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (animation) animation.cancel();

      if (item.open) {
        animation = content.animate(
          [{ height: content.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 320, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
        );
        animation.onfinish = function () { item.open = false; animation = null; };
      } else {
        item.open = true;
        var height = content.offsetHeight;
        animation = content.animate(
          [{ height: '0px', opacity: 0 }, { height: height + 'px', opacity: 1 }],
          { duration: 380, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
        );
        animation.onfinish = function () { animation = null; };
      }
    });
  });
})();
