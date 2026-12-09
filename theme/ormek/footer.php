<?php
/**
 * Подвал сайта (разметка из index.html).
 *
 * @package Ormek
 */

?>
<footer class="footer">
	<div class="container">
		<div class="footer__grid">
			<div class="footer__brand">
				<a class="footer__logo" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php bloginfo( 'name' ); ?></a>
				<p class="footer__about"><?php esc_html_e( 'Алматыдағы шағын тігін шеберханасы. Табиғи матадан күнделікті киюге арналған базалық киім тігеміз.', 'ormek' ); ?></p>
			</div>

			<?php
			$ormek_columns = array(
				'footer-shop' => __( 'Дүкен', 'ormek' ),
				'footer-help' => __( 'Көмек', 'ormek' ),
			);
			foreach ( $ormek_columns as $ormek_location => $ormek_title ) :
				if ( ! has_nav_menu( $ormek_location ) ) {
					continue;
				}
				?>
				<nav class="footer__col" aria-label="<?php echo esc_attr( $ormek_title ); ?>">
					<h2 class="footer__title"><?php echo esc_html( $ormek_title ); ?></h2>
					<?php
					wp_nav_menu( array(
						'theme_location' => $ormek_location,
						'container'      => false,
						'menu_class'     => 'footer__list',
						'depth'          => 1,
					) );
					?>
				</nav>
			<?php endforeach; ?>

			<div class="footer__col">
				<h2 class="footer__title"><?php esc_html_e( 'Байланыс', 'ormek' ); ?></h2>
				<address class="footer__address footer__list">
					<span><?php esc_html_e( 'Алматы, Абай даңғылы, 10', 'ormek' ); ?></span>
					<a class="footer__link" href="tel:+77270000000">+7 727 000 00 00</a>
					<a class="footer__link" href="mailto:hello@example.kz">hello@example.kz</a>
					<span><?php esc_html_e( 'Күн сайын 10:00–20:00', 'ormek' ); ?></span>
				</address>
			</div>
		</div>

		<div class="footer__bottom">
			<p>&copy; <?php echo esc_html( wp_date( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?></p>
		</div>
	</div>
</footer>

<?php wp_footer(); ?>

</body>
</html>
