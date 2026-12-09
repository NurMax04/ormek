/** Product — выбор цвета/размера, количество, добавление в корзину */
(function () {
  'use strict';

  var form = document.querySelector('.product-info__form');
  if (!form || !window.Shop) return;

  var id = form.getAttribute('data-product-id');
  var qtyInput = form.elements.qty;
  var colorLabel = form.querySelector('[data-color-label]');
  var sizeLabel = form.querySelector('[data-size-label]');
  var sizeGroup = form.querySelector('[data-size-group]');
  var sizeError = form.querySelector('[data-size-error]');
  var addButton = form.querySelector('.product-info__add');
  var addText = addButton.textContent;

  function clampQty(value) {
    var n = parseInt(value, 10);
    if (isNaN(n)) n = 1;
    return Math.max(1, Math.min(10, n));
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'color') colorLabel.textContent = e.target.getAttribute('data-label') || e.target.value;
    if (e.target.name === 'size') {
      sizeLabel.textContent = e.target.value;
      sizeError.hidden = true;
    }
    if (e.target.name === 'qty') qtyInput.value = clampQty(qtyInput.value);
  });

  form.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-qty]');
    if (!btn) return;
    qtyInput.value = clampQty(Number(qtyInput.value) + Number(btn.getAttribute('data-qty')));
  });

  function selectedSize() {
    var checked = form.querySelector('[name="size"]:checked');
    return checked ? checked.value : null;
  }

  function requireSize() {
    sizeError.hidden = false;
    sizeGroup.classList.remove('is-shaking');
    void sizeGroup.offsetWidth;
    sizeGroup.classList.add('is-shaking');
    var first = sizeGroup.querySelector('input:not(:disabled)');
    if (first) first.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var size = selectedSize();
    if (!size) {
      requireSize();
      return;
    }

    var color = form.querySelector('[name="color"]:checked').value;
    var qty = clampQty(qtyInput.value);
    Shop.cart.add({ id: id, size: size, color: color, qty: qty });

    addButton.classList.add('is-added');
    addButton.textContent = Shop.t('product.added');
    setTimeout(function () {
      addButton.classList.remove('is-added');
      addButton.textContent = addText;
    }, 1800);

    if (Shop.toast) Shop.toast(Shop.t('product.toast', { name: Shop.productName(id), size: size }));
  });

  // для buy-bar.js
  Shop.productForm = {
    submit: function () {
      if (!selectedSize()) {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(requireSize, 400);
        return;
      }
      form.requestSubmit ? form.requestSubmit() : addButton.click();
    }
  };
})();
