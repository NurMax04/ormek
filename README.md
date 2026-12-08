# Örmek — вёрстка интернет-магазина одежды

Статичная вёрстка (HTML + CSS + JS, без сборщиков) под последующую натяжку на WordPress + WooCommerce.
Три языка, у каждого свои страницы, цены в тенге.

## Языки

| Язык | Папка | URL |
|---|---|---|
| Қазақша (основной, `x-default`) | корень | `/`, `/catalog.html` … |
| Русский | `ru/` | `/ru/`, `/ru/catalog.html` … |
| English | `en/` | `/en/`, `/en/catalog.html` … |

- В каждой папке те же 5 страниц; стили и скрипты общие (`ru/` и `en/` подключают `../assets/`).
- На каждой странице: `<html lang>`, свой `canonical`, полный набор `hreflang` (kk/ru/en/x-default), `og:locale`, `inLanguage` в JSON-LD.
- Переключатель языка — блок `.lang-switch` (`css/common/lang-switch.css`): в шапке (`--header`) и в мобильном меню (`--nav`). Ведёт на ту же страницу на другом языке.
- Тексты, которые выводит JS (тосты, ошибки формы, корзина), — в `js/common/i18n.js`, язык берётся из `<html lang>`: `Shop.t('cart.added')`. Названия товаров — `name: {kk, ru, en}` в `products.js`.
- `404.html` в каждой языковой папке содержит `<base href="/">` (или `/ru/`, `/en/`), чтобы стили грузились на любом вложенном несуществующем URL. Сервер должен отдавать 404 своей языковой папки (`ErrorDocument` / `error_page` по префиксу).
- WordPress: **Polylang** или **WPML** с режимом «язык в каталоге» (`/ru/`, `/en/`), казахский — язык по умолчанию без префикса. Переключатель → `pll_the_languages(['raw' => 1])`, строки из `i18n.js` → `wp_localize_script` + `pll__()`.

## Страницы

| Файл | Страница | Шаблон WordPress / WooCommerce |
|---|---|---|
| `index.html` | Басты бет (главная) | `front-page.php` |
| `catalog.html` | Каталог | `woocommerce/archive-product.php` |
| `product.html` | Тауар беті (товар) | `woocommerce/single-product.php` |
| `cart.html` | Себет / Төлем (корзина + оформление) | `woocommerce/cart/cart.php` + `woocommerce/checkout/form-checkout.php` |
| `account.html` | Жеке кабинет (мои заказы, отслеживание, профиль) | `woocommerce/myaccount/*` — см. ниже |
| `404.html` | 404 | `404.php` |

Шапка и подвал одинаковые на всех страницах → `header.php` / `footer.php`.
Карточка товара (`.product-card`) → `woocommerce/content-product.php`.

## Структура

```
assets/
  css/
    common/   variables, reset, base, button, header, footer, product-card, breadcrumbs, form, toast, lang-switch
    account/  layout, orders, timeline, track, profile
    home/     hero, categories, new-arrivals, editorial, benefits, newsletter
    catalog/  page-head, toolbar, filters, grid, pagination, seo-text
    product/  layout, gallery, info, details, size-guide, related, buy-bar
    cart/     layout, steps, cart-list, checkout, summary, success
    404/      not-found
  js/
    common/   i18n (переводы для JS), products (демо-данные), cart-store, account-store (заказы и профиль, демо), phone (маска), toast, header, reveal
    home/     hero, editorial, newsletter
    catalog/  filters, toolbar
    product/  gallery, options, details, size-guide, buy-bar
    cart/     cart-list, summary, checkout
    account/  timeline, tabs, orders, track, profile
```

Один файл = одна секция (один BEM-блок). Порядок подключения: `common/*` → файлы страницы.

## BEM

`блок__элемент--модификатор`, например `product-card__price-old`, `button--primary`, `nav__link--active`.
Состояния, которые ставит JS, — классы `is-*` (`is-open`, `is-visible`, `is-active`).

## Подключение в WordPress (functions.php)

```php
add_action('wp_enqueue_scripts', function () {
    $uri = get_template_directory_uri() . '/assets';
    $common = ['variables', 'reset', 'base', 'button', 'header', 'footer', 'breadcrumbs', 'form', 'product-card', 'toast', 'lang-switch'];
    foreach ($common as $f) wp_enqueue_style("ormek-$f", "$uri/css/common/$f.css", [], '1.0');

    if (is_front_page()) {
        foreach (['hero', 'categories', 'new-arrivals', 'editorial', 'benefits', 'newsletter'] as $f)
            wp_enqueue_style("ormek-home-$f", "$uri/css/home/$f.css", [], '1.0');
        wp_enqueue_script('ormek-hero', "$uri/js/home/hero.js", [], '1.0', ['strategy' => 'defer']);
    }
    if (is_product()) { /* css/product/*.css + js/product/*.js */ }
    if (is_shop() || is_product_category()) { /* css/catalog/*.css + js/catalog/*.js */ }
    if (is_cart() || is_checkout()) { /* css/cart/*.css */ }
    if (is_404()) { wp_enqueue_style('ormek-404', "$uri/css/404/not-found.css"); }
});
```

Что заменяется при натяжке:
- `js/common/products.js`, `js/common/cart-store.js`, `js/cart/*.js` — демо-логика; в WooCommerce корзину, купоны и заказ ведёт сам WC (или Store API `/wp-json/wc/store/v1/cart`).
- Фильтры каталога работают по `data-*` атрибутам карточек. В WP — фильтры WooCommerce (`?filter_size=…`) или AJAX.
- Промокод для проверки демо: `ORMEK10` (−10%).

