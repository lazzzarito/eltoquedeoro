(function() {
    'use strict';

    /* ============================================
       Referencias DOM
       ============================================ */

    var KARATS = [8, 9, 10, 12, 14, 18, 22, 24];

    function $(id) { return document.getElementById(id); }

    var el = {
        inputs: KARATS.map(function(k) { return $( 'k-' + k ); }),
        precioCells: KARATS.map(function(k) {
            return document.querySelector('.plantilla-p[data-k="' + k + '"]');
        }),
        cupCells: KARATS.map(function(k) {
            return document.querySelector('.plantilla-p-cup[data-k="' + k + '"]');
        }),
        tasaField: $('tasa-field'),
        tasaInput: $('wpm-tasa'),
        tableTitle: $('plantilla-table-title'),
        fechaInput: $('wpm-fecha'),
        fechaTexto: $('plantilla-fecha-texto'),
        cartel: $('wpm-plantilla'),
        btnDescargar: $('wpm-btn-descargar'),
        scale: $('plantilla-scale'),
        contenedor: $('plantilla-contenedor'),
    };

    /* ============================================
       Formato
       ============================================ */

    function formatearPrecio(valor, simbolo) {
        var n = parseFloat(valor);
        var pref = simbolo || '$';
        if (isNaN(n) || n <= 0) return pref + ' \u2014';
        return pref + ' ' + n.toLocaleString('es-CU', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }

    function obtenerTasa() {
        var t = parseFloat(el.tasaInput.value);
        if (isNaN(t) || t <= 0) return 0;
        return t;
    }

    function calcularCUP(usd) {
        var n = parseFloat(usd);
        if (isNaN(n) || n <= 0) return 0;
        var tasa = obtenerTasa();
        if (!tasa) return 0;
        return n * tasa;
    }

    function hoyISO() {
        var d = new Date();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return d.getFullYear() + '-' + m + '-' + day;
    }

    function formatearFechaVisual(iso) {
        if (!iso) return '--/--/----';
        var p = iso.split('-');
        if (p.length !== 3) return iso;
        return p[2] + '/' + p[1] + '/' + p[0];
    }

    /* ============================================
       Validación
       ============================================ */

    function campoValido(input) {
        if (!input) return true;
        if (input.value === '') return false;
        var n = parseFloat(input.value);
        if (input.type === 'number') {
            return !isNaN(n) && n > 0;
        }
        return true;
    }

    function camposCompletos() {
        var completos = [];
        for (var i = 0; i < el.inputs.length; i++) {
            if (!campoValido(el.inputs[i])) completos.push('k-' + KARATS[i] + ' USD');
        }
        if (el.tasaInput && !campoValido(el.tasaInput)) completos.push('cambio USD a CUP');
        if (!campoValido(el.fechaInput)) completos.push('fecha');
        return completos;
    }

    function formularioValido() {
        return camposCompletos().length === 0;
    }

    function campoWrap(input) {
        return input ? input.closest('.price-input-wrap, .date-field') : null;
    }

    function marcarCamposFaltantes() {
        var faltantes = []; 
        for (var i = 0; i < el.inputs.length; i++) {
            if (!campoValido(el.inputs[i])) {
                faltantes.push(el.inputs[i]);
                var wrap = campoWrap(el.inputs[i]);
                if (wrap) wrap.classList.add('field-error');
            }
        }
        if (el.tasaInput && !campoValido(el.tasaInput)) {
            faltantes.push(el.tasaInput);
            var tw = campoWrap(el.tasaInput);
            if (tw) tw.classList.add('field-error');
        }
        if (!campoValido(el.fechaInput)) {
            var fw = el.fechaInput.closest('.date-field');
            if (fw) fw.classList.add('field-error');
        }
        if (faltantes.length && faltantes[0]) faltantes[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function limpiarErrores() {
        var errores = document.querySelectorAll('.field-error');
        for (var i = 0; i < errores.length; i++) errores[i].classList.remove('field-error');
    }

    function limpiarErrorDe(input) {
        var wrap = campoWrap(input) || (input && input.closest('.date-field'));
        if (wrap) wrap.classList.remove('field-error');
    }

    function actualizarBotonDescarga() {
        var faltantes = camposCompletos();
        var valido = faltantes.length === 0;

        var elWrap = el.btnDescargar.closest('.download-wrap');
        if (elWrap) {
            var msg = elWrap.querySelector('#wpm-descargar-mensaje');
            if (msg) {
                msg.hidden = valido || !el.btnDescargar.dataset.intentado;
                if (!valido) {
                    msg.innerHTML = '<i class="fas fa-exclamation-circle"></i> Completa: ' + faltantes.join(', ') + '.';
                }
            }
        }
    }

    /* ============================================
       Actualizar
       ============================================ */

    function actualizarPrecios() {
        for (var i = 0; i < KARATS.length; i++) {
            if (el.precioCells[i]) {
                el.precioCells[i].textContent = formatearPrecio(el.inputs[i].value, '$');
            }
        }
        actualizarCUP();
    }

    function actualizarCUP() {
        for (var i = 0; i < KARATS.length; i++) {
            var cell = el.cupCells[i];
            if (!cell) continue;
            var cup = calcularCUP(el.inputs[i].value);
            cell.textContent = cup > 0 ? formatearPrecio(cup, 'CUP') : 'CUP \u2014';
            cell.hidden = false;
        }
    }

    function actualizarMoneda() {
        if (el.tasaField) el.tasaField.hidden = false;
        if (el.tableTitle) {
            el.tableTitle.textContent = 'TABLA DE PRECIOS \u00B7 USD / CUP';
        }
        actualizarCUP();
    }

    function actualizarFecha() {
        el.fechaTexto.textContent = formatearFechaVisual(el.fechaInput.value);
    }

    function actualizarEscala() {
        if (!el.scale || !el.contenedor) return;
        var maxWidth = el.contenedor.clientWidth;
        var scale = Math.min(1, maxWidth / 600);
        var scaledW = 600 * scale;
        var offsetX = Math.max(0, (maxWidth - scaledW) / 2);
        el.scale.style.transform = 'scale(' + scale + ')';
        el.scale.style.left = offsetX + 'px';
        el.scale.style.height = (600 * scale) + 'px';
        el.contenedor.style.height = (600 * scale) + 'px';
    }

    function actualizarTodo() {
        actualizarPrecios();
        actualizarCUP();
        actualizarFecha();
        actualizarEscala();
    }

    /* ============================================
       Eventos
       ============================================ */

    for (var i = 0; i < el.inputs.length; i++) {
        (function(input) {
            input.addEventListener('input', function() {
                limpiarErrorDe(input);
                actualizarPrecios();
                actualizarBotonDescarga();
            });
            input.addEventListener('change', function() {
                limpiarErrorDe(input);
                actualizarPrecios();
                actualizarBotonDescarga();
            });
        })(el.inputs[i]);
    }

    el.tasaInput && el.tasaInput.addEventListener('input', function() {
        limpiarErrorDe(el.tasaInput);
        actualizarCUP();
        actualizarBotonDescarga();
    });
    el.tasaInput && el.tasaInput.addEventListener('change', function() {
        limpiarErrorDe(el.tasaInput);
        actualizarCUP();
        actualizarBotonDescarga();
    });

    el.fechaInput.addEventListener('input', function() {
        limpiarErrorDe(el.fechaInput);
        actualizarFecha();
        actualizarBotonDescarga();
    });
    el.fechaInput.addEventListener('change', function() {
        limpiarErrorDe(el.fechaInput);
        actualizarFecha();
        actualizarBotonDescarga();
    });

    var resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(actualizarEscala, 150);
    });

    /* ============================================
       Descarga
       ============================================ */

    function mostrarBoton(html, disabled) {
        el.btnDescargar.innerHTML = html;
        el.btnDescargar.disabled = !!disabled;
    }

    function restaurarBoton() {
        mostrarBoton('<i class="fas fa-download"></i> Descargar imagen', false);
    }

    function descargarComoCanvas() {
        return new Promise(function(resolve, reject) {
            try {
                var node = el.cartel;
                var logo = node.querySelector('#plantilla-logo');
                var esperarLogo = function() {
                    return new Promise(function(res) {
                        if (!logo || logo.complete && logo.naturalWidth > 0) { res(); return; }
                        logo.addEventListener('load', res);
                        logo.addEventListener('error', res);
                    });
                };

                esperarLogo().then(function() {
                    var clone = node.cloneNode(true);
                    clone.style.width = '600px';
                    clone.style.height = '600px';
                    clone.style.borderRadius = '0';
                    clone.style.boxShadow = 'none';
                    clone.style.overflow = 'hidden';
                    clone.classList.remove('wpm-capturando');

                    var wrap = document.createElement('div');
                    wrap.style.position = 'absolute';
                    wrap.style.left = '-9999px';
                    wrap.style.top = '0';
                    wrap.style.width = '600px';
                    wrap.style.height = '600px';
                    wrap.appendChild(clone);
                    document.body.appendChild(wrap);

                    setTimeout(function() {
                        html2canvas(clone, {
                            width: 600,
                            height: 600,
                            scale: 2048 / 600,
                            useCORS: true,
                            allowTaint: false,
                            logging: false,
                            backgroundColor: null,
                        }).then(function(canvas) {
                            wrap.remove();
                            resolve(canvas.toDataURL('image/png'));
                        }).catch(function(err) {
                            wrap.remove();
                            reject(err);
                        });
                    }, 100);
                });
            } catch (e) {
                reject(e);
            }
        });
    }

    el.btnDescargar.addEventListener('click', function() {
        el.btnDescargar.dataset.intentado = '1';
        limpiarErrores();
        if (!formularioValido()) {
            marcarCamposFaltantes();
            actualizarBotonDescarga();
            return;
        }
        actualizarBotonDescarga();
        mostrarBoton('<i class="fas fa-spinner fa-spin"></i> Generando...', true);

        var iso = el.fechaInput.value || hoyISO();
        var base = formatearFechaVisual(iso).replace(/\//g, '-');
        var nombreArchivo = 'precios-oro-' + base + '.png';

        descargarComoCanvas()
            .then(function(dataUrl) {
                var link = document.createElement('a');
                link.download = nombreArchivo;
                link.href = dataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                mostrarBoton('<i class="fas fa-check"></i> Listo', true);
                setTimeout(restaurarBoton, 2000);
            })
            .catch(function(err) {
                console.error('Error al generar la imagen:', err);
                mostrarBoton('<i class="fas fa-exclamation-triangle"></i> Error', true);
                setTimeout(restaurarBoton, 2500);
            });
    });

    /* ============================================
       Inicialización
       ============================================ */

    el.fechaInput.value = hoyISO();
    el.tasaInput.value = '';
    actualizarMoneda();
    actualizarTodo();
    actualizarBotonDescarga();

    var preloader = $('wpm-preloader');
    function ocultarPreloader() {
        if (preloader) preloader.classList.add('hidden');
    }
    if (document.readyState === 'complete') {
        ocultarPreloader();
    } else {
        window.addEventListener('load', ocultarPreloader);
        setTimeout(ocultarPreloader, 3000);
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function() { actualizarEscala(); });
    }
    window.addEventListener('load', actualizarEscala);
})();