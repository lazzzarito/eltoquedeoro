(function() {
    'use strict';

    /* ============================================
       Dependencias (desde data.js)
       ============================================ */
    var estadosTelFijo = ESTADOS_CON_TEL_FIJO;
    var telFijoBAC = TEL_FIJO_BAC;
    var fotos = [];

    var sanitarioMap = ESTADOS_SANITARIOS;
    var estadosConFecha = ESTADOS_CON_FECHA;
    var headerNombreMap = HEADER_NOMBRE_MAP;
    var razasPorEspecie = RAZAS_POR_ESPECIE;
    var provinciasMunicipios = PROVINCIAS_MUNICIPIOS;

    /* ============================================
       Referencias DOM
       ============================================ */
    var el = {
        estado: document.getElementById('wpm-estado'),
        nombre: document.getElementById('wpm-nombre'),
        edad: document.getElementById('wpm-edad'),
        raza: document.getElementById('wpm-raza'),
        tamano: document.getElementById('wpm-tamano'),
        sexo: document.getElementById('wpm-sexo'),
        especie: document.getElementById('wpm-especie'),
        especieOtro: document.getElementById('wpm-especie-otro'),
        fieldEspecieOtro: document.getElementById('wpm-field-especie-otro'),
        razaOtro: document.getElementById('wpm-raza-otro'),
        fieldRazaOtro: document.getElementById('wpm-field-raza-otro'),
        san1: document.getElementById('wpm-san1'),
        san2: document.getElementById('wpm-san2'),
        san3: document.getElementById('wpm-san3'),
        san1Text: document.getElementById('wpm-san1-text'),
        san2Text: document.getElementById('wpm-san2-text'),
        san3Text: document.getElementById('wpm-san3-text'),
        labelSan1: document.getElementById('wpm-label-san1'),
        labelSan2: document.getElementById('wpm-label-san2'),
        labelSan3: document.getElementById('wpm-label-san3'),
        fieldSanitario: document.getElementById('wpm-field-sanitario'),
        senias: document.getElementById('wpm-senias'),
        ultimaVez: document.getElementById('wpm-ultima-vez'),
        fieldUltimaVez: document.getElementById('wpm-field-ultima-vez'),
        provincia: document.getElementById('wpm-provincia'),
        municipio: document.getElementById('wpm-municipio'),
        direccion: document.getElementById('wpm-direccion'),
        telefono: document.getElementById('wpm-telefono'),
        tutor: document.getElementById('wpm-tutor'),
        fotosInput: document.getElementById('wpm-fotos'),
        fotosCamara: document.getElementById('wpm-fotos-camara'),
        plantillaHeader: document.getElementById('wpm-plantilla-header'),
        plantillaIcono: document.getElementById('wpm-plantilla-icono'),
        plantillaTitulo: document.getElementById('wpm-plantilla-titulo'),
        plantillaFotos: document.getElementById('wpm-plantilla-fotos'),
        plantillaDatos: document.getElementById('wpm-plantilla-datos'),
        plantillaNombre: document.getElementById('wpm-plantilla-nombre'),
        datoEdad: document.getElementById('wpm-dato-edad'),
        datoTamano: document.getElementById('wpm-dato-tamano'),
        datoSexo: document.getElementById('wpm-dato-sexo'),
        datoZona: document.getElementById('wpm-dato-zona'),
        datoTel: document.getElementById('wpm-dato-tel'),
        datoSanitario: document.getElementById('wpm-dato-sanitario'),
        datoSanitarioWrapper: document.getElementById('wpm-dato-sanitario-wrapper'),
        datoFecha: document.getElementById('wpm-dato-fecha'),
        fechaInput: document.getElementById('wpm-fecha-reporte'),
        cartelFechaHeader: document.getElementById('wpm-plantilla-fecha-header'),
        textoGenerado: document.getElementById('wpm-texto-generado'),
        btnDescargar: document.getElementById('wpm-btn-descargar'),
        btnCompartir: document.getElementById('wpm-btn-compartir'),
        btnCopiarTexto: document.getElementById('wpm-btn-copiar-texto'),
        btnReportes: document.getElementById('wpm-btn-reportes'),
        reportesOverlay: document.getElementById('wpm-reportes-overlay'),
        reportesPanel: document.getElementById('wpm-reportes-panel'),
        reportesGrid: document.getElementById('wpm-reportes-grid'),
        reportesClose: document.getElementById('wpm-reportes-close'),
        reportesBusqueda: document.getElementById('wpm-reportes-busqueda'),
        reportesFiltroTipo: document.getElementById('wpm-reportes-filtro-tipo'),
        reportesFiltroProvincia: document.getElementById('wpm-reportes-filtro-provincia'),
        reportesFiltroFecha: document.getElementById('wpm-reportes-filtro-fecha'),
        detailOverlay: document.getElementById('wpm-reportes-detail-overlay'),
        detailPanel: document.getElementById('wpm-reportes-detail-panel'),
        detailTitle: document.getElementById('wpm-reportes-detail-title'),
        detailImg: document.getElementById('wpm-reportes-detail-img'),
        detailTexto: document.getElementById('wpm-reportes-detail-texto'),
        detailDescargar: document.getElementById('wpm-reportes-detail-descargar'),
        detailCompartir: document.getElementById('wpm-reportes-detail-compartir'),
        detailClose: document.getElementById('wpm-reportes-detail-close'),
        detailEliminar: document.getElementById('wpm-reportes-detail-eliminar'),
        btnCopiarDetailTexto: document.getElementById('wpm-btn-copiar-detail-texto'),
        cartel: document.getElementById('wpm-plantilla'),
        wrapper: document.querySelector('.wpm-generator-wrapper'),
        plantillaHeaderLeft: document.querySelector('.wpm-plantilla-header-left'),
        datosPlantilla: document.querySelectorAll('.wpm-dato'),
        cuadrosFoto: document.getElementById('wpm-cuadros-foto'),
        liveRegion: document.getElementById('wpm-live-region'),
    };

    /* ============================================
       Poster — Renderizado del cartel
       ============================================ */

    function actualizarTodo() {
        actualizarSanitario();
        actualizarEstado();
        actualizarTelefono();
        actualizarDatos();
        actualizarFecha();
        posicionarPill();
        actualizarUltimaVezVisibility();
        actualizarTexto();
        actualizarFotosPrevisualizacion();
        actualizarEscala();
        guardarDraft();
    }

    function updateRazaOtroVisibility() {
        if (el.raza.value === 'Otra') {
            el.fieldRazaOtro.style.display = 'block';
        } else {
            el.fieldRazaOtro.style.display = 'none';
            el.razaOtro.value = '';
        }
    }

    function lightenColor(hex, amount) {
        hex = hex.replace('#', '');
        var r = parseInt(hex.substring(0, 2), 16);
        var g = parseInt(hex.substring(2, 4), 16);
        var b = parseInt(hex.substring(4, 6), 16);
        r = Math.min(255, Math.round(r + (255 - r) * amount));
        g = Math.min(255, Math.round(g + (255 - g) * amount));
        b = Math.min(255, Math.round(b + (255 - b) * amount));
        return '#' + r.toString(16).padStart(2, '0') + g.toString(16).padStart(2, '0') + b.toString(16).padStart(2, '0');
    }

    var SVG_ICON_MAP = {
        'fa-circle-exclamation': 'M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zm0-384c13.3 0 24 10.7 24 24V264c0 13.3-10.7 24-24 24s-24-10.7-24-24V152c0-13.3 10.7-24 24-24zM224 352a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z',
        'fa-rotate': 'M142.9 142.9c62.2-62.2 162.7-62.5 225.3-1L327 183c-6.9 6.9-8.9 17.2-5.2 26.2s12.5 14.8 22.2 14.8H463.5c0 0 0 0 0 0H472c13.3 0 24-10.7 24-24V72c0-9.7-5.8-18.5-14.8-22.2s-19.3-1.7-26.2 5.2L413.4 96.6c-87.6-86.5-228.7-86.2-315.8 1C73.2 122 55.6 150.7 44.8 181.4c-5.9 16.7 2.9 34.9 19.5 40.8s34.9-2.9 40.8-19.5c7.7-21.8 20.2-42.3 37.8-59.8zM16 312v7.6 .7V440c0 9.7 5.8 18.5 14.8 22.2s19.3 1.7 26.2-5.2l41.6-41.6c87.6 86.5 228.7 86.2 315.8-1c24.4-24.4 42.1-53.1 52.9-83.7c5.9-16.7-2.9-34.9-19.5-40.8s-34.9 2.9-40.8 19.5c-7.7 21.8-20.2 42.3-37.8 59.8c-62.2 62.2-162.7 62.5-225.3 1L185 329c6.9-6.9 8.9-17.2 5.2-26.2s-12.5-14.8-22.2-14.8H48.4h-.7H40c-13.3 0-24 10.7-24 24z',
        'fa-heart': 'M47.6 300.4L228.3 469.1c7.5 7 17.4 10.9 27.7 10.9s20.2-3.9 27.7-10.9L464.4 300.4c30.4-28.3 47.6-68 47.6-109.5v-5.8c0-69.9-50.5-129.5-119.4-141C347 36.5 300.6 51.4 268 84L256 96 244 84c-32.6-32.6-79-47.5-124.6-39.9C50.5 55.6 0 115.2 0 185.1v5.8c0 41.5 17.2 81.2 47.6 109.5z',
        'fa-paw': 'M226.5 92.9c14.3 42.9-.3 86.2-32.6 96.8s-70.1-15.6-84.4-58.5s.3-86.2 32.6-96.8s70.1 15.6 84.4 58.5zM100.4 198.6c18.9 32.4 14.3 70.1-10.2 84.1s-59.7-.9-78.5-33.3S-2.7 179.3 21.8 165.3s59.7 .9 78.5 33.3zM69.2 401.2C121.6 259.9 214.7 224 256 224s134.4 35.9 186.8 177.2c3.6 9.7 5.2 20.1 5.2 30.5v1.6c0 25.8-20.9 46.7-46.7 46.7c-11.5 0-22.9-1.4-34-4.2l-88-22c-15.3-3.8-31.3-3.8-46.6 0l-88 22c-11.1 2.8-22.5 4.2-34 4.2C84.9 480 64 459.1 64 433.3v-1.6c0-10.4 1.6-20.8 5.2-30.5zM421.8 282.7c-24.5-14-29.1-51.7-10.2-84.1s54-47.3 78.5-33.3s29.1 51.7 10.2 84.1s-54 47.3-78.5 33.3zM310.1 189.7c-32.3-10.6-46.9-53.9-32.6-96.8s52.1-69.1 84.4-58.5s46.9 53.9 32.6 96.8s-52.1 69.1-84.4 58.5z',
        'fa-chart-line': 'M64 64c0-17.7-14.3-32-32-32S0 46.3 0 64V400c0 44.2 35.8 80 80 80H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H80c-8.8 0-16-7.2-16-16V64zm406.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L320 210.7l-57.4-57.4c-12.5-12.5-32.8-12.5-45.3 0l-112 112c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L240 221.3l57.4 57.4c12.5 12.5 32.8 12.5 45.3 0l128-128z',
        'fa-dove': 'M160.8 96.5c14 17 31 30.9 49.5 42.2c25.9 15.8 53.7 25.9 77.7 31.6V138.8C265.8 108.5 250 71.5 248.6 28c-.4-11.3-7.5-21.5-18.4-24.4c-7.6-2-15.8-.2-21 5.8c-13.3 15.4-32.7 44.6-48.4 87.2zM320 144v30.6l0 0v1.3l0 0 0 32.1c-60.8-5.1-185-43.8-219.3-157.2C97.4 40 87.9 32 76.6 32c-7.9 0-15.3 3.9-18.8 11C46.8 65.9 32 112.1 32 176c0 116.9 80.1 180.5 118.4 202.8L11.8 416.6C6.7 418 2.6 421.8 .9 426.8s-.8 10.6 2.3 14.8C21.7 466.2 77.3 512 160 512c3.6 0 7.2-1.2 10-3.5L245.6 448H320c88.4 0 160-71.6 160-160V128l29.9-44.9c1.3-2 2.1-4.4 2.1-6.8c0-6.8-5.5-12.3-12.3-12.3H400c-44.2 0-80 35.8-80 80zm80-16a16 16 0 1 1 0 32 16 16 0 1 1 0-32z',
        'fa-house': 'M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1V472c0 22.1-17.9 40-40 40H456c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1H416 392c-22.1 0-40-17.9-40-40V448 384c0-17.7-14.3-32-32-32H256c-17.7 0-32 14.3-32 32v64 24c0 22.1-17.9 40-40 40H160 128.1c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2H104c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9 .1-2.8V287.6H32c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z',
        'fa-pills': 'M112 96c-26.5 0-48 21.5-48 48V256h96V144c0-26.5-21.5-48-48-48zM0 144C0 82.1 50.1 32 112 32s112 50.1 112 112V368c0 61.9-50.1 112-112 112S0 429.9 0 368V144zM554.9 399.4c-7.1 12.3-23.7 13.1-33.8 3.1L333.5 214.9c-10-10-9.3-26.7 3.1-33.8C360 167.7 387.1 160 416 160c88.4 0 160 71.6 160 160c0 28.9-7.7 56-21.1 79.4zm-59.5 59.5C472 472.3 444.9 480 416 480c-88.4 0-160-71.6-160-160c0-28.9 7.7-56 21.1-79.4c7.1-12.3 23.7-13.1 33.8-3.1L498.5 425.1c10 10 9.3 26.7-3.1 33.8z',
        'fa-hand-holding-heart': 'M163.9 136.9c-29.4-29.8-29.4-78.2 0-108s77-29.8 106.4 0l17.7 18 17.7-18c29.4-29.8 77-29.8 106.4 0s29.4 78.2 0 108L310.5 240.1c-6.2 6.3-14.3 9.4-22.5 9.4s-16.3-3.1-22.5-9.4L163.9 136.9zM568.2 336.3c13.1 17.8 9.3 42.8-8.5 55.9L433.1 485.5c-23.4 17.2-51.6 26.5-80.7 26.5H192 32c-17.7 0-32-14.3-32-32V416c0-17.7 14.3-32 32-32H68.8l44.9-36c22.7-18.2 50.9-28 80-28H272h16 64c17.7 0 32 14.3 32 32s-14.3 32-32 32H288 272c-8.8 0-16 7.2-16 16s7.2 16 16 16H392.6l119.7-88.2c17.8-13.1 42.8-9.3 55.9 8.5zM193.6 384l0 0-.9 0c.3 0 .6 0 .9 0z',
        'fa-truck': 'M48 0C21.5 0 0 21.5 0 48V368c0 26.5 21.5 48 48 48H64c0 53 43 96 96 96s96-43 96-96H384c0 53 43 96 96 96s96-43 96-96h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V288 256 237.3c0-17-6.7-33.3-18.7-45.3L512 114.7c-12-12-28.3-18.7-45.3-18.7H416V48c0-26.5-21.5-48-48-48H48zM416 160h50.7L544 237.3V256H416V160zM112 416a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm368-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z',
        'fa-box-open': 'M58.9 42.1c3-6.1 9.6-9.6 16.3-8.7L320 64 564.8 33.4c6.7-.8 13.3 2.7 16.3 8.7l41.7 83.4c9 17.9-.6 39.6-19.8 45.1L439.6 217.3c-13.9 4-28.8-1.9-36.2-14.3L320 64 236.6 203c-7.4 12.4-22.3 18.3-36.2 14.3L37.1 170.6c-19.3-5.5-28.8-27.2-19.8-45.1L58.9 42.1zM321.1 128l54.9 91.4c14.9 24.8 44.6 36.6 72.5 28.6L576 211.6v167c0 22-15 41.2-36.4 46.6l-204.1 51c-10.2 2.6-20.9 2.6-31 0l-204.1-51C79 419.7 64 400.5 64 378.5v-167L191.6 248c27.8 8 57.6-3.8 72.5-28.6L318.9 128h2.2z',
        'fa-truck-medical': 'M0 48C0 21.5 21.5 0 48 0H368c26.5 0 48 21.5 48 48V96h50.7c17 0 33.3 6.7 45.3 18.7L589.3 192c12 12 18.7 28.3 18.7 45.3V256v32 64c17.7 0 32 14.3 32 32s-14.3 32-32 32H576c0 53-43 96-96 96s-96-43-96-96H256c0 53-43 96-96 96s-96-43-96-96H48c-26.5 0-48-21.5-48-48V48zM416 256H544V237.3L466.7 160H416v96zM160 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zm368-48a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zM176 80v48l-48 0c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h48v48c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V192h48c8.8 0 16-7.2 16-16V144c0-8.8-7.2-16-16-16H240V80c0-8.8-7.2-16-16-16H192c-8.8 0-16 7.2-16 16z',
        'fa-car-side': 'M171.3 96H224v96H111.3l30.4-75.9C146.5 104 158.2 96 171.3 96zM272 192V96h81.2c9.7 0 18.9 4.4 25 12l67.2 84H272zm256.2 1L428.2 68c-18.2-22.8-45.8-36-75-36H171.3c-39.3 0-74.6 23.9-89.1 60.3L40.6 196.4C16.8 205.8 0 228.9 0 256V368c0 17.7 14.3 32 32 32H65.3c7.6 45.4 47.1 80 94.7 80s87.1-34.6 94.7-80H385.3c7.6 45.4 47.1 80 94.7 80s87.1-34.6 94.7-80H608c17.7 0 32-14.3 32-32V320c0-65.2-48.8-119-111.8-127zM434.7 368a48 48 0 1 1 90.5 32 48 48 0 1 1 -90.5-32zM160 336a48 48 0 1 1 0 96 48 48 0 1 1 0-96z',
        'fa-bandage': 'M480 416h96c35.3 0 64-28.7 64-64V160c0-35.3-28.7-64-64-64H480V416zM448 96H192V416H448V96zM64 96C28.7 96 0 124.7 0 160V352c0 35.3 28.7 64 64 64h96V96H64zM248 208a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zm120-24a24 24 0 1 1 0 48 24 24 0 1 1 0-48zM248 304a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zm120-24a24 24 0 1 1 0 48 24 24 0 1 1 0-48z',
        'fa-ban': 'M367.2 412.5L99.5 144.8C77.1 176.1 64 214.5 64 256c0 106 86 192 192 192c41.5 0 79.9-13.1 111.2-35.5zm45.3-45.3C434.9 335.9 448 297.5 448 256c0-106-86-192-192-192c-41.5 0-79.9 13.1-111.2 35.5L412.5 367.2zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z',
        'fa-bone': 'M153.7 144.8c6.9 16.3 20.6 31.2 38.3 31.2H384c17.7 0 31.4-14.9 38.3-31.2C434.4 116.1 462.9 96 496 96c44.2 0 80 35.8 80 80c0 30.4-17 56.9-42 70.4c-3.6 1.9-6 5.5-6 9.6s2.4 7.7 6 9.6c25 13.5 42 40 42 70.4c0 44.2-35.8 80-80 80c-33.1 0-61.6-20.1-73.7-48.8C415.4 350.9 401.7 336 384 336H192c-17.7 0-31.4 14.9-38.3 31.2C141.6 395.9 113.1 416 80 416c-44.2 0-80-35.8-80-80c0-30.4 17-56.9 42-70.4c3.6-1.9 6-5.5 6-9.6s-2.4-7.7-6-9.6C17 232.9 0 206.4 0 176c0-44.2 35.8-80 80-80c33.1 0 61.6 20.1 73.7 48.8z',
        'fa-baby-bottle': 'M96 0C82.7 0 72 10.7 72 24s10.7 24 24 24c4.4 0 8 3.6 8 8v64.9c0 12.2-7.2 23.1-17.2 30.1C53.7 174.1 32 212.5 32 256v192c0 35.3 28.7 64 64 64h128c35.3 0 64-28.7 64-64V256c0-43.5-21.7-81.9-54.8-105c-10-7-17.2-17.9-17.2-30.1V56c0-4.4 3.6-8 8-8c13.3 0 24-10.7 24-24s-10.7-24-24-24h-8 0 0L104 0h0 0L96 0zm64 382c-26.5 0-48-20.1-48-45c0-16.8 22.1-48.1 36.3-66.4c6-7.8 17.5-7.8 23.5 0C185.9 288.9 208 320.2 208 337c0 24.9-21.5 45-48 45z',
        'fa-hand-holding-dollar': 'M312 24V34.5c6.4 1.2 12.6 2.7 18.2 4.2c12.8 3.4 20.4 16.6 17 29.4s-16.6 20.4-29.4 17c-10.9-2.9-21.1-4.9-30.2-5c-7.3-.1-14.7 1.7-19.4 4.4c-2.1 1.3-3.1 2.4-3.5 3c-.3 .5-.7 1.2-.7 2.8c0 .3 0 .5 0 .6c.2 .2 .9 1.2 3.3 2.6c5.8 3.5 14.4 6.2 27.4 10.1l.9 .3c11.1 3.3 25.9 7.8 37.9 15.3c13.7 8.6 26.1 22.9 26.4 44.9c.3 22.5-11.4 38.9-26.7 48.5c-6.7 4.1-13.9 7-21.3 8.8V232c0 13.3-10.7 24-24 24s-24-10.7-24-24V220.6c-9.5-2.3-18.2-5.3-25.6-7.8c-2.1-.7-4.1-1.4-6-2c-12.6-4.2-19.4-17.8-15.2-30.4s17.8-19.4 30.4-15.2c2.6 .9 5 1.7 7.3 2.5c13.6 4.6 23.4 7.9 33.9 8.3c8 .3 15.1-1.6 19.2-4.1c1.9-1.2 2.8-2.2 3.2-2.9c.4-.6 .9-1.8 .8-4.1l0-.2c0-1 0-2.1-4-4.6c-5.7-3.6-14.3-6.4-27.1-10.3l-1.9-.6c-10.8-3.2-25-7.5-36.4-14.4c-13.5-8.1-26.5-22-26.6-44.1c-.1-22.9 12.9-38.6 27.7-47.4c6.4-3.8 13.3-6.4 20.2-8.2V24c0-13.3 10.7-24 24-24s24 10.7 24 24zM568.2 336.3c13.1 17.8 9.3 42.8-8.5 55.9L433.1 485.5c-23.4 17.2-51.6 26.5-80.7 26.5H192 32c-17.7 0-32-14.3-32-32V416c0-17.7 14.3-32 32-32H68.8l44.9-36c22.7-18.2 50.9-28 80-28H272h16 64c17.7 0 32 14.3 32 32s-14.3 32-32 32H288 272c-8.8 0-16 7.2-16 16s7.2 16 16 16H392.6l119.7-88.2c17.8-13.1 42.8-9.3 55.9 8.5zM193.6 384l0 0-.9 0c.3 0 .6 0 .9 0z',
    };

    function actualizarEstado() {
        var opt = el.estado.options[el.estado.selectedIndex];
        var color = opt.getAttribute('data-color');
        var textoColor = opt.getAttribute('data-texto');
        var icono = opt.getAttribute('data-icono');
        var header = opt.getAttribute('data-header');
        var estadoKey = el.estado.value;
        var nombre = el.nombre.value.trim();

        el.plantillaHeader.style.color = textoColor;
        var iconPath = SVG_ICON_MAP[icono];
        if (iconPath && el.plantillaIcono) {
            el.plantillaIcono.innerHTML = '<path d="' + iconPath + '"/>';
        }

        if (nombre && headerNombreMap[estadoKey]) {
            el.plantillaTitulo.textContent = headerNombreMap[estadoKey] + nombre.toUpperCase() + '!';
        } else {
            el.plantillaTitulo.textContent = header;
        }

        if (el.plantillaDatos) {
            el.plantillaDatos.style.color = textoColor;
        }
        if (el.datoFecha) {
            el.datoFecha.style.background = color;
            el.datoFecha.style.color = textoColor;
        }

        if (el.cartel) {
            el.cartel.style.background = color;
        }

        if (el.wrapper) {
            el.wrapper.style.setProperty('--wpm-accent', color);
            el.wrapper.style.setProperty('--wpm-accent-light', lightenColor(color, 0.6));
        }
        if (el.detailOverlay) {
            el.detailOverlay.style.setProperty('--wpm-accent', color);
        }

        ajustarFontSizeTitulo();
        ajustarFontSizeDatos();
    }

    function ajustarFontSizeTitulo() {
        var elTitulo = el.plantillaTitulo;
        var padre = el.plantillaHeaderLeft;
        if (!elTitulo || !padre) return;
        var maxW = padre.offsetWidth - 10;
        var maxLines = 3;
        var low = 11, high = 18, best = 11;
        while (low <= high) {
            var mid = Math.floor((low + high) / 2);
            elTitulo.style.fontSize = mid + 'px';
            var h = elTitulo.offsetHeight;
            var lines = Math.round(h / (mid * 1.2));
            if (elTitulo.scrollWidth <= maxW && lines <= maxLines) {
                best = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        elTitulo.style.fontSize = best + 'px';
    }

    function ajustarFontSizeDatos() {
        var datos = el.datosPlantilla;
        for (var i = 0; i < datos.length; i++) {
            var d = datos[i];
            var span = d.querySelector('span');
            if (!span || !span.textContent.trim()) continue;
            var startFs = parseInt(window.getComputedStyle(span).fontSize) || 13;
            var low = 10, high = startFs, best = 10;
            while (low <= high) {
                var mid = Math.floor((low + high) / 2);
                span.style.fontSize = mid + 'px';
                if (span.scrollHeight <= d.clientHeight) {
                    best = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
            span.style.fontSize = best + 'px';
        }
    }

    function actualizarEscala() {
        var wrapper = document.getElementById('wpm-plantilla-scale');
        var container = document.getElementById('wpm-plantilla-contenedor');
        if (!wrapper || !container) return;
        var maxWidth = container.clientWidth;
        var scale = Math.min(1, maxWidth / 600);
        wrapper.style.transform = 'scale(' + scale + ')';
        wrapper.style.height = (600 * scale) + 'px';
    }

    function actualizarSanitario() {
        var estadoKey = el.estado.value;
        var options = sanitarioMap[estadoKey];

        if (!options) {
            el.fieldSanitario.style.display = 'none';
            el.san1.checked = false;
            el.san2.checked = false;
            el.san3.checked = false;
            return;
        }

        el.fieldSanitario.style.display = 'block';
        var texts = [el.san1Text, el.san2Text, el.san3Text];
        var checks = [el.san1, el.san2, el.san3];
        var labels = [el.labelSan1, el.labelSan2, el.labelSan3];

        for (var i = 0; i < 3; i++) {
            if (i < options.length) {
                texts[i].textContent = options[i];
                checks[i].value = options[i];
                labels[i].style.display = '';
            } else {
                checks[i].checked = false;
                labels[i].style.display = 'none';
            }
        }
    }

    function actualizarTelefono() {
        var estadoKey = el.estado.value;
        var esFijo = estadosTelFijo.indexOf(estadoKey) !== -1;
        if (esFijo && !el.telefono.value) {
            el.telefono.value = telFijoBAC;
        }
        el.telefono.readOnly = false;
        el.telefono.style.background = '';
    }

    function actualizarUltimaVezVisibility() {
        if (el.estado.value === 'perdido') {
            el.fieldUltimaVez.style.display = 'block';
        } else {
            el.fieldUltimaVez.style.display = 'none';
            el.ultimaVez.value = '';
        }
    }

    function actualizarRazas() {
        var especieVal = el.especie.value;
        var select = el.raza;
        select.innerHTML = '<option value="">No especifica</option>';
        if (especieVal && razasPorEspecie[especieVal]) {
            var razas = razasPorEspecie[especieVal];
            for (var i = 0; i < razas.length; i++) {
                var opt = document.createElement('option');
                opt.value = razas[i];
                opt.textContent = razas[i];
                select.appendChild(opt);
            }
        }
        if (el.especie.value === 'otro') {
            el.fieldEspecieOtro.style.display = 'block';
        } else {
            el.fieldEspecieOtro.style.display = 'none';
            el.especieOtro.value = '';
        }
        // Reset raza-otro on species change
        el.fieldRazaOtro.style.display = 'none';
        el.razaOtro.value = '';
    }

    function actualizarProvincias() {
        var select = el.provincia;
        select.innerHTML = '<option value="">Selecciona provincia</option>';
        var provincias = Object.keys(provinciasMunicipios);
        for (var i = 0; i < provincias.length; i++) {
            var opt = document.createElement('option');
            opt.value = provincias[i];
            opt.textContent = provincias[i];
            select.appendChild(opt);
        }
    }

    function actualizarMunicipios() {
        var provinciaVal = el.provincia.value;
        var select = el.municipio;
        select.innerHTML = '<option value="">Selecciona municipio</option>';
        if (provinciaVal && provinciasMunicipios[provinciaVal]) {
            var municipios = provinciasMunicipios[provinciaVal];
            for (var i = 0; i < municipios.length; i++) {
                var opt = document.createElement('option');
                opt.value = municipios[i];
                opt.textContent = municipios[i];
                select.appendChild(opt);
            }
        }
    }

    function actualizarDatos() {
        el.plantillaNombre.textContent = '';
        el.datoEdad.textContent = el.edad.value || 'Edad';
        el.datoTamano.textContent = el.tamano.value || 'Tama\u00f1o';
        el.datoSexo.textContent = el.sexo.value || 'Sexo';
        var prov = el.provincia.value || '';
        var mun = el.municipio.value || '';
        var zonaText = prov && mun ? prov + ', ' + mun : prov || mun || 'Ubicaci\u00f3n';
        el.datoZona.textContent = zonaText;
        el.datoZona.style.fontSize = zonaText.length > 20 ? '11px' : '';

        var telVal = el.telefono.value;
        var tutorVal = el.tutor.value.trim();
        if (telVal) {
            var telTexto = telVal;
            if (tutorVal && telVal !== telFijoBAC) {
                telTexto += ' (' + tutorVal + ')';
            }
            el.datoTel.textContent = telTexto;
        } else {
            el.datoTel.textContent = 'Tel\u00e9fono';
        }

        var sanitarios = [];
        if (el.san1.checked) sanitarios.push(el.san1.value);
        if (el.san2.checked) sanitarios.push(el.san2.value);
        if (el.san3.checked) sanitarios.push(el.san3.value);

        if (sanitarios.length > 0) {
            el.datoSanitario.innerHTML = sanitarios.join(', ');
            el.datoSanitarioWrapper.style.display = '';
            el.datoSanitario.style.fontSize = sanitarios.length >= 3 ? '11px' : '';
        } else {
            el.datoSanitario.textContent = '';
            el.datoSanitarioWrapper.style.display = 'none';
        }

        // Show raza-otro if Otra selected
        if (el.raza.value === 'Otra') {
            el.fieldRazaOtro.style.display = 'block';
        } else {
            el.fieldRazaOtro.style.display = 'none';
            el.razaOtro.value = '';
        }
    }

    function actualizarFecha() {
        var val = el.fechaInput.value;
        var texto;
        if (val) {
            var partes = val.split('-');
            texto = partes[2] + '/' + partes[1] + '/' + partes[0];
        } else {
            var now = new Date();
            var dia = String(now.getDate()).padStart(2, '0');
            var mes = String(now.getMonth() + 1).padStart(2, '0');
            var anio = now.getFullYear();
            texto = dia + '/' + mes + '/' + anio;
        }
        el.datoFecha.textContent = texto;
    }

    function posicionarPill() {
        var pill = el.datoFecha;
        var datos = el.plantillaDatos;
        if (pill && datos) {
            pill.style.top = (datos.offsetTop - pill.offsetHeight / 2) + 'px';
        }
    }

    function actualizarFotosPrevisualizacion() {
        // Cleanup old document-level listeners
        if (el._cleanupFotos) {
            el._cleanupFotos.forEach(function(fn) { fn(); });
        }
        el._cleanupFotos = [];
        var cuadrosContainer = el.cuadrosFoto;
        if (!cuadrosContainer) return;
        var hiddenInput = el.fotosInput;
        var camaraInput = el.fotosCamara;

        // Save and detach hidden inputs before clearing
        if (hiddenInput.parentNode) {
            hiddenInput.parentNode.removeChild(hiddenInput);
        }
        if (camaraInput.parentNode) {
            camaraInput.parentNode.removeChild(camaraInput);
        }

        cuadrosContainer.innerHTML = '';

        for (var ci = 0; ci < 3; ci++) {
            var cuadro;

            if (ci < fotos.length) {
                cuadro = document.createElement('div');
                cuadro.className = 'wpm-cuadro-foto';
                cuadro.setAttribute('data-idx', ci);
                cuadro.classList.add('has-foto');
                var bg = document.createElement('div');
                bg.className = 'wpm-cuadro-bg';
                bg.style.backgroundImage = 'url("' + fotos[ci].url + '")';
                cuadro.appendChild(bg);
                var del = document.createElement('button');
                del.className = 'wpm-cuadro-del';
                del.textContent = '\u00d7';
                del.setAttribute('aria-label', 'Eliminar foto ' + (ci + 1));
                del.onclick = (function(idx) {
                    return function(e) { e.stopPropagation(); eliminarFoto(idx); };
                })(ci);
                cuadro.appendChild(del);
            } else {
                cuadro = document.createElement('label');
                cuadro.className = 'wpm-cuadro-foto';
                cuadro.setAttribute('data-idx', ci);
                cuadro.setAttribute('for', 'wpm-fotos');
                cuadro.setAttribute('tabindex', '0');
                cuadro.setAttribute('role', 'button');
                cuadro.setAttribute('aria-label', 'Agregar foto ' + (ci + 1));
                cuadro.addEventListener('click', function() {
                    el.fotosInput.value = '';
                });
                cuadro.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        el.fotosInput.click();
                    }
                });
                var icon = document.createElement('i');
                icon.className = 'fas fa-plus';
                cuadro.appendChild(icon);
            }

            cuadrosContainer.appendChild(cuadro);
        }

        // Re-append the hidden inputs
        cuadrosContainer.appendChild(hiddenInput);
        cuadrosContainer.appendChild(camaraInput);
        hiddenInput.disabled = fotos.length >= 3;

        el.plantillaFotos.innerHTML = '';

        if (fotos.length === 0) {
            el.plantillaFotos.innerHTML = '<div class="wpm-fotos-placeholder"><svg viewBox="0 0 512 512" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M149.1 64.8L138.7 96H64C28.7 96 0 124.7 0 160V416c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V160c0-35.3-28.7-64-64-64H373.3L362.9 64.8C356.4 45.2 338.1 32 317.4 32H194.6c-20.7 0-39 13.2-45.5 32.8zM256 192a96 96 0 1 1 0 192 96 96 0 1 1 0-192z"/></svg><span>Agrega 1-3 fotos</span></div>';
            return;
        }

        // Ensure flexWidth on each foto
        for (var fi = 0; fi < fotos.length; fi++) {
            if (!fotos[fi].flexWidth) fotos[fi].flexWidth = 1;
        }

        var grid = document.createElement('div');
        grid.style.cssText = 'display:grid;gap:0;width:100%;height:100%;';

        if (fotos.length === 1) {
            grid.style.gridTemplateColumns = '1fr';
            grid.style.gridTemplateRows = '1fr';
        } else {
            // All photos in one row, sized by flexWidth
            var totalFlex = 0;
            for (var k = 0; k < fotos.length; k++) totalFlex += fotos[k].flexWidth;
            var cols = [];
            for (var k = 0; k < fotos.length; k++) {
                cols.push((fotos[k].flexWidth / totalFlex * 100) + '%');
            }
            grid.style.gridTemplateColumns = cols.join(' ');
            grid.style.gridTemplateRows = '1fr';
        }

        for (var j = 0; j < fotos.length; j++) {
            var fotoData = fotos[j];
            var ctn = document.createElement('div');
            ctn.className = 'wpm-editor-foto';

            var bg = document.createElement('div');
            bg.className = 'wpm-foto-bg';
            bg.style.backgroundImage = 'url("' + fotoData.url + '")';
            bg.style.backgroundSize = (fotoData.scale * 100) + '%';
            bg.style.backgroundPosition = 'calc(50% + ' + fotoData.offsetX + 'px) calc(50% + ' + fotoData.offsetY + 'px)';

            var ctrls = document.createElement('div');
            ctrls.className = 'wpm-foto-controles';

            var zoomInBtn = document.createElement('button');
            zoomInBtn.innerHTML = '+';
            zoomInBtn.title = 'Acercar';
            zoomInBtn.setAttribute('aria-label', 'Acercar foto ' + (j + 1));
            zoomInBtn.onclick = function(fd, elBg) {
                return function() {
                    fd.scale = Math.min(3, fd.scale + 0.2);
                    elBg.style.backgroundSize = (fd.scale * 100) + '%';
                };
            }(fotoData, bg);

            var zoomOutBtn = document.createElement('button');
            zoomOutBtn.innerHTML = '\u2212';
            zoomOutBtn.title = 'Alejar';
            zoomOutBtn.setAttribute('aria-label', 'Alejar foto ' + (j + 1));
            zoomOutBtn.onclick = function(fd, elBg) {
                return function() {
                    fd.scale = Math.max(0.5, fd.scale - 0.2);
                    elBg.style.backgroundSize = (fd.scale * 100) + '%';
                };
            }(fotoData, bg);

            var delBtn = document.createElement('button');
            delBtn.innerHTML = '\u2715';
            delBtn.className = 'wpm-btn-eliminar';
            delBtn.title = 'Eliminar';
            delBtn.setAttribute('aria-label', 'Eliminar foto ' + (j + 1));
            delBtn.onclick = function(idx) {
                return function() { eliminarFoto(idx); };
            }(j);

            ctrls.appendChild(zoomInBtn);
            ctrls.appendChild(zoomOutBtn);
            ctrls.appendChild(delBtn);

            ctn.appendChild(bg);
            ctn.appendChild(ctrls);

            // Drag to pan (mouse + touch)
            (function(fd, elBg, elCtn, cleanups) {
                var dragging = false;
                var startX, startY, startOffX, startOffY;
                function iniciarArrastre(ex, ey) {
                    dragging = true;
                    startX = ex;
                    startY = ey;
                    startOffX = fd.offsetX;
                    startOffY = fd.offsetY;
                }
                function moverArrastre(ex, ey) {
                    if (!dragging) return;
                    fd.offsetX = startOffX + (ex - startX);
                    fd.offsetY = startOffY + (ey - startY);
                    elBg.style.backgroundPosition = 'calc(50% + ' + fd.offsetX + 'px) calc(50% + ' + fd.offsetY + 'px)';
                }
                function terminarArrastre() { dragging = false; }
                function onMouseDown(e) {
                    if (e.target !== elCtn && e.target !== elBg) return;
                    if (e.target.closest('.wpm-foto-controles')) return;
                    if (e.target.closest('.wpm-resize-handle')) return;
                    e.preventDefault();
                    iniciarArrastre(e.clientX, e.clientY);
                }
                function onTouchStart(e) {
                    if (e.target.closest('.wpm-foto-controles')) return;
                    if (e.target.closest('.wpm-resize-handle')) return;
                    e.preventDefault();
                    var t = e.touches[0];
                    iniciarArrastre(t.clientX, t.clientY);
                }
                function onMouseMove(e) { moverArrastre(e.clientX, e.clientY); }
                function onTouchMove(e) {
                    if (!dragging) return;
                    var t = e.touches[0];
                    moverArrastre(t.clientX, t.clientY);
                }
                elCtn.addEventListener('mousedown', onMouseDown);
                elCtn.addEventListener('touchstart', onTouchStart, { passive: false });
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('touchmove', onTouchMove, { passive: false });
                document.addEventListener('mouseup', terminarArrastre);
                document.addEventListener('touchend', terminarArrastre);
                cleanups.push(function() {
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('touchmove', onTouchMove);
                    document.removeEventListener('mouseup', terminarArrastre);
                    document.removeEventListener('touchend', terminarArrastre);
                });
            })(fotoData, bg, ctn, el._cleanupFotos);

            // Resize handle (except last photo)
            if (fotos.length > 1 && j < fotos.length - 1) {
                var handle = document.createElement('button');
                handle.className = 'wpm-resize-handle';
                handle.title = 'Ajustar ancho de foto';
                handle.style.cssText = 'position:absolute;top:0;right:0;width:14px;height:100%;cursor:col-resize;z-index:10;border:none;background:rgba(255,255,255,0.7);display:flex;align-items:center;justify-content:center;font-size:12px;color:#666;';
                handle.textContent = '\u21F4';
                ctn.appendChild(handle);

                (function(fd, nextFd, hdl, gridEl, fotosArr, cleanups) {
                    var resizing = false;
                    var startX, startFlex1, startFlex2;
                    function iniciarRedimension(e) {
                        resizing = true;
                        var cx = e.touches ? e.touches[0].clientX : e.clientX;
                        startX = cx;
                        startFlex1 = fd.flexWidth;
                        startFlex2 = nextFd.flexWidth;
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    function moverRedimension(e) {
                        if (!resizing) return;
                        var cx = e.touches ? e.touches[0].clientX : e.clientX;
                        var dx = (cx - startX) / gridEl.offsetWidth;
                        var minFlex = 0.3;
                        var total = startFlex1 + startFlex2;
                        var newFlex1 = Math.max(minFlex, Math.min(total - minFlex, startFlex1 + dx * total));
                        var newFlex2 = total - newFlex1;
                        fd.flexWidth = newFlex1;
                        nextFd.flexWidth = newFlex2;
                        var totalFlex = 0;
                        for (var n = 0; n < fotosArr.length; n++) totalFlex += fotosArr[n].flexWidth;
                        var cols = [];
                        for (var n = 0; n < fotosArr.length; n++) {
                            cols.push((fotosArr[n].flexWidth / totalFlex * 100) + '%');
                        }
                        gridEl.style.gridTemplateColumns = cols.join(' ');
                    }
                    function terminarRedimension() {
                        resizing = false;
                    }
                    hdl.addEventListener('mousedown', iniciarRedimension);
                    hdl.addEventListener('touchstart', iniciarRedimension, { passive: false });
                    document.addEventListener('mousemove', moverRedimension);
                    document.addEventListener('touchmove', moverRedimension, { passive: false });
                    document.addEventListener('mouseup', terminarRedimension);
                    document.addEventListener('touchend', terminarRedimension);
                    cleanups.push(function() {
                        document.removeEventListener('mousemove', moverRedimension);
                        document.removeEventListener('touchmove', moverRedimension);
                        document.removeEventListener('mouseup', terminarRedimension);
                        document.removeEventListener('touchend', terminarRedimension);
                    });
                })(fotoData, fotos[j + 1], handle, grid, fotos, el._cleanupFotos);
            }

            grid.appendChild(ctn);
        }

        el.plantillaFotos.appendChild(grid);
    }

    function eliminarFoto(idx) {
        if (fotos[idx] && fotos[idx].url) {
            URL.revokeObjectURL(fotos[idx].url);
        }
        fotos.splice(idx, 1);
        actualizarFotosPrevisualizacion();
        actualizarTexto();
        guardarDraft();
    }

    /* ============================================
       Formulario — Datos, texto, validación
       ============================================ */

    function obtenerDatosForm() {
        var opt = el.estado.options[el.estado.selectedIndex];
        var sanitario = [];
        if (el.san1.checked) sanitario.push(el.san1.value);
        if (el.san2.checked) sanitario.push(el.san2.value);
        if (el.san3.checked) sanitario.push(el.san3.value);
        var especieVal = el.especie.value === 'otro' ? (el.especieOtro.value.trim() || 'otro') : el.especie.value;
        var razaVal = el.raza.value === 'Otra' ? (el.razaOtro.value.trim() || 'Otra') : el.raza.value;
        var prov = el.provincia.value;
        var mun = el.municipio.value;
        return {
            estadoKey: el.estado.value,
            estadoLabel: opt.textContent.trim().toLowerCase(),
            color: opt.getAttribute('data-color'),
            textoColor: opt.getAttribute('data-texto'),
            icono: opt.getAttribute('data-icono'),
            header: opt.getAttribute('data-header'),
            nombre: el.nombre.value.trim(),
            edad: el.edad.value.trim(),
            raza: razaVal,
            tamano: el.tamano.value,
            sexo: el.sexo.value,
            especie: especieVal,
            sanitario: sanitario,
            senias: el.senias.value.trim(),
            ultimaVez: el.ultimaVez.value.trim(),
            provincia: prov,
            municipio: mun,
            zona: prov && mun ? prov + ', ' + mun : prov || mun || '',
            direccion: el.direccion.value.trim(),
            telefono: el.telefono.value.trim(),
            tutor: el.tutor.value.trim(),
        };
    }

    /* ============================================
       Auto-guardado — Borrador (draft recovery)
       ============================================ */

    var DRAFT_KEY = 'wpm_draft_form';
    var restaurando = false;

    function obtenerDraft() {
        try {
            return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || null;
        } catch (e) { return null; }
    }

    function borrarDraft() {
        try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {}
    }

    function draftTieneDatos(d) {
        if (!d) return false;
        return !!(d.nombre || d.edad || d.sexo || d.especie || d.especieOtro || d.tamano || d.raza || d.razaOtro ||
                  d.senias || d.ultimaVez || d.provincia || d.municipio || d.direccion || d.telefono || d.tutor ||
                  d.fecha || d.san1 || d.san2 || d.san3);
    }

    function guardarDraft() {
        if (restaurando) return;
        var d = {
            estado: el.estado.value,
            fecha: el.fechaInput.value,
            nombre: el.nombre.value,
            edad: el.edad.value,
            sexo: el.sexo.value,
            especie: el.especie.value,
            especieOtro: el.especieOtro.value,
            raza: el.raza.value,
            razaOtro: el.razaOtro.value,
            tamano: el.tamano.value,
            san1: el.san1.checked,
            san2: el.san2.checked,
            san3: el.san3.checked,
            senias: el.senias.value,
            ultimaVez: el.ultimaVez.value,
            provincia: el.provincia.value,
            municipio: el.municipio.value,
            direccion: el.direccion.value,
            telefono: el.telefono.value,
            tutor: el.tutor.value,
            conFotos: fotos.length > 0,
        };
        if (!draftTieneDatos(d) && fotos.length === 0) return;
        try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) {}
    }

    function aplicarDraft(d) {
        if (!d) return;
        restaurando = true;

        if (d.estado && el.estado.querySelector('option[value="' + d.estado + '"]')) {
            el.estado.value = d.estado;
        }
        actualizarSanitario();
        actualizarUltimaVezVisibility();
        actualizarRazas();
        actualizarProvincias();
        actualizarMunicipios();

        el.fechaInput.value = d.fecha || '';
        el.nombre.value = d.nombre || '';
        el.edad.value = d.edad || '';
        el.sexo.value = d.sexo || '';
        if (d.especie && el.especie.querySelector('option[value="' + d.especie + '"]')) {
            el.especie.value = d.especie;
        }
        el.especieOtro.value = d.especieOtro || '';
        if (el.especie.value === 'otro') el.fieldEspecieOtro.style.display = 'block';
        if (d.raza && el.raza.querySelector('option[value="' + d.raza + '"]')) {
            el.raza.value = d.raza;
        }
        el.razaOtro.value = d.razaOtro || '';
        if (el.raza.value === 'Otra') el.fieldRazaOtro.style.display = 'block';
        el.tamano.value = d.tamano || '';
        el.san1.checked = !!d.san1;
        el.san2.checked = !!d.san2;
        el.san3.checked = !!d.san3;
        el.senias.value = d.senias || '';
        el.ultimaVez.value = d.ultimaVez || '';
        if (d.provincia && el.provincia.querySelector('option[value="' + d.provincia + '"]')) {
            el.provincia.value = d.provincia;
        }
        actualizarMunicipios();
        if (d.municipio && el.municipio.querySelector('option[value="' + d.municipio + '"]')) {
            el.municipio.value = d.municipio;
        }
        el.direccion.value = d.direccion || '';
        el.telefono.value = d.telefono || '';
        el.tutor.value = d.tutor || '';

        restaurando = false;
        actualizarTodo();
    }

    function generarTexto() {
        var d = obtenerDatosForm();
        var t = '';
        var n = d.nombre || '[nombre]';
        var z = d.zona || '[zona]';
        var tel = d.telefono || '[tel\u00e9fono]';
        var tutor = d.tutor || '[persona de contacto]';
        var edad = d.edad;
        var raza = d.raza;
        var tamano = d.tamano;
        var senias = d.senias;
        var ultimaVez = d.ultimaVez;
        var descSexo = d.sexo ? d.sexo.toLowerCase() : '';
        var especie = d.especie;
        var dir = d.direccion;
        var tagName = n.replace(/[\s,]+/g, '');
        var tagZone = z ? z.replace(/[\s,]+/g, '') : '';

        var especieTexto = ESPECIE_TEXTO;
        var espData = especie && especieTexto[especie] ? especieTexto[especie] : null;

        function especieWord() {
            if (!espData) return '';
            if (descSexo === 'macho') return espData.m;
            if (descSexo === 'hembra') return espData.f;
            return espData.n;
        }

        function descBase() {
            var parts = [];
            var ew = especieWord();
            if (ew) parts.push('es ' + ew);
            if (edad) parts.push('tiene ' + edad);
            if (raza) parts.push('es ' + raza);
            if (tamano) parts.push('tama\u00f1o ' + tamano.toLowerCase());
            return parts.length ? ' (' + parts.join(', ') + ')' : '';
        }

        function tagFin(extra) {
            var tags = ['#BAC', extra];
            if (tagName && n !== '[nombre]') tags.push('#' + tagName);
            if (tagZone && z) tags.push('#' + tagZone);
            return tags.join(' ');
        }

        switch (d.estadoKey) {
            case 'perdido':
                t = '\ud83d\udd34 \u00a1AY\u00daDANOS A ENCONTRARLO! \ud83d\udd34\n\n';
                t += n + ' se encuentra perdido' + descBase() + ' y su familia est\u00e1 desesperada busc\u00e1ndolo. ' +
                    tutor + ' no para de recorrer la zona llam\u00e1ndolo, cada minuto sin noticias se hace eterno. Necesitamos de la solidaridad de todos para que ' + n + ' vuelva sano y salvo a casa.\n\n';
                if (senias) t += '\ud83d\udd0d Se\u00f1as particulares: ' + senias + '\n\n';
                t += '\ud83d\udccd Se vio por \u00faltima vez en ' + z;
                if (ultimaVez) t += ', aproximadamente ' + ultimaVez;
                t += '. Si lo ves, no lo corras ni lo asustes, av\u00edsame de inmediato.\n\n';
                t += '\ud83d\udcde Contacto: ' + tutor + ' al ' + tel + '. Cualquier informaci\u00f3n, por peque\u00f1a que sea, puede ser la clave para reencontrarnos.\n\n';
                t += 'Comparte este mensaje en tus redes y grupos. Entre m\u00e1s personas lo vean, m\u00e1s esperanza tenemos. \u00a1Gracias de coraz\u00f3n por tu ayuda! \ud83d\ude4f\n\n';
                t += tagFin('#MascotasPerdidas');
                break;

            case 'adoptame':
                t = '\ud83d\udc3e \u00a1ADOPCI\u00d3N RESPONSABLE! \ud83d\udc3e\n\n';
                t += n + ' busca un hogar lleno de amor y cuidados' + descBase() + '. Es un animalito noble, sociable y con mucho cari\u00f1o para dar. ' +
                    tutor + ' lo ha cuidado con dedicaci\u00f3n y quiere asegurarse de que encuentre la familia que merece. Se entrega con compromiso de seguimiento y todas las atenciones veterinarias.\n\n';
                if (d.sanitario && d.sanitario.length > 0) {
                    t += '\u2705 Estado sanitario: ' + d.sanitario.join(', ') + '\n\n';
                }
                t += '\ud83d\udccd Se encuentra en ' + z + ', al cuidado de ' + tutor + '. Si quieres darle una segunda oportunidad y convertirte en su familia para siempre, contacta con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Adoptar es salvar una vida, es abrir tu coraz\u00f3n y tu hogar a quien solo sabe dar amor incondicional. No compres, adopta. \u00a1Comparte para que encuentre su hogar definitivo! \ud83c\udfe1\ud83d\udc95\n\n';
                t += tagFin('#AdopcionResponsable');
                break;

            case 'adoptado':
                t = '\ud83d\udc96 \u00a1FELIZMENTE ADOPTADO! \ud83d\udc96\n\n';
                t += '\u00a1Buenas noticias! ' + n + descBase() + ' ya encontr\u00f3 una familia responsable que le brindar\u00e1 todo el amor y los cuidados que merece. ' + tutor + ' y todo el equipo estamos emocionados con este final feliz.\n\n';
                t += '\ud83c\udf89 Gracias inmensas a cada persona que comparti\u00f3 su publicaci\u00f3n, pregunt\u00f3 por \u00e9l y ayud\u00f3 a que este sue\u00f1o se hiciera realidad. Sin la solidaridad de esta comunidad nada de esto ser\u00eda posible.\n\n';
                t += 'Recuerda: adoptar es un acto de amor y compromiso para toda la vida. ' + n + ' comienza una nueva etapa llena de caricias y felicidad. \u00a1Seguimos trabajando para que m\u00e1s animales encuentren su hogar definitivo! \ud83d\udc95\n\n';
                t += tagFin('#FinalFeliz');
                break;

            case 'hogar_temporal':
                t = '\ud83c\udfe0 BUSCA HOGAR TEMPORAL \ud83c\udfe0\n\n';
                t += n + ' necesita un hogar temporal urgente' + descBase() + '. Es un animal tranquilo y agradecido que solo necesita un lugar transitorio donde quedarse mientras ' + tutor + ' le busca su familia definitiva. No pide mucho, solo cari\u00f1o y un espacio seguro.\n\n';
                t += '\ud83c\udfe1 \u00bfPuedes abrirle las puertas de tu hogar por unos d\u00edas o semanas? ' + tutor + ' se hace cargo de todos los gastos de alimentaci\u00f3n y veterinario. Solo necesitamos que le brindes amor, techo y compa\u00f1\u00eda.\n\n';
                t += '\ud83d\udccd Est\u00e1 en ' + z + ', al cuidado temporal de ' + tutor + '. Si puedes ayudar o conoces a alguien que pueda, contacta con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Prestar tu hogar temporalmente es salvar una vida. Mientras est\u00e1 contigo, le estamos buscando su familia para siempre. \u00a1Comparte por favor! \ud83d\ude4f\n\n';
                t += tagFin('#HogarTemporal');
                break;

            case 'rescatado':
                t = '\ud83e\udd1d \u00a1RESCATADO! \ud83e\udd1d\n\n';
                t += n + ' fue rescatado' + descBase() + ' cuando se encontraba en situaci\u00f3n de vulnerabilidad. Gracias a la intervenci\u00f3n r\u00e1pida de ' + tutor + ' y nuestros colaboradores, pudimos ponerlo a salvo y sacarlo del peligro.\n\n';
                t += '\ud83d\udccd Fue encontrado en ' + z + ' y actualmente recibe atenci\u00f3n veterinaria, alimentaci\u00f3n adecuada y mucho cari\u00f1o para recuperarse tanto f\u00edsica como emocionalmente.\n\n';
                if (senias) t += '\ud83d\udd0d ' + senias + '\n\n';
                t += '\ud83d\udcde ' + tutor + ' lo est\u00e1 cuidando temporalmente. Si quieres colaborar con su recuperaci\u00f3n o est\u00e1s interesado en darle un hogar definitivo, contacta con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Gracias a todos los que hacen posible estos rescates. Cada vida cuenta, cada gesto suma. \u00a1Comparte para que esta historia tenga un final feliz! \ud83d\udc95\n\n';
                t += tagFin('#Rescatado');
                break;

            case 'abandonado':
                t = '\ud83d\udce6 FUE ABANDONADO \ud83d\udce6\n\n';
                t += n + ' fue abandonado' + descBase() + '. Fue encontrado solo, sin identificaci\u00f3n, asustado y en total estado de indefensi\u00f3n. ' + tutor + ' lo recogi\u00f3 para darle una oportunidad, porque ning\u00fan animal merece ser abandonado a su suerte.\n\n';
                t += '\ud83d\udccd Fue hallado en ' + z + '. Ya est\u00e1 a resguardo gracias a ' + tutor + ', pero necesita una familia que le devuelva la confianza y le brinde la vida digna que merece.\n\n';
                t += '\u26a0\ufe0f Abandonar un animal es maltrato. Si no puedes cuidarlo, busca ayuda. Entre todos podemos construir una sociedad m\u00e1s justa y responsable con los animales.\n\n';
                t += '\ud83d\udcde Si quieres darle un hogar o colaborar, contacta con ' + tutor + ' al ' + tel + '. Comparte para que ' + n + ' encuentre pronto una familia llena de amor y respeto.\n\n';
                t += tagFin('#NoAlAbandono');
                break;

            case 'accidentado':
            case 'atropello':
            case 'herido':
            case 'mutilacion':
            case 'maltrato_animal':
            case 'nodriza':
            case 'rec_economica':
                t = '\ud83d\udea8 ' + d.header + ' \ud83d\udea8\n\n';
                var estadoText = d.header.replace(/[!]/g, '').trim().toLowerCase();
                t += n + descBase() + ' ' + (d.estadoKey === 'atropello' ? 'fue ' : 'est\u00e1 ') + estadoText + '. ' + tutor + ' est\u00e1 haciendo todo lo posible por atenderlo, pero la situaci\u00f3n es cr\u00edtica y cada minuto cuenta desesperadamente.\n\n';
                t += '\ud83d\udccd Se encuentra en ' + z + ', al cuidado de ' + tutor + '. Necesitamos ayuda urgente para cubrir gastos veterinarios y medicamentos. Si puedes colaborar, contacta YA con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Por favor, comparte este mensaje lo antes posible. Necesitamos llegar a cuantas m\u00e1s personas mejor para que ' + n + ' reciba la atenci\u00f3n que necesita para salvarse. \u00a1Gracias por tu solidaridad! \ud83d\ude4f\n\n';
                t += tagFin('#Urgente');
                break;




            case 'medicamento':
                t = '\ud83d\udc8a NECESITA MEDICAMENTO \ud83d\udc8a\n\n';
                t += n + descBase() + ' necesita medicaci\u00f3n urgente para continuar su tratamiento';
                if (senias) t += ': ' + senias;
                t += '. Sin este medicamento, su salud corre grave riesgo y ' + tutor + ' est\u00e1 angustiado porque los gastos superan lo que puede cubrir.\n\n';
                t += '\ud83d\udccd Se encuentra en ' + z + ', al cuidado de ' + tutor + '.\n';
                if (dir) t += '\ud83d\udce2 Direcci\u00f3n para donaciones o reparto: ' + dir + '\n';
                t += '\ud83d\udcde Si puedes donar el medicamento o colaborar econ\u00f3micamente para adquirirlo, contacta con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Tu ayuda puede marcar la diferencia entre la vida y la muerte. No dejes de compartir, quiz\u00e1s alguien cerca tiene lo que necesita. \u00a1Gracias de coraz\u00f3n! \ud83d\ude4f\n\n';
                t += tagFin('#AyudaMedicamento');
                break;

            case 'evolucion':
                t = '\ud83d\udcc8 EVOLUCI\u00d3N \ud83d\udcc8\n\n';
                t += '\u00a1Actualizaci\u00f3n sobre ' + n + '! ' + descBase();
                t += '\n\n';
                if (senias) t += senias + '\n\n';
                t += n + ' contin\u00faa evolucionando favorablemente gracias a la atenci\u00f3n veterinaria y al cari\u00f1o incansable de ' + tutor + '. Poco a poco va recuperando fuerzas y mostrando su verdadera personalidad, llena de dulzura y gratitud.\n\n';
                t += '\ud83d\udccd Permanece en ' + z + ', bajo el cuidado de ' + tutor + ' y supervisi\u00f3n profesional.\n\n';
                t += 'Agradecemos profundamente a cada persona que aport\u00f3 su granito de arena, ya sea compartiendo, donando o ayudando. Sin ustedes esta evoluci\u00f3n no habr\u00eda sido posible. \u00a1Gracias de coraz\u00f3n! \ud83d\udc95\n\n';
                t += tagFin('#Evolucion');
                break;

            case 'transporte':
                t = '\ud83d\ude9a BUSCA TRANSPORTE \ud83d\ude9a\n\n';
                t += n + descBase() + ' necesita traslado urgente';
                if (senias) t += '. ' + senias;
                t += '. ' + tutor + ' est\u00e1 buscando desesperadamente a alguien que pueda ayudarnos con el transporte para que ' + n + ' llegue a un lugar seguro donde recibir atenci\u00f3n.\n\n';
                t += '\ud83d\udccd Origen: ' + z + ', contacto: ' + tutor + '.\n';
                if (dir) t += '\ud83d\udce2 Direcci\u00f3n de recogida o entrega: ' + dir + '\n';
                t += '\ud83d\udcde Si puedes ayudar con el transporte o conoces a alguien que viaje en esa direcci\u00f3n, contacta con ' + tutor + ' al ' + tel + '\n\n';
                t += 'Un traslado puede salvarle la vida. Si viajas en esa ruta y puedes ayudar, tu apoyo ser\u00e1 invaluable para ' + n + '. \u00a1Comparte para encontrar a esa persona solidaria! \ud83d\ude4f\n\n';
                t += tagFin('#BuscaTransporte');
                break;

            case 'actualizacion':
                t = '\ud83d\udd04 ACTUALIZACI\u00d3N \ud83d\udd04\n\n';
                t += '\u00a1Actualizaci\u00f3n importante sobre ' + n + '! ' + descBase();
                t += '\n\n';
                if (senias) t += senias + '\n\n';
                t += 'Seguimos trabajando para brindarle la mejor atenci\u00f3n. ' + tutor + ' est\u00e1 al frente de sus cuidados, velando por su bienestar y recuperaci\u00f3n. Agradecemos a todos los que se solidarizaron e hicieron posible que hoy est\u00e9 mejor.\n\n';
                t += '\ud83d\udccd Ubicaci\u00f3n: ' + z + '. Contacto: ' + tutor + ' al ' + tel + '\n\n';
                t += 'Seguiremos informando sobre su evoluci\u00f3n. Gracias por formar parte de esta red de ayuda y amor animal. \u00a1Juntos somos imparables! \ud83d\ude4f\n\n';
                t += tagFin('#Actualizacion');
                break;

            case 'fallecido':
                t = '\ud83d\udd4a\ufe0f VOLASTE AL CIELO \ud83d\udd4a\ufe0f\n\n';
                t += 'Con profundo dolor despedimos a ' + n + descBase() + ', que parti\u00f3 f\u00edsicamente pero vivir\u00e1 por siempre en los corazones de ' + tutor + ' y todos los que tuvimos la suerte de conocerlo. Su partida deja un vac\u00edo inmenso.\n\n';
                if (senias) t += senias + '\n\n';
                t += '\ud83d\udccd ' + z + '. ' + tutor + ' agradece de coraz\u00f3n todas las muestras de cari\u00f1o y apoyo recibidas en este momento tan dif\u00edcil.\n\n';
                t += 'Acompa\u00f1amos a ' + tutor + ' en este duro adi\u00f3s. Que el arco\u00edris te reciba con la misma alegr\u00eda que nos regalaste en vida. Corre libre, amiguito, y gracias por tanto amor. \ud83c\udf08\n\n';
                t += tagFin('#VolasteAlCielo');
                break;

            default:
                t = d.header + '\n\n';
                t += n + ' - ' + z + ' - ' + tel + '\n\n#BAC';
        }

        return t;
    }

    function actualizarTexto() {
        el.textoGenerado.value = generarTexto();
    }

    function limpiarTodo() {
        el.estado.selectedIndex = 0;
        el.nombre.value = '';
        el.edad.value = '';
        el.raza.value = '';
        el.tamano.value = '';
        el.sexo.value = '';
        el.especie.value = '';
        el.especieOtro.value = '';
        el.fieldEspecieOtro.style.display = 'none';
        el.razaOtro.value = '';
        el.fieldRazaOtro.style.display = 'none';
        el.san1.checked = false;
        el.san2.checked = false;
        el.san3.checked = false;
        el.senias.value = '';
        el.ultimaVez.value = '';
        el.provincia.selectedIndex = 0;
        el.municipio.selectedIndex = 0;
        actualizarMunicipios();
        el.direccion.value = '';
        el.telefono.value = '';
        el.telefono.readOnly = false;
        el.telefono.style.background = '';
        el.tutor.value = '';
        el.fechaInput.value = '';
        el.fotosInput.value = '';
        el.fotosCamara.value = '';
        fotos = [];
        actualizarRazas();
        actualizarTodo();
    }

    /* ============================================
       Eventos — Inputs del formulario
       ============================================ */

    el.fotosInput.addEventListener('change', function() {
        var disponibles = 3 - fotos.length;
        if (disponibles <= 0) return;
        var files = Array.from(this.files).slice(0, disponibles);
        files.forEach(function(file) {
            if (!fotos.some(function(f) { return f.file.name === file.name && f.file.size === file.size; })) {
                fotos.push({ file: file, url: URL.createObjectURL(file), offsetX: 0, offsetY: 0, scale: 1 });
            }
        });
        this.value = '';
        actualizarFotosPrevisualizacion();
        actualizarTexto();
        guardarDraft();
        limpiarErrorCampo(el.cuadrosFoto ? el.cuadrosFoto.closest('.wpm-field') : null);
    });

    el.fotosCamara.addEventListener('change', function() {
        var disponibles = 3 - fotos.length;
        if (disponibles <= 0) return;
        var files = Array.from(this.files).slice(0, disponibles);
        files.forEach(function(file) {
            if (!fotos.some(function(f) { return f.file.name === file.name && f.file.size === file.size; })) {
                fotos.push({ file: file, url: URL.createObjectURL(file), offsetX: 0, offsetY: 0, scale: 1 });
            }
        });
        this.value = '';
        actualizarFotosPrevisualizacion();
        actualizarTexto();
        guardarDraft();
        limpiarErrorCampo(el.cuadrosFoto ? el.cuadrosFoto.closest('.wpm-field') : null);
    });

    var inputsParaActualizar = [
        el.estado, el.nombre, el.fechaInput, el.edad, el.raza, el.tamano, el.sexo, el.especie,
        el.especieOtro, el.razaOtro,
        el.san1, el.san2, el.san3,
        el.senias, el.ultimaVez, el.provincia, el.municipio, el.direccion, el.telefono, el.tutor
    ];

    for (var i = 0; i < inputsParaActualizar.length; i++) {
        if (inputsParaActualizar[i]) {
            inputsParaActualizar[i].addEventListener('change', actualizarTodo);
            inputsParaActualizar[i].addEventListener('input', actualizarTodo);
        }
    }

    el.especie.addEventListener('change', function() {
        actualizarRazas();
        actualizarTodo();
    });

    el.raza.addEventListener('change', function() {
        updateRazaOtroVisibility();
        actualizarTodo();
    });

    el.provincia.addEventListener('change', function() {
        actualizarMunicipios();
        actualizarTodo();
    });

    function mostrarEnBoton(btn, mensaje, tipo, timems, cbRestaurar) {
        var icon = tipo === 'success' ? 'fa-check' : 'fa-exclamation-circle';
        btn.innerHTML = '<i class="fas ' + icon + '"></i> ' + mensaje;
        btn.disabled = true;
        clearTimeout(btn._msgTimeout);
        btn._msgTimeout = setTimeout(cbRestaurar || function() {
            btn.disabled = false;
        }, timems || 2000);
    }



    function ocultarControlesDescarga() {
        el.cartel.classList.add('wpm-capturando');
    }

    function restaurarControlesDescarga() {
        el.cartel.classList.remove('wpm-capturando');
    }

    function descargarComoCanvas() {
        return new Promise(function(resolve, reject) {
            try {
                var node = el.cartel;

                var ns = 'wpm-dl-' + Date.now();
                var styleFix = document.createElement('style');
                styleFix.id = 'wpm-fix-descarga';
                styleFix.textContent =
                    '.' + ns + ' #wpm-plantilla-header{padding:14px 22px!important;min-height:60px!important}' +
                    '.' + ns + ' #wpm-plantilla-titulo,.' + ns + ' #wpm-plantilla-nombre{font-size:18px!important}' +
                    '.' + ns + ' .wpm-dato{font-size:14px!important;padding:8px 12px!important}' +
                    '.' + ns + ' .wpm-dato svg{font-size:16px!important;width:20px!important}' +
                    '.' + ns + ' .wpm-plantilla-datos{padding:16px 16px 12px!important;font-size:13px!important}' +
                    '.' + ns + ' .wpm-plantilla-header-left svg{font-size:30px!important}' +
                    '.' + ns + ' .wpm-datos-grid{gap:8px!important}' +
                    '.' + ns + ' .wpm-plantilla-datos-footer{font-size:12px!important;padding-top:8px!important}' +
                    '.' + ns + ' .wpm-dato-fecha{font-size:13px!important;height:28px!important;padding:0 20px!important}' +
                    '.' + ns + ' .wpm-dato-sanitario{font-size:13px!important;padding:8px 12px!important}' +
                    '.' + ns + ' .wpm-dato-sanitario{flex-wrap:nowrap!important}';
                document.body.appendChild(styleFix);
                
                var clone = node.cloneNode(true);
                clone.style.width = '600px';
                clone.style.height = '600px';
                clone.style.borderRadius = '0';
                clone.style.overflow = 'visible';
                var wrapper = document.createElement('div');
                wrapper.className = 'wpm-generator-wrapper ' + ns;
                wrapper.style.position = 'absolute';
                wrapper.style.left = '-9999px';
                wrapper.style.top = '0px';
                wrapper.style.width = '1200px';
                wrapper.style.overflow = 'visible';
                wrapper.appendChild(clone);
                document.body.appendChild(wrapper);

                setTimeout(function() {
                    var pillClone = clone.querySelector('#wpm-dato-fecha');
                    var datosClone = clone.querySelector('#wpm-plantilla-datos');
                    if (pillClone && datosClone) {
                        pillClone.style.top = (datosClone.offsetTop - pillClone.offsetHeight / 2) + 'px';
                    }
                    html2canvas(clone, {
                        width: 600,
                        height: 600,
                        scale: 2048 / 600,
                        useCORS: true,
                        allowTaint: true,
                        logging: false,
                        backgroundColor: null,
                    }).then(function(canvas) {
                        wrapper.remove();
                        styleFix.remove();
                        resolve(canvas.toDataURL('image/png'));
                    }).catch(function(err) {
                        wrapper.remove();
                        styleFix.remove();
                        reject(err);
                    });
                }, 100);
            } catch (e) {
                reject(e);
            }
        });
    }

    /* ============================================
       Descarga y Compartir
       ============================================ */

    var ERROR_MESSAGES = {
        nombre: 'El nombre del animal es obligatorio',
        edad: 'La edad aproximada es obligatoria',
        telefono: 'Ingresa un número de teléfono válido (ej: +53 5 1234567)',
        tamano: 'Selecciona un tamaño',
        sexo: 'Selecciona el sexo',
        provincia: 'Selecciona una provincia',
        municipio: 'Selecciona un municipio',
    };

    function validarTelefono(v) {
        return /^\+?\d[\d\s\-()]{5,}$/.test(v);
    }

    function anunciarLive(texto) {
        if (el.liveRegion) el.liveRegion.textContent = texto;
    }

    function limpiarErrorCampo(field) {
        if (!field) return;
        var input = field.querySelector('input, select, textarea');
        if (input) input.removeAttribute('aria-describedby');
        field.classList.remove('wpm-field-error');
        var msg = field.querySelector('.wpm-err-msg');
        if (msg) msg.remove();
    }

    function limpiarErrores() {
        var fields = document.querySelectorAll('.wpm-field-error');
        for (var i = 0; i < fields.length; i++) {
            fields[i].classList.remove('wpm-field-error');
            var input = fields[i].querySelector('input, select, textarea');
            if (input) input.removeAttribute('aria-describedby');
        }
        var msgs = document.querySelectorAll('.wpm-err-msg');
        for (var j = 0; j < msgs.length; j++) {
            msgs[j].remove();
        }
        anunciarLive('');
    }

    var errorMsgCounter = 0;

    function agregarMensajeError(parent, texto, inputEl) {
        if (!parent) return;
        parent.classList.add('wpm-field-error');
        var p = document.createElement('p');
        errorMsgCounter++;
        p.className = 'wpm-err-msg';
        p.id = 'wpm-err-' + errorMsgCounter;
        p.textContent = texto;
        parent.appendChild(p);
        if (inputEl) inputEl.setAttribute('aria-describedby', p.id);
        anunciarLive(texto);
    }

    function resaltarErrores() {
        limpiarErrores();
        var required = [
            { key: 'nombre', el: el.nombre, parent: el.nombre ? el.nombre.closest('.wpm-field') || el.nombre.parentElement : null },
            { key: 'edad', el: el.edad, parent: el.edad ? el.edad.closest('.wpm-field') || el.edad.parentElement : null },
            { key: 'telefono', el: el.telefono, parent: el.telefono ? el.telefono.closest('.wpm-field') || el.telefono.parentElement : null },
            { key: 'tamano', el: el.tamano, parent: el.tamano ? el.tamano.closest('.wpm-field') || el.tamano.parentElement : null },
            { key: 'sexo', el: el.sexo, parent: el.sexo ? el.sexo.closest('.wpm-field') || el.sexo.parentElement : null },
            { key: 'provincia', el: el.provincia, parent: el.provincia ? el.provincia.closest('.wpm-field') || el.provincia.parentElement : null },
            { key: 'municipio', el: el.municipio, parent: el.municipio ? el.municipio.closest('.wpm-field') || el.municipio.parentElement : null },
        ];
        for (var i = 0; i < required.length; i++) {
            var r = required[i];
            var val = r.el ? (r.el.value || '').trim() : '';
            var invalido = !val || (r.key === 'telefono' && !validarTelefono(val));
            if (invalido) {
                agregarMensajeError(r.parent, ERROR_MESSAGES[r.key], r.el);
            }
        }
        var fotosField = el.cuadrosFoto ? el.cuadrosFoto.closest('.wpm-field') : null;
        if (fotos.length === 0 && fotosField) {
            agregarMensajeError(fotosField, 'Agrega al menos 1 foto');
        }
    }

    function limpiarCamposRequeridos() {
        var checks = [
            el.nombre, el.edad, el.telefono, el.tamano, el.sexo, el.provincia, el.municipio
        ];
        for (var i = 0; i < checks.length; i++) {
            if (checks[i] && !(checks[i].value || '').trim()) {
                return false;
            }
        }
        if (fotos.length === 0) return false;
        return true;
    }

    function procesarImagen(btn, opciones) {
        var origHtml = btn.innerHTML;

        limpiarErrores();

        var camposFaltantes = [];
        if (!el.nombre.value.trim()) camposFaltantes.push('Nombre');
        if (!el.edad.value.trim()) camposFaltantes.push('Edad');
        if (!el.telefono.value.trim() || !validarTelefono(el.telefono.value.trim())) camposFaltantes.push('Tel\u00e9fono');
        if (!el.tamano.value) camposFaltantes.push('Tama\u00f1o');
        if (!el.sexo.value) camposFaltantes.push('Sexo');
        if (!el.provincia.value) camposFaltantes.push('Provincia');
        if (!el.municipio.value) camposFaltantes.push('Municipio');
        if (fotos.length === 0) camposFaltantes.push('Foto');

        if (camposFaltantes.length > 0) {
            resaltarErrores();
            var mensajeBoton = camposFaltantes.length === 1 && camposFaltantes[0] === 'Foto'
                ? 'Agrega al menos 1 foto'
                : 'Faltan campos obligatorios';
            mostrarEnBoton(btn, mensajeBoton, 'error', 3000, function() {
                btn.innerHTML = origHtml;
                btn.disabled = false;
            });
            return;
        }

        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + opciones.loadingText;
        btn.disabled = true;

        var d = obtenerDatosForm();
        var nombreArchivo = d.nombre ? 'reporte-' + d.estadoKey + '-' + d.nombre.replace(/\s+/g, '_') + '.png' : 'reporte-' + d.estadoKey + '.png';

        var plantillaNode = el.cartel;

        function restaurarBtn() {
            btn.innerHTML = origHtml;
            btn.disabled = false;
        }

        function limpiarTodoDescarga() {
            restaurarControlesDescarga();
        }

        ocultarControlesDescarga();

        var pendientes = 0;

        function contarPendiente() { pendientes++; }
        function restarPendiente() { pendientes--; }

        var imgs = plantillaNode.querySelectorAll('img');
        for (var i = 0; i < imgs.length; i++) {
            if (!imgs[i].complete || imgs[i].naturalWidth === 0) {
                contarPendiente();
                imgs[i].onload = restarPendiente;
                imgs[i].onerror = restarPendiente;
            }
        }

        var bgImgs = plantillaNode.querySelectorAll('.wpm-foto-bg');
        for (var i = 0; i < bgImgs.length; i++) {
            var bgUrl = window.getComputedStyle(bgImgs[i]).backgroundImage;
            var match = bgUrl.match(/url\(["']?([^"']+)["']?\)/);
            if (match) {
                contarPendiente();
                var img = new Image();
                img.onload = restarPendiente;
                img.onerror = restarPendiente;
                img.src = match[1];
            }
        }

        function procederDescarga() {
            if (pendientes > 0) {
                setTimeout(procederDescarga, 100);
                return;
            }
            descargarComoCanvas()
                .then(function(dataUrl) {
                    opciones.callback(dataUrl, nombreArchivo, restaurarBtn);
                })
                .catch(function(err) {
                    console.error('Error:', err);
                    mostrarEnBoton(btn, '\u2717 Error al generar la imagen', 'error', 3000, restaurarBtn);
                })
                .finally(function() {
                    limpiarTodoDescarga();
                });
        }

        setTimeout(procederDescarga, 200);
    }

    el.btnDescargar.addEventListener('click', function() {
        procesarImagen(el.btnDescargar, {
            loadingText: 'Descargando...',
            callback: function(dataUrl, nombreArchivo, restaurarBtn) {
                var link = document.createElement('a');
                link.download = nombreArchivo;
                link.href = dataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                guardarReporte(dataUrl, nombreArchivo);
                borrarDraft();
                limpiarTodo();
                mostrarEnBoton(el.btnDescargar, '\u2713 Descargado', 'success', 2500, restaurarBtn);
            }
        });
    });

    el.btnCompartir.addEventListener('click', function() {
        procesarImagen(el.btnCompartir, {
            loadingText: 'Compartiendo...',
            callback: function(dataUrl, nombreArchivo, restaurarBtn) {
                compartirOAbrir(dataUrl, nombreArchivo, function(exito) {
                    if (exito) {
                        guardarReporte(dataUrl, nombreArchivo);
                        borrarDraft();
                        limpiarTodo();
                        mostrarEnBoton(el.btnCompartir, '\u2713 Compartido', 'success', 2500, restaurarBtn);
                    } else {
                        restaurarBtn();
                    }
                });
            }
        });
    });

    function compartirOAbrir(dataUrl, nombreArchivo, cb) {
        fetch(dataUrl)
            .then(function(res) { return res.blob(); })
            .then(function(blob) {
                var file = new File([blob], nombreArchivo, { type: 'image/png' });
                if (navigator.share) {
                    navigator.share({
                        files: [file],
                        title: 'Reporte BAC',
                    }).then(function() { cb(true); })
                    .catch(function(err) {
                        if (err.name === 'AbortError') { cb(false); return; }
                        // fallback to download
                        var link = document.createElement('a');
                        link.download = nombreArchivo;
                        link.href = dataUrl;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        cb(true);
                    });
                } else {
                    var link = document.createElement('a');
                    link.download = nombreArchivo;
                    link.href = dataUrl;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    cb(true);
                }
            })
            .catch(function() { cb(false); });
    }

    function copiarTexto(btn, texto) {
        if (!btn || !texto || !texto.trim()) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(texto).then(function() {
                var orig = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Copiado';
                btn.classList.add('wpm-btn-copy-success');
                setTimeout(function() {
                    btn.innerHTML = orig;
                    btn.classList.remove('wpm-btn-copy-success');
                }, 2000);
            }).catch(function() {});
        }
    }

    el.btnCopiarTexto.addEventListener('click', function() {
        copiarTexto(el.btnCopiarTexto, el.textoGenerado.value);
    });

    /* ============================================
       Galería — Mis Reportes (localStorage)
       ============================================ */

    var REPORTES_KEY = 'wpm_reportes_bac';

    function obtenerReportes() {
        try {
            return JSON.parse(localStorage.getItem(REPORTES_KEY)) || [];
        } catch(e) { return []; }
    }

    function guardarReporte(dataUrl, nombreArchivo) {
        var d = obtenerDatosForm();
        var reportes = obtenerReportes();
        var reporte = {
            id: Date.now(),
            nombre: d.nombre || d.estadoLabel,
            estadoKey: d.estadoKey,
            estadoLabel: d.estadoLabel,
            dataUrl: dataUrl,
            texto: el.textoGenerado.value,
            fecha: new Date().toISOString(),
            nombreArchivo: nombreArchivo,
            provincia: d.provincia || '',
        };
        reportes.unshift(reporte);
        if (reportes.length > 50) reportes = reportes.slice(0, 50);
        try {
            localStorage.setItem(REPORTES_KEY, JSON.stringify(reportes));
        } catch(e) {
            // Storage full - remove oldest
            while (reportes.length > 0) {
                reportes.pop();
                try {
                    localStorage.setItem(REPORTES_KEY, JSON.stringify(reportes));
                    break;
                } catch(e2) {}
            }
        }
    }

    function eliminarReporte(id) {
        var reportes = obtenerReportes();
        reportes = reportes.filter(function(r) { return r.id !== id; });
        localStorage.setItem(REPORTES_KEY, JSON.stringify(reportes));
        renderReportes();
    }

    function poblarSelectsFiltros() {
        if (!el.reportesFiltroTipo) return;
        var reportes = obtenerReportes();
        var tipos = [];
        var provincias = [];
        for (var i = 0; i < reportes.length; i++) {
            var r = reportes[i];
            if (r.estadoKey && tipos.indexOf(r.estadoKey) === -1) tipos.push(r.estadoKey);
            var p = r.provincia || '\u2014 Sin provincia \u2014';
            if (provincias.indexOf(p) === -1) provincias.push(p);
        }
        var tipoSel = el.reportesFiltroTipo.value;
        el.reportesFiltroTipo.innerHTML = '<option value="">Todos los tipos</option>';
        for (var t = 0; t < tipos.length; t++) {
            var label = tipos[t];
            for (var k = 0; k < reportes.length; k++) {
                if (reportes[k].estadoKey === tipos[t]) { label = reportes[k].estadoLabel; break; }
            }
            var optT = document.createElement('option');
            optT.value = tipos[t];
            optT.textContent = label;
            el.reportesFiltroTipo.appendChild(optT);
        }
        if (tipoSel) el.reportesFiltroTipo.value = tipoSel;

        var provSel = el.reportesFiltroProvincia.value;
        el.reportesFiltroProvincia.innerHTML = '<option value="">Todas las provincias</option>';
        for (var p2 = 0; p2 < provincias.length; p2++) {
            var optP = document.createElement('option');
            optP.value = provincias[p2];
            optP.textContent = provincias[p2];
            el.reportesFiltroProvincia.appendChild(optP);
        }
        if (provSel) el.reportesFiltroProvincia.value = provSel;
    }

    function reportesFiltrados() {
        var reportes = obtenerReportes();
        var busqueda = (el.reportesBusqueda ? el.reportesBusqueda.value : '').trim().toLowerCase();
        var tipo = el.reportesFiltroTipo ? el.reportesFiltroTipo.value : '';
        var provincia = el.reportesFiltroProvincia ? el.reportesFiltroProvincia.value : '';
        var fecha = el.reportesFiltroFecha ? el.reportesFiltroFecha.value : '';
        var corte = 0;
        if (fecha === 'hoy') corte = 1;
        else if (fecha) corte = parseInt(fecha, 10);
        var ahora = Date.now();
        return reportes.filter(function(r) {
            if (busqueda && (r.nombre || '').toLowerCase().indexOf(busqueda) === -1) return false;
            if (tipo && r.estadoKey !== tipo) return false;
            var rProv = r.provincia || '\u2014 Sin provincia \u2014';
            if (provincia && rProv !== provincia) return false;
            if (corte > 0) {
                var t = new Date(r.fecha).getTime();
                if (ahora - t > (corte === 1 ? 86400000 : corte * 86400000)) return false;
            }
            return true;
        });
    }

    function renderReportes() {
        poblarSelectsFiltros();
        var reportes = reportesFiltrados();
        var grid = el.reportesGrid;
        if (reportes.length === 0) {
            var sinResultados = obtenerReportes().length > 0;
            grid.innerHTML =
                '<div class="wpm-reportes-empty">' +
                    '<i class="fas fa-inbox"></i>' +
                    '<p>' + (sinResultados ? 'No hay reportes que coincidan con la b\u00fasqueda.' : 'A\u00fan no has creado ning\u00fan reporte.') + '</p>' +
                    (sinResultados ? '' : '<p class="wpm-reportes-empty-sub">Los reportes que descargues o compartas se guardar\u00e1n aqu\u00ed.</p>') +
                '</div>';
            return;
        }
        var html = '';
        for (var i = 0; i < reportes.length; i++) {
            var r = reportes[i];
            html +=
                '<div class="wpm-reporte-card" data-id="' + r.id + '">' +
                    '<img class="wpm-reporte-card-img" src="' + r.dataUrl + '" alt="Foto de ' + r.nombre + '" loading="lazy">' +
                    '<div class="wpm-reporte-card-body">' +
                        '<div class="wpm-reporte-card-info">' +
                            '<div class="wpm-reporte-card-nombre">' + r.nombre + '</div>' +
                            '<div class="wpm-reporte-card-tipo">' + r.estadoLabel + ' \u2022 ' + new Date(r.fecha).toLocaleDateString() + '</div>' +
                        '</div>' +
                        '<button class="wpm-reporte-card-ver" data-id="' + r.id + '" title="Ver reporte" aria-label="Ver reporte de ' + r.nombre + '"><i class="fas fa-eye"></i></button>' +
                    '</div>' +
                '</div>';
        }
        grid.innerHTML = html;

        var cards = grid.querySelectorAll('.wpm-reporte-card');
        for (var i = 0; i < cards.length; i++) {
            cards[i].addEventListener('click', function() {
                var id = parseInt(this.getAttribute('data-id'));
                verReporte(id);
            });
        }

        var verBtns = grid.querySelectorAll('.wpm-reporte-card-ver');
        for (var i = 0; i < verBtns.length; i++) {
            verBtns[i].addEventListener('click', function(e) {
                e.stopPropagation();
                var id = parseInt(this.getAttribute('data-id'));
                verReporte(id);
            });
        }
    }

    if (el.reportesBusqueda) el.reportesBusqueda.addEventListener('input', renderReportes);
    if (el.reportesFiltroTipo) el.reportesFiltroTipo.addEventListener('change', renderReportes);
    if (el.reportesFiltroProvincia) el.reportesFiltroProvincia.addEventListener('change', renderReportes);
    if (el.reportesFiltroFecha) el.reportesFiltroFecha.addEventListener('change', renderReportes);

    function trapearFocus(overlay) {
        return function(e) {
            if (e.key !== 'Tab') return;
            var focusable = overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (!focusable.length) return;
            var first = focusable[0];
            var last = focusable[focusable.length - 1];
            if (e.shiftKey) {
                if (document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
    }

    var reporteActual = null;

    function verReporte(id) {
        var reportes = obtenerReportes();
        var r = null;
        for (var i = 0; i < reportes.length; i++) {
            if (reportes[i].id === id) { r = reportes[i]; break; }
        }
        if (!r) return;
        reporteActual = r;
        el.detailTitle.textContent = r.nombre;
        el.detailImg.src = r.dataUrl;
        el.detailTexto.value = r.texto;
        el.detailOverlay.style.display = 'flex';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        el._lastFocus = document.activeElement;
        setTimeout(function() { el.detailClose.focus(); }, 50);
    }

    el.detailDescargar.addEventListener('click', function() {
        if (!reporteActual) return;
        var link = document.createElement('a');
        link.download = reporteActual.nombreArchivo;
        link.href = reporteActual.dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    el.detailCompartir.addEventListener('click', function() {
        if (!reporteActual) return;
        compartirOAbrir(reporteActual.dataUrl, reporteActual.nombreArchivo, function() {});
    });

    el.detailEliminar.addEventListener('click', function() {
        if (!reporteActual) return;
        if (!confirm('\u00bfEst\u00e1s seguro de eliminar este reporte?')) return;
        eliminarReporte(reporteActual.id);
        cerrarDetail();
    });

    el.btnCopiarDetailTexto.addEventListener('click', function() {
        copiarTexto(el.btnCopiarDetailTexto, el.detailTexto.value);
    });

    el.btnReportes.addEventListener('click', function() {
        renderReportes();
        el.reportesOverlay.style.display = 'flex';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        el._lastFocus = document.activeElement;
        setTimeout(function() { el.reportesClose.focus(); }, 50);
    });

    function cerrarReportes() {
        el.reportesOverlay.style.display = 'none';
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        if (el._lastFocus) el._lastFocus.focus();
    }

    el.reportesClose.addEventListener('click', cerrarReportes);
    el.reportesOverlay.addEventListener('click', function(e) {
        if (e.target === el.reportesOverlay) cerrarReportes();
    });
    el.reportesOverlay.addEventListener('keydown', trapearFocus(el.reportesOverlay));

    function cerrarDetail() {
        el.detailOverlay.style.display = 'none';
        if (el.reportesOverlay.style.display === 'none' || el.reportesOverlay.style.display === '') {
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
        }
        if (el._lastFocus) el._lastFocus.focus();
    }

    el.detailClose.addEventListener('click', cerrarDetail);
    el.detailOverlay.addEventListener('click', function(e) {
        if (e.target === el.detailOverlay) cerrarDetail();
    });
    el.detailOverlay.addEventListener('keydown', trapearFocus(el.detailOverlay));

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (el.detailOverlay.style.display !== 'none' && el.detailOverlay.style.display !== '') cerrarDetail();
            else if (el.reportesOverlay.style.display !== 'none' && el.reportesOverlay.style.display !== '') cerrarReportes();
            else if (embedOverlay && embedOverlay.style.display !== 'none' && embedOverlay.style.display !== '') cerrarModal(embedOverlay);
            else if (infoOverlay && infoOverlay.style.display !== 'none' && infoOverlay.style.display !== '') cerrarModal(infoOverlay);
            else if (terminosOverlay && terminosOverlay.style.display !== 'none' && terminosOverlay.style.display !== '') cerrarModal(terminosOverlay);
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            if (el.btnDescargar && el.btnDescargar.disabled !== true) {
                el.btnDescargar.click();
            }
        }
    });

    // Limpiar errores al empezar a escribir
    document.addEventListener('input', function(e) {
        limpiarErrorCampo(e.target.closest('.wpm-field-error'));
    });

    /* ============================================
       Modales — Embeber, Información, Términos
       ============================================ */

    var embedOverlay = document.getElementById('wpm-embed-overlay');
    var embedClose = document.getElementById('wpm-embed-close');
    var embedCode = document.getElementById('wpm-embed-code');
    var btnCopiarEmbed = document.getElementById('wpm-btn-copiar-embed');
    var btnEmbed = document.getElementById('wpm-btn-embed');

    var infoOverlay = document.getElementById('wpm-info-overlay');
    var infoClose = document.getElementById('wpm-info-close');
    var infoBody = document.getElementById('wpm-info-body');
    var btnInfo = document.getElementById('wpm-btn-info');

    var terminosOverlay = document.getElementById('wpm-terminos-overlay');
    var terminosClose = document.getElementById('wpm-terminos-close');
    var btnTerminos = document.getElementById('wpm-btn-terminos');

    function bloquearScroll() {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
    }

    function desbloquearScroll() {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
    }

    function abrirModal(overlay, focusEl) {
        if (!overlay) return;
        overlay.style.display = 'flex';
        bloquearScroll();
        el._lastFocus = document.activeElement;
        setTimeout(function() {
            if (focusEl) focusEl.focus();
        }, 50);
    }

    function cerrarModal(overlay) {
        if (!overlay) return;
        overlay.style.display = 'none';
        desbloquearScroll();
        if (el._lastFocus) el._lastFocus.focus();
    }

    if (embedCode) {
        embedCode.value = '<iframe src="https://reportesbacanos.vercel.app/?embed=1" width="100%" height="900" style="border:none;border-radius:12px" title="Reportes Bacanos - Creador de Carteles"></iframe>';
    }

    if (btnEmbed) {
        btnEmbed.addEventListener('click', function(e) { e.preventDefault(); abrirModal(embedOverlay, embedClose); });
    }
    if (embedClose) embedClose.addEventListener('click', function() { cerrarModal(embedOverlay); });
    if (embedOverlay) {
        embedOverlay.addEventListener('click', function(e) { if (e.target === embedOverlay) cerrarModal(embedOverlay); });
        embedOverlay.addEventListener('keydown', trapearFocus(embedOverlay));
    }
    if (btnCopiarEmbed && embedCode) {
        btnCopiarEmbed.addEventListener('click', function() {
            copiarTexto(btnCopiarEmbed, embedCode.value);
        });
    }

    if (btnInfo) {
        btnInfo.addEventListener('click', function(e) {
            e.preventDefault();
            abrirModal(infoOverlay, infoClose);
            if (infoBody && !infoBody.dataset.cargado) {
                infoBody.dataset.cargado = '1';
                var md = typeof README_CONTENT !== 'undefined' ? README_CONTENT : '';
                var renderMd = function() {
                    if (typeof marked !== 'undefined') {
                        infoBody.innerHTML = marked.parse(md);
                    } else {
                        infoBody.innerHTML = '<div style="text-align:center;padding:40px 20px;color:#999"><i class="fas fa-exclamation-triangle" style="font-size:32px"></i><p style="margin-top:12px">No se pudo cargar la información.</p></div>';
                    }
                };
                if (md) {
                    if (typeof marked !== 'undefined') {
                        renderMd();
                    } else {
                        var script = document.createElement('script');
                        script.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
                        script.onload = renderMd;
                        script.onerror = renderMd;
                        document.body.appendChild(script);
                    }
                } else {
                    renderMd();
                }
            }
        });
    }
    if (infoClose) infoClose.addEventListener('click', function() { cerrarModal(infoOverlay); });
    if (infoOverlay) {
        infoOverlay.addEventListener('click', function(e) { if (e.target === infoOverlay) cerrarModal(infoOverlay); });
        infoOverlay.addEventListener('keydown', trapearFocus(infoOverlay));
    }

    if (btnTerminos) {
        btnTerminos.addEventListener('click', function(e) { e.preventDefault(); abrirModal(terminosOverlay, terminosClose); });
    }
    if (terminosClose) terminosClose.addEventListener('click', function() { cerrarModal(terminosOverlay); });
    if (terminosOverlay) {
        terminosOverlay.addEventListener('click', function(e) { if (e.target === terminosOverlay) cerrarModal(terminosOverlay); });
        terminosOverlay.addEventListener('keydown', trapearFocus(terminosOverlay));
    }

    /* ============================================
       Tema — Claro / Oscuro / Sistema
       ============================================ */

    var TEMA_KEY = 'wpm_theme';
    var btnTema = document.getElementById('wpm-btn-tema');
    var temaMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var TEMAS = ['light', 'dark', 'system'];
    var TEMA_ICONOS = { light: 'fa-sun', dark: 'fa-moon', system: 'fa-desktop' };
    var TEMA_LABELS = { light: 'Tema claro', dark: 'Tema oscuro', system: 'Tema del sistema' };

    function temaGuardado() {
        try { return localStorage.getItem(TEMA_KEY) || 'system'; } catch (e) { return 'system'; }
    }

    function aplicarTema(pref) {
        var dark = pref === 'dark' || (pref === 'system' && temaMedia && temaMedia.matches);
        document.documentElement.classList.toggle('wpm-dark', dark);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = dark ? '#121212' : '#e74c3c';
        var manifestLink = document.querySelector('link[rel="manifest"]');
        if (manifestLink) manifestLink.href = dark ? 'manifest-dark.json' : 'manifest-light.json';
        if (btnTema) {
            btnTema.innerHTML = '<i class="fas ' + TEMA_ICONOS[pref] + '"></i>';
            btnTema.title = TEMA_LABELS[pref] + ' (haz clic para cambiar)';
            btnTema.setAttribute('aria-label', TEMA_LABELS[pref]);
        }
    }

    if (btnTema) {
        btnTema.addEventListener('click', function() {
            var actual = temaGuardado();
            var idx = TEMAS.indexOf(actual);
            var next = TEMAS[(idx + 1) % TEMAS.length];
            try { localStorage.setItem(TEMA_KEY, next); } catch (e) {}
            aplicarTema(next);
        });
    }

    if (temaMedia && temaMedia.addEventListener) {
        temaMedia.addEventListener('change', function() {
            if (temaGuardado() === 'system') aplicarTema('system');
        });
    }

    aplicarTema(temaGuardado());

    /* ============================================
       Inicialización
       ============================================ */

    var tooltips = document.querySelectorAll('.wpm-tooltip');
    for (var ti = 0; ti < tooltips.length; ti++) {
        var tip = tooltips[ti].getAttribute('data-tooltip');
        if (tip) tooltips[ti].setAttribute('aria-label', 'Ayuda: ' + tip);
    }

    actualizarProvincias();
    actualizarRazas();
    actualizarMunicipios();

    actualizarTodo();

    if (el.estado.value === 'perdido') {
        el.fieldUltimaVez.style.display = 'block';
    } else {
        el.fieldUltimaVez.style.display = 'none';
    }

    var draft = obtenerDraft();
    if (draftTieneDatos(draft)) {
        var draftBanner = document.getElementById('wpm-draft-banner');
        var draftBannerFotos = document.getElementById('wpm-draft-banner-fotos');
        var btnDraftContinuar = document.getElementById('wpm-btn-draft-continuar');
        var btnDraftDescartar = document.getElementById('wpm-btn-draft-descartar');
        if (draftBanner) {
            if (draft.conFotos && draftBannerFotos) draftBannerFotos.style.display = 'block';
            draftBanner.style.display = 'flex';
        }
        if (btnDraftContinuar) {
            btnDraftContinuar.addEventListener('click', function() {
                aplicarDraft(draft);
                if (draftBanner) draftBanner.style.display = 'none';
            });
        }
        if (btnDraftDescartar) {
            btnDraftDescartar.addEventListener('click', function() {
                borrarDraft();
                if (draftBanner) draftBanner.style.display = 'none';
            });
        }
    }

    var resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            posicionarPill();
            ajustarFontSizeTitulo();
            ajustarFontSizeDatos();
            actualizarEscala();
        }, 150);
    });
})();