/**
 * Маска телефона +7 (7xx) xxx-xx-xx — общая для оформления заказа, профиля и отслеживания.
 * Использование: Shop.bindPhoneMask(input)
 */
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});

  Shop.formatPhone = function (value) {
    var digits = String(value).replace(/\D/g, '');
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);

    var out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) out += ')';
    if (digits.length > 4) out += ' ' + digits.slice(4, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    if (digits.length > 9) out += '-' + digits.slice(9, 11);
    return out;
  };

  Shop.phoneDigits = function (value) {
    return String(value || '').replace(/\D/g, '');
  };

  Shop.bindPhoneMask = function (input) {
    if (!input) return;
    input.addEventListener('input', function () {
      input.value = input.value ? Shop.formatPhone(input.value) : '';
    });
    input.addEventListener('focus', function () {
      if (!input.value) input.value = '+7 (';
    });
    input.addEventListener('blur', function () {
      if (Shop.phoneDigits(input.value).length <= 1) input.value = '';
    });
  };
})();
