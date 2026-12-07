// Carga diferida del gráfico: el vendor y el componente solo se descargan
// cuando la sección entra en el viewport (o cuando el usuario interactúa).
(function () {
  var loaded = false;
  var loading = false;

  function load() {
    if (loaded || loading) return;
    loading = true;

    var vendor = document.createElement('script');
    vendor.src = '/js/vendor/lightweight-charts.standalone.production.js';
    vendor.async = true;
    vendor.onload = function () {
      var chart = document.createElement('script');
      chart.src = '/js/etdo-chart.js';
      chart.async = true;
      chart.onload = function () {
        loaded = true;
        loading = false;
        document.dispatchEvent(new CustomEvent('etdo:chart-ready'));
      };
      chart.onerror = function () {
        loading = false;
      };
      document.body.appendChild(chart);
    };
    vendor.onerror = function () {
      loading = false;
    };
    document.body.appendChild(vendor);
  }

  function start() {
    var node = document.querySelector('[data-etdo-chart]');
    if (!node) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          if (entries.some(function (entry) { return entry.isIntersecting; })) {
            observer.disconnect();
            load();
          }
        },
        { rootMargin: '400px 0px' },
      );
      observer.observe(node);
    } else {
      load();
    }

    // Si el visitante pulsa o enfoca el gráfico antes de que se cargue,
    // adelantamos la descarga.
    node.addEventListener('pointerdown', load, { once: true });
    node.addEventListener('focusin', load, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
