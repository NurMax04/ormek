/** Product — модальное окно таблицы размеров */
(function () {
  'use strict';

  var dialog = document.getElementById('size-guide');
  var openBtn = document.querySelector('[data-size-guide-open]');
  if (!dialog || !openBtn || typeof dialog.showModal !== 'function') return;

  openBtn.addEventListener('click', function () {
    dialog.showModal();
  });

  dialog.querySelector('[data-size-guide-close]').addEventListener('click', function () {
    dialog.close();
  });

  // клик по подложке закрывает окно
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
})();
