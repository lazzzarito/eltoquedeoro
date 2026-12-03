<?php
/**
 * Pantalla de administración: clave, orígenes, valores por defecto y publicaciones.
 */

if (!defined('ABSPATH')) {
    exit;
}

class ETDO_Admin
{
    public function __construct()
    {
        add_action('admin_menu', array($this, 'menu'));
        add_action('admin_init', array($this, 'register_settings'));
        add_action('admin_post_etdo_regenerate_key', array($this, 'regenerate_key'));
        add_action('admin_post_etdo_delete_publication', array($this, 'delete_publication'));
        add_action('admin_post_etdo_export', array($this, 'export'));
        add_action('admin_post_etdo_import', array($this, 'import'));
    }

    public function menu()
    {
        add_options_page(
            'ETDO Gráfico de Oro',
            'ETDO Gráfico',
            'manage_options',
            'etdo-gold-chart',
            array($this, 'render')
        );
    }

    public function register_settings()
    {
        register_setting('etdo_settings', ETDO_OPTION_ORIGINS, array('sanitize_callback' => 'sanitize_textarea_field'));
        register_setting('etdo_settings', ETDO_OPTION_DEFAULTS, array('sanitize_callback' => array($this, 'sanitize_defaults')));
    }

    public function sanitize_defaults($input)
    {
        $input = is_array($input) ? $input : array();
        $karat = (int) (isset($input['karat']) ? $input['karat'] : 18);
        if (!in_array($karat, ETDO_Store::KARATS, true)) {
            $karat = 18;
        }
        $currency = isset($input['currency']) && strtoupper($input['currency']) === 'CUP' ? 'CUP' : 'USD';
        $range = isset($input['range']) ? strtoupper($input['range']) : 'M';
        if (!in_array($range, array('D', 'S', 'M', 'A', 'ALL'), true)) {
            $range = 'M';
        }
        $type = isset($input['type']) && $input['type'] === 'line' ? 'line' : 'candles';
        $theme = isset($input['theme']) ? strtolower($input['theme']) : 'auto';
        if (!in_array($theme, array('auto', 'dark', 'light'), true)) {
            $theme = 'auto';
        }
        return array(
            'karat' => (string) $karat,
            'currency' => $currency,
            'range' => $range,
            'type' => $type,
            'theme' => $theme,
            'height' => (string) max(260, min(900, (int) (isset($input['height']) ? $input['height'] : 440))),
            'compare' => isset($input['compare']) ? ETDO_Shortcode::sanitize_compare($input['compare']) : '',
            'title' => isset($input['title']) ? sanitize_text_field($input['title']) : 'Histórico del precio del oro',
        );
    }

    public function regenerate_key()
    {
        if (!current_user_can('manage_options')) {
            wp_die('Sin permisos.');
        }
        check_admin_referer('etdo_regenerate_key');
        update_option(ETDO_OPTION_KEY, ETDO_Plugin::generate_key(), false);
        wp_safe_redirect(add_query_arg(array('page' => 'etdo-gold-chart', 'updated' => 'key'), admin_url('options-general.php')));
        exit;
    }

    public function delete_publication()
    {
        if (!current_user_can('manage_options')) {
            wp_die('Sin permisos.');
        }
        check_admin_referer('etdo_delete_publication');
        $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
        if ($id) {
            ETDO_Store::delete($id);
        }
        wp_safe_redirect(add_query_arg(array('page' => 'etdo-gold-chart', 'updated' => 'deleted'), admin_url('options-general.php')));
        exit;
    }

    public function export()
    {
        if (!current_user_can('manage_options')) {
            wp_die('Sin permisos.');
        }
        check_admin_referer('etdo_export');
        $format = isset($_GET['format']) && $_GET['format'] === 'csv' ? 'csv' : 'json';
        $data = ETDO_Store::export($format);
        nocache_headers();
        header('Content-Type: ' . ($format === 'csv' ? 'text/csv' : 'application/json') . '; charset=utf-8');
        header('Content-Disposition: attachment; filename="etdo-precios-' . gmdate('Y-m-d') . '.' . $format . '"');
        echo $data; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
        exit;
    }

    public function import()
    {
        if (!current_user_can('manage_options')) {
            wp_die('Sin permisos.');
        }
        check_admin_referer('etdo_import');
        $mode = isset($_POST['mode']) && $_POST['mode'] === 'replace' ? 'replace' : 'append';
        $message = 'empty';
        if (isset($_FILES['etdo_file']) && isset($_FILES['etdo_file']['tmp_name']) && is_uploaded_file($_FILES['etdo_file']['tmp_name'])) {
            $raw = file_get_contents($_FILES['etdo_file']['tmp_name']);
            $result = ETDO_Store::import($raw, $mode);
            if (!is_wp_error($result)) {
                $message = 'imported-' . $result['created'] . '-' . $result['skipped'];
            }
        }
        wp_safe_redirect(add_query_arg(array('page' => 'etdo-gold-chart', 'updated' => $message), admin_url('options-general.php')));
        exit;
    }

