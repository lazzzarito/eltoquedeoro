<?php
/**
 * Shortcodes y página de iframe.
 */

if (!defined('ABSPATH')) {
    exit;
}

class ETDO_Shortcode
{
    public function __construct()
    {
        add_shortcode('etdo_grafico', array(__CLASS__, 'chart_shortcode'));
        add_shortcode('etdo_iframe', array(__CLASS__, 'iframe_shortcode'));
        add_shortcode('etdo_embed', array(__CLASS__, 'iframe_shortcode'));
        add_action('wp_enqueue_scripts', array(__CLASS__, 'maybe_enqueue'));
    }

    /**
     * Carga los assets solo en páginas que usan el gráfico (shortcode o iframe),
     * incluyendo plantillas de Elementor guardadas en _elementor_data.
     */
    public static function maybe_enqueue()
    {
        if (is_admin()) {
            return;
        }
        $load = false;
        if (is_singular()) {
            $post = get_post();
            if ($post && !empty($post->post_content)) {
                if (has_shortcode($post->post_content, 'etdo_grafico') ||
                    has_shortcode($post->post_content, 'etdo_iframe') ||
                    has_shortcode($post->post_content, 'etdo_embed')) {
                    $load = true;
                }
            }
            if (!$load && $post) {
                $meta = get_post_meta($post->ID, '_elementor_data', true);
                if (is_string($meta) && (strpos($meta, 'etdo_grafico') !== false || strpos($meta, 'etdo_iframe') !== false || strpos($meta, 'etdo_embed') !== false)) {
                    $load = true;
                }
            }
        }
        if (apply_filters('etdo_enqueue_assets', $load)) {
            self::enqueue_assets();
        }
    }

    public static function enqueue_assets()
    {
        wp_enqueue_style('etdo-chart', ETDO_URL . 'assets/css/etdo-chart.css', array(), ETDO_VERSION);
        wp_enqueue_script('lightweight-charts', ETDO_URL . 'assets/js/lightweight-charts.standalone.production.js', array(), '4.2.3', true);
        wp_enqueue_script('etdo-chart', ETDO_URL . 'assets/js/etdo-chart.js', array('lightweight-charts'), ETDO_VERSION, true);
    }

    public static function chart_shortcode($atts)
    {
        $defaults = ETDO_Plugin::get_defaults();
        $atts = shortcode_atts(array(
            'karat' => $defaults['karat'],
            'currency' => $defaults['currency'],
            'range' => $defaults['range'],
            'type' => $defaults['type'],
            'compare' => '',
            'theme' => $defaults['theme'],
            'height' => $defaults['height'],
            'controls' => 'true',
            'title' => '',
            'class' => '',
        ), $atts, 'etdo_grafico');

        self::enqueue_assets();

        $karat = (int) $atts['karat'];
        if (!in_array($karat, ETDO_Store::KARATS, true)) {
            $karat = 18;
        }
        $currency = strtoupper($atts['currency']) === 'CUP' ? 'CUP' : 'USD';
        $range = strtoupper($atts['range']);
        if (!in_array($range, array('D', 'S', 'M', 'A', 'ALL', 'TODO'), true)) {
            $range = 'M';
        }
        if ($range === 'TODO') {
            $range = 'ALL';
        }
        $type = strtolower($atts['type']) === 'line' ? 'line' : 'candles';
        $theme = in_array(strtolower($atts['theme']), array('dark', 'light'), true) ? strtolower($atts['theme']) : 'auto';
        $height = max(260, min(900, (int) $atts['height']));
        $compare = self::sanitize_compare($atts['compare']);
        $controls = ($atts['controls'] === 'false' || $atts['controls'] === '0') ? 'false' : 'true';

        $classes = 'etdo-embed-wrap';
        if (!empty($atts['class'])) {
            $classes .= ' ' . sanitize_html_class($atts['class']);
        }

        $html = '';
        // Si el shortcode se renderiza después de wp_head (Elementor, plantillas),
        // el estilo encolado ya no se imprime: lo añadimos aquí una sola vez.
        if (did_action('wp_head') && !wp_style_is('etdo-chart', 'done')) {
            $html .= '<link rel="stylesheet" href="' . esc_url(ETDO_URL . 'assets/css/etdo-chart.css?ver=' . ETDO_VERSION) . '">';
        }
        $html .= '<div class="' . esc_attr($classes) . '">';
        if (!empty($atts['title'])) {
            $html .= '<h3 class="etdo-embed-title">' . esc_html($atts['title']) . '</h3>';
        }
        $html .= '<div class="etdo-chart-mount" data-etdo-chart' .
            ' data-history="' . esc_url(rest_url(ETDO_REST::NS . '/history')) . '"' .
            ' data-karat="' . esc_attr($karat) . '"' .
            ' data-currency="' . esc_attr($currency) . '"' .
            ' data-range="' . esc_attr($range) . '"' .
            ' data-type="' . esc_attr($type) . '"' .
            ' data-theme="' . esc_attr($theme) . '"' .
            ' data-height="' . esc_attr($height) . '"' .
            ' data-controls="' . esc_attr($controls) . '"' .
            ($compare !== '' ? ' data-compare="' . esc_attr($compare) . '"' : '') .
            '></div>';
        $html .= '</div>';

        return $html;
    }

