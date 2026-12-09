<?php
/**
 * Стили и скрипты: общие + только те, что нужны текущей странице.
 *
 * @package Ormek
 */

/** Подключает файл из assets/, версия = время изменения (сброс кеша). */
function ormek_asset( $path, $deps = array() ) {
	$file = get_template_directory() . '/assets/' . $path;
	$url  = get_template_directory_uri() . '/assets/' . $path;
	$id   = 'ormek-' . str_replace( array( '/', '.' ), '-', $path );
	$ver  = file_exists( $file ) ? filemtime( $file ) : null;

	if ( '.css' === substr( $path, -4 ) ) {
		wp_enqueue_style( $id, $url, $deps, $ver );
	} else {
		wp_enqueue_script( $id, $url, $deps, $ver, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	}
}

function ormek_assets( $folder, $type, $names ) {
	foreach ( $names as $name ) {
		ormek_asset( "$type/$folder/$name.$type" );
	}
}

function ormek_scripts() {
	wp_enqueue_style( 'ormek-style', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
	wp_enqueue_style( 'ormek-fonts', 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Golos+Text:wght@400;500;600&display=swap', array(), null );

	ormek_assets( 'common', 'css', array( 'variables', 'reset', 'base', 'button', 'header', 'lang-switch', 'footer', 'breadcrumbs', 'form', 'product-card', 'toast' ) );
	ormek_assets( 'common', 'js', array( 'i18n', 'header', 'reveal' ) );

	$woo = class_exists( 'WooCommerce' );

	if ( is_front_page() ) {
		ormek_assets( 'home', 'css', array( 'hero', 'categories', 'new-arrivals', 'editorial', 'benefits', 'newsletter' ) );
		ormek_assets( 'home', 'js', array( 'hero', 'editorial' ) );
	}
	if ( $woo && ( is_shop() || is_product_taxonomy() ) ) {
		ormek_assets( 'catalog', 'css', array( 'page-head', 'toolbar', 'filters', 'grid', 'pagination', 'seo-text' ) );
		// js/catalog/* — демо-фильтрация по data-атрибутам: подключить, когда перенесёте разметку фильтров.
	}
	if ( $woo && is_product() ) {
		ormek_assets( 'product', 'css', array( 'layout', 'gallery', 'info', 'details', 'size-guide', 'related', 'buy-bar' ) );
		ormek_assets( 'product', 'js', array( 'gallery', 'details', 'size-guide', 'buy-bar' ) );
	}
	if ( $woo && ( is_cart() || is_checkout() ) ) {
		ormek_assets( 'cart', 'css', array( 'layout', 'steps', 'cart-list', 'checkout', 'summary', 'success' ) );
	}
	if ( $woo && is_account_page() ) {
		ormek_assets( 'account', 'css', array( 'layout', 'orders', 'timeline', 'track', 'profile' ) );
	}
	if ( is_404() ) {
		ormek_assets( '404', 'css', array( 'not-found' ) );
	}

	// Счётчик корзины в шапке обновляется без перезагрузки.
	if ( $woo ) {
		wp_enqueue_script( 'wc-cart-fragments' );
	}

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'ormek_scripts' );

/** Класс .js на <html>: без него анимации появления не включаются. */
function ormek_js_class() {
	echo "<script>document.documentElement.classList.add('js');</script>\n";
}
add_action( 'wp_head', 'ormek_js_class', 1 );