    public function render()
    {
        if (!current_user_can('manage_options')) {
            return;
        }
        $defaults = ETDO_Plugin::get_defaults();
        $key = ETDO_Plugin::get_key();
        $origins = get_option(ETDO_OPTION_ORIGINS, '');
        $items = array_reverse(ETDO_Store::all(array('limit' => 200, 'include_future' => true)));
        $history_url = rest_url(ETDO_REST::NS . '/history');
        $embed_url = home_url('/?etdo_embed=1');
        $updated = isset($_GET['updated']) ? sanitize_text_field(wp_unslash($_GET['updated'])) : '';
        ?>
        <div class="wrap">
            <h1>ETDO Gráfico de Oro</h1>

            <?php if ($updated): ?>
                <div class="notice notice-success is-dismissible"><p>
                    <?php
                    if ($updated === 'key') {
                        echo 'Clave regenerada. Actualízala en el generador.';
                    } elseif ($updated === 'deleted') {
                        echo 'Publicación eliminada.';
                    } elseif (strpos($updated, 'imported-') === 0) {
                        $parts = explode('-', $updated);
                        echo 'Importación completada: ' . (int) $parts[1] . ' publicaciones creadas, ' . (int) $parts[2] . ' omitidas.';
                    } else {
                        echo 'No se pudo importar el archivo.';
                    }
                    ?>
                </p></div>
            <?php endif; ?>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px;max-width:1200px;">
                <div class="card" style="max-width:none;">
                    <h2>Conectar el generador</h2>
                    <p>Pega esta clave en el generador (se guarda solo en tu navegador):</p>
                    <p>
                        <input type="text" readonly value="<?php echo esc_attr($key); ?>" onclick="this.select()"
                               style="width:100%;font-family:monospace;padding:8px;background:#f6f7f7;">
                    </p>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>"
                          onsubmit="return confirm('¿Generar una clave nueva? El generador dejará de publicar hasta que la actualices.');">
                        <input type="hidden" name="action" value="etdo_regenerate_key">
                        <?php wp_nonce_field('etdo_regenerate_key'); ?>
                        <button class="button">Regenerar clave</button>
                    </form>
                    <p style="margin-top:14px;">
                        <strong>API:</strong><br>
                        <code><?php echo esc_html($history_url); ?></code><br>
                        <code><?php echo esc_html(rest_url(ETDO_REST::NS . '/publications')); ?></code>
                    </p>
                    <p><strong>Iframe:</strong><br><code><?php echo esc_html($embed_url); ?></code></p>
                </div>

                <div class="card" style="max-width:none;">
                    <h2>Usar en Elementor</h2>
                    <p><strong>Shortcode (recomendado):</strong></p>
                    <p><code>[etdo_grafico karat="18" currency="USD" range="M" type="candles" theme="auto" height="440"]</code></p>
                    <p><strong>Iframe con autoajuste:</strong></p>
                    <p><code>[etdo_iframe karat="18" range="M" height="560"]</code></p>
                    <p>En Elementor usa el widget <em>Shortcode</em> o un bloque HTML. El gráfico se adapta al ancho del contenedor y actualiza los datos cada minuto.</p>
                    <p><strong>Comparación de quilates:</strong> añade <code>compare="14,18,22,24"</code>.</p>
                </div>
            </div>

            <form method="post" action="options.php" style="max-width:1200px;margin-top:18px;">
                <?php settings_fields('etdo_settings'); ?>
                <div class="card" style="max-width:none;">
                    <h2>Configuración</h2>
                    <table class="form-table" role="presentation">
                        <tr>
                            <th scope="row"><label for="etdo-origins">Orígenes permitidos (CORS)</label></th>
                            <td>
                                <textarea id="etdo-origins" name="<?php echo esc_attr(ETDO_OPTION_ORIGINS); ?>" rows="4" class="large-text code"><?php echo esc_textarea($origins); ?></textarea>
                                <p class="description">Un origen por línea. Se admite <code>*</code> como comodín, por ejemplo <code>*.vercel.app</code>. Sin origen permitido, el navegador bloquea la publicación desde el generador.</p>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">Valores por defecto</th>
                            <td>
                                <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">
                                    <label>Quilate
                                        <select name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[karat]">
                                            <?php foreach (ETDO_Store::KARATS as $karat): ?>
                                                <option value="<?php echo esc_attr($karat); ?>" <?php selected((string) $defaults['karat'], (string) $karat); ?>><?php echo esc_html($karat . 'K'); ?></option>
                                            <?php endforeach; ?>
                                        </select>
                                    </label>
                                    <label>Moneda
                                        <select name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[currency]">
                                            <option value="USD" <?php selected($defaults['currency'], 'USD'); ?>>USD</option>
                                            <option value="CUP" <?php selected($defaults['currency'], 'CUP'); ?>>CUP</option>
                                        </select>
                                    </label>
                                    <label>Rango
                                        <select name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[range]">
                                            <?php foreach (array('D' => 'Diario', 'S' => 'Semanal', 'M' => 'Mensual', 'A' => 'Anual', 'ALL' => 'Todo') as $value => $label): ?>
                                                <option value="<?php echo esc_attr($value); ?>" <?php selected($defaults['range'], $value); ?>><?php echo esc_html($label); ?></option>
                                            <?php endforeach; ?>
                                        </select>
                                    </label>
                                    <label>Tipo
                                        <select name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[type]">
                                            <option value="candles" <?php selected($defaults['type'], 'candles'); ?>>Velas</option>
                                            <option value="line" <?php selected($defaults['type'], 'line'); ?>>Línea</option>
                                        </select>
                                    </label>
                                    <label>Tema
                                        <select name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[theme]">
                                            <option value="auto" <?php selected($defaults['theme'], 'auto'); ?>>Automático</option>
                                            <option value="dark" <?php selected($defaults['theme'], 'dark'); ?>>Oscuro</option>
                                            <option value="light" <?php selected($defaults['theme'], 'light'); ?>>Claro</option>
                                        </select>
                                    </label>
                                    <label>Alto (px)
                                        <input type="number" min="260" max="900" step="10" style="width:90px;"
                                               name="<?php echo esc_attr(ETDO_OPTION_DEFAULTS); ?>[height]"
                                               value="<?php echo esc_attr($defaults['height']); ?>">
                                    </label>
                                </div>
                                <p class="description" style="margin-top:10px;">También puedes combinarlos: <code>[etdo_grafico karat="24" range="A" theme="light"]</code>.</p>
                            </td>
                        </tr>
                    </table>
                    <?php submit_button('Guardar configuración'); ?>
                </div>
            </form>

            <div class="card" style="max-width:1200px;margin-top:18px;">
                <h2>Copias de seguridad</h2>
                <p>
                    <a class="button" href="<?php echo esc_url(wp_nonce_url(admin_url('admin-post.php?action=etdo_export&format=json'), 'etdo_export')); ?>">Exportar JSON</a>
                    <a class="button" href="<?php echo esc_url(wp_nonce_url(admin_url('admin-post.php?action=etdo_export&format=csv'), 'etdo_export')); ?>">Exportar CSV</a>
                </p>
                <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" enctype="multipart/form-data"
                      onsubmit="return confirm('¿Importar este archivo de precios?');">
                    <input type="hidden" name="action" value="etdo_import">
                    <?php wp_nonce_field('etdo_import'); ?>
                    <input type="file" name="etdo_file" accept=".json,application/json" required>
                    <select name="mode">
                        <option value="append">Añadir al histórico</option>
                        <option value="replace">Reemplazar todo</option>
                    </select>
                    <button class="button">Importar JSON</button>
                </form>
            </div>

            <div class="card" style="max-width:1200px;margin-top:18px;">
                <h2>Publicaciones (<?php echo count($items); ?>)</h2>
                <?php if (empty($items)): ?>
                    <p>Todavía no hay precios. Publica el primero desde el generador.</p>
                <?php else: ?>
                    <table class="widefat striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Publicación</th>
                                <th>Estado</th>
                                <th>Cambio</th>
                                <th>18K</th>
                                <th>24K</th>
                                <th>Nota</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($items as $item): ?>
                                <tr>
                                    <td><?php echo (int) $item['id']; ?></td>
                                    <td><?php echo esc_html($item['effective_at']); ?></td>
                                    <td>
                                        <?php if ($item['status'] === 'published'): ?>
                                            <span style="color:#1f9d55;font-weight:600;">Publicado</span>
                                        <?php else: ?>
                                            <span style="color:#a67c00;font-weight:600;">Programado</span>
                                        <?php endif; ?>
                                    </td>
                                    <td><?php echo esc_html($item['rate']); ?></td>
                                    <td><?php echo esc_html(isset($item['prices']['18']) ? $item['prices']['18'] : '—'); ?></td>
                                    <td><?php echo esc_html(isset($item['prices']['24']) ? $item['prices']['24'] : '—'); ?></td>
                                    <td><?php echo esc_html($item['note']); ?></td>
                                    <td>
                                        <a href="<?php echo esc_url(wp_nonce_url(admin_url('admin-post.php?action=etdo_delete_publication&id=' . (int) $item['id']), 'etdo_delete_publication')); ?>"
                                           onclick="return confirm('¿Eliminar esta publicación?');" style="color:#b32d2e;">Eliminar</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                <?php endif; ?>
            </div>
        </div>
        <?php
    }
}
