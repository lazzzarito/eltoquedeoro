/* ============================================================
   ETDO — publicación, programación e historial
   Se apoya en js/etdo-chart.js para el gráfico compartido.
   ============================================================ */
(function () {
    'use strict';

    var KARATS = [8, 9, 10, 12, 14, 18, 22, 24];
    var CONFIG_KEY = 'etdo:api:v1';
    var DEFAULT_BASE = 'https://eltoquedeoro.com';
    var API_PATH = '/wp-json/etdo/v1';

    function $(id) { return document.getElementById(id); }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    /* ------------------------- configuración ------------------------- */

    function loadConfig() {
        var fallback = { base: DEFAULT_BASE, key: '' };
        try {
            var raw = localStorage.getItem(CONFIG_KEY);
            if (!raw) return fallback;
            var parsed = JSON.parse(raw);
            return {
                base: normalizeBase(parsed.base || DEFAULT_BASE),
                key: typeof parsed.key === 'string' ? parsed.key : ''
            };
        } catch (e) {
            return fallback;
        }
    }

    function saveConfig(config) {
        try {
            localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
        } catch (e) { /* modo privado */ }
    }

    function normalizeBase(value) {
        var base = String(value || '').trim().replace(/\/+$/, '');
        if (!base) return DEFAULT_BASE;
        if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
        return base.replace(/\/+$/, '');
    }

    function apiUrl(path, config) {
        return (config || cfg).base + API_PATH + path;
    }

    var cfg = loadConfig();
    var chart = null;
    var publications = [];
    var modalState = { mode: 'now', targetId: null };
    var draftTimer = null;

    /* ------------------------- fechas Havana ------------------------- */

    function havanaParts(date) {
        try {
            var parts = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'America/Havana',
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit',
                hourCycle: 'h23'
            }).formatToParts(date || new Date());
            var out = {};
            for (var i = 0; i < parts.length; i++) out[parts[i].type] = parts[i].value;
            return out;
        } catch (e) {
            var d = date || new Date();
            return {
                year: String(d.getFullYear()),
                month: String(d.getMonth() + 1).padStart(2, '0'),
                day: String(d.getDate()).padStart(2, '0'),
                hour: String(d.getHours()).padStart(2, '0'),
                minute: String(d.getMinutes()).padStart(2, '0'),
                second: String(d.getSeconds()).padStart(2, '0')
            };
        }
    }

    function havanaNowString() {
        var p = havanaParts(new Date());
        return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute + ':' + p.second;
    }

    function formatDateTime(value) {
        var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(value || ''));
        if (!m) return value || '—';
        return m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] + ':' + m[5];
    }

    function formatInputValue(date) {
        var p = havanaParts(date);
        return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute;
    }

    function defaultScheduleValue() {
        var formDate = ($('wpm-fecha') && $('wpm-fecha').value) || '';
        var now = new Date(Date.now() + 10 * 60000);
        var p = havanaParts(now);
        var date = formDate || (p.year + '-' + p.month + '-' + p.day);
        return date + 'T' + p.hour + ':' + p.minute;
    }

    /* ------------------------- API ------------------------- */

    function apiFetch(path, options, override) {
        options = options || {};
        var conf = override || cfg;
        var headers = options.headers || {};
        headers.Accept = 'application/json';
        if (conf.key) headers['X-ETDO-Key'] = conf.key;
        var request = {
            method: options.method || 'GET',
            headers: headers,
            cache: 'no-store',
            signal: options.signal
        };
        if (options.body !== undefined) {
            headers['Content-Type'] = 'application/json';
            request.body = JSON.stringify(options.body);
        }
        return fetch(apiUrl(path, conf), request).then(function (res) {
            return res.text().then(function (text) {
                var data = null;
                try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
                if (!res.ok) {
                    var message = (data && (data.message || data.error)) || 'Error ' + res.status;
                    var error = new Error(message);
                    error.status = res.status;
                    error.data = data;
                    throw error;
                }
                return data;
            });
        });
    }

    function downloadExport(format) {
        if (!cfg.key) {
            toast('error', 'Configura la clave de publicación antes de exportar.');
            openModal('modal-conexion');
            return;
        }
        var url = apiUrl('/export?format=' + encodeURIComponent(format));
        fetch(url, { headers: { 'X-ETDO-Key': cfg.key } })
            .then(function (res) {
                if (!res.ok) throw new Error('Error ' + res.status);
                return res.blob().then(function (blob) {
                    var link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = 'etdo-precios-' + new Date().toISOString().slice(0, 10) + '.' + format;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setTimeout(function () { URL.revokeObjectURL(link.href); }, 4000);
                });
            })
            .catch(function (err) {
                toast('error', 'No se pudo exportar: ' + err.message);
            });
    }

    /* ------------------------- estados UI ------------------------- */

    function setConnectionBar(kind, state, detail) {
        var bar = $('chart-connect-bar');
        var stateEl = $('connection-state');
        var detailEl = $('connection-detail');
        if (bar) {
            bar.classList.remove('is-connected', 'is-error');
            if (kind) bar.classList.add(kind);
        }
        if (stateEl) stateEl.textContent = state;
        if (detailEl) detailEl.textContent = detail;
    }

    function refreshConnectionBar() {
        if (!cfg.key) {
            setConnectionBar('', 'Sin conectar', 'Falta la clave de publicación de WordPress.');
            return;
        }
        setConnectionBar('', 'Conectado a ' + cfg.base.replace(/^https?:\/\//, ''), 'Comprobando el servidor…');
    }

    function toast(kind, html) {
        var box = $('publish-status');
        if (!box) return;
        box.className = 'publish-status ' + (kind === 'success' ? 'is-success' : kind === 'error' ? 'is-error' : 'is-busy');
        box.innerHTML = html;
        box.hidden = false;
        if (kind === 'success') {
            clearTimeout(toast._timer);
            toast._timer = setTimeout(function () { box.hidden = true; }, 9000);
        }
    }

    /* ------------------------- modal ------------------------- */

    function openModal(id) {
        var modal = $(id);
        if (!modal) return;
        modal.hidden = false;
        document.body.classList.add('etdo-modal-open');
        var focusable = modal.querySelector('input, select, textarea, button');
        if (focusable) setTimeout(function () { focusable.focus(); }, 40);
    }

    function closeModal(id) {
        var modal = $(id);
        if (modal) modal.hidden = true;
        if (!document.querySelector('.etdo-modal:not([hidden])')) {
            document.body.classList.remove('etdo-modal-open');
        }
    }

    function bindModals() {
        document.querySelectorAll('[data-cerrar]').forEach(function (node) {
            node.addEventListener('click', function () {
                closeModal(node.getAttribute('data-cerrar'));
            });
        });
        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            var open = document.querySelector('.etdo-modal:not([hidden])');
            if (open) closeModal(open.id);
        });
    }

    /* ------------------------- conexión ------------------------- */

    function fillConfigForm() {
        var base = $('cfg-base');
        var key = $('cfg-key');
        if (base) base.value = cfg.base;
        if (key) key.value = cfg.key;
        setResult('cfg-result', '', '');
    }

    function setResult(id, kind, html) {
        var box = $(id);
        if (!box) return;
        box.className = 'etdo-modal-result' + (kind ? ' is-' + kind : '');
        box.innerHTML = html;
        box.hidden = !html;
    }

    function testConnection(silent, override) {
        var conf = override || cfg;
        if (!conf.key) {
            if (!silent) {
                setResult('cfg-result', 'error', 'Falta la clave de publicación. Cópiala desde WordPress.');
            }
            return Promise.reject(new Error('Sin clave'));
        }
        if (!silent) setResult('cfg-result', 'busy', 'Conectando con ' + conf.base + '…');
        return apiFetch('/status', {}, conf)
            .then(function (data) {
                var detail = data.published + ' publicadas · ' + data.scheduled + ' programadas · ' + data.timezone;
                setConnectionBar('is-connected', 'Conectado', detail);
                if (!silent) {
                    setResult('cfg-result', 'success', 'Conexión correcta. ' + data.total + ' publicaciones en total.');
                }
                return data;
            })
            .catch(function (err) {
                var message = err.status === 401 ? 'La clave no es válida. Vuelve a copiarla desde WordPress.' : err.message;
                if (err.name === 'TypeError' || /fetch/i.test(err.message)) {
                    message = 'No se pudo conectar. Revisa la URL, que el plugin esté activo y que este dominio esté permitido en WordPress.';
                }
                setConnectionBar('is-error', 'Error de conexión', message);
                if (!silent) setResult('cfg-result', 'error', escapeHtml(message));
                throw err;
            });
    }

    function bindConnection() {
        ['btn-conexion', 'btn-abrir-conexion'].forEach(function (id) {
            var btn = $(id);
            if (btn) btn.addEventListener('click', function () {
                fillConfigForm();
                openModal('modal-conexion');
            });
        });

        var test = $('btn-test-conexion');
        if (test) {
            test.addEventListener('click', function () {
                var base = $('cfg-base').value;
                var key = $('cfg-key').value.trim();
                test.disabled = true;
                testConnection(false, { base: normalizeBase(base), key: key }).catch(function () { }).then(function () {
                    test.disabled = false;
                });
            });
        }

        var form = $('form-conexion');
        if (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var base = normalizeBase($('cfg-base').value);
                var key = $('cfg-key').value.trim();
                if (!base) {
                    setResult('cfg-result', 'error', 'Escribe la URL de WordPress.');
                    return;
                }
                cfg = { base: base, key: key };
                saveConfig(cfg);
                refreshConnectionBar();
                mountChart();
                loadPublications();
                setResult('cfg-result', 'success', 'Guardado. ' + (key ? 'Comprobando conexión…' : 'Añade la clave para publicar.'));
                if (key) {
                    testConnection(true).then(function () {
                        setResult('cfg-result', 'success', 'Conexión correcta y configuración guardada.');
                        setTimeout(function () { closeModal('modal-conexion'); }, 900);
                    }).catch(function (err) {
                        setResult('cfg-result', 'error', escapeHtml(err.message));
                    });
                } else {
                    setTimeout(function () { closeModal('modal-conexion'); }, 900);
                }
            });
        }
    }

    /* ------------------------- formulario ------------------------- */

    function readPrices() {
        var prices = {};
        var missing = [];
        for (var i = 0; i < KARATS.length; i++) {
            var input = $('k-' + KARATS[i]);
            var value = input ? parseFloat(input.value) : NaN;
            if (!isFinite(value) || value <= 0) {
                missing.push(KARATS[i] + 'K');
            } else {
                prices[String(KARATS[i])] = Math.round(value * 100) / 100;
            }
        }
        return { prices: prices, missing: missing };
    }

    function readRate() {
        var input = $('wpm-tasa');
        var value = input ? parseFloat(input.value) : NaN;
        return isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : 0;
    }

    function readDate() {
        var input = $('wpm-fecha');
        return input && input.value ? input.value : new Date().toISOString().slice(0, 10);
    }

    function updateDraft() {
        if (!chart) return;
        var data = readPrices();
        var rate = readRate();
        if (data.missing.length || !rate) {
            chart.setDraft(null);
            return;
        }
        var now = havanaParts(new Date());
        chart.setDraft({
            __draft: true,
            effective_at: readDate() + 'T' + now.hour + ':' + now.minute + ':' + now.second,
            rate: rate,
            prices: data.prices,
            note: 'Vista previa del formulario'
        });
    }

    function scheduleDraft() {
        clearTimeout(draftTimer);
        draftTimer = setTimeout(updateDraft, 140);
    }

    function bindFormPreview() {
        var formPanel = $('form-precios');
        if (formPanel) {
            formPanel.addEventListener('input', scheduleDraft);
            formPanel.addEventListener('change', scheduleDraft);
        }
        var tasa = $('wpm-tasa');
        if (tasa) {
            tasa.addEventListener('input', scheduleDraft);
            tasa.addEventListener('change', scheduleDraft);
        }
        var fecha = $('wpm-fecha');
        if (fecha) {
            fecha.addEventListener('input', scheduleDraft);
            fecha.addEventListener('change', scheduleDraft);
        }
    }

    /* ------------------------- gráfico ------------------------- */

    function mountChart() {
        var node = $('etdo-chart');
        if (!node || !window.EtdoChart) return;
        if (chart) {
            chart.destroy();
            chart = null;
        }
        node.__etdoChart = null;
        node.innerHTML = '';
        chart = window.EtdoChart.mount(node, {
            historyUrl: apiUrl('/history'),
            karat: 18,
            currency: 'USD',
            range: 'M',
            type: 'candles',
            theme: 'auto',
            height: 440,
            persist: true,
            panel: true
        });
        updateDraft();
    }

    /* ------------------------- publicaciones ------------------------- */

    function openPublish(mode, targetId) {
        modalState.mode = mode;
        modalState.targetId = targetId || null;

        var data = readPrices();
        var rate = readRate();
        if (!data.missing.length && !rate) data.missing.push('cambio USD a CUP');
        if (data.missing.length) {
            toast('error', '<i class="fas fa-circle-exclamation"></i> Completa antes de publicar: ' + escapeHtml(data.missing.join(', ')) + '.');
            var first = data.missing[0] === 'cambio USD a CUP' ? $('wpm-tasa') : $('k-' + parseInt(data.missing[0], 10));
            if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        var title = $('publicar-titulo');
        var sub = $('publicar-sub');
        var confirm = $('btn-confirmar-publicacion');
        var whenField = $('publicar-fecha-field');
        var whenInput = $('publicar-fecha');
        var hint = $('publicar-aviso');
        var note = $('publicar-nota');
        var summary = $('publicar-resumen');

        setResult('publicar-resultado', '', '');
        note.value = '';

        if (mode === 'now') {
            title.textContent = 'Publicar ahora';
            sub.textContent = 'Los precios se publicarán de inmediato en el histórico y en la web.';
            whenField.hidden = true;
            hint.hidden = false;
            hint.innerHTML = 'Se registrará con la fecha y hora actual de La Habana. La fecha del formulario solo afecta a la imagen.';
            confirm.innerHTML = '<i class="fas fa-paper-plane"></i> Publicar';
        } else if (mode === 'schedule') {
            title.textContent = 'Programar publicación';
            sub.textContent = 'Elige cuándo serán visibles estos precios.';
            whenField.hidden = false;
            whenInput.value = defaultScheduleValue();
            hint.hidden = false;
            hint.innerHTML = 'La publicación aparecerá automáticamente a esa hora, sin necesidad de cron ni de dejar el navegador abierto.';
            confirm.innerHTML = '<i class="fas fa-clock"></i> Programar';
        } else {
            title.textContent = 'Reprogramar publicación';
            sub.textContent = 'Cambia la fecha y hora de una publicación existente.';
            whenField.hidden = false;
            whenInput.value = defaultScheduleValue();
            hint.hidden = true;
            confirm.innerHTML = '<i class="fas fa-calendar-check"></i> Guardar fecha';
        }

        summary.innerHTML =
            '<div><span>18K</span><strong>$ ' + escapeHtml(data.prices['18'] ? data.prices['18'].toFixed(2) : '—') + '</strong></div>' +
            '<div><span>24K</span><strong>$ ' + escapeHtml(data.prices['24'] ? data.prices['24'].toFixed(2) : '—') + '</strong></div>' +
            '<div><span>Cambio</span><strong>' + escapeHtml(rate) + ' CUP</strong></div>' +
            '<div><span>Fecha del cartel</span><strong>' + escapeHtml(formatDateTime(readDate()).slice(0, 10)) + '</strong></div>';

        openModal('modal-publicar');
    }

    function openReschedule(item) {
        if (!item) return;
        modalState.mode = 'reschedule';
        modalState.targetId = item.id;
        setResult('publicar-resultado', '', '');
        $('publicar-titulo').textContent = 'Reprogramar publicación';
        $('publicar-sub').textContent = 'Publicación actual: ' + formatDateTime(item.effective_at) + ' (' + item.status + ').';
        $('publicar-fecha-field').hidden = false;
        $('publicar-fecha').value = String(item.effective_at).replace(' ', 'T').slice(0, 16);
        $('publicar-aviso').hidden = true;
        $('publicar-nota').value = item.note || '';
        $('publicar-resumen').innerHTML =
            '<div><span>18K</span><strong>$ ' + escapeHtml(item.prices['18'] || '—') + '</strong></div>' +
            '<div><span>24K</span><strong>$ ' + escapeHtml(item.prices['24'] || '—') + '</strong></div>' +
            '<div><span>Cambio</span><strong>' + escapeHtml(item.rate) + ' CUP</strong></div>' +
            '<div><span>Estado</span><strong>' + (item.status === 'published' ? 'Publicada' : 'Programada') + '</strong></div>';
        $('btn-confirmar-publicacion').innerHTML = '<i class="fas fa-calendar-check"></i> Guardar fecha';
        openModal('modal-publicar');
    }

    function confirmPublication() {
        var btn = $('btn-confirmar-publicacion');
        var mode = modalState.mode;
        var data = readPrices();
        var rate = readRate();
        var note = $('publicar-nota').value.trim();
        var payload = {};
        var path = '/publications';
        var method = 'POST';

        if (mode === 'now') {
            payload = {
                rate: rate,
                prices: data.prices,
                note: note
            };
        } else if (mode === 'schedule') {
            var when = $('publicar-fecha').value;
            if (!when) {
                setResult('publicar-resultado', 'error', 'Elige una fecha y hora.');
                return;
            }
            payload = {
                effective_at: when + ':00',
                rate: rate,
                prices: data.prices,
                note: note
            };
        } else {
            var newWhen = $('publicar-fecha').value;
            if (!newWhen) {
                setResult('publicar-resultado', 'error', 'Elige una fecha y hora.');
                return;
            }
            path = '/publications/' + modalState.targetId;
            method = 'PUT';
            payload = { effective_at: newWhen + ':00', note: note };
        }

        btn.disabled = true;
        setResult('publicar-resultado', 'busy', 'Guardando…');

        apiFetch(path, { method: method, body: payload })
            .then(function (item) {
                var when = formatDateTime(item.effective_at);
                var label = item.status === 'published' ? 'Publicado' : 'Programado';
                setResult('publicar-resultado', 'success', label + ' correctamente para el ' + when + '.');
                toast('success', '<i class="fas fa-circle-check"></i> ' + label + ' el ' + when + '. ID #' + item.id + '.');
                if (mode !== 'reschedule') {
                    chart && chart.setDraft(null);
                }
                chart && chart.refresh({ fit: true });
                loadPublications();
                setTimeout(function () { closeModal('modal-publicar'); }, 1100);
            })
            .catch(function (err) {
                var message = err.status === 401 ? 'Clave incorrecta. Revísala en Conexión.' : err.message;
                setResult('publicar-resultado', 'error', escapeHtml(message));
                if (err.status === 401) setConnectionBar('is-error', 'Clave incorrecta', 'Actualiza la clave desde WordPress.');
            })
            .then(function () {
                btn.disabled = false;
            });
    }

    function loadPublications() {
        if (!cfg.key) {
            renderHistory([], 'Configura la clave para ver y gestionar las publicaciones.');
            return;
        }
        var body = $('history-body');
        if (body && !publications.length) {
            body.innerHTML = '<tr><td colspan="6" class="history-empty">Cargando publicaciones…</td></tr>';
        }
        apiFetch('/publications?limit=200')
            .then(function (data) {
                publications = (data && data.items) || [];
                renderHistory(publications);
                setConnectionBar('is-connected', 'Conectado', publications.length + ' publicaciones cargadas · ' + cfg.base.replace(/^https?:\/\//, ''));
            })
            .catch(function (err) {
                var message = err.status === 401 ? 'La clave no es válida.' : 'No se pudo cargar el historial.';
                renderHistory([], message);
                if (err.status === 401) {
                    setConnectionBar('is-error', 'Clave incorrecta', 'Actualiza la clave en Conexión.');
                }
            });
    }

    function renderHistory(items, emptyMessage) {
        var body = $('history-body');
        var count = $('history-count');
        if (count) count.textContent = items.length ? String(items.length) : '0';
        if (!body) return;
        if (!items.length) {
            body.innerHTML = '<tr><td colspan="6" class="history-empty">' +
                escapeHtml(emptyMessage || 'Todavía no hay publicaciones. Publica la primera cotización.') + '</td></tr>';
            return;
        }
        var html = '';
        for (var i = items.length - 1; i >= 0; i--) {
            var item = items[i];
            var published = item.status === 'published';
            html += '<tr>' +
                '<td>' + escapeHtml(formatDateTime(item.effective_at)) + '</td>' +
                '<td><span class="history-badge ' + (published ? 'is-published' : 'is-scheduled') + '">' +
                (published ? 'Publicada' : 'Programada') + '</span></td>' +
                '<td>$ ' + escapeHtml(item.prices && item.prices['18'] ? item.prices['18'] : '—') + '</td>' +
                '<td>$ ' + escapeHtml(item.prices && item.prices['24'] ? item.prices['24'] : '—') + '</td>' +
                '<td>' + escapeHtml(item.rate) + '</td>' +
                '<td><div class="history-actions">' +
                '<button type="button" data-load="' + item.id + '">Cargar</button>' +
                '<button type="button" data-reschedule="' + item.id + '">Hora</button>' +
                '<button type="button" class="is-danger" data-delete="' + item.id + '">Eliminar</button>' +
                '</div></td>' +
                '</tr>';
        }
        body.innerHTML = html;
    }

    function findPublication(id) {
        for (var i = 0; i < publications.length; i++) {
            if (String(publications[i].id) === String(id)) return publications[i];
        }
        return null;
    }

    function loadIntoForm(item) {
        if (!item) return;
        KARATS.forEach(function (karat) {
            var input = $('k-' + karat);
            if (!input) return;
            var value = item.prices && item.prices[String(karat)];
            input.value = value != null ? value : '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        var rate = $('wpm-tasa');
        if (rate) {
            rate.value = item.rate || '';
            rate.dispatchEvent(new Event('input', { bubbles: true }));
        }
        var date = $('wpm-fecha');
        if (date && item.effective_at) {
            date.value = String(item.effective_at).slice(0, 10);
            date.dispatchEvent(new Event('input', { bubbles: true }));
        }
        toast('success', '<i class="fas fa-arrow-down"></i> Precios cargados en el formulario. Revisa y genera la imagen.');
        document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function deletePublication(item) {
        if (!item) return;
        if (!window.confirm('¿Eliminar la publicación del ' + formatDateTime(item.effective_at) + '? Esta acción no se puede deshacer.')) {
            return;
        }
        apiFetch('/publications/' + item.id, { method: 'DELETE' })
            .then(function () {
                toast('success', '<i class="fas fa-trash-can"></i> Publicación eliminada.');
                loadPublications();
                chart && chart.refresh({ fit: true });
            })
            .catch(function (err) {
                toast('error', 'No se pudo eliminar: ' + escapeHtml(err.message));
            });
    }

    function bindHistory() {
        var body = $('history-body');
        if (body) {
            body.addEventListener('click', function (event) {
                var btn = event.target.closest('button[data-load], button[data-reschedule], button[data-delete]');
                if (!btn) return;
                var id = btn.getAttribute('data-load') || btn.getAttribute('data-reschedule') || btn.getAttribute('data-delete');
                var item = findPublication(id);
                if (!item) return;
                if (btn.hasAttribute('data-load')) loadIntoForm(item);
                if (btn.hasAttribute('data-reschedule')) openReschedule(item);
                if (btn.hasAttribute('data-delete')) deletePublication(item);
            });
        }

        var reload = $('btn-recargar-historial');
        if (reload) reload.addEventListener('click', loadPublications);

        var exportJson = $('btn-export-json');
        if (exportJson) exportJson.addEventListener('click', function () { downloadExport('json'); });
        var exportCsv = $('btn-export-csv');
        if (exportCsv) exportCsv.addEventListener('click', function () { downloadExport('csv'); });

        var importFile = $('import-file');
        if (importFile) {
            importFile.addEventListener('change', function () {
                var file = importFile.files && importFile.files[0];
                if (!file) return;
                if (!cfg.key) {
                    toast('error', 'Configura la clave antes de importar.');
                    importFile.value = '';
                    return;
                }
                var reader = new FileReader();
                reader.onload = function () {
                    var payload;
                    try {
                        payload = JSON.parse(String(reader.result));
                    } catch (e) {
                        toast('error', 'El archivo no es un JSON válido.');
                        importFile.value = '';
                        return;
                    }
                    if (!window.confirm('¿Importar este archivo? Las publicaciones se añadirán al histórico.')) {
                        importFile.value = '';
                        return;
                    }
                    toast('busy', 'Importando publicaciones…');
                    apiFetch('/import', { method: 'POST', body: { items: payload.items || payload, mode: 'append' } })
                        .then(function (result) {
                            toast('success', '<i class="fas fa-circle-check"></i> Importadas ' + result.created + ' publicaciones. Omitidas: ' + result.skipped + '.');
                            loadPublications();
                            chart && chart.refresh({ fit: true });
                        })
                        .catch(function (err) {
                            toast('error', 'No se pudo importar: ' + escapeHtml(err.message));
                        });
                };
                reader.readAsText(file);
                importFile.value = '';
            });
        }

        var box = $('history-box');
        if (box) {
            box.addEventListener('toggle', function () {
                if (box.open && !publications.length && cfg.key) loadPublications();
            });
        }
    }

    /* ------------------------- arranque ------------------------- */

    function bindPublishButtons() {
        var publish = $('btn-publicar');
        if (publish) publish.addEventListener('click', function () {
            if (!cfg.key) {
                toast('error', 'Primero conecta tu WordPress con la clave de publicación.');
                fillConfigForm();
                openModal('modal-conexion');
                return;
            }
            openPublish('now');
        });

        var schedule = $('btn-programar');
        if (schedule) schedule.addEventListener('click', function () {
            if (!cfg.key) {
                toast('error', 'Primero conecta tu WordPress con la clave de publicación.');
                fillConfigForm();
                openModal('modal-conexion');
                return;
            }
            openPublish('schedule');
        });

        var confirm = $('btn-confirmar-publicacion');
        if (confirm) confirm.addEventListener('click', confirmPublication);
    }

    function init() {
        bindModals();
        bindConnection();
        bindFormPreview();
        bindPublishButtons();
        bindHistory();
        mountChart();
        refreshConnectionBar();
        if (cfg.key) {
            testConnection(true).catch(function () { });
            loadPublications();
        } else {
            renderHistory([], 'Conecta WordPress para publicar y ver el historial.');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 0);
    }
})();
