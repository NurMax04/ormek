<?php
/**
 * Настройки WooCommerce.
 *
 * @package Ormek
 */

/** Ссылка на корзину со счётчиком (шапка + AJAX-фрагмент). */
function ormek_cart_link() {
	if ( ! class_exists( 'WooCommerce' ) ) {
		return;
	}
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	?>
	<a class="icon-button header__cart" href="<?php echo esc_url( wc_get_cart_url() ); ?>" aria-label="<?php esc_attr_e( 'Себет', 'ormek' ); ?>">
		<svg class="icon-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
		<span class="header__cart-count<?php echo $count ? ' is-filled' : ''; ?>" aria-hidden="true"><?php echo esc_html( $count ); ?></span>
	</a>
	<?php
}

function ormek_cart_fragment( $fragments ) {
	ob_start();
	ormek_cart_link();
	$fragments['a.header__cart'] = ob_get_clean();
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'ormek_cart_fragment' );

// Когда все страницы WC будут свёрстаны своими стилями, можно отключить стандартные:
// add_filter( 'woocommerce_enqueue_styles', '__return_empty_array' );
