<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

class Elementor_Podcast_Feed_Widget extends \Elementor\Widget_Base {

	public function get_name() {
		return 'podcast_feed';
	}

	public function get_title() {
		return esc_html__( 'Podcast Feed', 'elementor-podcast-feed' );
	}

	public function get_icon() {
		return 'eicon-headphones';
	}

	public function get_categories() {
		return [ 'general' ];
	}

	public function get_script_depends() {
		return [ 'podcast-feed-js' ];
	}

	public function get_style_depends() {
		return [ 'podcast-feed-css' ];
	}

	protected function register_controls() {

		// Content Tab: Settings
		$this->start_controls_section(
			'section_content',
			[
				'label' => esc_html__( 'RSS Settings', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_CONTENT,
			]
		);

		$this->add_control(
			'rss_url',
			[
				'label' => esc_html__( 'RSS URL', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::TEXT,
				'default' => 'https://anchor.fm/s/f9d0aeb8/podcast/rss',
				'placeholder' => esc_html__( 'https://your-podcast.com/rss', 'elementor-podcast-feed' ),
				'frontend_available' => true,
			]
		);

		$this->add_control(
			'initial_count',
			[
				'label' => esc_html__( 'Initial Episodes', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::NUMBER,
				'default' => 8,
				'frontend_available' => true,
			]
		);

		$this->add_control(
			'load_more_count',
			[
				'label' => esc_html__( 'Load More Amount', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::NUMBER,
				'default' => 4,
				'frontend_available' => true,
			]
		);

		$this->add_control(
			'auto_update',
			[
				'label' => esc_html__( 'Auto Update (60s)', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::SWITCHER,
				'label_on' => esc_html__( 'On', 'elementor-podcast-feed' ),
				'label_off' => esc_html__( 'Off', 'elementor-podcast-feed' ),
				'return_value' => 'yes',
				'default' => 'yes',
				'frontend_available' => true,
			]
		);

		$this->end_controls_section();

		// Content Tab: Header / Hero
		$this->start_controls_section(
			'section_header',
			[
				'label' => esc_html__( 'Header & Hero', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_CONTENT,
			]
		);

		$this->add_control(
			'show_header',
			[
				'label' => esc_html__( 'Show Header', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::SWITCHER,
				'default' => 'yes',
			]
		);

		$this->add_control(
			'hero_title',
			[
				'label' => esc_html__( 'Page Title', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::TEXT,
				'default' => 'Etílico Podcasts',
				'condition' => [ 'show_header' => 'yes' ],
			]
		);

		$this->add_control(
			'hero_link_text',
			[
				'label' => esc_html__( 'Link Text', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::TEXT,
				'default' => 'Visitem Up Dom Quixote',
				'condition' => [ 'show_header' => 'yes' ],
			]
		);

		$this->add_control(
			'hero_link_url',
			[
				'label' => esc_html__( 'Link URL', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::URL,
				'default' => [
					'url' => 'https://updomquixote.com',
				],
				'condition' => [ 'show_header' => 'yes' ],
			]
		);

		$this->end_controls_section();

		// Content Tab: Texts & Labels
		$this->start_controls_section(
			'section_texts',
			[
				'label' => esc_html__( 'Texts & Localization', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_CONTENT,
			]
		);

		$this->add_control(
			'text_listen_btn',
			[
				'label' => esc_html__( 'Button Text', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::TEXT,
				'default' => 'Ouvir Episódio',
			]
		);

		$this->add_control(
			'text_load_more',
			[
				'label' => esc_html__( 'Load More Button', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::TEXT,
				'default' => 'Carregar mais',
			]
		);

		$this->end_controls_section();

		// Style Tab: Card
		$this->start_controls_section(
			'section_style_card',
			[
				'label' => esc_html__( 'Episode Card', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control(
			'card_bg_color',
			[
				'label' => esc_html__( 'Background Color', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .podcast-card' => 'background-color: {{VALUE}};',
				],
			]
		);

		$this->add_group_control(
			\Elementor\Group_Control_Border::get_type(),
			[
				'name' => 'card_border',
				'selector' => '{{WRAPPER}} .podcast-card',
			]
		);

		$this->add_control(
			'card_border_radius',
			[
				'label' => esc_html__( 'Border Radius', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::DIMENSIONS,
				'size_units' => [ 'px', '%' ],
				'selectors' => [
					'{{WRAPPER}} .podcast-card' => 'border-radius: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
				],
			]
		);

		$this->add_group_control(
			\Elementor\Group_Control_Box_Shadow::get_type(),
			[
				'name' => 'card_box_shadow',
				'selector' => '{{WRAPPER}} .podcast-card',
			]
		);

		$this->end_controls_section();

		// Style Tab: Typography
		$this->start_controls_section(
			'section_style_typo',
			[
				'label' => esc_html__( 'Typography', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_STYLE,
			]
		);

		$this->add_control(
			'title_color',
			[
				'label' => esc_html__( 'Title Color', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .podcast-title' => 'color: {{VALUE}};',
				],
			]
		);

		$this->add_group_control(
			\Elementor\Group_Control_Typography::get_type(),
			[
				'name' => 'title_typography',
				'selector' => '{{WRAPPER}} .podcast-title',
				'label' => 'Title Typography'
			]
		);

		$this->add_control(
			'desc_color',
			[
				'label' => esc_html__( 'Description Color', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .podcast-description' => 'color: {{VALUE}};',
				],
			]
		);

		$this->add_group_control(
			\Elementor\Group_Control_Typography::get_type(),
			[
				'name' => 'desc_typography',
				'selector' => '{{WRAPPER}} .podcast-description',
				'label' => 'Description Typography'
			]
		);

		$this->end_controls_section();
		
		// Style Tab: Button
		$this->start_controls_section(
			'section_style_btn',
			[
				'label' => esc_html__( 'Button', 'elementor-podcast-feed' ),
				'tab' => \Elementor\Controls_Manager::TAB_STYLE,
			]
		);
		
		$this->add_control(
			'btn_bg_color',
			[
				'label' => esc_html__( 'Button Background', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .podcast-btn' => 'background-color: {{VALUE}};',
				],
			]
		);
		
		$this->add_control(
			'btn_text_color',
			[
				'label' => esc_html__( 'Button Text Color', 'elementor-podcast-feed' ),
				'type' => \Elementor\Controls_Manager::COLOR,
				'selectors' => [
					'{{WRAPPER}} .podcast-btn' => 'color: {{VALUE}};',
				],
			]
		);

		$this->end_controls_section();
	}

	protected function render() {
		$settings = $this->get_settings_for_display();
		
		// Pass attributes to the frontend container
		$this->add_render_attribute( 'wrapper', 'class', 'podcast-feed-container' );
		$this->add_render_attribute( 'wrapper', 'data-rss', $settings['rss_url'] );
		$this->add_render_attribute( 'wrapper', 'data-initial', $settings['initial_count'] );
		$this->add_render_attribute( 'wrapper', 'data-loadmore', $settings['load_more_count'] );
		$this->add_render_attribute( 'wrapper', 'data-autoupdate', $settings['auto_update'] );
		$this->add_render_attribute( 'wrapper', 'data-btn-text', $settings['text_listen_btn'] );

		// Header Logic
		if ( 'yes' === $settings['show_header'] ) {
			$this->add_render_attribute( 'hero_link', 'href', $settings['hero_link_url']['url'] );
			if ( $settings['hero_link_url']['is_external'] ) {
				$this->add_render_attribute( 'hero_link', 'target', '_blank' );
			}
			if ( $settings['hero_link_url']['nofollow'] ) {
				$this->add_render_attribute( 'hero_link', 'rel', 'nofollow' );
			}
		}
		
		?>
		<div <?php echo $this->get_render_attribute_string( 'wrapper' ); ?>>
			
			<?php if ( 'yes' === $settings['show_header'] ) : ?>
			<header class="podcast-hero">
				<div class="hero-content">
					<h1 class="hero-title"><?php echo esc_html( $settings['hero_title'] ); ?></h1>
					<a <?php echo $this->get_render_attribute_string( 'hero_link' ); ?> class="hero-link">
						<?php echo esc_html( $settings['hero_link_text'] ); ?>
					</a>
				</div>
			</header>
			<?php endif; ?>

			<!-- Controls & Status Bar -->
			<div class="podcast-feed-status">
				<span class="status-indicator">●</span> <span class="status-text">Inicializando...</span>
				<div class="podcast-updated-badge hidden">NOVO</div>
			</div>

			<!-- Grid -->
			<div class="podcast-grid">
				<!-- JS will inject items here -->
				<div class="podcast-loading">
					<div class="spinner"></div> Carregando feed...
				</div>
			</div>

			<!-- Load More -->
			<div class="podcast-load-more">
				<button class="podcast-btn load-more-btn"><?php echo esc_html( $settings['text_load_more'] ); ?></button>
			</div>
		</div>
		<?php
	}
}
