/**
 * Catalog — фильтры: категория, размер, цвет, цена, скидка + сортировка и поиск (состояние из toolbar.js).
 * Работает поверх статичной разметки карточек (data-атрибуты), поэтому контент индексируется.
 * WordPress: заменить на WooCommerce-фильтры (?filter_size=…) или AJAX к Store API.
 */
(function () {
  'use strict';

  var root = document.querySelector('.catalog');
  var form = document.getElementById('filters-form');
  if (!root || !form) return;

  var Shop = (window.Shop = window.Shop || {});
  var grid = root.querySelector('.product-grid');
  var items = Array.prototype.slice.call(grid.children);
  var countEl = root.querySelector('.toolbar__count-value');
  var empty = root.querySelector('.catalog__empty');
  var pagination = root.querySelector('.pagination');
  var drawer = document.getElementById('filters');
  var overlay = root.querySelector('.filters__overlay');
  var toggle = root.querySelector('.toolbar__filter-toggle');
  var applyBtn = form.querySelector('.filters__apply');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = { sort: 'default', q: '' };

  items.forEach(function (li, index) {
    li.dataset.index = index;
  });

  function checked(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('[name="' + name + '"]:checked'),
      function (input) { return input.value; }
    );
  }

  function number(name) {
    var value = form.elements[name].value;
    return value === '' ? null : Number(value);
  }

  function readFilters() {
    return {
      category: checked('category'),
      size: checked('size'),
      color: checked('color'),
      sale: form.elements.sale.checked,
      min: number('min'),
      max: number('max')
    };
  }

  function activeCount(f) {
    f = f || readFilters();
    return f.category.length + f.size.length + f.color.length +
      (f.sale ? 1 : 0) + (f.min !== null ? 1 : 0) + (f.max !== null ? 1 : 0);
  }

  function matches(li, f) {
    var card = li.firstElementChild;
    var d = card.dataset;
    var price = Number(d.price);
    var sizes = d.sizes.split(' ');
    var title = card.querySelector('.product-card__title').textContent.toLowerCase();

    if (f.category.length && f.category.indexOf(d.category) === -1) return false;
    if (f.color.length && f.color.indexOf(d.color) === -1) return false;
    if (f.size.length && !f.size.some(function (s) { return sizes.indexOf(s) !== -1; })) return false;
    if (f.sale && d.sale !== '1') return false;
    if (f.min !== null && price < f.min) return false;
    if (f.max !== null && price > f.max) return false;
    if (state.q && title.indexOf(state.q.toLowerCase()) === -1) return false;
    return true;
  }

  function compare(a, b) {
    var da = a.firstElementChild.dataset;
    var db = b.firstElementChild.dataset;
    switch (state.sort) {
      case 'price-asc': return da.price - db.price;
      case 'price-desc': return db.price - da.price;
      case 'new': return da.order - db.order;
      default: return a.dataset.index - b.dataset.index;
    }
  }

  function syncUrl(f) {
    var params = new URLSearchParams();
    f.category.forEach(function (v) { params.append('category', v); });
    f.size.forEach(function (v) { params.append('size', v); });
    f.color.forEach(function (v) { params.append('color', v); });
    if (f.sale) params.set('sale', '1');
    if (f.min !== null) params.set('min', f.min);
    if (f.max !== null) params.set('max', f.max);
    if (state.sort !== 'default') params.set('sort', state.sort);
    if (state.q) params.set('q', state.q);
    var query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
  }

  function render() {
    var f = readFilters();
    var visible = 0;

    items.slice().sort(compare).forEach(function (li) {
      var show = matches(li, f);
      li.hidden = !show;
      if (show) visible++;
      grid.appendChild(li); // переставляет в порядке сортировки
    });

    countEl.textContent = visible;
    empty.hidden = visible > 0;
    pagination.hidden = visible === 0 || activeCount(f) > 0 || state.q !== '';
    if (applyBtn) applyBtn.textContent = Shop.t('filters.show', { count: visible });

    syncUrl(f);
    document.dispatchEvent(new CustomEvent('catalog:update', { detail: { visible: visible, active: activeCount(f) } }));
  }

  var timer = null;
  function apply(animated) {
    if (!animated || reduceMotion) {
      render();
      return;
    }
    grid.classList.add('is-updating');
    clearTimeout(timer);
    timer = setTimeout(function () {
      render();
      grid.classList.remove('is-updating');
    }, 180);
  }

  /* --- начальное состояние из URL (?category=women&sort=new&q=пальто) --- */
  var params = new URLSearchParams(location.search);
  ['category', 'size', 'color'].forEach(function (name) {
    params.getAll(name).forEach(function (value) {
      var input = form.querySelector('[name="' + name + '"][value="' + CSS.escape(value) + '"]');
      if (input) input.checked = true;
    });
  });
  if (params.get('sale') === '1') form.elements.sale.checked = true;
  if (params.has('min')) form.elements.min.value = params.get('min');
  if (params.has('max')) form.elements.max.value = params.get('max');
  if (params.has('sort')) state.sort = params.get('sort');
  if (params.has('q')) state.q = params.get('q').trim();

  /* --- события формы --- */
  form.addEventListener('change', function () { apply(true); });

  var inputTimer = null;
  form.addEventListener('input', function (event) {
    if (event.target.type !== 'number') return;
    clearTimeout(inputTimer);
    inputTimer = setTimeout(function () { apply(true); }, 400);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply(true);
  });

  form.addEventListener('reset', function () {
    setTimeout(function () { apply(true); }, 0); // ждём, пока браузер сбросит поля
  });

  /* --- мобильная шторка --- */
  function setDrawer(open) {
    drawer.classList.toggle('is-open', open);
    overlay.classList.toggle('is-visible', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-locked', open);
    if (open) drawer.querySelector('.filters__close').focus();
    else toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', function () { setDrawer(true); });
  overlay.addEventListener('click', function () { setDrawer(false); });
  drawer.querySelector('.filters__close').addEventListener('click', function () { setDrawer(false); });
  if (applyBtn) applyBtn.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
  });

  Shop.catalog = {
    state: state,
    apply: apply,
    reset: function () {
      state.q = '';
      form.reset();
      document.dispatchEvent(new CustomEvent('catalog:reset'));
    },
    activeCount: activeCount
  };

  root.querySelector('.catalog__empty-reset').addEventListener('click', Shop.catalog.reset);

  render();
})();