## Личный кабинет (`account.html`)

Три раздела (переключаются по хешу `#orders`, `#track`, `#profile`, прямая ссылка на заказ — `#order-ORM-104821`):

- **Мои заказы** — список заказов: номер, дата, статус, превью товаров, сумма. Раскрытие показывает шкалу этапов
  (Принят → Собирается → В пути → Доставлен, или «Отменён»), состав, доставку, оплату, трек-номер, суммы и кнопку «Повторить заказ».
- **Отследить заказ** — по номеру и телефону, работает и без входа.
- **Личные данные** — имя, телефон, почта, город, адрес; подставляются в форму оформления заказа.

Демо: 3 заказа в `js/common/account-store.js`; заказ, оформленный в корзине, тоже попадает в кабинет (localStorage).
Проверка отслеживания: `ORM-104821` + `+7 701 234 56 78`.

| Файл | Блок | WooCommerce |
|---|---|---|
| `css/account/layout.css`, `js/account/tabs.js` | `account`, `account-nav` | `myaccount/my-account.php`, `myaccount/navigation.php` |
| `css/account/orders.css`, `js/account/orders.js` | `orders`, `order`, `status` | `myaccount/orders.php`, `myaccount/view-order.php`, `order/order-details.php` |
| `css/account/timeline.css`, `js/account/timeline.js` | `timeline` | свой шаблон-часть в `view-order.php` |
| `css/account/track.css`, `js/account/track.js` | `track-form`, `track-result` | шорткод `[woocommerce_order_tracking]`, `order/form-tracking.php` |
| `css/account/profile.css`, `js/account/profile.js` | `profile-form` | `myaccount/form-edit-account.php`, `myaccount/form-edit-address.php` |

Как натянуть в WordPress:

1. Страница «Мой аккаунт» уже создаётся WooCommerce (шорткод `[woocommerce_my_account]`). Скопировать нужные шаблоны из
   `wp-content/plugins/woocommerce/templates/myaccount/` в `тема/woocommerce/myaccount/` и переложить туда разметку с BEM-классами.
   Гостю WC сам покажет `myaccount/form-login.php` (вход/регистрация) — его тоже стилизовать под `field`/`button`.
2. Разделы = endpoints WC (`/my-account/orders/`, `/view-order/123/`, `/edit-account/`), переключает сервер — `tabs.js` и
   демо-данные (`account-store.js`) не нужны. Меню — `wc_get_account_menu_items()`; добавить пункт «Отследить заказ»:
   ```php
   add_filter('woocommerce_account_menu_items', function ($items) {
       return array_slice($items, 0, 2, true) + ['track' => __('Отследить заказ', 'ormek')] + $items;
   });
   add_action('init', fn() => add_rewrite_endpoint('track', EP_ROOT | EP_PAGES));
   add_action('woocommerce_account_track_endpoint', fn() => print do_shortcode('[woocommerce_order_tracking]'));
   ```
3. Данные заказа в шаблоне: `$order->get_order_number()`, `get_date_created()`, `get_status()`, `get_items()`,
   `get_formatted_order_total()`, `get_shipping_method()`, `get_payment_method_title()`; кнопка повтора — стандартная `order-again`.
4. Статус «В пути» в WooCommerce по умолчанию нет — зарегистрировать свой (`register_post_status('wc-shipped', …)` +
   фильтр `wc_order_statuses`) или поставить плагин отслеживания (например, Advanced Shipment Tracking), он же даст поле трек-номера.
   Даты этапов для шкалы — из заметок заказа или мета, которую пишет хук `woocommerce_order_status_changed`.
5. Отслеживание WC по умолчанию проверяет номер + e-mail; если нужен телефон — свой обработчик формы, сверяющий `$order->get_billing_phone()`.
6. Подключать стили/скрипты кабинета только на `is_account_page()`; `orders.js` оставить только для анимации раскрытия и шкалы (рендер делает PHP).

## SEO

- Уникальные `title`/`description`, `canonical`, `hreflang`, Open Graph, Twitter Card на каждой странице.
- JSON-LD: `ClothingStore` + `WebSite` с `SearchAction` (главная), `BreadcrumbList`, `CollectionPage` + `ItemList` + `FAQPage` (каталог), `Product` с `Offer`, доставкой и политикой возврата (товар).
- Семантика: один `h1`, `nav` с `aria-label`, хлебные крошки на `ol`, `address`, `dl`.
- Картинки: `srcset/sizes`, `width/height` (нет CLS), `loading="lazy"` везде, кроме главного фото (`preload` + `fetchpriority="high"`).
- `cart.html`, `account.html` и `404.html` — `noindex, follow`. Есть `robots.txt`, `site.webmanifest`, `favicon.svg`.
- `sitemap.xml` — все языковые версии с `xhtml:link` hreflang-альтернативами.
- **Перед запуском** замените `https://example.kz` на реальный домен (во всех `.html`, `robots.txt`, `sitemap.xml`). В WP это сделает Yoast / Rank Math.

## Фото

Фото с Unsplash (бесплатная лицензия), грузятся по ссылке через их CDN с нужной обрезкой (`ar=3:4`, `w=…`).
Для продакшна лучше скачать свои фото товаров в медиатеку WordPress.

## Анимации

Появление при прокрутке (`data-reveal`, `reveal.js`), вступление hero, лёгкий параллакс, hover карточек и кнопок,
плавные аккордеоны, шторка фильтров. Всё отключается при `prefers-reduced-motion`.
