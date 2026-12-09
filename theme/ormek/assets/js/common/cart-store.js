/**
 * Хранилище корзины (localStorage).
 * В WooCommerce заменяется на Store API: /wp-json/wc/store/v1/cart
 * Событие 'cart:change' на document — общий сигнал для шапки, страницы корзины и т.д.
 */
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});
  var KEY = 'ormek_cart_v1';

  function read() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) { /* приватный режим — корзина живёт до перезагрузки */ }
    document.dispatchEvent(new CustomEvent('cart:change', { detail: { items: items } }));
  }

  function keyOf(item) {
    return [item.id, item.size || '', item.color || ''].join('|');
  }

  Shop.cart = {
    items: function () {
      return read();
    },

    add: function (item) {
      var items = read();
      var key = keyOf(item);
      var found = items.find(function (i) { return keyOf(i) === key; });
      if (found) {
        found.qty = Math.min(found.qty + (item.qty || 1), 99);
      } else {
        items.push({ id: item.id, size: item.size || '', color: item.color || '', qty: item.qty || 1 });
      }
      write(items);
    },

    setQty: function (key, qty) {
      var items = read();
      var found = items.find(function (i) { return keyOf(i) === key; });
      if (!found) return;
      found.qty = Math.max(1, Math.min(99, qty));
      write(items);
    },

    remove: function (key) {
      write(read().filter(function (i) { return keyOf(i) !== key; }));
    },

    clear: function () {
      write([]);
    },

    count: function () {
      return read().reduce(function (sum, i) { return sum + i.qty; }, 0);
    },

    subtotal: function () {
      return read().reduce(function (sum, i) {
        var p = Shop.products && Shop.products[i.id];
        return sum + (p ? p.price * i.qty : 0);
      }, 0);
    },

    keyOf: keyOf
  };

  // Быстрое добавление из карточек: <button data-add-to-cart="ormek-01" data-size="M">
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-add-to-cart]');
    if (!button) return;
    event.preventDefault();

    var id = button.getAttribute('data-add-to-cart');
    Shop.cart.add({ id: id, size: button.getAttribute('data-size') || 'M', qty: 1 });

    var product = Shop.products[id];
    if (Shop.toast && product) Shop.toast(Shop.t('cart.added', { name: Shop.productName(id) }));
  });

  // синхронизация между вкладками
  window.addEventListener('storage', function (event) {
    if (event.key === KEY) {
      document.dispatchEvent(new CustomEvent('cart:change', { detail: { items: read() } }));
    }
  });
})();
