/** Catalog — тулбар: сортировка, поиск, бейдж активных фильтров */
(function () {
  'use strict';

  var catalog = window.Shop && Shop.catalog;
  if (!catalog) return;

  var sort = document.getElementById('catalog-sort');
  var search = document.getElementById('catalog-search');
  var badge = document.querySelector('.toolbar__filter-badge');

  // значения из URL уже разобраны в filters.js
  if (sort.querySelector('option[value="' + catalog.state.sort + '"]')) {
    sort.value = catalog.state.sort;
  } else {
    catalog.state.sort = 'default';
  }
  search.value = catalog.state.q;

  sort.addEventListener('change', function () {
    catalog.state.sort = sort.value;
    catalog.apply(true);
  });

  var timer = null;
  search.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      catalog.state.q = search.value.trim();
      catalog.apply(true);
    }, 250);
  });

  document.addEventListener('catalog:reset', function () {
    search.value = '';
  });

  document.addEventListener('catalog:update', function (event) {
    var active = event.detail.active;
    badge.textContent = active > 0 ? active : '';
  });
  badge.textContent = catalog.activeCount() || '';

  // переход по иконке поиска из шапки: catalog.html#catalog-search
  if (location.hash === '#catalog-search') {
    search.focus({ preventScroll: true });
  }
})();
