<?php
/**
 * Plugin Name: Elementor Podcast Feed
 * Description: A custom Elementor widget to display podcast episodes from RSS with 100% editability.
 * Version: 1.0.0
 * Author: Antigravity
 * Text Domain: elementor-podcast-feed
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Main Elementor Podcast Feed Class
 */
final class Elementor_Podcast_Feed {

	const VERSION = '1.0.0';
	const MINIMUM_ELEMENTOR_VERSION = '3.0.0';
	const MINIMUM_PHP_VERSION = '7.3';

	private static $_instance = null;

	public static function instance() {
		if ( is_null( self::$_instance ) ) {
			self::$_instance = new self();
		}
		return self::$_instance;
	}

	public function __construct() {
		add_action( 'plugins_loaded', [ $this, 'on_plugins_loaded' ] );
	}

	public function on_plugins_loaded() {
		if ( ! did_action( 'elementor/loaded' ) ) {
			return;
		}

		// Register Widget
		add_action( 'elementor/widgets/register', [ $this, 'register_widgets' ] );
		
		// Enqueue Scripts & Styles
		add_action( 'elementor/frontend/after_enqueue_styles', [ $this, 'enqueue_styles' ] );
		add_action( 'elementor/frontend/after_register_scripts', [ $this, 'register_scripts' ] );
	}

	public function enqueue_styles() {
		wp_enqueue_style( 'podcast-feed-css', plugins_url( 'assets/css/podcast-feed.css', __FILE__ ), [], self::VERSION );
	}

	public function register_scripts() {
		wp_register_script( 'podcast-feed-js', plugins_url( 'assets/js/podcast-feed.js', __FILE__ ), [ 'jquery' ], self::VERSION, true );
	}

	public function register_widgets( $widgets_manager ) {
		require_once( __DIR__ . '/widgets/podcast-widget.php' );
		$widgets_manager->register( new \Elementor_Podcast_Feed_Widget() );
	}
}

Elementor_Podcast_Feed::instance();
