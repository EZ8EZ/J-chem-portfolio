// Publications page filters (career stage, theme, year, first-author).
// Progressive enhancement: with JS off, every publication is shown. Static file
// so the CSP stays script-src 'self'.
(function () {
  var form = document.getElementById('pub-filters');
  if (!form) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-pub]'));
  var countEl = document.getElementById('pub-count');
  var emptyEl = document.getElementById('pub-empty');
  var state = { stage: 'all', theme: 'all', year: 'all', first: false };

  function apply() {
    var shown = 0;
    items.forEach(function (el) {
      var themes = (el.dataset.themes || '').split(' ');
      var ok =
        (state.stage === 'all' || el.dataset.stage === state.stage) &&
        (state.theme === 'all' || themes.indexOf(state.theme) !== -1) &&
        (state.year === 'all' || el.dataset.year === state.year) &&
        (!state.first || el.dataset.first === 'true');
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = shown + ' of ' + items.length + ' shown';
    if (emptyEl) emptyEl.hidden = shown !== 0;
  }

  form.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.chip') : null;
    if (!btn) return;
    var group = btn.getAttribute('data-filter');
    state[group] = btn.getAttribute('data-value');
    form.querySelectorAll('.chip[data-filter="' + group + '"]').forEach(function (c) {
      var active = c === btn;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
    apply();
  });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.filter === 'year') state.year = t.value;
    if (t.dataset.filter === 'first') state.first = t.checked;
    apply();
  });
  apply();
})();
