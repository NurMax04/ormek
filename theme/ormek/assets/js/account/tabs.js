/**
 * Account — переключение разделов кабинета по хешу: #orders, #track, #profile, #order-ORM-123456.
 * WordPress: разделы = endpoints «Мой аккаунт» (/my-account/orders/, /view-order/ID/, /edit-account/),
 * меню — wc_get_account_menu_items(), т.е. переключает уже сервер, а не JS.
 */
(function () {
  'use strict';

  var panels = document.querySelectorAll('[data-tab-panel]');
  var links = document.querySelectorAll('[data-tab-link]');
  if (!panels.length) return;

  function panelName(hash) {
    if (hash.indexOf('order-') === 0) return 'orders';
    for (var i = 0; i < panels.length; i++) {
      if (panels[i].id === hash) return hash;
    }
    return panels[0].id;
  }

  function show() {
    var name = panelName(decodeURIComponent(location.hash.slice(1)));

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== name;
    });

    links.forEach(function (link) {
      var active = link.getAttribute('data-tab-link') === name;
      link.classList.toggle('account-nav__link--active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('hashchange', show);
  show();
})();
