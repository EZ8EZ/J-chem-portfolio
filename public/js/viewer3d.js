// Interactive 3D viewers for enzyme scaffolds (PDB cartoons from the RCSB PDB)
// and small molecules (PubChem 3D conformers). Self-hosted 3Dmol is loaded once,
// lazily: a viewer initializes when it scrolls into view (data-autoload) or when
// its activate button is pressed. Nothing auto-rotates, honoring
// prefers-reduced-motion. Without WebGL, or if a source fails, the viewer shows
// a message and a link to the source. CSP stays script-src 'self'.
(function () {
  var METAL = ['FE', 'CO', 'CU', 'MN', 'ZN', 'NI', 'MG'];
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

  function sourceUrl(kind, id) {
    return kind === 'pdb'
      ? 'https://files.rcsb.org/download/' + id + '.pdb'
      : 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/' +
          id +
          '/record/SDF?record_type=3d';
  }

  function message(el, text, href, linkText) {
    el.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'viewer3d-note';
    p.textContent = text + ' ';
    if (href) {
      var a = document.createElement('a');
      a.href = href;
      a.rel = 'noopener';
      a.textContent = linkText || 'View source';
      p.appendChild(a);
    }
    el.appendChild(p);
  }

  function styleProtein($3Dmol, viewer) {
    viewer.setStyle({}, { cartoon: { color: 'spectrum' } });
    // Metal center as a prominent sphere, plus its coordinating heteroatoms.
    viewer.setStyle({ elem: METAL }, { sphere: { radius: 1.1, color: 'orange' } });
    viewer.addStyle(
      { hetflag: true, byres: true, within: { distance: 3, sel: { elem: METAL } } },
      {
        stick: { radius: 0.16, colorscheme: 'default' },
      }
    );
  }

  function styleMolecule(viewer) {
    viewer.setStyle({}, { stick: { radius: 0.13 }, sphere: { scale: 0.26 } });
  }

  function activate(wrap) {
    if (wrap.dataset.state === 'loading' || wrap.dataset.state === 'ready') return;
    wrap.dataset.state = 'loading';
    var canvas = wrap.querySelector('[data-viewer3d-canvas]');
    var btn = wrap.querySelector('[data-viewer3d-activate]');
    var kind = wrap.dataset.kind;
    var id = wrap.dataset.src;
    var label = wrap.dataset.label || 'structure';
    var srcHref = wrap.dataset.href || sourceUrl(kind, id);

    if (btn) btn.setAttribute('aria-expanded', 'true');
    wrap.classList.add('is-active');

    if (!hasWebGL()) {
      message(
        canvas,
        'Interactive 3D needs WebGL, which is unavailable here.',
        srcHref,
        'Open in the source database'
      );
      wrap.dataset.state = 'error';
      return;
    }

    canvas.innerHTML = '<span class="viewer3d-loading">Loading 3D…</span>';

    Promise.all([loadLib(), fetch(sourceUrl(kind, id))])
      .then(function (r) {
        var $3Dmol = r[0];
        if (!r[1].ok) throw new Error('source ' + r[1].status);
        return r[1].text().then(function (data) {
          if (!data || data.indexOf('PUGREST.NotFound') !== -1) throw new Error('no 3D data');
          canvas.innerHTML = '';
          var viewer = $3Dmol.createViewer(canvas, { backgroundColor: '0x0e0f12' });
          viewer.addModel(data, kind === 'pdb' ? 'pdb' : 'sdf');
          if (kind === 'pdb') styleProtein($3Dmol, viewer);
          else styleMolecule(viewer);
          viewer.zoomTo();
          viewer.render();
          wrap.dataset.state = 'ready';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute(
            'aria-label',
            'Interactive 3D model of ' + label + '. Drag to rotate, scroll to zoom.'
          );
          canvas.setAttribute('tabindex', '0');
        });
      })
      .catch(function (err) {
        message(canvas, 'A 3D model could not be loaded.', srcHref, 'Open in the source database');
        wrap.dataset.state = 'error';
        if (window.console) console.warn('viewer3d:', err.message);
      });
  }

  var wraps = Array.prototype.slice.call(document.querySelectorAll('[data-viewer3d]'));
  if (!wraps.length) return;

  wraps.forEach(function (wrap) {
    var btn = wrap.querySelector('[data-viewer3d-activate]');
    if (btn)
      btn.addEventListener('click', function () {
        activate(wrap);
      });
  });

  // Auto-load viewers flagged for it when they scroll into view.
  var autos = wraps.filter(function (w) {
    return w.dataset.autoload === 'true';
  });
  if (autos.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              activate(e.target);
              io.unobserve(e.target);
            }
          });
        },
        { rootMargin: '120px' }
      );
      autos.forEach(function (w) {
        io.observe(w);
      });
    } else {
      autos.forEach(activate);
    }
  }
})();
