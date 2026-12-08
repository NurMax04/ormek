/**
 * Демо-данные товаров для корзины.
 * В WordPress/WooCommerce этот файл не нужен: данные приходят из WC (wc_get_product / Store API).
 */
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});

  Shop.img = function (photoId, width, ratio) {
    return (
      'https://images.unsplash.com/photo-' + photoId +
      '?auto=format&fit=crop&ar=' + (ratio || '3:4') + '&w=' + (width || 400) + '&q=75'
    );
  };

  Shop.products = {
    'ormek-01': { name: { kk: 'Мақта футболка', ru: 'Хлопковая футболка', en: 'Cotton T-shirt' }, price: 9900, photo: '1521572163474-6864f9cf17ab', url: 'product.html' },
    'ormek-02': { name: { kk: 'Жүн пальто «Бидай»', ru: 'Шерстяное пальто «Бидай»', en: 'Wool coat “Bidai”' }, price: 89000, photo: '1539533018447-63fcce2678e3', url: 'product.html' },
    'ormek-03': { name: { kk: 'Былғары куртка', ru: 'Кожаная куртка', en: 'Leather jacket' }, price: 119000, photo: '1551028719-00167b16eac5', url: 'product.html' },
    'ormek-04': { name: { kk: 'Сұр худи', ru: 'Серое худи', en: 'Grey hoodie' }, price: 21000, photo: '1556821840-3a63f95609a7', url: 'product.html' },
    'ormek-05': { name: { kk: 'Бомбер куртка', ru: 'Куртка-бомбер', en: 'Bomber jacket' }, price: 46500, photo: '1591047139829-d91aecb6caea', url: 'product.html' },
    'ormek-06': { name: { kk: 'Классикалық жейде', ru: 'Классическая рубашка', en: 'Classic shirt' }, price: 18500, photo: '1598033129183-c4f50c736f10', url: 'product.html' },
    'ormek-07': { name: { kk: 'Мақта свитшот', ru: 'Хлопковый свитшот', en: 'Cotton sweatshirt' }, price: 19900, photo: '1620799140408-edc6dcb6d633', url: 'product.html' },
    'ormek-08': { name: { kk: 'Қызыл көйлек', ru: 'Красное платье', en: 'Red dress' }, price: 42000, photo: '1572804013309-59a88b7e92f1', url: 'product.html' },
    'ormek-09': { name: { kk: 'Гүлді жазғы көйлек', ru: 'Летнее платье в цветок', en: 'Floral summer dress' }, price: 27000, photo: '1496747611176-843222e1e57c', url: 'product.html' },
    'ormek-10': { name: { kk: 'Тура пішімді джинсы', ru: 'Прямые джинсы', en: 'Straight-leg jeans' }, price: 27500, photo: '1624378439575-d8705ad7ae80', url: 'product.html' },
    'ormek-11': { name: { kk: 'Жеңіл джоггер', ru: 'Лёгкие джоггеры', en: 'Lightweight joggers' }, price: 16900, photo: '1594633312681-425c7b97ccd1', url: 'product.html' },
    'ormek-12': { name: { kk: 'Тоқыма пончо', ru: 'Вязаное пончо', en: 'Knitted poncho' }, price: 23500, photo: '1434389677669-e08b4cac3105', url: 'product.html' }
  };

  Shop.formatPrice = function (value) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(value)) + ' ₸';
  };
})();
