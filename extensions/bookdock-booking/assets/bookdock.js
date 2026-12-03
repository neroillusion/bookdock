/* BookDock · loader (keeps the theme fast: the booking app loads only when needed) */
(function () {
  var loading = null;
  function load(src) {
    if (window.BookDock) return Promise.resolve(window.BookDock);
    if (loading) return loading;
    loading = new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function () { ok(window.BookDock); }; s.onerror = fail;
      document.head.appendChild(s);
    });
    return loading;
  }
  document.querySelectorAll('.bookdock').forEach(function (root) {
    var btn = root.querySelector('[data-bookdock-start]'), src = root.dataset.app;
    if (!btn || !src) return;
    var warm = function () { load(src).catch(function () {}); };
    btn.addEventListener('pointerenter', warm, { once: true });
    btn.addEventListener('touchstart', warm, { once: true, passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); setTimeout(warm, 1500); } }).observe(root);
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-busy', 'true');
      load(src).then(function (B) { btn.removeAttribute('aria-busy'); B.open(root); }).catch(function () { btn.removeAttribute('aria-busy'); });
    });
  });
})();