    public static function iframe_shortcode($atts)
    {
        $defaults = ETDO_Plugin::get_defaults();
        $atts = shortcode_atts(array(
            'karat' => $defaults['karat'],
            'currency' => $defaults['currency'],
            'range' => $defaults['range'],
            'type' => $defaults['type'],
            'compare' => '',
            'theme' => $defaults['theme'],
            'height' => '560',
            'width' => '100%',
            'title' => 'Histórico del precio del oro',
        ), $atts, 'etdo_iframe');

        $src = add_query_arg(array(
            'etdo_embed' => '1',
            'karat' => rawurlencode($atts['karat']),
            'currency' => rawurlencode($atts['currency']),
            'range' => rawurlencode($atts['range']),
            'type' => rawurlencode($atts['type']),
            'compare' => rawurlencode($atts['compare']),
            'theme' => rawurlencode($atts['theme']),
        ), home_url('/'));

        $id = 'etdo-iframe-' . wp_rand(1000, 9999);
        $height = max(320, (int) $atts['height']);
        $width = $atts['width'] === '100%' ? '100%' : max(280, (int) $atts['width']) . 'px';

        $html = '<div class="etdo-iframe-wrap" style="width:100%;">';
        $html .= '<iframe id="' . esc_attr($id) . '" src="' . esc_url($src) . '" title="' . esc_attr($atts['title']) . '"';
        $html .= ' style="width:' . esc_attr($width) . ';height:' . esc_attr($height) . 'px;border:0;overflow:hidden;display:block;max-width:100%;"';
        $html .= ' loading="lazy" referrerpolicy="strict-origin-when-cross-origin" scrolling="no"></iframe>';
        $html .= '</div>';
        $html .= '<script>(function(){var f=document.getElementById(' . wp_json_encode($id) . ');if(!f)return;' .
            'window.addEventListener("message",function(e){if(e.source!==f.contentWindow||!e.data||e.data.type!=="etdo:height")return;' .
            'var h=parseInt(e.data.height,10);if(!h||h<200)return;f.style.height=h+"px";});})();</script>';

        return $html;
    }

    public static function sanitize_compare($value)
    {
        $parts = preg_split('/[,\s]+/', (string) $value);
        $out = array();
        foreach ($parts as $part) {
            $karat = (int) $part;
            if (in_array($karat, ETDO_Store::KARATS, true)) {
                $out[$karat] = $karat;
            }
        }
        return implode(',', array_values($out));
    }

    /**
     * Documento HTML mínimo para la vista dentro de un iframe.
     */
    public static function render_embed_document($args)
    {
        $theme = strtolower($args['theme']);
        if ($theme !== 'light') {
            $theme = 'dark';
        }
        $bg = $theme === 'light' ? '#ffffff' : '#16161a';
        $karat = (int) $args['karat'];
        if (!in_array($karat, ETDO_Store::KARATS, true)) {
            $karat = 18;
        }
        $currency = strtoupper($args['currency']) === 'CUP' ? 'CUP' : 'USD';
        $range = strtoupper($args['range']);
        if (!in_array($range, array('D', 'S', 'M', 'A', 'ALL', 'TODO'), true)) {
            $range = 'M';
        }
        if ($range === 'TODO') {
            $range = 'ALL';
        }
        $type = strtolower($args['type']) === 'line' ? 'line' : 'candles';
        $compare = self::sanitize_compare($args['compare']);
        $height = max(260, min(900, (int) $args['height']));
        $controls = ($args['controls'] === 'false' || $args['controls'] === '0') ? 'false' : 'true';

        $css = ETDO_URL . 'assets/css/etdo-chart.css?ver=' . rawurlencode(ETDO_VERSION);
        $vendor = ETDO_URL . 'assets/js/lightweight-charts.standalone.production.js?ver=4.2.3';
        $script = ETDO_URL . 'assets/js/etdo-chart.js?ver=' . rawurlencode(ETDO_VERSION);
        $history = rest_url(ETDO_REST::NS . '/history');

        header('Content-Type: text/html; charset=utf-8');
        ?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?php echo esc_html($args['title']); ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?php echo esc_url($css); ?>">
<style>
    html, body { margin: 0; padding: 0; background: <?php echo esc_html($bg); ?>; }
    body { font-family: 'Poppins', system-ui, sans-serif; padding: 8px; box-sizing: border-box; }
    .etdo-chart { border: 0; border-radius: 0; }
    @media (max-width: 480px) { body { padding: 4px; } }
</style>
</head>
<body>
<div data-etdo-chart
     data-history="<?php echo esc_url($history); ?>"
     data-karat="<?php echo esc_attr($karat); ?>"
     data-currency="<?php echo esc_attr($currency); ?>"
     data-range="<?php echo esc_attr($range); ?>"
     data-type="<?php echo esc_attr($type); ?>"
     data-theme="<?php echo esc_attr($theme); ?>"
     data-height="<?php echo esc_attr($height); ?>"
     data-controls="<?php echo esc_attr($controls); ?>"
     <?php echo $compare !== '' ? 'data-compare="' . esc_attr($compare) . '"' : ''; ?>></div>
<script src="<?php echo esc_url($vendor); ?>"></script>
<script src="<?php echo esc_url($script); ?>"></script>
<script>
(function () {
    function postHeight() {
        var h = Math.ceil(document.body.getBoundingClientRect().height);
        if (h > 0) {
            try { parent.postMessage({ type: 'etdo:height', height: h }, '*'); } catch (e) {}
        }
    }
    window.addEventListener('load', postHeight);
    window.addEventListener('resize', postHeight);
    if (window.ResizeObserver) {
        new ResizeObserver(postHeight).observe(document.body);
    }
    setInterval(postHeight, 1500);
})();
</script>
</body>
</html>
        <?php
    }
}
