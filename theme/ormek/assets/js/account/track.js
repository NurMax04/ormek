/**
 * Account — отслеживание заказа по номеру и телефону (работает и для гостей).
 * WordPress: шорткод [woocommerce_order_tracking] (шаблон woocommerce/order/form-tracking.php),
 * по умолчанию WC сверяет номер заказа и e-mail; телефон — через фильтр или свой обработчик.
 */
(function () {
  'use strict';

  var Shop = window.Shop;
  var form = document.querySelector('.track-form');
  if (!form || !Shop || !Shop.orders) return;

  var result = document.querySelector('[data-track-result]');
  var numberInput = form.elements.order;
  var phoneInput = form.elements.phone;
  var esc = Shop.escapeHtml;

  Shop.bindPhoneMask(phoneInput);

  function setError(input, message) {
    var field = input.closest('.field');
    var error = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', Boolean(message));
    error.textContent = message || '';
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function show(html, isError) {
    result.innerHTML = html;
    result.hidden = false;
    result.classList.toggle('track-result--error', Boolean(isError));
    result.classList.remove('is-visible');
    void result.offsetWidth;
    result.classList.add('is-visible');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var number = Shop.orders.normalizeNumber(numberInput.value);
    var digits = Shop.phoneDigits(phoneInput.value);
    var numberOk = /^ORM-\d{4,}$/.test(number);
    var phoneOk = digits.length === 11;

    setError(numberInput, numberOk ? '' : Shop.t('track.errNumber'));
    setError(phoneInput, phoneOk ? '' : Shop.t('err.phone'));
    if (!numberOk) { numberInput.focus(); return; }
    if (!phoneOk) { phoneInput.focus(); return; }

    var order = Shop.orders.find(number);
    if (!order || Shop.phoneDigits(order.phone) !== digits) {
      show('<p class="track-result__message">' + esc(Shop.t('track.notFound')) + '</p>', true);
      return;
    }

    var expected = Shop.expectedDate(order);
    show(
      '<div class="track-result__head">' +
        '<h3 class="track-result__title">' + esc(Shop.t('track.title', { number: order.number })) + '</h3>' +
        Shop.statusBadge(order.status) +
      '</div>' +
      Shop.timeline(order) +
      (expected ? '<p class="track-result__note">' + esc(Shop.t('track.expected', { date: expected })) + '</p>' : '') +
      (order.trackCode ? '<p class="track-result__note">' + Shop.t('order.track') + ': <code class="order__code">' + esc(order.trackCode) + '</code></p>' : '') +
      '<a class="button button--ghost button--small track-result__link" href="#order-' + esc(order.number) + '">' + esc(Shop.t('track.details')) + '</a>'
    );
    Shop.activateTimeline(result);
  });

  form.addEventListener('input', function (e) {
    if (e.target.closest('.field.is-invalid')) setError(e.target, '');
  });
})();
