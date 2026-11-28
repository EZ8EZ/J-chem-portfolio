// Site-wide behavior: the light/dark theme toggle. Kept as a static file so the
// Content-Security-Policy can be script-src 'self' with no inline script.
(function () {
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;
  function effective() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr) return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  btn.addEventListener('click', function () {
    var next = effective() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    btn.setAttribute('aria-label', 'Switch to ' + (next === 'dark' ? 'light' : 'dark') + ' theme');
    try {
      localStorage.setItem('theme', next);
    } catch {}
  });
})();
