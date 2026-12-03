(function () {
  if (!('serviceWorker' in navigator)) return;
  var path = document.body ? document.body.getAttribute('data-sw') : null;
  var scope = document.body ? document.body.getAttribute('data-sw-scope') : null;
  if (!path) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker
      .register(path, scope ? { scope: scope } : undefined)
      .catch(function (error) {
        if (window.console) console.warn('SW registration failed', error);
      });
  });
})();
