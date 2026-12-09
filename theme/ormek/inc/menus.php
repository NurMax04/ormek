<?php
/**
 * BEM-классы для wp_nav_menu и запасные ссылки, пока меню не созданы в админке.
 *
 * @package Ormek
 */

function ormek_menu_item_class( $classes, $item, $args ) {
	if ( 'primary' === $args->theme_location ) {
		$classes[] = 'nav__item';
	}
	return $classes;
}
add_filter( 'nav_menu_css_class', 'ormek_menu_item_class', 10, 3 );

function ormek_menu_link_attributes( $atts, $item, $args ) {
	if ( 'primary' === $args->theme_location ) {
		$atts['class'] = 'nav__link' . ( $item->current ? ' nav__link--active' : '' );
	} elseif ( in_array( $args->theme_location, array( 'footer-shop', 'footer-help' ), true ) ) {
		$atts['class'] = 'footer__link';
	}
	return $atts;
}
add_filter( 'nav_menu_link_attributes', 'ormek_menu_link_attributes', 10, 3 );

function ormek_shop_url() {
	return class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
}

function ormek_primary_fallback() {
	printf(
		'<ul class="nav__list"><li class="nav__item"><a class="nav__link" href="%s">%s</a></li></ul>',
		esc_url( ormek_shop_url() ),
		esc_html__( 'Каталог', 'ormek' )
	);
}
