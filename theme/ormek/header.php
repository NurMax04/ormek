<?php
/**
 * Шапка сайта (разметка из index.html).
 *
 * @package Ormek
 */

?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="theme-color" content="#f3f0ea">
	<?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'Негізгі мазмұнға өту', 'ormek' ); ?></a>

<header class="header">
	<div class="header__inner container">
		<button class="header__burger icon-button" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="<?php esc_attr_e( 'Мәзірді ашу', 'ormek' ); ?>">
			<svg class="icon-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path class="header__burger-line header__burger-line--top" d="M3 8h18"/><path class="header__burger-line header__burger-line--bottom" d="M3 16h18"/></svg>
		</button>

		<nav class="header__nav nav" id="site-nav" aria-label="<?php esc_attr_e( 'Негізгі мәзір', 'ormek' ); ?>">
			<?php
			wp_nav_menu( array(
				'theme_location' => 'primary',
				'container'      => false,
				'menu_class'     => 'nav__list',
				'depth'          => 1,
				'fallback_cb'    => 'ormek_primary_fallback',
			) );
			?>
			<div class="nav__footer">
				<?php get_template_part( 'template-parts/lang-switch', null, array( 'mod' => 'nav' ) ); ?>
				<p class="nav__contact"><?php esc_html_e( 'Алматы', 'ormek' ); ?> · <a href="tel:+77270000000">+7 727 000 00 00</a></p>
			</div>
		</nav>

		<a class="header__logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php bloginfo( 'name' ); ?></a>

		<div class="header__actions">
			<?php get_template_part( 'template-parts/lang-switch', null, array( 'mod' => 'header' ) ); ?>
			<a class="icon-button" href="<?php echo esc_url( ormek_shop_url() ); ?>" aria-label="<?php esc_attr_e( 'Тауар іздеу', 'ormek' ); ?>">
				<svg class="icon-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>
			</a>
			<?php if ( class_exists( 'WooCommerce' ) ) : ?>
				<a class="icon-button header__account" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" aria-label="<?php esc_attr_e( 'Жеке кабинет', 'ormek' ); ?>">
					<svg class="icon-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg>
				</a>
			<?php endif; ?>
			<?php ormek_cart_link(); ?>
		</div>
	</div>
</header>
