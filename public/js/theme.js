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

  // El preloader se muestra una vez por sesión. Va aquí, en un archivo externo,
  // para que la CSP estricta no bloquee el script y no haya destello de página.
  try {
    if (!sessionStorage.getItem('etdo-preloaded')) {
      document.documentElement.classList.add('is-loading');
      sessionStorage.setItem('etdo-preloaded', '1');
      // Red de seguridad: si el script principal falla, no bloqueamos el scroll.
      window.setTimeout(function () {
        document.documentElement.classList.remove('is-loading');
      }, 6000);
    }
  } catch (error) {}
})();
