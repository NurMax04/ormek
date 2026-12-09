<?php
/**
 * Ormek — functions and definitions
 *
 * @package Ormek
 */

if ( ! function_exists( 'ormek_setup' ) ) :
	/** Возможности темы и меню. */
	function ormek_setup() {
		load_theme_textdomain( 'ormek', get_template_directory() . '/languages' );

		add_theme_support( 'automatic-feed-links' );
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'custom-logo', array( 'flex-width' => true, 'flex-height' => true ) );
		add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support( 'customize-selective-refresh-widgets' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'align-wide' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'editor-styles' );

		// WooCommerce: без этой строки WC считает тему несовместимой.
		add_theme_support( 'woocommerce' );

		register_nav_menus( array(
			'primary'     => esc_html__( 'Главное меню', 'ormek' ),
			'footer-shop' => esc_html__( 'Подвал: магазин', 'ormek' ),
			'footer-help' => esc_html__( 'Подвал: помощь', 'ormek' ),
		) );
	}
endif;
add_action( 'after_setup_theme', 'ormek_setup' );

function ormek_content_width() {
	$GLOBALS['content_width'] = apply_filters( 'ormek_content_width', 1200 );
}
add_action( 'after_setup_theme', 'ormek_content_width', 0 );

function ormek_widgets_init() {
	register_sidebar( array(
		'name'          => esc_html__( 'Sidebar', 'ormek' ),
		'id'            => 'sidebar-1',
		'description'   => esc_html__( 'Add widgets here.', 'ormek' ),
		'before_widget' => '<section id="%1$s" class="widget %2$s">',
		'after_widget'  => '</section>',
		'before_title'  => '<h2 class="widget-title">',
		'after_title'   => '</h2>',
	) );
}
add_action( 'widgets_init', 'ormek_widgets_init' );

require get_template_directory() . '/inc/template-tags.php';
require get_template_directory() . '/inc/template-functions.php';
require get_template_directory() . '/inc/enqueue.php';
require get_template_directory() . '/inc/menus.php';
require get_template_directory() . '/inc/woocommerce.php';
