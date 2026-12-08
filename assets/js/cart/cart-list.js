/**
 * Cart — список товаров: отрисовка из корзины, изменение количества, удаление.
 * WordPress: разметку строки отдаёт woocommerce/cart/cart.php, этот файл можно удалить.
 */
(function () {
  'use strict';

  var list = document.querySelector('.cart-list');
  if (!list || !window.Shop) return;

  var layout = document.querySelector('[data-cart-layout]');
  var empty = document.querySelector('.cart-empty');

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function itemHtml(item) {
    var p = Shop.products[item.id];
    var key = Shop.cart.keyOf(item);
    var meta = [];
    if (item.size) meta.push(Shop.t('cart.size') + ': ' + escapeHtml(item.size));
    if (item.color) meta.push(Shop.t('cart.color') + ': ' + escapeHtml(Shop.t('color.' + item.color).indexOf('color.') === 0 ? item.color : Shop.t('color.' + item.color)));

    return (
      '<li class="cart-list__item" data-key="' + escapeHtml(key) + '">' +
        '<a class="cart-list__media" href="' + p.url + '" tabindex="-1" aria-hidden="true">' +
          '<img class="cart-list__image" src="' + Shop.img(p.photo, 200) + '" width="96" height="128" alt="" loading="lazy">' +
        '</a>' +
        '<div class="cart-list__info">' +
          '<h3 class="cart-list__name"><a href="' + p.url + '">' + escapeHtml(Shop.productName(item.id)) + '</a></h3>' +
          '<p class="cart-list__meta">' + meta.join(' · ') + '</p>' +
          '<div class="cart-list__controls">' +
            '<div class="quantity quantity--small">' +
              '<button class="quantity__button" type="button" data-step="-1" aria-label="' + Shop.t('cart.minus') + '">−</button>' +
              '<input class="quantity__input" type="number" min="1" max="99" value="' + item.qty + '" inputmode="numeric" aria-label="' + escapeHtml(Shop.t('cart.qty', { name: Shop.productName(item.id) })) + '">' +
              '<button class="quantity__button" type="button" data-step="1" aria-label="' + Shop.t('cart.plus') + '">+</button>' +
            '</div>' +
            '<button class="cart-list__remove" type="button">' + Shop.t('cart.remove') + '</button>' +
          '</div>' +
        '</div>' +
        '<p class="cart-list__price">' + Shop.formatPrice(p.price * item.qty) +
          (item.qty > 1 ? '<span class="cart-list__unit">' + Shop.t('cart.each', { price: Shop.formatPrice(p.price) }) + '</span>' : '') +
        '</p>' +
      '</li>'
    );
  }

  function render() {
    var items = Shop.cart.items().filter(function (i) { return Shop.products[i.id]; });
    var isEmpty = items.length === 0;
    var done = document.body.classList.contains('is-ordered');

    layout.hidden = isEmpty || done;
    empty.hidden = !isEmpty || done;
    list.innerHTML = items.map(itemHtml).join('');
  }

  // точечное обновление строки, чтобы не сбивать фокус и анимации
  function updateRow(row) {
    var key = row.getAttribute('data-key');
    var item = Shop.cart.items().find(function (i) { return Shop.cart.keyOf(i) === key; });
    if (!item) return;
    var p = Shop.products[item.id];
    row.querySelector('.quantity__input').value = item.qty;
    row.querySelector('.cart-list__price').innerHTML = Shop.formatPrice(p.price * item.qty) +
      (item.qty > 1 ? '<span class="cart-list__unit">' + Shop.t('cart.each', { price: Shop.formatPrice(p.price) }) + '</span>' : '');
  }

  list.addEventListener('click', function (e) {
    var row = e.target.closest('.cart-list__item');
    if (!row) return;
    var key = row.getAttribute('data-key');

    var step = e.target.closest('[data-step]');
    if (step) {
      var input = row.querySelector('.quantity__input');
      Shop.cart.setQty(key, Number(input.value) + Number(step.getAttribute('data-step')));
      updateRow(row);
      return;
    }

    if (e.target.closest('.cart-list__remove')) {
      row.classList.add('is-removing');
      setTimeout(function () {
        Shop.cart.remove(key);
        render();
      }, 320);
    }
  });

  list.addEventListener('change', function (e) {
    if (!e.target.classList.contains('quantity__input')) return;
    var row = e.target.closest('.cart-list__item');
    Shop.cart.setQty(row.getAttribute('data-key'), parseInt(e.target.value, 10) || 1);
    updateRow(row);
  });

  Shop.cartList = { render: render };
  render();

  // изменения из другой вкладки
  window.addEventListener('storage', render);
})();
