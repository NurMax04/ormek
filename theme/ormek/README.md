# Тема Ormek

Основа: [d1oxsnd/wordpress-starter-theme](https://github.com/d1oxsnd/wordpress-starter-theme) + `assets/` из статичной вёрстки.

## Уже готово
- `header.php`, `footer.php` — разметка вёрстки, меню, корзина со счётчиком, переключатель языка (Polylang).
- `inc/enqueue.php` — стили и скрипты по страницам.
- `inc/menus.php` — BEM-классы для меню. `inc/woocommerce.php` — счётчик корзины.
- Поддержка WooCommerce, отступы под админ-панель.

## Натянуть самому (источник — HTML в корне проекта)
- [ ] `front-page.php` ← `index.html`
- [ ] `woocommerce/archive-product.php`, `woocommerce/content-product.php` ← `catalog.html`
- [ ] `woocommerce/single-product.php`, `woocommerce/content-single-product.php` ← `product.html`
- [ ] `woocommerce/cart/cart.php`, `woocommerce/checkout/form-checkout.php` ← `cart.html`
- [ ] `woocommerce/myaccount/*` ← `account.html`
- [ ] `404.php` ← `404.html`

## Важно
- Страницы Cart и Checkout в новых WooCommerce собраны **блоками**: PHP-шаблоны на них не действуют.
  Замените содержимое страниц шорткодами `[woocommerce_cart]` и `[woocommerce_checkout]`.
- Классы `.product`, `.quantity`, `.summary` есть и у WooCommerce, и в вёрстке — проверяйте пересечения.
- Меню создаются в «Внешний вид → Меню»: области «Главное меню», «Подвал: магазин», «Подвал: помощь».
- Тексты обёрнуты в `__( …, 'ormek' )` — переводить через Loco Translate (в `languages/`).
