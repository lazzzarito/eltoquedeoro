/* ============================================================
   ETDO Gold Chart — módulo de gráfico (vanilla JS)
   Requiere lightweight-charts 4.x cargado antes que este archivo.
   Expone window.EtdoChart.mount(contenedor, opciones)
   ============================================================ */
(function (global) {
    'use strict';

    var KARATS = [8, 9, 10, 12, 14, 18, 22, 24];
    var KARAT_COLORS = {
        8: '#cbbfa4',
        9: '#d0bd92',
        10: '#d4ba82',
        12: '#d7b671',
        14: '#d9b161',
        18: '#d9aa50',
        22: '#d6a33f',
        24: '#d4ad45'
    };
    var RANGES = {
        D: { label: '1D', name: 'Diario', days: 2, bucket: 'hour' },
        S: { label: '1S', name: 'Semanal', days: 7, bucket: 'day' },
        M: { label: '1M', name: 'Mensual', days: 30, bucket: 'day' },
        A: { label: '1A', name: 'Anual', days: 365, bucket: 'week' },
        ALL: { label: 'Todo', name: 'Todo el histórico', days: null, bucket: 'month' }
    };
    var COPY = {
        es: {
            karat: 'Quilate', currency: 'Moneda', compare: 'Comparar', range: 'Rango temporal',
            chartType: 'Tipo de gráfico', candles: 'Velas', line: 'Línea',
            compareKarats: 'Quilates a comparar', compareMode: 'Modo de comparación',
            price: 'Precio', percent: 'Variación %', loading: 'Cargando…', loadingPrices: 'Cargando precios.',
            updated: 'Actualizado', live: 'En vivo', offlineCached: 'Sin conexión · datos guardados',
            offline: 'Sin conexión', loadError: 'No se pudieron cargar los precios',
            loadErrorText: 'Revisa tu conexión e inténtalo otra vez.', retry: 'Reintentar',
            noPrices: 'Aún no hay precios publicados', noPricesText: 'Vuelve en un rato.',
            noCompare: 'Sin datos para comparar',
            noCompareText: 'No hay precios publicados para los quilates seleccionados en este rango.',
            noData: 'Sin datos', compareTitle: 'Comparar', source: 'Fuente',
            exportPng: 'Descargar PNG', fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa', ranges: {
                D: 'Diario', S: 'Semanal', M: 'Mensual', A: 'Anual', ALL: 'Todo el histórico'
            }, rangeLabels: { D: '1D', S: '1S', M: '1M', A: '1A', ALL: 'Todo' }
        },
        en: {
            karat: 'Karat', currency: 'Currency', compare: 'Compare', range: 'Time range',
            chartType: 'Chart type', candles: 'Candles', line: 'Line',
            compareKarats: 'Karats to compare', compareMode: 'Comparison mode',
            price: 'Price', percent: 'Change %', loading: 'Loading…', loadingPrices: 'Loading prices.',
            updated: 'Updated', live: 'Live', offlineCached: 'Offline · saved data',
            offline: 'Offline', loadError: 'Could not load prices',
            loadErrorText: 'Check your connection and try again.', retry: 'Try again',
            noPrices: 'No prices published yet', noPricesText: 'Check back soon.',
            noCompare: 'Nothing to compare',
            noCompareText: 'No published prices for the selected karats in this range.',
            noData: 'No data', compareTitle: 'Compare', source: 'Source',
            exportPng: 'Download PNG', fullscreen: 'Full screen', exitFullscreen: 'Exit full screen', ranges: {
                D: 'Daily', S: 'Weekly', M: 'Monthly', A: 'Yearly', ALL: 'All time'
            }, rangeLabels: { D: '1D', S: '1W', M: '1M', A: '1Y', ALL: 'All' }
        }
    };

    var THEMES = {        dark: {
            bg: '#16161a',
            surface: '#1f1f25',
            border: '#35353d',
            text: '#ededf0',
            muted: '#a0a0ab',
            grid: 'rgba(255,255,255,0.055)',
            crosshair: 'rgba(230,182,58,0.55)',
            labelBg: '#3a3020',
            gold: '#e6b63a',
            up: '#2ecc71',
            down: '#ff6b6b',
            areaTop: 'rgba(230,182,58,0.24)',
            areaBottom: 'rgba(230,182,58,0.015)'
        },
        light: {
            bg: '#ffffff',
            surface: '#f7f4ec',
            border: '#e3dccb',
            text: '#2b2823',
            muted: '#77706a',
            grid: 'rgba(43,40,35,0.075)',
            crosshair: 'rgba(166,124,0,0.55)',
            labelBg: '#f0e0b0',
            gold: '#a67c00',
            up: '#1f9d55',
            down: '#d64545',
            areaTop: 'rgba(166,124,0,0.2)',
            areaBottom: 'rgba(166,124,0,0.01)'
        }
    };
    var LOCALE = (function () {
        try {
            if (global.Intl && Intl.NumberFormat && Intl.NumberFormat.supportedLocalesOf(['es-CU']).length) return 'es-CU';
        } catch (e) { /* ignore */ }
        return 'es-ES';
    })();
    var NF_USD = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    var NF_CUP = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
    var NF_PCT = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    var DAY_MS = 86400000;
    var POLL_MS = 60000;
    var CACHE_PREFIX = 'etdo:history:v1:';
    var PREFS_KEY = 'etdo:chart-prefs:v1';

    /* ------------------------- utilidades ------------------------- */

    function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

    function toNumber(value) {
        var n = typeof value === 'number' ? value : parseFloat(value);
        return isFinite(n) ? n : NaN;
    }

    function normalizeKarat(value) {
        var k = parseInt(value, 10);
        return KARATS.indexOf(k) >= 0 ? k : 24;
    }

    function normalizeCurrency(value) {
        return String(value || '').toUpperCase() === 'CUP' ? 'CUP' : 'USD';
    }

    function normalizeRange(value) {
        var r = String(value || '').toUpperCase();
        if (r === 'TODO' || r === 'ALL') return 'ALL';
        return RANGES[r] ? r : 'M';
    }

    function normalizeType(value) {
        var t = String(value || '').toLowerCase();
        return (t === 'line' || t === 'candles') ? t : '';
    }

    function normalizeTheme(value) {
        var t = String(value || '').toLowerCase();
        return (t === 'dark' || t === 'light' || t === 'auto') ? t : 'auto';
    }

    function parseCompare(value) {
        var list = [];
        if (Array.isArray(value)) list = value;
        else if (typeof value === 'string' && value) list = value.split(',');
        var seen = {};
        return list.map(function (v) { return parseInt(v, 10); })
            .filter(function (k) {
                if (KARATS.indexOf(k) < 0 || seen[k]) return false;
                seen[k] = true;
                return true;
            })
            .sort(function (a, b) { return a - b; });
    }

    function parseLocalDateTime(value) {
        var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(value || ''));
        if (!m) return null;
        return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
    }

    function nowHavanaParts() {
        try {
            var parts = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'America/Havana',
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit',
                hourCycle: 'h23'
            }).formatToParts(new Date());
            var get = function (type) {
                for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
                return '00';
            };
            return {
                year: +get('year'), month: +get('month'), day: +get('day'),
                hour: +get('hour'), minute: +get('minute'), second: +get('second')
            };
        } catch (e) {
            var d = new Date();
            return {
                year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(),
                hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds()
            };
        }
    }

    function nowWallClockMs() {
        var p = nowHavanaParts();
        return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    }

    function pad2(n) { return n < 10 ? '0' + n : String(n); }

    function formatDate(ms, withTime) {
        if (ms == null || !isFinite(ms)) return '—';
        var d = new Date(ms);
        var out = pad2(d.getUTCDate()) + '/' + pad2(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear();
        if (withTime) out += ' ' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
        return out;
    }

    function formatMoney(value, currency, compact) {
        var n = toNumber(value);
        if (!isFinite(n)) return '—';
        if (currency === 'CUP') {
            var cup = NF_CUP.format(n);
            return compact ? cup : cup + ' CUP';
        }
        var usd = NF_USD.format(n);
        return compact ? '$' + usd : '$ ' + usd;
    }

    function formatPercent(value, withSign) {
        var n = toNumber(value);
        if (!isFinite(n)) return '—';
        var sign = withSign !== false && n > 0 ? '+' : '';
        return sign + NF_PCT.format(n) + ' %';
    }

    function changeClass(value) {
        var n = toNumber(value);
        if (!isFinite(n) || Math.abs(n) < 0.0001) return 'is-flat';
        return n > 0 ? 'is-up' : 'is-down';
    }

    function bucketStart(ms, bucket) {
        var d = new Date(ms);
        var y = d.getUTCFullYear();
        var m = d.getUTCMonth();
        var day = d.getUTCDate();
        if (bucket === 'hour') return Date.UTC(y, m, day, d.getUTCHours(), 0, 0);
        if (bucket === 'day') return Date.UTC(y, m, day, 0, 0, 0);
        if (bucket === 'week') {
            var diff = (d.getUTCDay() + 6) % 7;
            return Date.UTC(y, m, day - diff, 0, 0, 0);
        }
        if (bucket === 'month') return Date.UTC(y, m, 1, 0, 0, 0);
        return ms;
    }

    function buildLine(points) {
        var map = {};
        for (var i = 0; i < points.length; i++) {
            var p = points[i];
            map[p.ms] = p.value;
        }
        return Object.keys(map).map(function (ms) { return { ms: +ms, value: map[ms] }; })
            .sort(function (a, b) { return a.ms - b.ms; })
            .map(function (p) { return { time: Math.floor(p.ms / 1000), value: p.value }; });
    }

    function buildCandles(points, bucket) {
        var map = {};
        var order = [];
        for (var i = 0; i < points.length; i++) {
            var p = points[i];
            var b = bucketStart(p.ms, bucket);
            if (!map[b]) {
                map[b] = { time: Math.floor(b / 1000), open: p.value, high: p.value, low: p.value, close: p.value };
                order.push(b);
            } else {
                var c = map[b];
                c.high = Math.max(c.high, p.value);
                c.low = Math.min(c.low, p.value);
                c.close = p.value;
            }
        }
        return order.sort(function (a, b) { return a - b; }).map(function (b) { return map[b]; });
    }

    function parseColor(value) {
        var m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/i.exec(value || '');
        if (!m) return null;
        return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] };
    }

    function detectTheme(root) {
        var el = root;
        while (el && el !== document.documentElement) {
            var bg = parseColor(getComputedStyle(el).backgroundColor);
            if (bg && bg.a > 0.15) {
                var luminance = (0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b) / 255;
                return luminance < 0.5 ? 'dark' : 'light';
            }
            el = el.parentElement;
        }
        var bodyBg = parseColor(getComputedStyle(document.body).backgroundColor);
        if (bodyBg && bodyBg.a > 0.15) {
            var l = (0.299 * bodyBg.r + 0.587 * bodyBg.g + 0.114 * bodyBg.b) / 255;
            return l < 0.5 ? 'dark' : 'light';
        }
        return 'light';
    }

    function safeStorageGet(key) {
        try { return global.localStorage ? global.localStorage.getItem(key) : null; } catch (e) { return null; }
    }

    function safeStorageSet(key, value) {
        try { if (global.localStorage) global.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }

    function escapeHtml(text) {
        return String(text == null ? '' : text)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function svgIcon(path) {
        return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
    }

    /* ------------------------- instancia ------------------------- */

    function EtdoChartInstance(container, options) {
        this.root = container;
        this.options = options || {};
        var lang = String(this.options.lang || 'es').toLowerCase() === 'en' ? 'en' : 'es';
        this.copy = COPY[lang];
        this.state = {
            karat: normalizeKarat(this.options.karat),
            currency: normalizeCurrency(this.options.currency),
            range: normalizeRange(this.options.range),
            type: normalizeType(this.options.type),
            typeTouched: !!normalizeType(this.options.type),
            compare: parseCompare(this.options.compare),
            compareActive: parseCompare(this.options.compare).length > 0,
            compareMode: String(this.options.compareMode || '').toLowerCase() === 'percent' ? 'percent' : 'price',
            theme: normalizeTheme(this.options.theme),
            resolvedTheme: 'dark',
            controls: this.options.controls !== false,
            themeToggle: this.options.themeToggle === true,
            source: this.options.source !== false,
            height: parseInt(this.options.height, 10) || 440,
            historyUrl: this.options.historyUrl || '/api/prices',
            data: null,
            info: null,
            loading: false,
            error: null,
            fromCache: false,
            draft: null,
            chart: null,
            series: [],
            seriesKey: '',
            draftLine: null,
            lastRenderedMs: 0,
            size: 'lg',
            fetchController: null,
            pollTimer: null,
            ro: null,
            destroyed: false
        };
        if (!this.state.type) this.state.type = this.state.range === 'D' ? 'line' : 'candles';
        if (this.state.compareActive && this.state.compare.length === 0) this.state.compare = [18, 22, 24];

        if (this.options.persist) this.loadPrefs();

        this.buildDom();
        this.bindUi();
        this.layout();
        this.createChart();
        this.applyTheme();
        this.loadCache();
        this.refresh({ fit: true });
        this.startPolling();
    }

    /* ------------------------- preferencias ------------------------- */

    EtdoChartInstance.prototype.loadPrefs = function () {
        var raw = safeStorageGet(PREFS_KEY);
        if (!raw) return;
        try {
            var prefs = JSON.parse(raw);
            if (prefs.karat) this.state.karat = normalizeKarat(prefs.karat);
            if (prefs.currency) this.state.currency = normalizeCurrency(prefs.currency);
            if (prefs.range) this.state.range = normalizeRange(prefs.range);
            if (prefs.type) { this.state.type = normalizeType(prefs.type); this.state.typeTouched = true; }
            if (prefs.compareMode) this.state.compareMode = prefs.compareMode === 'percent' ? 'percent' : 'price';
            if (typeof prefs.compareActive === 'boolean') this.state.compareActive = prefs.compareActive;
            if (Array.isArray(prefs.compare)) this.state.compare = parseCompare(prefs.compare);
            if (prefs.theme) this.state.theme = normalizeTheme(prefs.theme);
            if (this.state.compareActive && this.state.compare.length === 0) this.state.compare = [18, 22, 24];
        } catch (e) { /* ignore */ }
    };

    EtdoChartInstance.prototype.savePrefs = function () {
        if (!this.options.persist) return;
        safeStorageSet(PREFS_KEY, JSON.stringify({
            karat: this.state.karat,
            currency: this.state.currency,
            range: this.state.range,
            type: this.state.type,
            compare: this.state.compare,
            compareActive: this.state.compareActive,
            compareMode: this.state.compareMode,
            theme: this.state.theme
        }));
    };

    /* ------------------------- DOM ------------------------- */

    EtdoChartInstance.prototype.buildDom = function () {
        var self = this;
        var karatOptions = KARATS.map(function (k) {
            return '<option value="' + k + '">' + k + 'K</option>';
        }).join('');
        var rangeButtons = Object.keys(RANGES).map(function (key) {
            return '<button type="button" data-range="' + key + '" title="' + escapeHtml(this.copy.ranges[key]) + '" aria-pressed="false">' + this.copy.rangeLabels[key] + '</button>';
        }, this).join('');
        var chips = KARATS.map(function (k) {
            return '<button type="button" class="etdo-chip" data-compare-k="' + k + '" aria-pressed="false" title="' + this.copy.compareTitle + ' ' + k + 'K">' +
                '<span class="etdo-chip-dot" style="background:' + KARAT_COLORS[k] + '"></span>' + k + 'K</button>';
        }, this).join('');

        this.root.classList.add('etdo-chart');
        this.root.setAttribute('data-theme', this.state.theme === 'light' ? 'light' : 'dark');

        this.root.innerHTML =
            '<div class="etdo-toolbar">' +
                '<div class="etdo-toolbar-main">' +
                    '<label class="etdo-select"><span>' + this.copy.karat + '</span><select data-el="karat" aria-label="' + this.copy.karat + '">' + karatOptions + '</select></label>' +
                    '<div class="etdo-seg" data-el="currency" role="group" aria-label="' + this.copy.currency + '">' +
                        '<button type="button" data-currency="USD" aria-pressed="true">USD</button>' +
                        '<button type="button" data-currency="CUP" aria-pressed="false">CUP</button>' +
                    '</div>' +
                    '<button type="button" class="etdo-toggle" data-el="compare-toggle" aria-pressed="false">' +
                        svgIcon('<path d="M3 17l6-6 4 4 7-8"/><path d="M14 7h6v6"/>') + '<span>' + this.copy.compare + '</span>' +
                    '</button>' +
                '</div>' +
                '<div class="etdo-toolbar-sub">' +
                    '<div class="etdo-seg etdo-ranges" data-el="ranges" role="group" aria-label="' + this.copy.range + '">' + rangeButtons + '</div>' +
                    '<div class="etdo-seg etdo-types" data-el="types" role="group" aria-label="' + this.copy.chartType + '">' +
                        '<button type="button" data-type="candles" aria-pressed="true">' + this.copy.candles + '</button>' +
                        '<button type="button" data-type="line" aria-pressed="false">' + this.copy.line + '</button>' +
                    '</div>' +
                    '<button type="button" class="etdo-icon-btn" data-action="fullscreen" aria-pressed="false" title="' + this.copy.fullscreen + '" aria-label="' + this.copy.fullscreen + '">' +
                        svgIcon('<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>') +
                    '</button>' +
                '</div>' +
            '</div>' +
            '<div class="etdo-compare-panel" data-el="compare-panel" hidden>' +
                '<div class="etdo-chips" data-el="chips" role="group" aria-label="' + this.copy.compareKarats + '">' + chips + '</div>' +
                '<div class="etdo-seg etdo-compare-mode" data-el="compare-mode" role="group" aria-label="' + this.copy.compareMode + '">' +
                    '<button type="button" data-compare-mode="price" aria-pressed="true">' + this.copy.price + '</button>' +
                    '<button type="button" data-compare-mode="percent" aria-pressed="false">' + this.copy.percent + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="etdo-quote">' +
                '<div class="etdo-quote-main">' +
                    '<span class="etdo-quote-label"><span class="etdo-quote-dot" data-el="quote-dot"></span><span data-el="quote-label">—</span></span>' +
                    '<strong class="etdo-quote-price" data-el="quote-price">—</strong>' +
                    '<span class="etdo-quote-change is-flat" data-el="quote-change" hidden></span>' +
                    '<span class="etdo-draft" data-el="draft-badge" hidden></span>' +
                '</div>' +
                '<div class="etdo-quote-meta">' +
                    '<span data-el="quote-updated">—</span>' +
                    '<span class="etdo-status is-loading" data-el="quote-status">' + this.copy.loading + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="etdo-stage">' +
                '<div class="etdo-canvas" data-el="canvas"></div>' +
                '<div class="etdo-overlay" data-el="overlay" hidden></div>' +
            '</div>' +
            '<div class="etdo-legend" data-el="legend"></div>' +
            '<div class="etdo-foot" data-el="foot"></div>' +
            '<div class="etdo-sr-only" data-el="sr" aria-live="polite"></div>';

        this.el = {};
        var nodes = this.root.querySelectorAll('[data-el]');
        for (var i = 0; i < nodes.length; i++) {
            var name = nodes[i].getAttribute('data-el');
            var key = name.replace(/-([a-z])/g, function (m, letter) { return letter.toUpperCase(); });
            this.el[key] = nodes[i];
        }
        this.el.karat = this.root.querySelector('select[data-el="karat"]');

        if (!this.state.controls) {
            var toolbar = this.root.querySelector('.etdo-toolbar');
            if (toolbar) toolbar.hidden = true;
            if (this.el.comparePanel) this.el.comparePanel.hidden = true;
        }
        if (!this.state.themeToggle) {
            var themeBtn = this.root.querySelector('[data-el="theme-toggle"]');
            if (themeBtn) themeBtn.remove();
        }
        this.syncControls();
    };

    EtdoChartInstance.prototype.syncControls = function () {
        var s = this.state;
        var self = this;
        if (this.el.karat) this.el.karat.value = String(s.karat);
        this.root.querySelectorAll('[data-currency]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-currency') === s.currency));
        });
        this.root.querySelectorAll('[data-range]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-range') === s.range));
        });
        this.root.querySelectorAll('[data-type]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-type') === s.type));
        });
        this.root.querySelectorAll('[data-compare-k]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(s.compare.indexOf(+btn.getAttribute('data-compare-k')) >= 0));
        });
        this.root.querySelectorAll('[data-compare-mode]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-compare-mode') === s.compareMode));
        });
        var compareBtn = this.root.querySelector('[data-el="compare-toggle"]');
        if (compareBtn) compareBtn.setAttribute('aria-pressed', String(s.compareActive));
        if (this.el.comparePanel) this.el.comparePanel.hidden = !s.compareActive;
        var karatSelect = this.root.querySelector('.etdo-select');
        if (karatSelect) karatSelect.style.display = s.compareActive ? 'none' : '';
        var types = this.root.querySelector('[data-el="types"]');
        if (types) types.style.display = s.compareActive ? 'none' : '';
    };

    EtdoChartInstance.prototype.bindUi = function () {
        var self = this;
        var s = this.state;

        if (this.el.karat) {
            this.el.karat.addEventListener('change', function () {
                s.karat = normalizeKarat(this.value);
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
            });
        }

        this.root.addEventListener('click', function (event) {
            var target = event.target.closest('button');
            if (!target) return;
            if (target.getAttribute('data-action') === 'export') {
                self.exportPng();
                return;
            }
            if (target.getAttribute('data-action') === 'fullscreen') {
                self.toggleFullscreen();
                return;
            }
            if (target.hasAttribute('data-currency')) {
                s.currency = normalizeCurrency(target.getAttribute('data-currency'));
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-range')) {
                s.range = normalizeRange(target.getAttribute('data-range'));
                if (!s.typeTouched) s.type = s.range === 'D' ? 'line' : 'candles';
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-type')) {
                s.type = normalizeType(target.getAttribute('data-type')) || 'line';
                s.typeTouched = true;
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-compare-k')) {
                var k = parseInt(target.getAttribute('data-compare-k'), 10);
                var idx = s.compare.indexOf(k);
                if (idx >= 0) {
                    if (s.compare.length <= 1) return;
                    s.compare.splice(idx, 1);
                } else {
                    s.compare.push(k);
                    s.compare.sort(function (a, b) { return a - b; });
                }
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-compare-mode')) {
                s.compareMode = target.getAttribute('data-compare-mode') === 'percent' ? 'percent' : 'price';
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-el') && target.getAttribute('data-el') === 'compare-toggle') {
                s.compareActive = !s.compareActive;
                if (s.compareActive && s.compare.length < 1) s.compare = [18, 22, 24];
                self.savePrefs();
                self.syncControls();
                self.render({ fit: true });
                return;
            }
            if (target.hasAttribute('data-el') && target.getAttribute('data-el') === 'theme-toggle') {
                s.theme = self.state.resolvedTheme === 'dark' ? 'light' : 'dark';
                self.applyTheme();
                self.savePrefs();
                self.render({ fit: false });
                self.postHeight();
                return;
            }
        });

        if (this.el.overlay) {
            this.el.overlay.addEventListener('click', function (event) {
                var btn = event.target.closest('[data-action]');
                if (!btn) return;
                var action = btn.getAttribute('data-action');
                if (action === 'retry') self.refresh({ fit: true });
                if (action === 'all') {
                    s.range = 'ALL';
                    self.syncControls();
                    self.savePrefs();
                    self.render({ fit: true });
                }
                if (action === 'settings') {
                    self.root.dispatchEvent(new CustomEvent('etdo:settings', { bubbles: true }));
                }
                if (action === 'rollback') {
                    self.setDraft(null);
                    self.refresh({ fit: true });
                }
            });
        }

        this.onKeydown = function (event) {
            if (event.key === 'Escape' && self.isFullscreen()) {
                self.exitFullscreen();
            }
        };
        document.addEventListener('keydown', this.onKeydown);
    };

    /* ------------------------- tamaño responsive ------------------------- */

    EtdoChartInstance.prototype.layout = function () {
        if (this.destroyed) return;
        var width = this.root.clientWidth || 0;
        if (width < 50) return;
        var size = width < 420 ? 'xs' : width < 640 ? 'sm' : width < 900 ? 'md' : 'lg';
        this.state.size = size;
        this.root.setAttribute('data-size', size);
        var base = this.state.height || 440;
        var height;
        if (this.isFullscreen()) {
            this.el.canvas.style.height = '';
            height = Math.max(180, this.el.canvas.clientHeight || 320);
        } else {
            height = size === 'xs' ? Math.max(250, Math.round(base * 0.62)) :
                size === 'sm' ? Math.max(280, Math.round(base * 0.72)) :
                size === 'md' ? Math.max(320, Math.round(base * 0.84)) : base;
            if (this.el.canvas) this.el.canvas.style.height = height + 'px';
        }
        if (this.state.chart && this.el.canvas) {
            this.state.chart.applyOptions({ width: this.el.canvas.clientWidth, height: height });
        }
        this.postHeight();
    };

    EtdoChartInstance.prototype.isFullscreen = function () {
        return this.root.classList.contains('is-fullscreen');
    };

    EtdoChartInstance.prototype.syncFullscreenButton = function () {
        var button = this.root.querySelector('[data-action="fullscreen"]');
        if (!button) return;
        var active = this.isFullscreen();
        var label = active ? this.copy.exitFullscreen : this.copy.fullscreen;
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('title', label);
        button.setAttribute('aria-label', label);
    };

    EtdoChartInstance.prototype.enterFullscreen = function () {
        if (this.isFullscreen()) return;
        var doc = document;
        this._fsPlaceholder = doc.createElement('div');
        this._fsPlaceholder.className = 'etdo-fs-placeholder';
        this.root.parentNode.insertBefore(this._fsPlaceholder, this.root);
        doc.body.appendChild(this.root);
        this.root.classList.add('is-fullscreen');
        doc.body.classList.add('etdo-fs-open');
        this.syncFullscreenButton();
        var self = this;
        var resize = function () {
            self.layout();
            if (self.state.chart) {
                try { self.state.chart.timeScale().fitContent(); } catch (e) { /* ignore */ }
            }
        };
        if (global.requestAnimationFrame) global.requestAnimationFrame(resize);
        else setTimeout(resize, 16);
    };

    EtdoChartInstance.prototype.exitFullscreen = function () {
        if (!this.isFullscreen()) return;
        this.root.classList.remove('is-fullscreen');
        document.body.classList.remove('etdo-fs-open');
        if (this._fsPlaceholder && this._fsPlaceholder.parentNode) {
            this._fsPlaceholder.parentNode.insertBefore(this.root, this._fsPlaceholder);
            this._fsPlaceholder.remove();
        }
        this._fsPlaceholder = null;
        this.syncFullscreenButton();
        var self = this;
        var resize = function () { self.layout(); };
        if (global.requestAnimationFrame) global.requestAnimationFrame(resize);
        else setTimeout(resize, 16);
    };

    EtdoChartInstance.prototype.toggleFullscreen = function () {
        if (this.isFullscreen()) this.exitFullscreen();
        else this.enterFullscreen();
    };

    EtdoChartInstance.prototype.observeResize = function () {
        var self = this;
        if (global.ResizeObserver) {
            this.state.ro = new ResizeObserver(function () { self.layout(); });
            this.state.ro.observe(this.root);
        } else {
            this.onWindowResize = function () { self.layout(); };
            global.addEventListener('resize', this.onWindowResize);
        }
        if (global.document) {
            this.onVisibility = function () {
                if (!document.hidden) self.refresh({ silent: true });
            };
            document.addEventListener('visibilitychange', this.onVisibility);
        }
    };

    EtdoChartInstance.prototype.postHeight = function () {
        if (global.parent === global) return;
        var self = this;
        clearTimeout(this._heightTimer);
        this._heightTimer = setTimeout(function () {
            try {
                global.parent.postMessage({ type: 'etdo:height', height: self.root.offsetHeight }, '*');
            } catch (e) { /* ignore */ }
        }, 60);
    };

    /* ------------------------- gráfico ------------------------- */

    EtdoChartInstance.prototype.createChart = function () {
        if (!global.LightweightCharts || !this.el.canvas) {
            this.showOverlay('error', 'No se pudo cargar el gráfico', 'La librería de gráficos no está disponible.');
            return;
        }
        var theme = THEMES[this.state.resolvedTheme] || THEMES.dark;
        this.state.chart = global.LightweightCharts.createChart(this.el.canvas, {
            width: this.el.canvas.clientWidth,
            height: this.el.canvas.clientHeight || 400,
            layout: {
                attributionLogo: false,
                background: { type: 'solid', color: theme.bg },
                textColor: theme.muted,
                fontFamily: "'Poppins', system-ui, sans-serif",
                fontSize: 11
            },
            grid: {
                vertLines: { color: theme.grid },
                horzLines: { color: theme.grid }
            },
            crosshair: {
                mode: global.LightweightCharts.CrosshairMode.Normal,
                vertLine: { color: theme.crosshair, width: 1, style: 2, labelBackgroundColor: theme.labelBg },
                horzLine: { color: theme.crosshair, width: 1, style: 2, labelBackgroundColor: theme.labelBg }
            },
            rightPriceScale: {
                borderColor: theme.border,
                scaleMargins: { top: 0.12, bottom: 0.08 }
            },
            timeScale: {
                borderColor: theme.border,
                timeVisible: true,
                secondsVisible: false,
                rightOffset: 3,
                barSpacing: 8,
                minBarSpacing: 0.5,
                fixLeftEdge: true
            },
            localization: {
                locale: LOCALE,
                priceFormatter: this.state.currency === 'CUP' ?
                    function (p) { return NF_CUP.format(p); } :
                    function (p) { return '$' + NF_USD.format(p); }
            },
            handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
            handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
            autoSize: false
        });

        var self = this;
        this.state.chart.subscribeCrosshairMove(function (param) {
            if (!param || !param.time || !param.point) {
                self.renderLegend(null);
                return;
            }
            self.renderLegend(param.time);
        });
        this.observeResize();
    };

    EtdoChartInstance.prototype.applyTheme = function () {
        var wanted = this.state.theme;
        var resolved = wanted === 'auto' ? detectTheme(this.root) : wanted;
        this.state.resolvedTheme = resolved;
        this.root.setAttribute('data-theme', resolved);
        if (this.state.chart) {
            var theme = THEMES[resolved];
            this.state.chart.applyOptions({
                layout: { attributionLogo: false, background: { type: 'solid', color: theme.bg }, textColor: theme.muted },
                grid: { vertLines: { color: theme.grid }, horzLines: { color: theme.grid } },
                crosshair: {
                    vertLine: { color: theme.crosshair, labelBackgroundColor: theme.labelBg },
                    horzLine: { color: theme.crosshair, labelBackgroundColor: theme.labelBg }
                },
                rightPriceScale: { borderColor: theme.border },
                timeScale: { borderColor: theme.border }
            });
        }
    };

    /* ------------------------- datos ------------------------- */

    EtdoChartInstance.prototype.loadCache = function () {
        var raw = safeStorageGet(CACHE_PREFIX + this.state.historyUrl);
        if (!raw) return;
        try {
            var parsed = JSON.parse(raw);
            if (parsed && parsed.items && parsed.items.length) {
                this.state.data = parsed.items;
                this.state.info = parsed.info || null;
                this.state.fromCache = true;
            }
        } catch (e) { /* ignore */ }
    };

    EtdoChartInstance.prototype.saveCache = function () {
        if (!this.state.data) return;
        try {
            safeStorageSet(CACHE_PREFIX + this.state.historyUrl, JSON.stringify({
                items: this.state.data,
                info: this.state.info,
                savedAt: Date.now()
            }));
        } catch (e) { /* ignore */ }
    };

    EtdoChartInstance.prototype.refresh = function (opts) {
        opts = opts || {};
        var self = this;
        var s = this.state;
        if (s.destroyed) return;
        if (s.fetchController && !opts.silent) {
            try { s.fetchController.abort(); } catch (e) { /* ignore */ }
        }
        s.fetchController = global.AbortController ? new AbortController() : null;
        s.loading = true;
        s.error = null;
        if (!s.data) this.showOverlay('loading');
        this.setStatus('loading', this.copy.loading);

        var url = s.historyUrl + (s.historyUrl.indexOf('?') >= 0 ? '&' : '?') + '_=' + Date.now();
        var request = { headers: { Accept: 'application/json' }, cache: 'no-store' };
        if (s.fetchController) request.signal = s.fetchController.signal;

        fetch(url, request)
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.json();
            })
            .then(function (payload) {
                var items = (payload && (payload.items || payload.data)) || [];
                if (!Array.isArray(items)) items = [];
                s.data = items;
                s.info = (payload && payload.info) || null;
                if (s.info && s.info.server_time) {
                    var serverMs = parseLocalDateTime(s.info.server_time);
                    if (serverMs) s.serverTimeMs = serverMs;
                }
                s.fromCache = false;
                s.error = null;
                self.saveCache();
                self.render({ fit: opts.fit !== false });
                self.setStatus('live', s.info && s.info.updated_at ? self.copy.updated + ' ' + formatDate(parseLocalDateTime(s.info.updated_at), true) : self.copy.live);
                self.setUpdated(s.info && s.info.updated_at ? s.info.updated_at : null);
            })
            .catch(function (err) {
                if (err && err.name === 'AbortError') return;
                s.error = err;
                self.render({ fit: false });
                self.setStatus(s.data ? 'cached' : 'error', s.data ? self.copy.offlineCached : self.copy.offline);
                if (!s.data) {
                    self.showOverlay('error', self.copy.loadError,
                        self.copy.loadErrorText, true);
                }
            })
            .then(function () {
                s.loading = false;
                s.fetchController = null;
            });
    };

    EtdoChartInstance.prototype.startPolling = function () {
        var self = this;
        if (this.state.pollTimer) return;
        this.state.pollTimer = setInterval(function () {
            if (!document.hidden) self.refresh({ silent: true, fit: false });
        }, POLL_MS);
    };

    EtdoChartInstance.prototype.setDraft = function (draft) {
        this.state.draft = draft || null;
        this.render({ fit: false });
        return this;
    };

    EtdoChartInstance.prototype.setOptions = function (options) {
        options = options || {};
        var s = this.state;
        if (options.karat != null) s.karat = normalizeKarat(options.karat);
        if (options.currency != null) s.currency = normalizeCurrency(options.currency);
        if (options.range != null) s.range = normalizeRange(options.range);
        if (options.type != null) { s.type = normalizeType(options.type) || s.type; s.typeTouched = true; }
        if (options.compare != null) { s.compare = parseCompare(options.compare); s.compareActive = s.compare.length > 0; }
        if (options.height != null) s.height = parseInt(options.height, 10) || 440;
        if (options.theme != null) { s.theme = normalizeTheme(options.theme); this.applyTheme(); }
        this.syncControls();
        this.layout();
        this.render({ fit: true });
        return this;
    };

    /* ------------------------- estado ------------------------- */

    EtdoChartInstance.prototype.setStatus = function (kind, text) {
        if (!this.el.quoteStatus) return;
        this.el.quoteStatus.className = 'etdo-status' + (kind === 'cached' ? ' is-cached' : kind === 'error' ? ' is-error' : kind === 'loading' ? ' is-loading' : '');
        this.el.quoteStatus.textContent = text;
    };

    EtdoChartInstance.prototype.setUpdated = function (iso) {
        if (!this.el.quoteUpdated) return;
        var ms = parseLocalDateTime(iso);
        this.el.quoteUpdated.textContent = ms ? this.copy.updated + ' ' + formatDate(ms, true) : '';
    };

    EtdoChartInstance.prototype.showOverlay = function (kind, title, text, retry, empty) {
        if (!this.el.overlay) return;
        if (kind === 'none') {
            this.el.overlay.hidden = true;
            this.el.overlay.innerHTML = '';
            return;
        }
        var html = '<div class="etdo-overlay-inner">';
        if (kind === 'loading') {
            html += '<div class="etdo-spinner" aria-hidden="true"></div>' +
                '<div class="etdo-overlay-title">' + this.copy.loadingPrices + '</div>' +
                '<div class="etdo-overlay-text">' + (this.options.lang === 'en' ? 'Checking the latest publications.' : 'Consultando las publicaciones más recientes.') + '</div>';
        } else {
            html += '<div class="etdo-overlay-icon" aria-hidden="true">' + (empty ? '◎' : '!') + '</div>' +
                '<div class="etdo-overlay-title">' + escapeHtml(title || this.copy.noData) + '</div>' +
                '<div class="etdo-overlay-text">' + escapeHtml(text || '') + '</div>' +
                '<div class="etdo-overlay-actions">' +
                (retry ? '<button type="button" class="etdo-btn" data-action="retry">' + this.copy.retry + '</button>' : '') +
                (empty && this.options.panel ? '<button type="button" class="etdo-btn" data-action="rollback">Volver al inicio</button>' : '') +
                (!empty ? '<button type="button" class="etdo-btn etdo-btn-primary" data-action="settings">Configurar</button>' : '') +
                '</div>';
        }
        html += '</div>';
        this.el.overlay.innerHTML = html;
        this.el.overlay.hidden = false;
    };

    /* ------------------------- render ------------------------- */

    EtdoChartInstance.prototype.getItems = function () {
        var items = Array.isArray(this.state.data) ? this.state.data.slice() : [];
        if (this.state.draft) items.push(this.state.draft);
        var out = [];
        for (var i = 0; i < items.length; i++) {
            var item = items[i] || {};
            var ms = parseLocalDateTime(item.effective_at || item.effectiveAt || item.date);
            if (ms == null) continue;
            var prices = item.prices || item.precios || {};
            var rate = toNumber(item.rate != null ? item.rate : item.tasa);
            out.push({
                ms: ms,
                prices: prices,
                rate: isFinite(rate) && rate > 0 ? rate : 0,
                draft: !!item.__draft,
                id: item.id || null
            });
        }
        out.sort(function (a, b) { return a.ms - b.ms; });
        return out;
    };

    EtdoChartInstance.prototype.getCutoff = function () {
        var days = RANGES[this.state.range].days;
        if (!days) return 0;
        return this.getNowMs() - days * DAY_MS;
    };

    EtdoChartInstance.prototype.getNowMs = function () {
        if (this.state.serverTimeMs) return this.state.serverTimeMs;
        return nowWallClockMs();
    };

    EtdoChartInstance.prototype.valueFor = function (item, karat, currency) {
        var raw = item.prices[String(karat)];
        if (raw == null) raw = item.prices[karat];
        var n = toNumber(raw);
        if (!isFinite(n) || n <= 0) return NaN;
        if (currency === 'CUP') {
            if (!item.rate) return NaN;
            return n * item.rate;
        }
        return n;
    };

    EtdoChartInstance.prototype.pointsFor = function (karat, cutoff) {
        var items = this.state.items || [];
        var currency = this.state.currency;
        var points = [];
        for (var i = 0; i < items.length; i++) {
            if (cutoff && items[i].ms < cutoff) continue;
            var value = this.valueFor(items[i], karat, currency);
            if (isFinite(value)) points.push({ ms: items[i].ms, value: value });
        }
        return points;
    };

    EtdoChartInstance.prototype.latestFor = function (karat) {
        var items = this.state.items || [];
        for (var i = items.length - 1; i >= 0; i--) {
            var value = this.valueFor(items[i], karat, this.state.currency);
            if (isFinite(value)) return { item: items[i], value: value };
        }
        return null;
    };

    EtdoChartInstance.prototype.render = function (opts) {
        opts = opts || {};
        if (this.destroyed) return;
        var s = this.state;
        s.items = this.getItems();
        if (!s.chart) return;

        var cutoff = this.getCutoff();
        var all = this.pointsFor(s.karat, 0);

        if (!all.length) {
            this.clearSeries();
            this.setQuoteEmpty();
            this.renderLegend(null);
            if (!s.loading) {
                this.showOverlay('empty', this.copy.noPrices,
                    this.options.lang === 'en' ? 'The first published price will appear here.' : 'Cuando publiques la primera cotización desde el generador, aparecerá aquí el histórico.', false, true);
            }
            this.renderFoot();
            return;
        }

        this.showOverlay('none');
        var mainPoints = this.pointsFor(s.karat, cutoff);
        if (mainPoints.length < 2) mainPoints = all.slice(-2);

        this.clearSeries();
        var LWC = global.LightweightCharts;

        if (s.compareActive) {
            this.renderCompare(cutoff);
        } else if (s.type === 'candles') {
            var bucket = RANGES[s.range].bucket;
            var candles = buildCandles(mainPoints, bucket);
            var theme = THEMES[s.resolvedTheme];
            var candleSeries = s.chart.addCandlestickSeries({
                upColor: theme.up,
                downColor: theme.down,
                borderVisible: false,
                wickUpColor: theme.up,
                wickDownColor: theme.down,
                priceLineVisible: true,
                priceLineColor: theme.gold,
                priceLineStyle: 2,
                priceFormat: { type: 'price', precision: s.currency === 'CUP' ? 0 : 2, minMove: s.currency === 'CUP' ? 1 : 0.01 }
            });
            candleSeries.setData(candles);
            s.series.push(candleSeries);
            s.seriesKey = 'candles:' + s.karat + ':' + s.currency + ':' + s.range;
        } else {
            var lineData = buildLine(mainPoints);
            if (s.range === 'A' || s.range === 'ALL') {
                lineData = buildLine(mainPoints.map(function (p) {
                    return { ms: bucketStart(p.ms, RANGES[s.range].bucket), value: p.value };
                }));
            }
            var lineTheme = THEMES[s.resolvedTheme];
            var area = s.chart.addAreaSeries({
                lineColor: lineTheme.gold,
                topColor: lineTheme.areaTop,
                bottomColor: lineTheme.areaBottom,
                lineWidth: 2,
                priceLineVisible: true,
                priceLineColor: lineTheme.gold,
                crosshairMarkerRadius: 4,
                priceFormat: { type: 'price', precision: s.currency === 'CUP' ? 0 : 2, minMove: s.currency === 'CUP' ? 1 : 0.01 }
            });
            area.setData(lineData);
            s.series.push(area);
            s.seriesKey = 'line:' + s.karat + ':' + s.currency + ':' + s.range;
        }

        this.applyPriceFormatter();
        this.updateQuote(mainPoints);
        this.renderLegend(null);
        this.renderFoot();

        if (opts.fit !== false) {
            s.chart.timeScale().fitContent();
        }
        s.lastRenderedMs = Date.now();
        this.postHeight();
    };

    EtdoChartInstance.prototype.clearSeries = function () {
        var s = this.state;
        if (!s.chart) return;
        for (var i = 0; i < s.series.length; i++) {
            try { s.chart.removeSeries(s.series[i]); } catch (e) { /* ignore */ }
        }
        s.series = [];
        s.seriesKey = '';
    };

    EtdoChartInstance.prototype.renderCompare = function (cutoff) {
        var s = this.state;
        var LWC = global.LightweightCharts;
        var percent = s.compareMode === 'percent';
        var list = s.compare.length ? s.compare : [18, 22, 24];
        var rendered = 0;

        for (var i = 0; i < list.length; i++) {
            var karat = list[i];
            var points = this.pointsFor(karat, cutoff);
            if (!points.length) continue;
            var base = points[0].value;
            var lineData = buildLine(points.map(function (p) {
                return {
                    ms: p.ms,
                    value: percent && base ? ((p.value / base) - 1) * 100 : p.value
                };
            }));
            var series = s.chart.addLineSeries({
                color: KARAT_COLORS[karat],
                lineWidth: 2,
                priceLineVisible: false,
                lastValueVisible: true,
                crosshairMarkerRadius: 3,
                priceFormat: percent ?
                    { type: 'percent', precision: 2, minMove: 0.01 } :
                    { type: 'price', precision: s.currency === 'CUP' ? 0 : 2, minMove: s.currency === 'CUP' ? 1 : 0.01 }
            });
            series.setData(lineData);
            s.series.push(series);
            rendered++;
        }

        if (!rendered) {
            this.showOverlay('empty', this.copy.noCompare,
                this.copy.noCompareText, false, true);
        }
        s.seriesKey = 'compare:' + list.join(',') + ':' + s.compareMode + ':' + s.currency + ':' + s.range;
    };

    EtdoChartInstance.prototype.applyPriceFormatter = function () {
        var s = this.state;
        if (!s.chart) return;
        var percent = s.compareActive && s.compareMode === 'percent';
        s.chart.applyOptions({
            localization: {
                locale: LOCALE,
                priceFormatter: percent ?
                    function (p) { return (p > 0 ? '+' : '') + NF_PCT.format(p) + ' %'; } :
                    s.currency === 'CUP' ?
                        function (p) { return NF_CUP.format(p); } :
                        function (p) { return '$' + NF_USD.format(p); }
            },
            timeScale: {
                tickMarkFormatter: function (time, type) {
                    var ms = time * 1000;
                    if (type === 3 || type === 4) {
                        var d = new Date(ms);
                        return pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
                    }
                    if (type === 1) {
                        var m = new Date(ms);
                        return ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m.getUTCMonth()] + ' ' + String(m.getUTCFullYear()).slice(2);
                    }
                    if (type === 0) return String(new Date(ms).getUTCFullYear());
                    return formatDate(ms, false).slice(0, 5);
                }
            }
        });
    };

    EtdoChartInstance.prototype.setQuoteEmpty = function () {
        if (this.el.quotePrice) this.el.quotePrice.textContent = '—';
        if (this.el.quoteLabel) this.el.quoteLabel.textContent = this.state.karat + 'K · ' + this.state.currency;
        if (this.el.quoteChange) this.el.quoteChange.hidden = true;
        if (this.el.quoteDot) this.el.quoteDot.style.background = KARAT_COLORS[this.state.karat];
    };

    EtdoChartInstance.prototype.updateQuote = function (points) {
        var s = this.state;
        var latest = this.latestFor(s.karat);
        if (!latest || !points.length) {
            this.setQuoteEmpty();
            return;
        }
        var last = points[points.length - 1].value;
        var first = points[0].value;
        var pct = first ? ((last / first) - 1) * 100 : 0;

        if (this.el.quoteLabel) this.el.quoteLabel.textContent = s.karat + 'K · ' + s.currency;
        if (this.el.quoteDot) this.el.quoteDot.style.background = KARAT_COLORS[s.karat];
        if (this.el.quotePrice) this.el.quotePrice.textContent = formatMoney(last, s.currency, false);
        if (this.el.quoteChange) {
            this.el.quoteChange.hidden = false;
            this.el.quoteChange.className = 'etdo-quote-change ' + changeClass(pct);
            this.el.quoteChange.textContent = (pct > 0 ? '▲ ' : pct < 0 ? '▼ ' : '• ') + formatPercent(pct);
            this.el.quoteChange.title = 'Variación en el rango ' + RANGES[s.range].name;
        }
        if (this.el.quoteUpdated) {
            this.el.quoteUpdated.textContent = 'Publicado ' + formatDate(latest.item.ms, true);
        }
        if (this.el.draftBadge) {
            var draft = s.draft && parseLocalDateTime(s.draft.effective_at || s.draft.effectiveAt);
            var showDraft = draft && latest.item.draft;
            this.el.draftBadge.hidden = !showDraft;
            if (showDraft) {
                this.el.draftBadge.textContent = 'Borrador · ' + formatDate(draft, true);
                this.el.draftBadge.title = 'Vista previa local. Aún no está publicado.';
            }
        }
    };

    EtdoChartInstance.prototype.renderLegend = function (time) {
        if (!this.el.legend) return;
        var s = this.state;
        var html = '';
        var items = s.items || [];
        var points = s.compareActive ? [] : this.pointsFor(s.karat, this.getCutoff());
        if (points.length < 2 && !s.compareActive) points = this.pointsFor(s.karat, 0);

        if (s.compareActive) {
            var list = s.compare.length ? s.compare : [18, 22, 24];
            for (var i = 0; i < list.length; i++) {
                var karat = list[i];
                var seriesPoints = this.pointsFor(karat, this.getCutoff());
                if (!seriesPoints.length) continue;
                var value;
                if (time != null) {
                    value = this.valueAt(seriesPoints, time);
                    if (value == null) continue;
                } else {
                    value = seriesPoints[seriesPoints.length - 1].value;
                }
                var base = seriesPoints[0].value;
                var display = s.compareMode === 'percent' ?
                    (base ? ((value / base) - 1) * 100 : 0) : value;
                html += '<span class="etdo-legend-item">' +
                    '<span class="etdo-legend-dot" style="background:' + KARAT_COLORS[karat] + '"></span>' +
                    '<span class="etdo-legend-label">' + karat + 'K</span>' +
                    '<span class="etdo-legend-value">' +
                    (s.compareMode === 'percent' ? formatPercent(display) : formatMoney(display, s.currency, false)) +
                    '</span></span>';
            }
        } else {
            var point = null;
            var prev = null;
            if (time != null) {
                for (var j = 0; j < points.length; j++) {
                    if (points[j].ms <= time * 1000) { prev = point; point = points[j]; }
                    else break;
                }
            } else {
                point = points[points.length - 1];
                prev = points.length > 1 ? points[points.length - 2] : null;
            }
            if (point) {
                var pct = prev ? ((point.value / prev.value) - 1) * 100 : 0;
                html += '<span class="etdo-legend-item">' +
                    '<span class="etdo-legend-dot" style="background:' + KARAT_COLORS[s.karat] + '"></span>' +
                    '<span class="etdo-legend-label">' + formatDate(point.ms, true) + '</span>' +
                    '<span class="etdo-legend-value ' + changeClass(pct) + '">' + formatMoney(point.value, s.currency, false) + '</span>' +
                    (prev ? '<span class="etdo-legend-value ' + changeClass(pct) + '">(' + formatPercent(pct) + ')</span>' : '') +
                    '</span>';
            }
        }

        if (html && s.draft) {
            html += '<span class="etdo-legend-draft">La línea incluye un borrador local sin publicar.</span>';
        }
        this.el.legend.innerHTML = html;
        if (time == null && this.el.sr) {
            // Mantiene una descripción accesible breve sin ruido visual.
            var latest = this.latestFor(s.karat);
            if (latest) {
                this.el.sr.textContent = 'Último precio ' + s.karat + ' quilates: ' +
                    formatMoney(latest.value, s.currency, false) + ', publicado ' + formatDate(latest.item.ms, true) + '.';
            }
        }
    };

    EtdoChartInstance.prototype.valueAt = function (points, time) {
        var target = time * 1000;
        var found = null;
        for (var i = 0; i < points.length; i++) {
            if (points[i].ms <= target) found = points[i];
            else break;
        }
        return found ? found.value : null;
    };

    /* ------------------------- pie y exportación ------------------------- */

    EtdoChartInstance.prototype.renderFoot = function () {
        if (!this.el.foot) return;
        var s = this.state;
        var typeName = s.compareActive ? (this.options.lang === 'en' ? 'Comparison' : 'Comparación') : s.type === 'candles' ? this.copy.candles : this.copy.line;
        var html = '<span>' + this.copy.source + ': <a href="https://eltoquedeoro.com" target="_blank" rel="noopener noreferrer">eltoquedeoro.com</a> · ' + (this.options.lang === 'en' ? 'Informal market prices' : 'Precios del mercado informal') + '</span>' +
            '<span class="etdo-foot-actions">' +
            '<span>' + escapeHtml(this.copy.ranges[s.range] + ' · ' + typeName + ' · ' + s.currency) + '</span>' +
            '<button type="button" class="etdo-foot-btn" data-action="export" title="' + this.copy.exportPng + '">' +
            svgIcon('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>') + ' PNG</button>' +
            '</span>';
        this.el.foot.innerHTML = html;
    };

    EtdoChartInstance.prototype.exportPng = function () {
        var self = this;
        var s = this.state;
        if (!s.chart) return;
        var shot;
        try {
            shot = s.chart.takeScreenshot();
        } catch (e) {
            shot = null;
        }
        if (!shot) return;

        var theme = THEMES[s.resolvedTheme];
        var ratio = 2;
        var pad = 28;
        var header = 92;
        var footer = 46;
        var width = shot.width;
        var height = shot.height + header + footer;
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        var ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = theme.gold;
        ctx.fillRect(0, 0, width, 4);

        ctx.fillStyle = theme.text;
        ctx.font = '700 26px Poppins, system-ui, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText('Precios del Oro', pad, 24);

        ctx.fillStyle = theme.muted;
        ctx.font = '500 13px Poppins, system-ui, sans-serif';
        ctx.fillText('El Toque de Oro · Mercado informal cubano', pad, 58);

        var latest = this.latestFor(s.karat);
        if (latest) {
            ctx.textAlign = 'right';
            ctx.fillStyle = theme.text;
            ctx.font = '700 24px Poppins, system-ui, sans-serif';
            ctx.fillText(formatMoney(latest.value, s.currency, false), width - pad, 24);
            ctx.fillStyle = theme.muted;
            ctx.font = '600 12px Poppins, system-ui, sans-serif';
            ctx.fillText(s.karat + 'K · ' + formatDate(latest.item.ms, true), width - pad, 56);
            ctx.textAlign = 'left';
        }

        ctx.drawImage(shot, 0, header);

        ctx.fillStyle = theme.muted;
        ctx.font = '500 11px Poppins, system-ui, sans-serif';
        ctx.fillText('eltoquedeoro.com · @eltoquedeorocom', pad, header + shot.height + 16);
        ctx.textAlign = 'right';
        ctx.fillText(RANGES[s.range].name + ' · ' + s.currency + ' · ' + (s.compareActive ? 'Comparación' : s.type === 'candles' ? 'Velas' : 'Línea'), width - pad, header + shot.height + 16);
        ctx.textAlign = 'left';

        var name = 'precios-oro-' + s.karat + 'k-' + s.range.toLowerCase() + '-' + new Date().toISOString().slice(0, 10) + '.png';
        try {
            var link = document.createElement('a');
            link.download = name;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (e) {
            // Si el navegador bloquea la descarga, se abre en una pestaña nueva.
            var win = global.open();
            if (win) {
                var img = win.document.createElement('img');
                img.src = canvas.toDataURL('image/png');
                win.document.body.appendChild(img);
            }
        }
    };

    EtdoChartInstance.prototype.destroy = function () {
        if (this.isFullscreen()) this.exitFullscreen();
        this.state.destroyed = true;
        if (this.state.pollTimer) clearInterval(this.state.pollTimer);
        if (this.state.ro) this.state.ro.disconnect();
        if (this.onWindowResize) global.removeEventListener('resize', this.onWindowResize);
        if (this.onVisibility) document.removeEventListener('visibilitychange', this.onVisibility);
        if (this.onKeydown) document.removeEventListener('keydown', this.onKeydown);
        if (this.state.chart) {
            try { this.state.chart.remove(); } catch (e) { /* ignore */ }
        }
        this.root.innerHTML = '';
    };

    /* ------------------------- API pública ------------------------- */

    var instances = [];

    function mount(container, options) {
        if (typeof container === 'string') container = document.querySelector(container);
        if (!container) return null;
        if (container.__etdoChart) {
            container.__etdoChart.setOptions(options || {});
            return container.__etdoChart;
        }
        var instance = new EtdoChartInstance(container, options || {});
        container.__etdoChart = instance;
        instances.push(instance);
        return instance;
    }

    function readOptions(node) {
        var map = {
            karat: 'karat',
            currency: 'currency',
            range: 'range',
            type: 'type',
            compare: 'compare',
            compareMode: 'compareMode',
            theme: 'theme',
            lang: 'lang',
            height: 'height',
            historyUrl: 'historyUrl',
            persist: 'persist',
            controls: 'controls',
            source: 'source',
            panel: 'panel'
        };
        var opts = {};
        Object.keys(map).forEach(function (key) {
            var attr = 'data-' + key.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); });
            if (node.hasAttribute(attr)) {
                var value = node.getAttribute(attr);
                if (value === 'false') value = false;
                else if (value === 'true') value = true;
                opts[key] = value;
            }
        });
        if (node.hasAttribute('data-history')) opts.historyUrl = node.getAttribute('data-history');
        return opts;
    }

    function autoMount() {
        var nodes = document.querySelectorAll('[data-etdo-chart]');
        for (var i = 0; i < nodes.length; i++) {
            if (!nodes[i].__etdoChart) mount(nodes[i], readOptions(nodes[i]));
        }
    }

    global.EtdoChart = {
        mount: mount,
        autoMount: autoMount,
        instances: instances,
        KARATS: KARATS,
        KARAT_COLORS: KARAT_COLORS,
        formatMoney: formatMoney,
        formatDate: formatDate
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoMount);
    } else {
        autoMount();
    }
})(typeof window !== 'undefined' ? window : this);
