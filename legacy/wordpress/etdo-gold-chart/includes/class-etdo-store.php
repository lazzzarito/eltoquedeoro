<?php
/**
 * Persistencia y validación de publicaciones de precios.
 */

if (!defined('ABSPATH')) {
    exit;
}

class ETDO_Store
{
    const KARATS = array(8, 9, 10, 12, 14, 18, 22, 24);

    public static function install()
    {
        global $wpdb;
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';

        $table = ETDO_Plugin::table_name();
        $charset = $wpdb->get_charset_collate();
        $sql = "CREATE TABLE {$table} (
            id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            effective_at datetime NOT NULL,
            rate decimal(12,2) NOT NULL DEFAULT 0,
            prices longtext NOT NULL,
            note varchar(190) NOT NULL DEFAULT '',
            created_at datetime NOT NULL,
            updated_at datetime NOT NULL,
            PRIMARY KEY  (id),
            KEY effective_at (effective_at)
        ) {$charset};";

        dbDelta($sql);
    }

    /**
     * Acepta "Y-m-d H:i", "Y-m-d H:i:s" o ISO 8601 y devuelve hora local de WordPress.
     */
    public static function normalize_datetime($value)
    {
        $value = trim((string) $value);
        if ($value === '') {
            return '';
        }
        $value = str_replace('T', ' ', $value);
        if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})[ ](\d{2}):(\d{2})(?::(\d{2}))?/', $value, $m)) {
            return '';
        }
        $year = (int) $m[1];
        $month = (int) $m[2];
        $day = (int) $m[3];
        $hour = (int) $m[4];
        $minute = (int) $m[5];
        $second = isset($m[6]) ? (int) $m[6] : 0;
        if (!checkdate($month, $day, $year) || $hour > 23 || $minute > 59 || $second > 59) {
            return '';
        }
        return sprintf('%04d-%02d-%02d %02d:%02d:%02d', $year, $month, $day, $hour, $minute, $second);
    }

    public static function sanitize_prices($raw)
    {
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $raw = $decoded;
            }
        }
        if (!is_array($raw)) {
            return new WP_Error('etdo_prices', 'Los precios deben enviarse como objeto JSON.');
        }
        $clean = array();
        foreach (self::KARATS as $karat) {
            $value = null;
            if (array_key_exists((string) $karat, $raw)) {
                $value = $raw[(string) $karat];
            } elseif (array_key_exists($karat, $raw)) {
                $value = $raw[$karat];
            }
            if ($value === null || $value === '') {
                return new WP_Error('etdo_prices', 'Falta el precio de ' . $karat . 'K.');
            }
            if (!is_numeric($value)) {
                return new WP_Error('etdo_prices', 'El precio de ' . $karat . 'K no es numérico.');
            }
            $number = round((float) $value, 2);
            if ($number <= 0) {
                return new WP_Error('etdo_prices', 'El precio de ' . $karat . 'K debe ser mayor que cero.');
            }
            $clean[(string) $karat] = $number;
        }
        return $clean;
    }

    public static function validate($data, $require_all = true)
    {
        $out = array();
        $raw_date = isset($data['effective_at']) ? $data['effective_at'] : '';
        if (($raw_date === '' || $raw_date === 'now') && $require_all) {
            $out['effective_at'] = current_time('mysql');
        } else {
            $effective = self::normalize_datetime($raw_date);
            if ($effective === '' && $require_all) {
                return new WP_Error('etdo_date', 'La fecha de publicación no es válida.');
            }
            if ($effective !== '') {
                $out['effective_at'] = $effective;
            }
        }

        if (isset($data['rate']) || $require_all) {
            $rate = isset($data['rate']) ? (float) $data['rate'] : 0;
            if ($rate <= 0) {
                return new WP_Error('etdo_rate', 'El cambio USD a CUP debe ser mayor que cero.');
            }
            $out['rate'] = round($rate, 2);
        }

        if (isset($data['prices']) || $require_all) {
            $prices = self::sanitize_prices(isset($data['prices']) ? $data['prices'] : array());
            if (is_wp_error($prices)) {
                return $prices;
            }
            $out['prices'] = wp_json_encode($prices);
        }

        if (isset($data['note'])) {
            $out['note'] = sanitize_text_field((string) $data['note']);
            if (function_exists('mb_substr')) {
                $out['note'] = mb_substr($out['note'], 0, 190);
            } else {
                $out['note'] = substr($out['note'], 0, 190);
            }
        }

        return $out;
    }

    public static function get($id)
    {
        global $wpdb;
        $table = ETDO_Plugin::table_name();
        $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table} WHERE id = %d", (int) $id), ARRAY_A);
        return $row ? self::format($row) : null;
    }

    public static function create($data)
    {
        global $wpdb;
        $clean = self::validate($data, true);
        if (is_wp_error($clean)) {
            return $clean;
        }
        $now = current_time('mysql');
        $clean['created_at'] = $now;
        $clean['updated_at'] = $now;
        if (!isset($clean['note'])) {
            $clean['note'] = '';
        }
        $table = ETDO_Plugin::table_name();
        $result = $wpdb->insert($table, $clean, array('%s', '%f', '%s', '%s', '%s', '%s'));
        if ($result === false) {
            return new WP_Error('etdo_db', 'No se pudo guardar la publicación.');
        }
        return self::get($wpdb->insert_id);
    }

    public static function update($id, $data)
    {
        global $wpdb;
        $existing = self::get($id);
        if (!$existing) {
            return new WP_Error('etdo_not_found', 'La publicación no existe.', array('status' => 404));
        }
        $clean = self::validate($data, false);
        if (is_wp_error($clean)) {
            return $clean;
        }
        if (empty($clean)) {
            return new WP_Error('etdo_empty', 'No hay cambios para guardar.');
        }
        $clean['updated_at'] = current_time('mysql');
        $table = ETDO_Plugin::table_name();
        $formats = array();
        foreach ($clean as $key => $value) {
            $formats[] = ($key === 'rate') ? '%f' : '%s';
        }
        $result = $wpdb->update($table, $clean, array('id' => (int) $id), $formats, array('%d'));
        if ($result === false) {
            return new WP_Error('etdo_db', 'No se pudo actualizar la publicación.');
        }
        return self::get($id);
    }

    public static function delete($id)
    {
        global $wpdb;
        $table = ETDO_Plugin::table_name();
        $result = $wpdb->delete($table, array('id' => (int) $id), array('%d'));
        return $result !== false && $result > 0;
    }

    public static function all($args = array())
    {
        global $wpdb;
        $table = ETDO_Plugin::table_name();
        $args = wp_parse_args($args, array('limit' => 1000, 'offset' => 0, 'include_future' => true));
        $limit = max(1, min(5000, (int) $args['limit']));
        $offset = max(0, (int) $args['offset']);
        $where = '';
        if (empty($args['include_future'])) {
            $where = $wpdb->prepare('WHERE effective_at <= %s', current_time('mysql'));
        }
        $rows = $wpdb->get_results(
            $wpdb->prepare("SELECT * FROM {$table} {$where} ORDER BY effective_at ASC, id ASC LIMIT %d OFFSET %d", $limit, $offset),
            ARRAY_A
        );
        return array_map(array(__CLASS__, 'format'), $rows);
    }

    public static function history()
    {
        $items = self::all(array('limit' => 5000, 'include_future' => false));
        $published = array();
        foreach ($items as $item) {
            if ($item['status'] === 'published') {
                $published[] = $item;
            }
        }
        $latest = null;
        if (!empty($published)) {
            $latest = $published[count($published) - 1];
        }
        return array(
            'items' => $published,
            'info' => array(
                'updated_at' => $latest ? $latest['effective_at'] : null,
                'server_time' => current_time('mysql'),
                'total' => count($published),
                'currency' => 'USD',
                'timezone' => wp_timezone_string(),
            ),
        );
    }

    public static function format($row)
    {
        $prices = json_decode($row['prices'], true);
        if (!is_array($prices)) {
            $prices = array();
        }
        $now = current_time('mysql');
        return array(
            'id' => (int) $row['id'],
            'effective_at' => $row['effective_at'],
            'rate' => (float) $row['rate'],
            'prices' => $prices,
            'note' => $row['note'],
            'status' => ($row['effective_at'] <= $now) ? 'published' : 'scheduled',
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
        );
    }

    public static function export($format = 'json')
    {
        $items = self::all(array('limit' => 5000, 'include_future' => true));
        if ($format === 'csv') {
            $lines = array();
            $header = array('id', 'effective_at', 'rate');
            foreach (self::KARATS as $karat) {
                $header[] = $karat . 'k';
            }
            $header[] = 'note';
            $header[] = 'status';
            $lines[] = implode(',', $header);
            foreach ($items as $item) {
                $line = array(
                    $item['id'],
                    $item['effective_at'],
                    $item['rate'],
                );
                foreach (self::KARATS as $karat) {
                    $line[] = isset($item['prices'][(string) $karat]) ? $item['prices'][(string) $karat] : '';
                }
                $line[] = $item['note'];
                $line[] = $item['status'];
                $lines[] = implode(',', array_map(array(__CLASS__, 'csv_cell'), $line));
            }
            return implode("\r\n", $lines);
        }
        return wp_json_encode(array('version' => 1, 'exported_at' => current_time('mysql'), 'items' => $items), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    }

    public static function csv_cell($value)
    {
        $value = (string) $value;
        if (strpos($value, ',') !== false || strpos($value, '"') !== false || strpos($value, "\n") !== false) {
            return '"' . str_replace('"', '""', $value) . '"';
        }
        return $value;
    }

    /**
     * Importa un lote. Acepta {items:[...]} o un array directo.
     * $mode = append|replace
     */
    public static function import($payload, $mode = 'append')
    {
        if (is_string($payload)) {
            $payload = json_decode($payload, true);
        }
        if (is_array($payload) && isset($payload['items']) && is_array($payload['items'])) {
            $payload = $payload['items'];
        }
        if (!is_array($payload)) {
            return new WP_Error('etdo_import', 'El archivo no contiene una lista de publicaciones válida.');
        }
        if ($mode === 'replace') {
            global $wpdb;
            $table = ETDO_Plugin::table_name();
            $wpdb->query("TRUNCATE TABLE {$table}");
        }
        $created = 0;
        $skipped = array();
        foreach ($payload as $entry) {
            if (!is_array($entry)) {
                continue;
            }
            $result = self::create($entry);
            if (is_wp_error($result)) {
                $skipped[] = $result->get_error_message();
                continue;
            }
            $created++;
        }
        return array('created' => $created, 'skipped' => count($skipped), 'errors' => array_slice($skipped, 0, 10));
    }
}
