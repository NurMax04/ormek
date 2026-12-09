<?php
/**
 * Переключатель языка (нужен плагин Polylang; без него ничего не выводит).
 *
 * @package Ormek
 */

if ( ! function_exists( 'pll_the_languages' ) ) {
	return;
}

$ormek_languages = pll_the_languages( array( 'raw' => 1 ) );
if ( empty( $ormek_languages ) ) {
	return;
}
$ormek_mod = isset( $args['mod'] ) ? $args['mod'] : 'header';
?>
<nav class="lang-switch lang-switch--<?php echo esc_attr( $ormek_mod ); ?>" aria-label="<?php esc_attr_e( 'Сайт тілі', 'ormek' ); ?>">
	<?php foreach ( $ormek_languages as $ormek_language ) : ?>
		<a class="lang-switch__link<?php echo $ormek_language['current_lang'] ? ' lang-switch__link--active' : ''; ?>" href="<?php echo esc_url( $ormek_language['url'] ); ?>" lang="<?php echo esc_attr( $ormek_language['slug'] ); ?>"><?php echo esc_html( $ormek_language['name'] ); ?></a>
	<?php endforeach; ?>
</nav>
