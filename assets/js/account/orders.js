/**
 * Account — «Мои заказы»: список заказов с раскрытием деталей (этапы, товары, доставка, суммы),
 * повтор заказа, открытие заказа по ссылке #order-ORM-123456.
 * WordPress: woocommerce/myaccount/orders.php + view-order.php (order-details.php),
 * «Повторить заказ» — стандартная кнопка WC order-again.
 */
(function () {
  'use strict';

  var Shop = window.Shop;
  var list = document.querySelector('[data-orders]');
  if (!list || !Shop || !Shop.orders) return;

  var empty = document.querySelector('[data-orders-empty]');
  var counter = document.querySelector('[data-orders-count]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = Shop.escapeHtml;
  var orders = Shop.orders.all();

  function itemMeta(item) {
    var parts = [];
    if (item.size) parts.push(Shop.t('cart.size') + ': ' + item.size);
    if (item.color) parts.push(Shop.t('cart.color') + ': ' + Shop.t('color.' + item.color));
    parts.push(Shop.t('order.qty', { qty: item.qty }));
    return parts.join(' · ');
  }

  function renderItem(item) {
    var p = Shop.products[item.id];
    if (!p) return '';
    return (
      '<li class="order__item">' +
        '<img class="order__item-img" src="' + Shop.img(p.photo, 160) + '" alt="" width="64" height="85" loading="lazy">' +
        '<div class="order__item-info">' +
          '<a class="order__item-name" href="' + p.url + '">' + esc(Shop.productName(item.id)) + '</a>' +
          '<span class="order__item-meta">' + esc(itemMeta(item)) + '</span>' +
        '</div>' +
        '<span class="order__item-price">' + Shop.formatPrice(item.price * item.qty) + '</span>' +
      '</li>'
    );
  }

  function deliveryText(order) {
    if (order.delivery === 'pickup') return Shop.t('delivery.pickup') + ' — ' + Shop.t('pickup.address');
    return Shop.t('delivery.' + order.delivery) + ' — ' + [order.city, order.address].filter(Boolean).join(', ');
  }

  function row(label, value, mod) {
    return '<div class="order__row' + (mod ? ' order__row--' + mod : '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>';
  }

  function render(order) {
    var count = order.items.reduce(function (s, i) { return s + i.qty; }, 0);
    var thumbs = order.items.slice(0, 3).map(function (item) {
      var p = Shop.products[item.id];
      return p ? '<img class="order__thumb" src="' + Shop.img(p.photo, 96) + '" alt="" width="40" height="53" loading="lazy">' : '';
    }).join('');
    var expected = Shop.expectedDate(order);

    var info =
      row(Shop.t('order.delivery'), esc(deliveryText(order))) +
      row(Shop.t('order.payment'), esc(Shop.t('pay.' + order.payment))) +
      (order.trackCode ? row(Shop.t('order.track'), '<code class="order__code">' + esc(order.trackCode) + '</code>') : '');

    var totals =
      row(Shop.t('order.subtotal'), Shop.formatPrice(order.subtotal)) +
      row(Shop.t('order.delivery'), order.shipping ? Shop.formatPrice(order.shipping) : Shop.t('sum.free')) +
      (order.discount ? row(Shop.t('order.discount'), '−' + Shop.formatPrice(order.discount)) : '') +
      row(Shop.t('order.total'), Shop.formatPrice(order.total), 'total');

    return (
      '<li class="orders__item" data-reveal>' +
        '<details class="order" id="order-' + esc(order.number) + '" data-number="' + esc(order.number) + '">' +
          '<summary class="order__summary">' +
            '<span class="order__head">' +
              '<span class="order__number">№ ' + esc(order.number) + '</span>' +
              '<span class="order__date">' + Shop.formatDate(order.history.placed) + ' · ' + Shop.t('order.count', { count: count }) + '</span>' +
            '</span>' +
            Shop.statusBadge(order.status) +
            '<span class="order__thumbs" aria-hidden="true">' + thumbs + '</span>' +
            '<span class="order__total">' + Shop.formatPrice(order.total) + '</span>' +
            '<svg class="order__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</summary>' +
          '<div class="order__content">' +
            '<div class="order__body">' +
              Shop.timeline(order) +
              (expected ? '<p class="order__expected">' + esc(Shop.t('track.expected', { date: expected })) + '</p>' : '') +
              '<ul class="order__items">' + order.items.map(renderItem).join('') + '</ul>' +
              '<div class="order__grid">' +
                '<dl class="order__info">' + info + '</dl>' +
                '<dl class="order__totals">' + totals + '</dl>' +
              '</div>' +
              '<div class="order__actions">' +
                '<button class="button button--primary button--small" type="button" data-repeat="' + esc(order.number) + '">' + Shop.t('order.repeat') + '</button>' +
                '<a class="button button--ghost button--small" href="tel:+77270000000">' + Shop.t('order.help') + '</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</details>' +
      '</li>'
    );
  }

  list.innerHTML = orders.map(render).join('');
  if (empty) empty.hidden = orders.length > 0;
  if (counter) counter.textContent = orders.length || '';

  /* --- плавное раскрытие + запуск шкалы этапов --- */
  list.querySelectorAll('.order').forEach(function (item) {
    var summary = item.querySelector('.order__summary');
    var content = item.querySelector('.order__content');
    var animation = null;

    item.addEventListener('toggle', function () {
      if (item.open) Shop.activateTimeline(item);
    });

    if (reduceMotion) return;

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (animation) animation.cancel();
      var easing = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

      if (item.open) {
        animation = content.animate(
          [{ height: content.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 320, easing: easing }
        );
        animation.onfinish = function () { item.open = false; animation = null; };
      } else {
        item.open = true;
        animation = content.animate(
          [{ height: '0px', opacity: 0 }, { height: content.offsetHeight + 'px', opacity: 1 }],
          { duration: 420, easing: easing }
        );
        animation.onfinish = function () { animation = null; };
      }
    });
  });

  /* --- повтор заказа --- */
  list.addEventListener('click', function (e) {
    var button = e.target.closest('[data-repeat]');
    if (!button) return;
    var order = Shop.orders.find(button.getAttribute('data-repeat'));
    if (!order) return;
    order.items.forEach(function (item) {
      if (Shop.products[item.id]) Shop.cart.add({ id: item.id, size: item.size, color: item.color, qty: item.qty });
    });
    if (Shop.toast) Shop.toast(Shop.t('order.repeated'));
  });

  /* --- открыть заказ по ссылке #order-ORM-… --- */
  function openFromHash() {
    var hash = decodeURIComponent(location.hash.slice(1));
    if (hash.indexOf('order-') !== 0) return;
    var item = document.getElementById(hash);
    if (!item) return;
    item.open = true;
    Shop.activateTimeline(item);
    item.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
