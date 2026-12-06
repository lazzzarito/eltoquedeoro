(function () {
  try {
    var stored = localStorage.getItem('etdo-theme');
    var theme = stored === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f2e8' : '#09090b');
  } catch (error) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  // El preloader se muestra al entrar por primera vez en la sesión y también
  // al recargar. Va aquí, en un archivo externo, para que la CSP estricta no
  // bloquee el script y no haya destello de página.
  try {
    var navEntry = performance.getEntriesByType('navigation')[0];
    var isReload = navEntry && navEntry.type === 'reload';
    if (!sessionStorage.getItem('etdo-preloaded') || isReload) {
      document.documentElement.classList.add('is-loading');
      sessionStorage.setItem('etdo-preloaded', '1');
      window.__etdoPreloaderStart = performance.now();
      // Red de seguridad: si el script principal falla, no bloqueamos el scroll.
      window.setTimeout(function () {
        document.documentElement.classList.remove('is-loading');
      }, 6000);
    }
  } catch (error) {}
})();
