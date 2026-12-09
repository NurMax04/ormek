/** Cart — итог: сумма, доставка (бесплатно от порога), промокод, прогресс до бесплатной доставки */
(function () {
  'use strict';

  var summary = document.querySelector('.summary');
  if (!summary || !window.Shop) return;

  var FREE_FROM = 50000;
  var PROMO = { ORMEK10: 0.1 }; // демо-промокод; в WooCommerce — купоны

  var checkout = document.getElementById('checkout-form');
  var promoForm = summary.querySelector('.summary__promo-form');
  var promoMessage = summary.querySelector('.summary__promo-message');
  var el = function (name) { return summary.querySelector('[data-summary-' + name + ']'); };

  var discountRate = 0;

  function deliveryCost(subtotal) {
    var checked = checkout && checkout.querySelector('[name="delivery"]:checked');
    var cost = checked ? Number(checked.getAttribute('data-cost')) : 0;
    return subtotal >= FREE_FROM ? 0 : cost;
  }

  function render() {
    var subtotal = Shop.cart.subtotal();
    var delivery = deliveryCost(subtotal);
    var discount = Math.round(subtotal * discountRate);
    var total = subtotal - discount + delivery;

    el('count').textContent = Shop.cart.count();
    el('subtotal').textContent = Shop.formatPrice(subtotal);
    el('delivery').textContent = delivery === 0 ? Shop.t('sum.free') : Shop.formatPrice(delivery);
    el('discount-row').hidden = discount === 0;
    el('discount').textContent = '−' + Shop.formatPrice(discount);
    el('total').textContent = Shop.formatPrice(total);

    var left = FREE_FROM - subtotal;
    el('hint').textContent = left > 0
      ? Shop.t('sum.left', { sum: Shop.formatPrice(left) })
      : Shop.t('sum.freeOn');
    el('progress').style.setProperty('--progress', Math.min(1, subtotal / FREE_FROM).toFixed(3));

    // цены в вариантах доставки
    document.querySelectorAll('[data-delivery-price]').forEach(function (node) {
      var input = node.closest('label').querySelector('input');
      var cost = Number(input.getAttribute('data-cost'));
      node.textContent = subtotal >= FREE_FROM || cost === 0 ? Shop.t('sum.free') : Shop.formatPrice(cost);
    });
  }

  promoForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = promoForm.elements.promo.value.trim().toUpperCase();
    promoMessage.hidden = false;

    if (PROMO[code]) {
      discountRate = PROMO[code];
      promoMessage.textContent = Shop.t('promo.ok', { pct: PROMO[code] * 100 });
      promoMessage.className = 'summary__promo-message summary__promo-message--ok';
    } else {
      discountRate = 0;
      promoMessage.textContent = Shop.t(code ? 'promo.bad' : 'promo.empty');
      promoMessage.className = 'summary__promo-message summary__promo-message--error';
    }
    render();
  });

  if (checkout) {
    checkout.addEventListener('change', function (e) {
      if (e.target.name === 'delivery') render();
    });
  }

  document.addEventListener('cart:change', render);

  Shop.summary = {
    render: render,
    total: function () {
      return Shop.summary.breakdown().total;
    },
    breakdown: function () {
      var subtotal = Shop.cart.subtotal();
      var discount = Math.round(subtotal * discountRate);
      var shipping = deliveryCost(subtotal);
      return { subtotal: subtotal, discount: discount, shipping: shipping, total: subtotal - discount + shipping };
    }
  };

  render();
})();
