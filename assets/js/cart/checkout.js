/**
 * Cart — оформление: маска телефона, валидация, шаги, экран успеха (демо, без отправки).
 * WordPress: форма заменяется на woocommerce/checkout/form-checkout.php, логику оплаты ведёт WooCommerce.
 */
(function () {
  'use strict';

  var form = document.getElementById('checkout-form');
  if (!form || !window.Shop) return;

  var address = form.querySelector('[data-address]');
  var phone = form.elements.phone;
  var success = document.querySelector('.success');
  var layout = document.querySelector('[data-cart-layout]');
  var steps = document.querySelectorAll('.steps__item');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* --- шаги --- */
  function setStep(name) {
    var reached = true;
    steps.forEach(function (step) {
      var current = step.getAttribute('data-step') === name;
      step.classList.toggle('steps__item--current', current);
      step.classList.toggle('steps__item--done', reached && !current);
      if (current) {
        step.setAttribute('aria-current', 'step');
        reached = false;
      } else {
        step.removeAttribute('aria-current');
      }
    });
  }

  form.addEventListener('focusin', function () { setStep('checkout'); }, { once: true });

  /* --- маска телефона (common/phone.js) --- */
  Shop.bindPhoneMask(phone);

  /* --- автозаполнение из личного кабинета (common/account-store.js) --- */
  if (Shop.profile) {
    var profile = Shop.profile.get();
    ['name', 'phone', 'email', 'address'].forEach(function (name) {
      var input = form.elements[name];
      if (input && !input.value && profile[name]) input.value = profile[name];
    });
    if (!form.elements.city.value) Shop.profile.applyCity(form.elements.city, profile);
  }

  /* --- самовывоз скрывает адрес --- */
  function syncAddress() {
    var pickup = form.querySelector('[name="delivery"]:checked').value === 'pickup';
    address.classList.toggle('is-collapsed', pickup);
    address.querySelectorAll('input, select').forEach(function (input) {
      input.disabled = pickup;
    });
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'delivery') syncAddress();
    if (e.target.closest('.field.is-invalid')) validateField(e.target);
  });

  /* --- валидация --- */
  function setError(input, message) {
    var field = input.closest('.field');
    var error = field && field.querySelector('.field__error');
    if (!field || !error) return;
    field.classList.toggle('is-invalid', Boolean(message));
    error.textContent = message || '';
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validateField(input) {
    if (input.disabled) { setError(input, ''); return true; }
    var value = input.type === 'checkbox' ? input.checked : input.value.trim();
    var message = '';

    switch (input.name) {
      case 'name':
        if (value.length < 2) message = Shop.t('err.name');
        break;
      case 'phone':
        if (value.replace(/\D/g, '').length !== 11) message = Shop.t('err.phone');
        break;
      case 'email':
        if (value && !EMAIL.test(value)) message = Shop.t('err.email');
        break;
      case 'city':
        if (!value) message = Shop.t('err.city');
        break;
      case 'address':
        if (value.length < 5) message = Shop.t('err.address');
        break;
      case 'consent':
        if (!value) message = Shop.t('err.consent');
        break;
    }

    setError(input, message);
    return !message;
  }

  form.addEventListener('blur', function (e) {
    if (e.target.matches('.field__input')) validateField(e.target);
  }, true);

  form.addEventListener('input', function (e) {
    if (e.target.closest('.field.is-invalid')) validateField(e.target);
  });

  /* --- демо: заказ попадает в личный кабинет (в WooCommerce заказ создаёт сам WC) --- */
  function saveOrder(number) {
    if (!Shop.orders) return;
    var delivery = form.querySelector('[name="delivery"]:checked').value;
    var sums = Shop.summary ? Shop.summary.breakdown() : { subtotal: Shop.cart.subtotal(), discount: 0, shipping: 0, total: Shop.cart.subtotal() };
    var now = new Date();
    var stamp = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    var items = Shop.cart.items()
      .filter(function (i) { return Shop.products[i.id]; })
      .map(function (i) {
        return { id: i.id, size: i.size, color: i.color, qty: i.qty, price: Shop.products[i.id].price };
      });

    Shop.orders.add({
      number: number,
      status: 'placed',
      history: { placed: stamp },
      items: items,
      delivery: delivery,
      payment: form.querySelector('[name="payment"]:checked').value,
      city: delivery === 'pickup' ? '' : form.elements.city.value,
      address: delivery === 'pickup' ? '' : form.elements.address.value.trim(),
      phone: phone.value,
      subtotal: sums.subtotal,
      discount: sums.discount,
      shipping: sums.shipping,
      total: sums.total
    });

    var link = success.querySelector('[data-order-link]');
    if (link) link.href = 'account.html#order-' + number;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (Shop.cart.count() === 0) return;

    var fields = form.querySelectorAll('[name="name"], [name="phone"], [name="email"], [name="city"], [name="address"], [name="consent"]');
    var firstInvalid = null;
    fields.forEach(function (input) {
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Демо: здесь WooCommerce создаёт заказ и перенаправляет на оплату
    var number = 'ORM-' + String(Date.now()).slice(-6);
    success.querySelector('[data-order-number]').textContent = number;
    saveOrder(number);

    document.body.classList.add('is-ordered');
    layout.hidden = true;
    success.hidden = false;
    setStep('done');
    Shop.cart.clear();

    window.scrollTo({ top: 0, behavior: 'smooth' });
    success.focus({ preventScroll: true });
  });

  syncAddress();
})();
