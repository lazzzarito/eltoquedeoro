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
})();
