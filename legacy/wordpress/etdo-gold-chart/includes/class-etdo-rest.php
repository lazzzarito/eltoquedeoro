<?php
/**
 * Endpoints REST usados por el generador y por el gráfico público.
 */

if (!defined('ABSPATH')) {
    exit;
}

class ETDO_REST
{
    const NS = 'etdo/v1';

    public static function register_routes()
    {
        register_rest_route(self::NS, '/history', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'history'),
            'permission_callback' => '__return_true',
        ));

        register_rest_route(self::NS, '/settings', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'settings'),
            'permission_callback' => '__return_true',
        ));

        register_rest_route(self::NS, '/status', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'status'),
            'permission_callback' => array(__CLASS__, 'authorize'),
        ));

        register_rest_route(self::NS, '/publications', array(
            array(
                'methods' => 'GET',
                'callback' => array(__CLASS__, 'publications'),
                'permission_callback' => array(__CLASS__, 'authorize'),
            ),
            array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'create_publication'),
                'permission_callback' => array(__CLASS__, 'authorize'),
            ),
        ));

        register_rest_route(self::NS, '/publications/(?P<id>\d+)', array(
            array(
                'methods' => 'GET',
                'callback' => array(__CLASS__, 'publication'),
                'permission_callback' => array(__CLASS__, 'authorize'),
            ),
            array(
                'methods' => array('PUT', 'PATCH'),
                'callback' => array(__CLASS__, 'update_publication'),
                'permission_callback' => array(__CLASS__, 'authorize'),
            ),
            array(
                'methods' => 'DELETE',
                'callback' => array(__CLASS__, 'delete_publication'),
                'permission_callback' => array(__CLASS__, 'authorize'),
            ),
        ));

        register_rest_route(self::NS, '/import', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'import'),
            'permission_callback' => array(__CLASS__, 'authorize'),
        ));

        register_rest_route(self::NS, '/export', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'export'),
            'permission_callback' => array(__CLASS__, 'authorize'),
        ));
    }

    public static function authorize($request)
    {
        $key = (string) $request->get_header('x_etdo_key');
        if ($key === '') {
            $auth = (string) $request->get_header('authorization');
            if (stripos($auth, 'Bearer ') === 0) {
                $key = trim(substr($auth, 7));
            }
        }
        $stored = ETDO_Plugin::get_key();
        if ($stored === '' || $key === '' || !hash_equals($stored, $key)) {
            return new WP_Error('etdo_unauthorized', 'Clave de publicación incorrecta.', array('status' => 401));
        }
        return true;
    }

    public static function history()
    {
        return rest_ensure_response(ETDO_Store::history());
    }

    public static function settings()
    {
        return rest_ensure_response(array(
            'defaults' => ETDO_Plugin::get_defaults(),
            'timezone' => wp_timezone_string(),
            'server_time' => current_time('mysql'),
            'embed_url' => home_url('/?etdo_embed=1'),
        ));
    }

    public static function status()
    {
        global $wpdb;
        $table = ETDO_Plugin::table_name();
        $total = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$table}");
        $published = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$table} WHERE effective_at <= %s", current_time('mysql')));
        return rest_ensure_response(array(
            'ok' => true,
            'timezone' => wp_timezone_string(),
            'server_time' => current_time('mysql'),
            'total' => $total,
            'published' => $published,
            'scheduled' => max(0, $total - $published),
            'defaults' => ETDO_Plugin::get_defaults(),
        ));
    }

    public static function publications($request)
    {
        $items = ETDO_Store::all(array(
            'limit' => (int) $request->get_param('limit') ?: 500,
            'offset' => (int) $request->get_param('offset') ?: 0,
            'include_future' => $request->get_param('include_future') !== '0',
        ));
        return rest_ensure_response(array('items' => $items, 'server_time' => current_time('mysql')));
    }

    public static function publication($request)
    {
        $item = ETDO_Store::get((int) $request['id']);
        if (!$item) {
            return new WP_Error('etdo_not_found', 'La publicación no existe.', array('status' => 404));
        }
        return rest_ensure_response($item);
    }

    public static function create_publication($request)
    {
        $data = self::payload($request);
        $result = ETDO_Store::create($data);
        if (is_wp_error($result)) {
            return $result;
        }
        return new WP_REST_Response($result, 201);
    }

    public static function update_publication($request)
    {
        $result = ETDO_Store::update((int) $request['id'], self::payload($request));
        if (is_wp_error($result)) {
            return $result;
        }
        return rest_ensure_response($result);
    }

    public static function delete_publication($request)
    {
        $deleted = ETDO_Store::delete((int) $request['id']);
        if (!$deleted) {
            return new WP_Error('etdo_not_found', 'La publicación no existe.', array('status' => 404));
        }
        return rest_ensure_response(array('ok' => true, 'deleted' => (int) $request['id']));
    }

    public static function import($request)
    {
        $data = self::payload($request);
        $payload = isset($data['items']) ? $data['items'] : $data;
        $mode = isset($data['mode']) && $data['mode'] === 'replace' ? 'replace' : 'append';
        $result = ETDO_Store::import($payload, $mode);
        if (is_wp_error($result)) {
            return $result;
        }
        return rest_ensure_response($result);
    }

    public static function export($request)
    {
        $format = $request->get_param('format') === 'csv' ? 'csv' : 'json';
        $data = ETDO_Store::export($format);
        $filename = 'etdo-precios-' . gmdate('Y-m-d') . '.' . $format;

        nocache_headers();
        header('Content-Type: ' . ($format === 'csv' ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8'));
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        echo $data; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
        exit;
    }

    private static function payload($request)
    {
        $json = $request->get_json_params();
        if (is_array($json) && !empty($json)) {
            return $json;
        }
        $params = $request->get_body_params();
        return is_array($params) ? $params : array();
    }
}
