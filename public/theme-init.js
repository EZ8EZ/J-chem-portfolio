// Applies a saved theme choice before first paint (avoids a flash). Kept as an
// external file, referenced render-blocking in <head>, so the page needs no
// inline script and the Content-Security-Policy can stay script-src 'self'.
(function () {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch {}
})();
