<?php
/**
 * Plugin Name:       ETDO Gráfico de Oro
 * Plugin URI:        https://eltoquedeoro.com
 * Description:       Publica y muestra el histórico de precios del oro de El Toque de Oro. Incluye shortcode, iframe y API para el generador.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            El Toque de Oro
 * Author URI:        https://eltoquedeoro.com
 * License:           GPL-2.0-or-later
 * Text Domain:       etdo-gold-chart
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ETDO_VERSION', '1.0.0');
define('ETDO_FILE', __FILE__);
define('ETDO_DIR', plugin_dir_path(__FILE__));
define('ETDO_URL', plugin_dir_url(__FILE__));
define('ETDO_OPTION_KEY', 'etdo_secret_key');
define('ETDO_OPTION_ORIGINS', 'etdo_allowed_origins');
define('ETDO_OPTION_DEFAULTS', 'etdo_chart_defaults');

require_once ETDO_DIR . 'includes/class-etdo-store.php';
require_once ETDO_DIR . 'includes/class-etdo-rest.php';
require_once ETDO_DIR . 'includes/class-etdo-shortcode.php';
require_once ETDO_DIR . 'includes/class-etdo-admin.php';

final class ETDO_Plugin
{
    /** @var ETDO_Plugin|null */
    private static $instance = null;

    public static function instance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct()
    {
        register_activation_hook(ETDO_FILE, array($this, 'activate'));
        register_deactivation_hook(ETDO_FILE, array($this, 'deactivate'));

        add_action('plugins_loaded', array($this, 'bootstrap'));
        add_action('init', array($this, 'register_rewrites'));
        add_action('template_redirect', array($this, 'maybe_render_embed'), 1);
        add_action('rest_api_init', array('ETDO_REST', 'register_routes'));
        add_action('rest_api_init', array($this, 'send_cors_headers'));
        add_filter('query_vars', array($this, 'query_vars'));
    }

    public function bootstrap()
    {
        new ETDO_Shortcode();
        if (is_admin()) {
            new ETDO_Admin();
        }
    }

    public function activate()
    {
        ETDO_Store::install();
        if (!get_option(ETDO_OPTION_KEY)) {
            update_option(ETDO_OPTION_KEY, self::generate_key(), false);
        }
        if (get_option(ETDO_OPTION_ORIGINS, null) === null) {
            update_option(ETDO_OPTION_ORIGINS, "*.vercel.app\nhttps://eltoquedeoro.com\nhttps://www.eltoquedeoro.com\nhttp://localhost:*\nhttp://127.0.0.1:*", false);
        }
        $this->register_rewrites();
        flush_rewrite_rules();
    }

    public function deactivate()
    {
        flush_rewrite_rules();
    }

    public static function generate_key()
    {
        return 'etdo_' . bin2hex(random_bytes(24));
    }

    public static function get_key()
    {
        return (string) get_option(ETDO_OPTION_KEY, '');
    }

    public static function get_origins()
    {
        $raw = (string) get_option(ETDO_OPTION_ORIGINS, '');
        $lines = preg_split('/[\r\n,]+/', $raw);
        $out = array();
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line !== '') {
                $out[] = $line;
            }
        }
        return $out;
    }

    public static function get_defaults()
    {
        $defaults = array(
            'karat' => '18',
            'currency' => 'USD',
            'range' => 'M',
            'type' => 'candles',
            'theme' => 'auto',
            'height' => '440',
            'compare' => '',
            'title' => 'Histórico del precio del oro',
        );
        $saved = get_option(ETDO_OPTION_DEFAULTS, array());
        return is_array($saved) ? array_merge($defaults, $saved) : $defaults;
    }

    public static function table_name()
    {
        global $wpdb;
        return $wpdb->prefix . 'etdo_prices';
    }

    public function register_rewrites()
    {
        add_rewrite_rule('^etdo-embed/?$', 'index.php?etdo_embed=1', 'top');
        add_rewrite_rule('^etdo-prices/?$', 'index.php?etdo_embed=1', 'top');
    }

    public function query_vars($vars)
    {
        $vars[] = 'etdo_embed';
        return $vars;
    }

    /**
     * Envía cabeceras CORS para el generador externo.
     * Solo se refleja el origen si está en la lista permitida.
     */
    public function send_cors_headers()
    {
        $origin = isset($_SERVER['HTTP_ORIGIN']) ? esc_url_raw(wp_unslash($_SERVER['HTTP_ORIGIN'])) : '';
        if (!$origin) {
            return;
        }
        if (!self::origin_allowed($origin)) {
            return;
        }
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin', false);
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-ETDO-Key');
        header('Access-Control-Max-Age: 86400');
        if (isset($_SERVER['REQUEST_METHOD']) && strtoupper($_SERVER['REQUEST_METHOD']) === 'OPTIONS') {
            status_header(204);
            exit;
        }
    }

    public static function origin_allowed($origin)
    {
        $allowed = self::get_origins();
        if (empty($allowed)) {
            return false;
        }
        foreach ($allowed as $entry) {
            if ($entry === '*') {
                return true;
            }
            if (strpos($entry, '*') !== false) {
                $pattern = '#^' . str_replace('\*', '.*', preg_quote($entry, '#')) . '$#i';
                if (preg_match($pattern, $origin)) {
                    return true;
                }
                continue;
            }
            if (rtrim($entry, '/') === rtrim($origin, '/')) {
                return true;
            }
        }
        return false;
    }

    /**
     * Página independiente para insertar con <iframe>.
     * URL: https://eltoquedeoro.com/?etdo_embed=1&karat=18&currency=USD&range=M
     */
    public function maybe_render_embed()
    {
        if (!get_query_var('etdo_embed') && !isset($_GET['etdo_embed'])) {
            return;
        }

        $defaults = self::get_defaults();
        $args = array(
            'karat' => isset($_GET['karat']) ? sanitize_text_field(wp_unslash($_GET['karat'])) : $defaults['karat'],
            'currency' => isset($_GET['currency']) ? sanitize_text_field(wp_unslash($_GET['currency'])) : $defaults['currency'],
            'range' => isset($_GET['range']) ? sanitize_text_field(wp_unslash($_GET['range'])) : $defaults['range'],
            'type' => isset($_GET['type']) ? sanitize_text_field(wp_unslash($_GET['type'])) : $defaults['type'],
            'compare' => isset($_GET['compare']) ? sanitize_text_field(wp_unslash($_GET['compare'])) : '',
            'theme' => isset($_GET['theme']) ? sanitize_text_field(wp_unslash($_GET['theme'])) : $defaults['theme'],
            'height' => isset($_GET['height']) ? absint($_GET['height']) : absint($defaults['height']),
            'controls' => isset($_GET['controls']) && $_GET['controls'] === '0' ? 'false' : 'true',
            'title' => isset($_GET['title']) ? sanitize_text_field(wp_unslash($_GET['title'])) : $defaults['title'],
        );

        nocache_headers();
        header('Content-Type: text/html; charset=utf-8');
        header('Content-Security-Policy: frame-ancestors *');

        ETDO_Shortcode::render_embed_document($args);
        exit;
    }
}

ETDO_Plugin::instance();
