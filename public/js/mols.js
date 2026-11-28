// Molecule index: filtering plus the lazy, accessible 3D viewer.
// Static file so the CSP stays script-src 'self'. 3Dmol is self-hosted at
// /vendor/3Dmol-min.js and loaded only when a viewer is first activated; it
// never auto-rotates (honoring prefers-reduced-motion). The 2D SVG remains as a
// static poster and as the fallback when WebGL or a 3D conformer is unavailable.
(function () {
  /* ---- Filtering ---- */
  var form = document.getElementById('mol-filters');
  var wraps = Array.prototype.slice
    .call(document.querySelectorAll('[data-molecule]'))
    .map(function (el) {
      return el.closest('[id]');
    });
  var countEl = document.getElementById('mol-count');
  var emptyEl = document.getElementById('mol-empty');
  var state = { role: 'all', theme: 'all', q: '' };

  function apply() {
    var shown = 0;
    wraps.forEach(function (wrap) {
      if (!wrap) return;
      var card = wrap.querySelector('[data-molecule]');
      if (!card) return;
      var themes = (card.dataset.themes || '').split(' ');
      var ok =
        (state.role === 'all' || card.dataset.role === state.role) &&
        (state.theme === 'all' || themes.indexOf(state.theme) !== -1) &&
        (state.q === '' || (card.dataset.name || '').indexOf(state.q) !== -1);
      wrap.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = shown + ' of ' + wraps.length + ' shown';
    if (emptyEl) emptyEl.hidden = shown !== 0;
  }

  if (form) {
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
    form.addEventListener('input', function (e) {
      if (e.target.dataset.filter === 'q') {
        state.q = e.target.value.trim().toLowerCase();
        apply();
      }
    });
    apply();
  }

  /* ---- 3D viewer ---- */
  var libPromise = null;
  function loadLib() {
    if (window.$3Dmol) return Promise.resolve(window.$3Dmol);
    if (!libPromise) {
      libPromise = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = '/vendor/3Dmol-min.js';
        s.onload = function () {
          resolve(window.$3Dmol);
        };
        s.onerror = function () {
          reject(new Error('failed to load 3Dmol'));
        };
        document.head.appendChild(s);
      });
    }
    return libPromise;
  }

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl'))
      );
    } catch {
      return false;
    }
  }

  function note(card, btn, msg) {
    var n = card.querySelector('.mol3d-note');
    if (!n) {
      n = document.createElement('p');
      n.className = 'mol3d-note fig-caption';
      var actions = btn.closest('.mol-links');
      if (actions) actions.after(n);
      else card.querySelector('.mol-body, .molecule').appendChild(n);
    }
    n.textContent = msg;
  }

  function fail(card, btn, mount, msg) {
    card.dataset.ready = 'error';
    card.classList.remove('is-3d');
    mount.hidden = true;
    btn.setAttribute('aria-pressed', 'false');
    btn.disabled = true;
    btn.textContent = '3D unavailable';
    note(card, btn, msg);
  }

  function activate(card, btn) {
    var mount = card.querySelector('[data-mol3d]');
    var canvas = card.querySelector('[data-mol3d-canvas]');
    if (!mount || !canvas) return;
    if (card.dataset.ready === 'true' || card.dataset.ready === 'loading') return;
    card.dataset.ready = 'loading';

    if (!hasWebGL()) {
      fail(card, btn, mount, 'This device does not support WebGL. Showing the 2D structure.');
      return;
    }
    var cid = mount.dataset.cid;
    var name = mount.dataset.name || 'molecule';
    canvas.textContent = 'Loading 3D…';
    var url =
      'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/' +
      cid +
      '/record/SDF?record_type=3d';

    Promise.all([loadLib(), fetch(url)])
      .then(function (r) {
        var $3Dmol = r[0];
        var res = r[1];
        if (!res.ok) throw new Error('PubChem ' + res.status);
        return res.text().then(function (sdf) {
          if (!sdf.trim() || sdf.indexOf('PUGREST.NotFound') !== -1)
            throw new Error('no 3D conformer');
          canvas.textContent = '';
          var viewer = $3Dmol.createViewer(canvas, { backgroundColor: 'rgba(0,0,0,0)' });
          viewer.addModel(sdf, 'sdf');
          viewer.setStyle({}, { stick: { radius: 0.13 }, sphere: { scale: 0.26 } });
          viewer.zoomTo();
          viewer.render();
          card.dataset.ready = 'true';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute(
            'aria-label',
            'Interactive 3D model of ' + name + '. Drag to rotate.'
          );
        });
      })
      .catch(function (err) {
        fail(
          card,
          btn,
          mount,
          'A 3D model is not available for this compound. Showing the 2D structure.'
        );
        if (window.console) console.warn('mol3d:', err.message);
      });
  }

  function toggle(btn) {
    var card = btn.closest('[data-molecule]');
    if (!card) return;
    var mount = card.querySelector('[data-mol3d]');
    if (!mount) return;
    var showing = card.classList.toggle('is-3d');
    mount.hidden = !showing;
    btn.setAttribute('aria-pressed', String(showing));
    btn.textContent = showing ? 'Show 2D' : 'View in 3D';
    if (showing && card.dataset.ready !== 'true') activate(card, btn);
  }

  document.querySelectorAll('[data-mol3d-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toggle(btn);
    });
  });
})();
