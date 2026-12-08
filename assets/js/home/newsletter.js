/** Home — newsletter: проверка e-mail и сообщение об успехе (демо, без отправки) */
(function () {
  'use strict';

  var form = document.querySelector('.newsletter__form');
  if (!form) return;

  var input = form.querySelector('.newsletter__input');
  var message = form.querySelector('.newsletter__message');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function show(text, type) {
    message.textContent = text;
    message.className = 'newsletter__message newsletter__message--' + type;
    message.hidden = false;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = input.value.trim();

    if (!EMAIL.test(value)) {
      show(Shop.t('news.error'), 'error');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }

    input.removeAttribute('aria-invalid');
    // WordPress: отправка в Mailchimp / Contact Form 7 / свой REST endpoint
    form.reset();
    show(Shop.t('news.ok'), 'success');
  });
})();
