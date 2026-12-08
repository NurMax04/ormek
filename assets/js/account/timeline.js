/**
 * Account — шкала этапов заказа (timeline) и бейдж статуса.
 * Общие для списка заказов и формы отслеживания.
 * WordPress: woocommerce/myaccount/view-order.php — статус $order->get_status(), даты из заметок заказа.
 */
(function () {
  'use strict';

  var Shop = window.Shop;
  if (!Shop) return;

  Shop.escapeHtml = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  Shop.statusBadge = function (status) {
    return '<span class="status status--' + status + '">' + Shop.t('status.' + status) + '</span>';
  };

  Shop.timeline = function (order) {
    var steps = order.status === 'cancelled' ? ['placed', 'cancelled'] : Shop.ORDER_STEPS;
    var currentIndex = steps.indexOf(order.status);

    var html = steps.map(function (step, i) {
      var date = order.history[step];
      var cls = 'timeline__step';
      if (i < currentIndex) cls += ' timeline__step--done';
      if (i === currentIndex) cls += ' timeline__step--current';
      if (step === 'cancelled') cls += ' timeline__step--cancelled';

      return (
        '<li class="' + cls + '" style="--i:' + i + '"' + (i === currentIndex ? ' aria-current="step"' : '') + '>' +
          '<span class="timeline__dot" aria-hidden="true"></span>' +
          '<span class="timeline__label">' + Shop.t('status.' + step) + '</span>' +
          '<span class="timeline__date">' + (date ? Shop.formatDate(date, true) : '—') + '</span>' +
        '</li>'
      );
    }).join('');

    return '<ol class="timeline" aria-label="' + Shop.escapeHtml(Shop.t('order.stages')) + '">' + html + '</ol>';
  };

  /* Запуск анимации заполнения шкалы: класс is-active после отрисовки */
  Shop.activateTimeline = function (root) {
    var timeline = root && root.querySelector('.timeline');
    if (!timeline) return;
    timeline.classList.remove('is-active');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { timeline.classList.add('is-active'); });
    });
  };

  /* Ожидаемая доставка: +2 дня после отправки */
  Shop.expectedDate = function (order) {
    if (order.status !== 'shipped' || !order.history.shipped) return '';
    var d = new Date(order.history.shipped);
    d.setDate(d.getDate() + 2);
    return Shop.formatDate(d.toISOString().slice(0, 10));
  };
})();
