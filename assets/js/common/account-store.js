/**
 * Хранилище личного кабинета (демо): заказы и профиль покупателя в localStorage.
 * WordPress/WooCommerce: заказы — wc_get_orders(['customer_id' => get_current_user_id()]),
 * профиль — WC_Customer (billing_first_name, billing_phone, billing_email, billing_city, billing_address_1).
 */
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});
  var ORDERS_KEY = 'ormek_orders_v1';
  var PROFILE_KEY = 'ormek_profile_v1';
  var DEMO_PHONE = '+7 (701) 234-56-78';

  /* Этапы заказа = статусы WooCommerce: pending/processing → (кастомный) shipped → completed */
  Shop.ORDER_STEPS = ['placed', 'processing', 'shipped', 'completed'];

  // История демо-аккаунта (в WC это реальные заказы пользователя)
  var DEMO = [
    {
      number: 'ORM-104821', status: 'shipped', phone: DEMO_PHONE,
      history: { placed: '2026-12-05T11:20', processing: '2026-12-05T15:40', shipped: '2026-12-07T09:10' },
      items: [
        { id: 'ormek-02', size: 'M', color: 'wheat', qty: 1, price: 89000 },
        { id: 'ormek-06', size: 'L', color: '', qty: 1, price: 18500 }
      ],
      delivery: 'courier', payment: 'kaspi', city: 'Алматы', address: 'Абай даңғылы, 10, 12',
      trackCode: 'KZ48210093', subtotal: 107500, discount: 0, shipping: 0, total: 107500
    },
    {
      number: 'ORM-103377', status: 'completed', phone: DEMO_PHONE,
      history: { placed: '2026-11-18T19:05', processing: '2026-11-19T10:00', shipped: '2026-11-19T16:30', completed: '2026-11-21T13:15' },
      items: [
        { id: 'ormek-08', size: 'S', color: '', qty: 1, price: 42000 },
        { id: 'ormek-09', size: 'S', color: '', qty: 1, price: 27000 }
      ],
      delivery: 'post', payment: 'card', city: 'Астана', address: 'Қабанбай батыр, 53, 7',
      trackCode: 'KZ33770412', subtotal: 69000, discount: 6900, shipping: 0, total: 62100
    },
    {
      number: 'ORM-101902', status: 'cancelled', phone: DEMO_PHONE,
      history: { placed: '2026-10-02T12:00', cancelled: '2026-10-02T18:05' },
      items: [{ id: 'ormek-04', size: 'M', color: '', qty: 1, price: 21000 }],
      delivery: 'courier', payment: 'cash', city: 'Алматы', address: 'Абай даңғылы, 10, 12',
      subtotal: 21000, discount: 0, shipping: 1500, total: 22500
    }
  ];

  function readJSON(key, fallback) {
    try {
      var data = JSON.parse(localStorage.getItem(key));
      return data == null ? fallback : data;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* приватный режим */ }
  }

  function saved() {
    var list = readJSON(ORDERS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function normalizeNumber(value) {
    // «orm 103377», «103377», «#ORM-103377» → «ORM-103377»
    var v = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var m = v.match(/^(?:ORM)?(\d+)$/);
    return m ? 'ORM-' + m[1] : v;
  }

  Shop.orders = {
    all: function () {
      return saved().concat(DEMO).sort(function (a, b) {
        return a.history.placed < b.history.placed ? 1 : -1;
      });
    },

    add: function (order) {
      var list = saved();
      list.unshift(order);
      writeJSON(ORDERS_KEY, list.slice(0, 20));
    },

    find: function (number) {
      number = normalizeNumber(number);
      return Shop.orders.all().filter(function (o) { return o.number === number; })[0] || null;
    },

    normalizeNumber: normalizeNumber
  };

  Shop.profile = {
    get: function () {
      return readJSON(PROFILE_KEY, null) || {
        name: 'Айгерім Сәрсенова', phone: DEMO_PHONE, email: 'aigerim@example.kz',
        city: 'Алматы', cityIndex: 1, address: 'Абай даңғылы, 10, 12'
      };
    },
    set: function (data) {
      writeJSON(PROFILE_KEY, data);
    },
    /* Город в <select>: по индексу (списки городов одинаковые на всех языках), иначе по тексту */
    readCity: function (select) {
      return { city: select.value, cityIndex: select.selectedIndex };
    },
    applyCity: function (select, profile) {
      if (!select || !profile) return;
      if (profile.cityIndex > 0 && profile.cityIndex < select.options.length) {
        select.selectedIndex = profile.cityIndex;
        return;
      }
      Array.prototype.forEach.call(select.options, function (option, i) {
        if (option.value && option.value === profile.city) select.selectedIndex = i;
      });
    }
  };

  /* Даты в формате языка страницы */
  var LOCALES = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-GB' };

  // Не во всех браузерах есть казахские названия месяцев в Intl — задаём сами
  var KK_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  Shop.formatDate = function (iso, withTime) {
    var date = new Date(iso);
    if (Shop.lang === 'kk') {
      var text = date.getDate() + ' ' + KK_MONTHS[date.getMonth()] + ' ' + date.getFullYear() + ' ж.';
      return withTime ? text + ', ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) : text;
    }
    var options = { day: 'numeric', month: 'long', year: 'numeric' };
    if (withTime) { options.hour = '2-digit'; options.minute = '2-digit'; }
    try {
      return new Intl.DateTimeFormat(LOCALES[Shop.lang] || 'ru-RU', options).format(date);
    } catch (e) {
      return date.toLocaleDateString();
    }
  };
})();
