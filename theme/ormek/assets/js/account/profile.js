/**
 * Account — личные данные: заполнение формы из профиля, валидация, сохранение, приветствие.
 * WordPress: woocommerce/myaccount/form-edit-account.php + form-edit-address.php
 * (сохраняет WC_Form_Handler::save_account_details / save_address).
 */
(function () {
  'use strict';

  var Shop = window.Shop;
  if (!Shop || !Shop.profile) return;

  var profile = Shop.profile.get();
  var greeting = document.querySelector('[data-greeting]');

  function greet(name) {
    if (greeting && name) greeting.textContent = Shop.t('account.hello', { name: name.split(' ')[0] });
  }

  greet(profile.name);

  var form = document.querySelector('.profile-form');
  if (!form) return;

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var fields = ['name', 'phone', 'email', 'city', 'address'];

  Shop.bindPhoneMask(form.elements.phone);

  ['name', 'phone', 'email', 'address'].forEach(function (name) {
    form.elements[name].value = profile[name] || '';
  });
  Shop.profile.applyCity(form.elements.city, profile);

  function setError(input, message) {
    var field = input.closest('.field');
    var error = field && field.querySelector('.field__error');
    if (!error) return;
    field.classList.toggle('is-invalid', Boolean(message));
    error.textContent = message || '';
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validate(input) {
    var value = input.value.trim();
    var message = '';
    if (input.name === 'name' && value.length < 2) message = Shop.t('err.name');
    if (input.name === 'phone' && Shop.phoneDigits(value).length !== 11) message = Shop.t('err.phone');
    if (input.name === 'email' && value && !EMAIL.test(value)) message = Shop.t('err.email');
    setError(input, message);
    return !message;
  }

  form.addEventListener('blur', function (e) {
    if (e.target.matches('.field__input')) validate(e.target);
  }, true);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;
    ['name', 'phone', 'email'].forEach(function (name) {
      var input = form.elements[name];
      if (!validate(input) && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    var data = {};
    fields.forEach(function (name) { data[name] = form.elements[name].value.trim(); });
    data.cityIndex = Shop.profile.readCity(form.elements.city).cityIndex;
    Shop.profile.set(data);
    greet(data.name);
    if (Shop.toast) Shop.toast(Shop.t('profile.saved'), { link: false });
  });
})();
