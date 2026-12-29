/* =========================================================
   OPACUserJS — Mediateca MIM (Koha OPAC)
   Índice: 1) Navegación  2) Accesibilidad  3) Home dinámica
           4) Buscador    5) Cuenta/login
   Convención: un IIFE por responsabilidad, con guarda de DOMContentLoaded
   para que el orden de inyección en Koha no afecte el resultado.
   ========================================================= */

/* =========================================================
   1) Navegación superior (legado)
   Mueve "Historial de búsqueda" junto al menú de usuario y separa
   "Colecciones" (públicas) de "Mis listas" (personales).
   ========================================================= */
(function () {
  'use strict';

  // Menú "Servicios" en la barra superior (se inyecta en todas las páginas OPAC)
  function buildServiciosMenu() {
    var cartNav = document.getElementById('cart-list-nav');
    if (!cartNav || document.getElementById('mim-servicios-li')) return;

    var li = document.createElement('li');
    li.className = 'nav-item dropdown';
    li.id = 'mim-servicios-li';
    li.innerHTML = `
      <a aria-expanded="false" aria-haspopup="true" class="nav-link dropdown-toggle"
        data-bs-toggle="dropdown" href="#" id="mim-servicios-toggle" role="button"
        title="Mostrar servicios">
        <i class="fa fa-circle-info fa-fw fa-icon-black" aria-hidden="true"></i>
        <span class="listslabel">Servicios</span>
      </a>
      <div aria-labelledby="mim-servicios-toggle" role="menu" class="dropdown-menu" id="mim-servicios-menu">
        <a class="dropdown-item" href="https://mim.cl/como-inscribirte" target="_blank" rel="noopener" tabindex="-1" role="menuitem">
          <i class="fa fa-user-plus fa-fw" aria-hidden="true"></i> Cómo inscribirte
        </a>
        <a class="dropdown-item" href="https://mim.cl/planifica-tu-visita" target="_blank" rel="noopener" tabindex="-1" role="menuitem">
          <i class="fa fa-location-dot fa-fw" aria-hidden="true"></i> Visita la Mediateca
        </a>
        <a class="dropdown-item" href="mailto:mediateca@mim.cl" tabindex="-1" role="menuitem">
          <i class="fa fa-envelope fa-fw" aria-hidden="true"></i> mediateca@mim.cl
        </a>
      </div>`;

    var anchor = cartNav.querySelector('[data-mim-split="lists"]');
    if (!anchor) anchor = cartNav.querySelector(':scope > li.nav-item.dropdown:last-of-type');
    if (anchor) {
      anchor.insertAdjacentElement('afterend', li);
    } else {
      cartNav.appendChild(li);
    }
  }

  // Iconos en los enlaces del menú de usuario (misma estética que Servicios)
  function formatUserLabel() {
    var label = document.querySelector('#members #user-menu .userlabel');
    if (!label) return;
    var clean = label.textContent.replace(/^\s*Bienvenid[oa]\/a,\s*/i, '').trim();
    if (clean) label.textContent = clean;
  }

  function decorateUserMenu() {
    var userMenu = document.getElementById('loggedinuser-menu');
    if (!userMenu) return;

    function addIcon(anchor, cls) {
      if (!anchor || anchor.querySelector('i') || anchor.getAttribute('data-mim-icon') === '1') return;
      anchor.insertAdjacentHTML('afterbegin', `<i class="fa ${cls} fa-fw" aria-hidden="true"></i> `);
      anchor.setAttribute('data-mim-icon', '1');
    }

    addIcon(userMenu.querySelector('a.login-link[href*="opac-user.pl"]'), 'fa-user');
    addIcon(userMenu.querySelector('a.login-link[href*="opac-search-history.pl"]'), 'fa-calendar-days');
    addIcon(userMenu.querySelector('a.clearsh'), 'fa-trash-can');
    addIcon(userMenu.querySelector('a.logout'), 'fa-right-from-bracket');
  }

  function init() {
    buildServiciosMenu();
    formatUserLabel();
    decorateUserMenu();
    var members = document.getElementById('members');
    var cartNav = document.getElementById('cart-list-nav');
    if (!members || !cartNav) return;

    // 1) Logueado: mover "Historial de búsqueda" a nivel superior
    if (!members.querySelector(':scope > li.search_history.moved-top')) {
      var historyInDropdown = members.querySelector('#loggedinuser-menu a[href*="opac-search-history.pl"]');
      var userDropdownLi = members.querySelector(':scope > li.nav-item.dropdown');
      if (historyInDropdown && userDropdownLi) {
        var li = document.createElement('li');
        li.className = 'nav-item search_history moved-top';
        var a = historyInDropdown.cloneNode(true);
        a.className = 'nav-link';
        a.title = 'Ver su historial de búsqueda';
        a.innerHTML = '<i class="fa fa-calendar-days fa-fw fa-icon-black" aria-hidden="true"></i> <span class="search_history_label">Historial de búsqueda</span>';
        li.appendChild(a);
        userDropdownLi.insertAdjacentElement('afterend', li);
        var p = historyInDropdown.closest('p');
        if (p) p.style.display = 'none';
      }
    }

    // 2) Separar "Colecciones" (listas públicas) y "Listas" (personales)
    var listsLi = cartNav.querySelector(':scope > li.nav-item.dropdown');
    var menu = listsLi ? listsLi.querySelector('.dropdown-menu') : null;
    if (!listsLi || !menu || cartNav.querySelector('[data-mim-split="lists"]')) return;

    var items = Array.prototype.slice.call(menu.children);
    var splitAt = -1;
    for (var s = 0; s < items.length; s++) {
      if (items[s].classList && items[s].classList.contains('dropdown-divider')) { splitAt = s; break; }
    }
    if (splitAt === -1) return;

    // menú izquierdo = Colecciones (públicas)
    var coleccionesMenu = menu;
    var coleccionesToggle = listsLi.querySelector('#listsmenu');
    if (coleccionesToggle) {
      coleccionesToggle.innerHTML = '<i class="fa fa-list fa-fw fa-icon-black" aria-hidden="true"></i> <span class="listslabel">Colecciones</span>';
      coleccionesToggle.title = 'Mostrar colecciones';
    }
    // quitar desde el divider hacia abajo (queda solo públicas)
    for (var i = items.length - 1; i >= splitAt; i--) items[i].remove();

    // menú derecho = Listas (personales)
    var personalItems = items.slice(splitAt + 1);
    var li2 = document.createElement('li');
    li2.className = 'nav-item dropdown';
    li2.setAttribute('data-mim-split', 'lists');
    li2.innerHTML = `
      <a aria-expanded="false" aria-haspopup="true" class="nav-link dropdown-toggle" data-bs-toggle="dropdown" href="/cgi-bin/koha/opac-shelves.pl?op=list&amp;public=0" id="mylistsmenu" role="button" title="Mostrar listas">
        <i class="fa fa-bookmark fa-fw fa-icon-black" aria-hidden="true"></i> <span class="listslabel">Mis listas</span>
      </a>
      <div aria-labelledby="mylistsmenu" role="menu" class="dropdown-menu"></div>`;
    var menu2 = li2.querySelector('.dropdown-menu');
    personalItems.forEach(function (el) { menu2.appendChild(el.cloneNode(true)); });
    listsLi.insertAdjacentElement('afterend', li2);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* =========================================================
   2) Accesibilidad
   Panel lateral (offcanvas Bootstrap): tamaño de texto, saturación,
   alto contraste, espaciado de texto y cursor grande.
   Estado en localStorage -> CSS vars y data-mim-a11y-* en <html>.
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'mim_a11y_v2';
  var LEGACY_SIZE_KEY = 'mim_accessibility_font_size';
  var LEGACY_CONTRAST_KEY = 'mim_accessibility_high_contrast';
  var SIZE_LEVELS = [0.9, 1, 1.1, 1.2, 1.35];
  var DEFAULT_SIZE_INDEX = 1;
  var DEFAULT_SATURATION = 100;
  var root = document.documentElement;

  function systemReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function defaultState() {
    return {
      sizeIndex: DEFAULT_SIZE_INDEX,
      saturation: DEFAULT_SATURATION,
      contrast: false,
      textSpacing: false,
      bigCursor: false,
      reduceMotion: systemReducedMotion()
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function loadState() {
    var state = defaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var idx = parseInt(parsed.sizeIndex, 10);
          if (!isNaN(idx)) state.sizeIndex = clamp(idx, 0, SIZE_LEVELS.length - 1);
          var sat = parseInt(parsed.saturation, 10);
          if (!isNaN(sat)) state.saturation = clamp(sat, 50, 200);
          state.contrast = !!parsed.contrast;
          state.textSpacing = !!parsed.textSpacing;
          state.bigCursor = !!parsed.bigCursor;
          if (typeof parsed.reduceMotion === 'boolean') state.reduceMotion = parsed.reduceMotion;
        }
      } else {
        // Migración de claves anteriores
        var legacySize = parseFloat(window.localStorage.getItem(LEGACY_SIZE_KEY));
        if (!isNaN(legacySize)) {
          var legacyIdx = SIZE_LEVELS.indexOf(legacySize);
          if (legacyIdx !== -1) state.sizeIndex = legacyIdx;
        }
        state.contrast = window.localStorage.getItem(LEGACY_CONTRAST_KEY) === '1';
      }
    } catch (e) { /* sin persistencia */ }
    return state;
  }

  var state = loadState();

  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* sin persistencia */ }
  }

  function applyState() {
    root.style.setProperty('--mim-a11y-font-scale', String(SIZE_LEVELS[state.sizeIndex]));
    root.style.setProperty('--mim-a11y-saturation', String(state.saturation / 100));

    if (state.contrast) root.setAttribute('data-mim-a11y-contrast', 'high');
    else root.removeAttribute('data-mim-a11y-contrast');

    if (state.saturation !== DEFAULT_SATURATION) root.setAttribute('data-mim-a11y-saturation', 'on');
    else root.removeAttribute('data-mim-a11y-saturation');

    if (state.textSpacing) root.setAttribute('data-mim-a11y-text-spacing', 'on');
    else root.removeAttribute('data-mim-a11y-text-spacing');

    if (state.bigCursor) root.setAttribute('data-mim-a11y-cursor', 'large');
    else root.removeAttribute('data-mim-a11y-cursor');

    root.setAttribute('data-mim-a11y-motion', state.reduceMotion ? 'reduce' : 'full');
  }

  function buildPanel() {
    var existing = document.getElementById('mimA11yPanel');
    if (existing) return existing;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'mimA11yOpen';
    fab.className = 'btn btn-primary rounded-circle mim-a11y-fab';
    fab.setAttribute('data-bs-toggle', 'offcanvas');
    fab.setAttribute('data-bs-target', '#mimA11yPanel');
    fab.setAttribute('data-bs-backdrop', 'false');
    fab.setAttribute('data-bs-scroll', 'true');
    fab.setAttribute('data-bs-keyboard', 'true');
    fab.setAttribute('aria-controls', 'mimA11yPanel');
    fab.setAttribute('aria-label', 'Abrir opciones de accesibilidad');
    fab.title = 'Accesibilidad';
    fab.innerHTML = '<i class="fa fa-universal-access" aria-hidden="true"></i>';

    var panel = document.createElement('div');
    panel.className = 'offcanvas offcanvas-end mim-a11y-panel';
    panel.id = 'mimA11yPanel';
    panel.tabIndex = -1;
    panel.setAttribute('aria-labelledby', 'mimA11yPanelTitle');
    // Sin overlay negro y sin bloquear scroll: el panel empuja el contenido vía CSS
    panel.setAttribute('data-bs-backdrop', 'false');
    panel.setAttribute('data-bs-scroll', 'true');
    panel.setAttribute('data-bs-keyboard', 'true');
    panel.innerHTML = `
      <div class="offcanvas-header">
        <h2 class="offcanvas-title h5" id="mimA11yPanelTitle">Accesibilidad</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
      </div>
      <div class="offcanvas-body">
        <div class="mim-a11y-section">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="form-label mb-0 fw-semibold" id="mimA11ySizeLabel">Tamaño de texto</span>
            <output id="mimA11ySizeValue" class="badge mim-a11y-value">100%</output>
          </div>
          <div class="mim-a11y-levels">
            <button type="button" class="btn btn-outline-mim mim-a11y-level-btn" id="mimA11ySizeDown" aria-label="Reducir tamaño de texto" title="Reducir texto; en el mínimo vuelve a 100%"><i class="fa-solid fa-minus" aria-hidden="true"></i><span>Reducir</span></button>
            <button type="button" class="btn btn-outline-mim mim-a11y-level-btn" id="mimA11ySizeUp" aria-label="Aumentar tamaño de texto" title="Aumentar texto hasta el máximo"><i class="fa-solid fa-plus" aria-hidden="true"></i><span>Aumentar</span></button>
          </div>
        </div>
        <div class="mim-a11y-section">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="form-label mb-0 fw-semibold" id="mimA11ySaturationLabel">Saturación</span>
            <output id="mimA11ySaturationValue" class="badge mim-a11y-value">100%</output>
          </div>
          <div class="mim-a11y-levels">
            <button type="button" class="btn btn-outline-mim mim-a11y-level-btn" id="mimA11ySaturationDown" aria-label="Desaturar" title="Desaturar colores por niveles"><i class="fa-solid fa-droplet-slash" aria-hidden="true"></i><span>Desaturar</span></button>
            <button type="button" class="btn btn-outline-mim mim-a11y-level-btn" id="mimA11ySaturationUp" aria-label="Saturar" title="Saturar colores por niveles hasta el máximo"><i class="fa-solid fa-droplet" aria-hidden="true"></i><span>Saturar</span></button>
          </div>
        </div>
        <div class="mim-a11y-section">
          <div class="mim-a11y-cards">
            <button type="button" class="mim-a11y-card" id="mimA11yContrast" aria-pressed="false">
              <span class="mim-a11y-card-icon"><i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i></span>
              <span class="mim-a11y-card-label">Alto contraste</span>
              <span class="mim-a11y-card-state">Inactivo</span>
            </button>
            <button type="button" class="mim-a11y-card" id="mimA11yTextSpacing" aria-pressed="false">
              <span class="mim-a11y-card-icon"><i class="fa-solid fa-text-width" aria-hidden="true"></i></span>
              <span class="mim-a11y-card-label">Espaciado de texto</span>
              <span class="mim-a11y-card-state">Inactivo</span>
            </button>
            <button type="button" class="mim-a11y-card" id="mimA11yBigCursor" aria-pressed="false">
              <span class="mim-a11y-card-icon"><i class="fa-solid fa-arrow-pointer" aria-hidden="true"></i></span>
              <span class="mim-a11y-card-label">Cursor grande</span>
              <span class="mim-a11y-card-state">Inactivo</span>
            </button>
            <button type="button" class="mim-a11y-card" id="mimA11yReduceMotion" aria-pressed="false">
              <span class="mim-a11y-card-icon"><i class="fa-solid fa-wind" aria-hidden="true"></i></span>
              <span class="mim-a11y-card-label">Reducir animaciones</span>
              <span class="mim-a11y-card-state">Inactivo</span>
            </button>
          </div>
        </div>
        <button type="button" class="btn btn-outline-mim w-100" id="mimA11yResetAll">Restablecer todo</button>
      </div>`;

    document.body.appendChild(panel);
    document.body.appendChild(fab);
    return panel;
  }

  function wirePanel(panel) {
    if (!panel || panel.getAttribute('data-mim-a11y-ready') === '1') return;
    panel.setAttribute('data-mim-a11y-ready', '1');

    var fab = document.getElementById('mimA11yOpen');
    var sizeDown = panel.querySelector('#mimA11ySizeDown');
    var sizeUp = panel.querySelector('#mimA11ySizeUp');
    var saturationDown = panel.querySelector('#mimA11ySaturationDown');
    var saturationUp = panel.querySelector('#mimA11ySaturationUp');
    var sizeValue = panel.querySelector('#mimA11ySizeValue');
    var saturationValue = panel.querySelector('#mimA11ySaturationValue');
    var contrast = panel.querySelector('#mimA11yContrast');
    var textSpacing = panel.querySelector('#mimA11yTextSpacing');
    var bigCursor = panel.querySelector('#mimA11yBigCursor');
    var reduceMotion = panel.querySelector('#mimA11yReduceMotion');
    var resetAll = panel.querySelector('#mimA11yResetAll');

    // Marca en <html> para que el CSS desplace/empuje el contenido sin overlay
    panel.addEventListener('show.bs.offcanvas', function () {
      root.setAttribute('data-mim-a11y-panel', 'open');
    });
    panel.addEventListener('shown.bs.offcanvas', function () {
      // Panel no modal: el fondo sigue visible y usable. Bootstrap marca
      // aria-modal/role=dialog aunque no haya backdrop; lo pasamos a región.
      panel.removeAttribute('aria-modal');
      panel.setAttribute('role', 'region');
      panel.focus({ preventScroll: true });
    });
    panel.addEventListener('hide.bs.offcanvas', function () {
      root.removeAttribute('data-mim-a11y-panel');
    });
    panel.addEventListener('hidden.bs.offcanvas', function () {
      root.removeAttribute('data-mim-a11y-panel');
      if (fab) fab.focus({ preventScroll: true });
    });

    // Esc cierra aunque el foco esté fuera del panel (p. ej. tras hacer clic en la página)
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || root.getAttribute('data-mim-a11y-panel') !== 'open') return;
      event.preventDefault();
      var closeBtn = panel.querySelector('[data-bs-dismiss="offcanvas"]');
      if (closeBtn) closeBtn.click();
    });

    function isActive() {
      return state.sizeIndex !== DEFAULT_SIZE_INDEX ||
        state.saturation !== DEFAULT_SATURATION ||
        state.contrast || state.textSpacing || state.bigCursor ||
        state.reduceMotion !== systemReducedMotion();
    }

    function syncToggle(btn, active) {
      if (!btn) return;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      var stateEl = btn.querySelector('.mim-a11y-card-state');
      if (stateEl) stateEl.textContent = active ? 'Activo' : 'Inactivo';
    }

    function sync() {
      var sizePct = Math.round(SIZE_LEVELS[state.sizeIndex] * 100);
      sizeValue.textContent = sizePct + '%';
      saturationValue.textContent = state.saturation + '%';

      sizeUp.disabled = state.sizeIndex >= SIZE_LEVELS.length - 1;
      var atMinSize = state.sizeIndex === 0;
      sizeDown.title = atMinSize ? 'Volver al tamaño inicial (100%)' : 'Reducir texto por niveles';
      sizeDown.setAttribute('aria-label', atMinSize ? 'Volver al tamaño inicial (100%)' : 'Reducir tamaño de texto');
      saturationDown.disabled = state.saturation <= 50;
      saturationUp.disabled = state.saturation >= 200;

      syncToggle(contrast, state.contrast);
      syncToggle(textSpacing, state.textSpacing);
      syncToggle(bigCursor, state.bigCursor);
      syncToggle(reduceMotion, state.reduceMotion);
      if (fab) fab.classList.toggle('mim-a11y-active', isActive());
    }

    function update() {
      applyState();
      saveState();
      sync();
    }

    sizeDown.addEventListener('click', function () {
      if (state.sizeIndex > 0) state.sizeIndex -= 1;
      else state.sizeIndex = DEFAULT_SIZE_INDEX;
      update();
    });
    sizeUp.addEventListener('click', function () {
      if (state.sizeIndex < SIZE_LEVELS.length - 1) state.sizeIndex += 1;
      update();
    });
    saturationDown.addEventListener('click', function () {
      state.saturation = clamp(state.saturation - 25, 50, 200);
      update();
    });
    saturationUp.addEventListener('click', function () {
      state.saturation = clamp(state.saturation + 25, 50, 200);
      update();
    });
    contrast.addEventListener('click', function () {
      state.contrast = !state.contrast;
      update();
    });
    textSpacing.addEventListener('click', function () {
      state.textSpacing = !state.textSpacing;
      update();
    });
    bigCursor.addEventListener('click', function () {
      state.bigCursor = !state.bigCursor;
      update();
    });
    reduceMotion.addEventListener('click', function () {
      state.reduceMotion = !state.reduceMotion;
      update();
    });
    resetAll.addEventListener('click', function () {
      state = defaultState();
      update();
    });

    sync();
  }

  function init() {
    if (document.getElementById('mimA11yPanel')) return;
    var legacy = document.getElementById('mim-a11y-li');
    if (legacy && legacy.parentNode) legacy.parentNode.removeChild(legacy);
    applyState();
    wirePanel(buildPanel());
  }

  // Aplica preferencias lo antes posible para evitar parpadeo
  applyState();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* =========================================================
   3) Home dinámica, página de Exhibiciones y OpacNavRight
   Colecciones por ccode (952$8), exhibiciones por virtualshelves,
   temas/géneros, novedades en opacnavright y página personalizada
   de exhibiciones (Pages); consume reportes SQL. Carga con skeleton;
   en error/vacío muestra mensaje + reintento.
   ========================================================= */
(function () {
  'use strict';

  // Evita ejecutar dos veces la carga del home si el JS se inyecta duplicado
  if (window.__mimHomeInitStarted) return;
  window.__mimHomeInitStarted = true;

  var REPORT_IN_FLIGHT = {};
  var DEFAULT_SHELVES = [14, 11, 10, 5, 3, 2];
  var DEFAULT_CCODES = [
    'COL.AST',
    'CFZN',
    'COL.GEN',
    'COL.INF',
    'COL.CN',
    'MIM',
    'OBJ',
    'COL.HEM',
    'CF01',
    'LUDOTECA',
    'COL.FUN',
    'COL.AST.INF',
    'Tecnología',
    'CAV001',
    'COMIC'
  ];

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseWhitelist(value) {
    if (!value) return DEFAULT_SHELVES.slice();
    var parts = String(value).split(',');
    var ids = [];
    for (var i = 0; i < parts.length; i++) {
      var n = parseInt(parts[i], 10);
      if (!isNaN(n) && ids.indexOf(n) === -1) ids.push(n);
    }
    return ids.length ? ids : DEFAULT_SHELVES.slice();
  }

  function parseCcodeList(value) {
    if (!value) return DEFAULT_CCODES.slice();
    var parts = String(value).split(',');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var code = String(parts[i] || '').trim();
      if (code && out.indexOf(code) === -1) out.push(code);
    }
    return out.length ? out : DEFAULT_CCODES.slice();
  }

  function clearReportCache(id) {
    try {
      window.sessionStorage.removeItem(`mim_report_v4_${id}`);
      window.sessionStorage.removeItem(`mim_report_v3_${id}`);
      window.sessionStorage.removeItem(`mim_report_v2_${id}`); // limpia cachés de versiones anteriores
    } catch (e) { /* sin cache */ }
    delete REPORT_IN_FLIGHT[id];
  }

  function fetchReport(id) {
    var key = `mim_report_v4_${id}`;
    try {
      var cached = window.sessionStorage.getItem(key);
      if (cached) return Promise.resolve(JSON.parse(cached));
    } catch (e) { /* sin cache */ }

    // Deduplica peticiones en vuelo: dos bloques o dos cargas del JS
    // nunca disparan dos veces el mismo reporte.
    if (REPORT_IN_FLIGHT[id]) return REPORT_IN_FLIGHT[id];

    var promise = fetch(`/opac//cgi-bin/koha/svc/report?id=${encodeURIComponent(id)}`, {
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error(`Reporte ${id}: HTTP ${res.status}`);
      return res.json();
    }).then(function (data) {
      try { window.sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* sin cache */ }
      return data;
    });

    REPORT_IN_FLIGHT[id] = promise;
    var release = function () { delete REPORT_IN_FLIGHT[id]; };
    promise.then(release, release);
    return promise;
  }

  // Mínimo de exhibición del skeleton solo cuando el reporte viene de red.
  // Cache hit (sessionStorage) pinta directo, sin skeleton.
  var SKELETON_MIN_MS = 450;

  function nowMs() {
    return (window.performance && typeof window.performance.now === 'function')
      ? window.performance.now()
      : Date.now();
  }

  function hasCachedReport(id) {
    try {
      return !!window.sessionStorage.getItem(`mim_report_v4_${id}`);
    } catch (e) {
      return false;
    }
  }

  function waitRemaining(startedAt) {
    if (!startedAt) return Promise.resolve();
    var remaining = SKELETON_MIN_MS - (nowMs() - startedAt);
    if (remaining <= 0) return Promise.resolve();
    return new Promise(function (resolve) { window.setTimeout(resolve, remaining); });
  }

  // Pinta skeleton y marca aria-busy solo ante carga de red. Devuelve instante
  // de inicio para el mínimo de exhibición (0 si el reporte ya estaba en caché).
  function showSkeleton(container, reportId, skeletonHtml) {
    if (hasCachedReport(reportId)) return 0;
    container.innerHTML = skeletonHtml;
    container.setAttribute('aria-busy', 'true');
    return nowMs();
  }

  // Imagen completa (sin thumbnail=1): prioriza cover_imagenumber del SQL;
  // si no hay fila en cover_images, usa biblionumber sin miniatura.
  function buildHighResCoverUrl(item, fallbackBiblio) {
    var rawImgNum = item && (item.cover_imagenumber != null ? item.cover_imagenumber : item.imagenumber);
    var imageNumber = parseInt(rawImgNum, 10);
    if (!isNaN(imageNumber) && imageNumber > 0) {
      return `/cgi-bin/koha/opac-image.pl?imagenumber=${encodeURIComponent(imageNumber)}`;
    }

    var rawBiblio = fallbackBiblio != null
      ? fallbackBiblio
      : (item && (item.cover_biblionumber != null ? item.cover_biblionumber : item.biblionumber_cover));
    var biblioId = parseInt(rawBiblio, 10);
    if (!isNaN(biblioId) && biblioId > 0) {
      return `/cgi-bin/koha/opac-image.pl?biblionumber=${encodeURIComponent(biblioId)}`;
    }

    return null;
  }

  function normalizeRows(data) {
    var rows = [];
    if (Array.isArray(data)) {
      if (data.length && Array.isArray(data[0])) {
        rows = data.map(function (r) {
          // shelves: 6 cols (con cover_imagenumber) o 5 cols legacy
          if (r.length >= 6) {
            return {
              shelfnumber: r[0], shelfname: r[1], total_items: r[2],
              cover_biblionumber: r[3], cover_imagenumber: r[4], categoria_lista: r[5]
            };
          }
          if (r.length === 5 && typeof r[4] === 'string' && isNaN(parseInt(r[4], 10))) {
            return {
              shelfnumber: r[0], shelfname: r[1], total_items: r[2],
              cover_biblionumber: r[3], categoria_lista: r[4]
            };
          }
          // ccodes: 5 cols (con cover_imagenumber) o 4 cols legacy
          return {
            ccode: r[0], coleccion: r[1], total_registros: r[2],
            cover_biblionumber: r[3], cover_imagenumber: r[4]
          };
        });
      } else {
        rows = data;
      }
    } else if (data && Array.isArray(data.data)) {
      rows = normalizeRows(data.data);
    } else if (data && Array.isArray(data.rows)) {
      rows = normalizeRows(data.rows);
    }
    return rows;
  }

  function classifyShelf(item) {
    var cat = String((item && (item.categoria_lista || item.category)) || '').toLowerCase().trim();
    if (cat === 'coleccion' || cat === 'exhibicion' || cat === 'novedad') return cat;
    var name = String((item && item.shelfname) || '').toLowerCase();
    if (name.indexOf('exhibic') === 0 || name.indexOf('exposic') === 0) return 'exhibicion';
    if (name.indexOf('novedad') === 0) return 'novedad';
    return 'coleccion';
  }

  // Sin fallback de imágenes: si no hay portada en Koha no se renderiza imagen.
  // Si la URL existe pero falla, un listener captura el error y oculta la portada.
  function hideBrokenCover(img) {
    if (!img || img.tagName !== 'IMG') return;
    var parent = img.parentNode;
    if (!parent || !parent.className) return;
    var cls = ' ' + String(parent.className) + ' ';
    var isCover = cls.indexOf(' mim-cat-card__cover ') !== -1 ||
      cls.indexOf(' mim-novedades__cover ') !== -1 ||
      cls.indexOf(' mim-exh-block__cover ') !== -1 ||
      cls.indexOf(' mim-exh-item__cover ') !== -1 ||
      cls.indexOf(' mim-col-block__cover ') !== -1 ||
      cls.indexOf(' mim-col-item__cover ') !== -1;
    if (!isCover) return;
    img.style.display = 'none';
    parent.style.display = 'none';
    // En tarjetas con cuerpo, recupera el padding cuando desaparece la portada
    if (cls.indexOf(' mim-cat-card__cover ') !== -1 && parent.parentNode) {
      parent.parentNode.className = String(parent.parentNode.className || '') + ' mim-cat-card--text';
    }
  }

  function initCoverErrorHandler() {
    if (window.__mimCoverErrorBound) return;
    window.__mimCoverErrorBound = true;
    document.addEventListener('error', function (event) {
      hideBrokenCover(event && event.target);
    }, true);
  }

  function renderShelves(rows, whitelist, categoryFilter) {
    var byId = {};
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var id = parseInt(row.shelfnumber != null ? row.shelfnumber : row[0], 10);
      if (isNaN(id)) continue;
      byId[id] = {
        shelfnumber: id,
        shelfname: row.shelfname != null ? row.shelfname : row[1],
        total_items: row.total_items != null ? row.total_items : row[2],
        cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[3],
        cover_imagenumber: row.cover_imagenumber != null ? row.cover_imagenumber : row[4],
        categoria_lista: row.categoria_lista != null ? row.categoria_lista : (row[5] != null ? row[5] : row[4])
      };
    }

    var html = '';
    for (var j = 0; j < whitelist.length; j++) {
      var shelfId = whitelist[j];
      var item = byId[shelfId];
      if (!item) continue;
      var cat = classifyShelf(item);
      if (categoryFilter === 'coleccion' && cat === 'exhibicion') continue;
      if (categoryFilter === 'exhibicion' && cat !== 'exhibicion') continue;

      var name = escapeHtml(item.shelfname || `Lista ${shelfId}`);
      var total = parseInt(item.total_items, 10);
      var meta = !isNaN(total) ? `${total}${total === 1 ? ' material' : ' materiales'}` : 'Ver colección';
      var href = `/cgi-bin/koha/opac-shelves.pl?op=view&amp;shelfnumber=${encodeURIComponent(shelfId)}&amp;sortfield=title`;
      var coverSrc = buildHighResCoverUrl(item, item.cover_biblionumber);
      var coverHtml = coverSrc
        ? `\n            <div class="mim-cat-card__cover">\n              <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(item.shelfname || '')}" loading="lazy">\n            </div>`
        : '';
      var cardClass = coverSrc ? 'mim-cat-card' : 'mim-cat-card mim-cat-card--text';

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="${cardClass}" href="${href}">${coverHtml}
            <div class="mim-cat-card__body">
              <p class="mim-cat-card__title">${name}</p>
              <p class="mim-cat-card__meta">${escapeHtml(meta)}</p>
            </div>
          </a>
        </div>`;
    }

    if (!html) return '';

    var moreLabel = categoryFilter === 'exhibicion' ? 'Ver todas las exhibiciones' : 'Ver todas las listas';
    // En exhibiciones, la tarjeta "Ver todas" abre la página personalizada de Pages
    var moreHref = categoryFilter === 'exhibicion'
      ? '/cgi-bin/koha/opac-page.pl?page_id=10'
      : '/cgi-bin/koha/opac-shelves.pl?op=list&amp;public=1';
    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <a class="mim-cat-card mim-cat-card--more" href="${moreHref}">
          <div class="mim-cat-card__cover">
            <span class="mim-cat-card__more">${moreLabel}</span>
          </div> 
        </a>
      </div>`;

    return html;
  }

  function renderCcodeCollections(rows, whitelist) {
    var byCode = {};
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var rowCode = String(row.ccode != null ? row.ccode : (row.authorised_value != null ? row.authorised_value : row[0]) || '').trim();
      if (!rowCode) continue;
      byCode[rowCode] = {
        ccode: rowCode,
        coleccion: row.coleccion != null ? row.coleccion : (row.lib_opac || row.lib || row[1]),
        total_registros: row.total_registros != null ? row.total_registros : row[2],
        cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[3],
        cover_imagenumber: row.cover_imagenumber != null ? row.cover_imagenumber : row[4]
      };
    }

    var html = '';
    for (var j = 0; j < whitelist.length; j++) {
      var collectionCode = whitelist[j];
      // Solo tarjetas realmente devueltas por el reporte; sin placeholders
      // por ccode ausente (si no hay ninguna, el bloque muestra error + reintento).
      var item = byCode[collectionCode];
      if (!item) continue;
      var label = escapeHtml(item.coleccion || collectionCode);
      var total = parseInt(item.total_registros, 10);
      var meta = !isNaN(total) ? `${total}${total === 1 ? ' registro' : ' registros'}` : 'Ver colección';
      var href = `/cgi-bin/koha/opac-search.pl?limit=ccode:${encodeURIComponent(collectionCode)}`;
      var coverSrc = buildHighResCoverUrl(item, item.cover_biblionumber);
      var coverHtml = coverSrc
        ? `\n            <div class="mim-cat-card__cover">\n              <img src="${escapeHtml(coverSrc)}" alt="${label}" loading="lazy">\n            </div>`
        : '';
      var cardClass = coverSrc ? 'mim-cat-card' : 'mim-cat-card mim-cat-card--text';

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="${cardClass}" href="${href}">${coverHtml}
            <div class="mim-cat-card__body">
              <p class="mim-cat-card__title">${label}</p>
              <p class="mim-cat-card__meta">${escapeHtml(meta)}</p>
            </div>
          </a>
        </div>`;
    }

    if (!html) return '';
    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <a class="mim-cat-card mim-cat-card--more" href="/cgi-bin/koha/opac-page.pl?page_id=11">
          <div class="mim-cat-card__cover">
            <span class="mim-cat-card__more">Ver todas las colecciones</span>
          </div> 
        </a>
      </div>`;
    return html;
  }

  function normalizeSubjectRows(data) {
    var rows = [];
    if (Array.isArray(data)) {
      if (data.length && Array.isArray(data[0])) {
        rows = data.map(function (r) {
          return {
            label: String(r[0] == null ? '' : r[0]).trim(),
            count: parseInt(r[1], 10)
          };
        });
      } else {
        rows = data.map(function (r) {
          if (typeof r === 'string' || typeof r === 'number') {
            return { label: String(r).trim(), count: null };
          }
          return {
            label: String((r && (r.label || r.tema || r.name || r.subject)) || '').trim(),
            count: parseInt(r && (r.count || r.total_registros || r.total), 10)
          };
        });
      }
    } else if (data && Array.isArray(data.data)) {
      rows = normalizeSubjectRows(data.data);
    } else if (data && Array.isArray(data.rows)) {
      rows = normalizeSubjectRows(data.rows);
    }
    return rows.filter(function (r) { return r.label !== ''; });
  }

  function renderSubjects(rows, limit) {
    var html = '';
    var shown = 0;
    for (var i = 0; i < rows.length && shown < limit; i++) {
      var label = String((rows[i] && rows[i].label) || '').trim();
      if (!label) continue;
      html += `<a class="mim-tag" href="/cgi-bin/koha/opac-search.pl?idx=su&amp;q=${encodeURIComponent(label)}">${escapeHtml(label)}</a>`;
      shown++;
    }
    return html;
  }

  function renderSkeletonTags(count) {
    var total = count > 0 ? count : 12;
    var html = '';
    for (var i = 0; i < total; i++) {
      html += '<span class="mim-tag mim-tag--skeleton mim-skeleton-line" aria-hidden="true">&nbsp;</span>';
    }
    return html;
  }

  function renderSkeletonCards(count) {
    var total = count > 0 ? count : 6;
    var html = '';

    for (var i = 0; i < total; i++) {
      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <div class="mim-cat-card mim-cat-card--skeleton" aria-hidden="true">
            <div class="mim-cat-card__cover"></div>
            <div class="mim-cat-card__body">
              <p class="mim-cat-card__title mim-skeleton-line">&nbsp;</p>
              <p class="mim-cat-card__meta mim-skeleton-line">&nbsp;</p>
            </div>
          </div>
        </div>`;
    }

    return html;
  }

  function renderNovedadesSkeleton(count) {
    var total = count > 0 ? count : 3;
    var html = '';
    for (var i = 0; i < total; i++) {
      html += `
        <article class="mim-novedades__item mim-novedades__item--skeleton" aria-hidden="true">
          <div class="mim-novedades__link">
            <span class="mim-novedades__cover mim-skeleton-block"></span>
            <span class="mim-novedades__title mim-skeleton-line">&nbsp;</span>
            <span class="mim-novedades__desc mim-skeleton-line">&nbsp;</span>
            <span class="mim-novedades__desc mim-skeleton-line mim-novedades__desc--short">&nbsp;</span>
            <span class="mim-novedades__go mim-skeleton-line">&nbsp;</span>
          </div>
        </article>`;
    }
    return html;
  }

  function renderLoadError(type, onRetry) {
    var wrap = document.createElement('div');
    wrap.className = 'col-12 mim-load-error' + (type === 'novedades' ? ' mim-load-error--novedades' : '');

    var msg = document.createElement('p');
    msg.className = 'mim-load-error__message';
    msg.textContent = 'No se pudo cargar esta sección.';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline-mim btn-sm';
    btn.textContent = 'Reintentar';
    btn.addEventListener('click', function () { onRetry(); });

    wrap.appendChild(msg);
    wrap.appendChild(btn);
    return wrap;
  }

  function showLoadError(container, type, onRetry) {
    container.removeAttribute('aria-busy');
    container.innerHTML = '';
    container.appendChild(renderLoadError(type, onRetry));
  }

  function truncateText(value, max) {
    var text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    if (text.length <= max) return text;
    var cut = text.slice(0, max - 1).replace(/\s+\S*$/, '');
    return (cut || text.slice(0, max - 1)) + '…';
  }

  function normalizeNovedadesRows(data) {
    var rows = [];
    if (Array.isArray(data)) {
      if (data.length && Array.isArray(data[0])) {
        rows = data.map(function (r) {
          if (r.length >= 7) {
            return {
              biblionumber: r[0],
              titulo: r[1],
              autor: r[2],
              descripcion: r[3],
              cover_biblionumber: r[4],
              cover_imagenumber: r[5],
              fecha_lista: r[6]
            };
          }
          return {
            biblionumber: r[0],
            titulo: r[1],
            autor: r[2],
            descripcion: r[3],
            cover_biblionumber: r[4],
            fecha_lista: r[5]
          };
        });
      } else {
        rows = data;
      }
    } else if (data && Array.isArray(data.data)) {
      rows = normalizeNovedadesRows(data.data);
    } else if (data && Array.isArray(data.rows)) {
      rows = normalizeNovedadesRows(data.rows);
    }
    return rows;
  }

  function renderNovedades(rows, limit) {
    var html = '';
    var shown = 0;
    for (var i = 0; i < rows.length && shown < limit; i++) {
      var item = rows[i] || {};
      var id = parseInt(item.biblionumber, 10);
      if (isNaN(id) || id <= 0) continue;

      var rawTitle = truncateText(item.titulo || item.title || '', 90);
      var rawDesc = truncateText(item.descripcion || item.abstract || '', 140);
      var title = escapeHtml(rawTitle || `Registro ${id}`);
      var alt = escapeHtml(rawTitle ? `Portada de ${rawTitle}` : 'Portada del registro');
      var coverSrc = buildHighResCoverUrl(
        item,
        item.cover_biblionumber != null ? item.cover_biblionumber : id
      );
      var coverHtml = coverSrc
        ? `\n            <span class="mim-novedades__cover"><img src="${escapeHtml(coverSrc)}" alt="${alt}" loading="lazy"></span>`
        : '';
      var descHtml = rawDesc ? `\n          <span class="mim-novedades__desc">${escapeHtml(rawDesc)}</span>` : '';

      html += `
        <article class="mim-novedades__item">
          <a class="mim-novedades__link" href="/cgi-bin/koha/opac-detail.pl?biblionumber=${encodeURIComponent(id)}">${coverHtml}
            <span class="mim-novedades__title">${title}</span>${descHtml}
            <span class="mim-novedades__go">Ver ficha</span>
          </a>
        </article>`;
      shown++;
    }
    return html;
  }  

  function loadNovedadesBlock(block) {
    var container = block.querySelector('[data-mim-render="novedades"]');
    if (!container) return;

    var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();
    var limit = parseInt(block.getAttribute('data-mim-limit'), 10);
    if (isNaN(limit) || limit < 1) limit = 3;

    // Vista previa local del skeleton: data-mim-report-id="skeleton"
    if (reportId === 'skeleton') {
      container.innerHTML = renderNovedadesSkeleton(limit);
      return;
    }

    var retry = function () {
      clearReportCache(reportId);
      loadNovedadesBlock(block);
    };

    if (!/^\d+$/.test(reportId)) {
      showLoadError(container, 'novedades', retry);
      return;
    }

    var startedAt = showSkeleton(container, reportId, renderNovedadesSkeleton(limit));

    fetchReport(reportId).then(function (data) {
      return waitRemaining(startedAt).then(function () {
        var html = renderNovedades(normalizeNovedadesRows(data), limit);
        container.removeAttribute('aria-busy');
        if (!html) {
          showLoadError(container, 'novedades', retry);
          return;
        }
        container.innerHTML = html;
      });
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM novedades:', err);
      waitRemaining(startedAt).then(function () {
        showLoadError(container, 'novedades', retry);
      });
    });
  }

  function initNovedades() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="novedades"]');
    if (!blocks || !blocks.length) return;
    Array.prototype.forEach.call(blocks, function (block) { loadNovedadesBlock(block); });
  }

  function loadShelfGroup(reportId, targets) {
    if (reportId === 'skeleton') {
      for (var p = 0; p < targets.length; p++) { 
        targets[p].container.innerHTML = renderSkeletonCards(targets[p].skeletonCount);
      }
      return;
    }

    var retry = function () {
      clearReportCache(reportId);
      loadShelfGroup(reportId, targets);
    };

    var startedAt = 0;
    for (var s = 0; s < targets.length; s++) { 
      var shelfStart = showSkeleton(targets[s].container, reportId, renderSkeletonCards(targets[s].skeletonCount));
      if (shelfStart) startedAt = shelfStart;
    }

    if (!/^\d+$/.test(reportId)) {
      for (var e = 0; e < targets.length; e++) showLoadError(targets[e].container, 'cards', retry);
      return;
    }

    fetchReport(reportId).then(function (data) {
      return waitRemaining(startedAt).then(function () {
        var rows = normalizeRows(data);
        for (var t = 0; t < targets.length; t++) {
          var target = targets[t];
          target.container.removeAttribute('aria-busy');
          var html = renderShelves(rows, target.whitelist, target.category);
          if (html) {
            target.container.innerHTML = html;
          } else {
            showLoadError(target.container, 'cards', retry);
          }
        }
      });
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM shelves:', err);
      waitRemaining(startedAt).then(function () {
        for (var t = 0; t < targets.length; t++) showLoadError(targets[t].container, 'cards', retry);
      });
    });
  }

  function initShelves() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="shelves"]');
    if (!blocks || !blocks.length) return;

    var groups = {};
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();
      var container = block.querySelector('[data-mim-render="shelves"]');
      if (!container || (!/^\d+$/.test(reportId) && reportId !== 'skeleton')) continue;
      if (!groups[reportId]) groups[reportId] = [];
      var whitelist = parseWhitelist(block.getAttribute('data-mim-shelves'));
      var skeletonCount = parseInt(block.getAttribute('data-mim-skeleton-count'), 10);
      groups[reportId].push({
        container: container,
        whitelist: whitelist,
        skeletonCount: (!isNaN(skeletonCount) && skeletonCount > 0) ? skeletonCount : whitelist.length,
        category: String(block.getAttribute('data-mim-category') || '').toLowerCase()
      });
    }

    Object.keys(groups).forEach(function (reportId) {
      loadShelfGroup(reportId, groups[reportId]);
    });
  }

  /* ---------------------------------------------------------
     Página personalizada de Exhibiciones (Pages / #exhibiciones-app)
     Un reporte aporta los encabezados (reporte 1) y otro los
     registros de cada exhibición, agrupados por shelfnumber.
     No altera el home: initExhibitionsPage sale si no existe el nodo.
     --------------------------------------------------------- */

  function normalizeExhibitionItemRows(data) {
    var rows = [];
    if (Array.isArray(data)) {
      if (data.length && Array.isArray(data[0])) {
        rows = data.map(function (r) {
          if (r.length >= 7) {
            return {
              shelfnumber: r[0], biblionumber: r[1], titulo: r[2], autor: r[3],
              descripcion: r[4], cover_biblionumber: r[5], cover_imagenumber: r[6]
            };
          }
          if (r.length === 6) {
            // Forma legacy de 6 columnas (sin descripcion)
            return {
              shelfnumber: r[0], biblionumber: r[1], titulo: r[2], autor: r[3],
              descripcion: null, cover_biblionumber: r[4], cover_imagenumber: r[5]
            };
          }
          return {
            shelfnumber: r[0], biblionumber: r[1], titulo: r[2], autor: r[3],
            descripcion: null, cover_biblionumber: null, cover_imagenumber: null
          };
        });
      } else {
        // Array de objetos con nombres de columna (o variantes title/author)
        rows = data.map(function (r) {
          if (!r || typeof r !== 'object') return null;
          return {
            shelfnumber: r.shelfnumber != null ? r.shelfnumber : r.shelf,
            biblionumber: r.biblionumber != null ? r.biblionumber : r.biblio,
            titulo: r.titulo != null ? r.titulo : r.title,
            autor: r.autor != null ? r.autor : r.author,
            descripcion: r.descripcion != null ? r.descripcion : r.abstract,
            cover_biblionumber: r.cover_biblionumber,
            cover_imagenumber: r.cover_imagenumber != null ? r.cover_imagenumber : r.imagenumber
          };
        }).filter(function (r) { return r !== null; });
      }
    } else if (data && Array.isArray(data.data)) {
      rows = normalizeExhibitionItemRows(data.data);
    } else if (data && Array.isArray(data.rows)) {
      rows = normalizeExhibitionItemRows(data.rows);
    }
    return rows;
  }

  function groupItemsByShelf(rows) {
    var byShelf = {};
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var shelfId = parseInt(row.shelfnumber != null ? row.shelfnumber : row[0], 10);
      var biblioId = parseInt(row.biblionumber != null ? row.biblionumber : row[1], 10);
      if (isNaN(shelfId) || shelfId <= 0 || isNaN(biblioId) || biblioId <= 0) continue;
      var key = String(shelfId);
      // Dedupe por (shelfnumber, biblionumber): un título repetido en la lista no duplica tarjetas
      var dedupeKey = key + ':' + biblioId;
      if (seen[dedupeKey]) continue;
      seen[dedupeKey] = true;
      if (!byShelf[key]) byShelf[key] = [];
      byShelf[key].push({
        biblionumber: biblioId,
        titulo: row.titulo != null ? row.titulo : row[2],
        autor: row.autor != null ? row.autor : row[3],
        descripcion: row.descripcion != null ? row.descripcion : row[4],
        cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[5],
        cover_imagenumber: row.cover_imagenumber != null ? row.cover_imagenumber : row[6]
      });
    }
    return byShelf;
  }

  function renderExhibitionItemCard(item) {
    var coverBiblio = item.cover_biblionumber != null ? item.cover_biblionumber : item.biblionumber;
    var coverSrc = buildHighResCoverUrl(item, coverBiblio);
    var title = escapeHtml(truncateText(item.titulo || item.title || '', 120) || `Registro ${item.biblionumber}`);
    var author = escapeHtml(truncateText(item.autor || item.author || '', 90));
    var href = `/cgi-bin/koha/opac-detail.pl?biblionumber=${encodeURIComponent(item.biblionumber)}`;
    var coverHtml = coverSrc
      ? `\n            <span class="mim-exh-item__cover"><img src="${escapeHtml(coverSrc)}" alt="Portada de ${title}" loading="lazy"></span>`
      : '';
    var authorHtml = author ? `\n          <p class="mim-exh-item__author">${author}</p>` : '';
    return `
        <article class="mim-exh-item">
          <a class="mim-exh-item__link" href="${href}">${coverHtml}
            <h3 class="mim-exh-item__title">${title}</h3>${authorHtml}
          </a>
        </article>`;
  }

  function renderExhibitionItemSkeletons(count) {
    var total = count > 0 ? count : 4;
    var html = '';
    for (var i = 0; i < total; i++) {
      html += `
        <div class="mim-exh-item mim-exh-item--skeleton" aria-hidden="true">
          <span class="mim-exh-item__cover mim-skeleton-block"></span>
          <span class="mim-exh-item__title mim-skeleton-line">&nbsp;</span>
          <span class="mim-exh-item__author mim-skeleton-line mim-exh-item__author--skeleton">&nbsp;</span>
        </div>`;
    }
    return html;
  }

  function renderExhibitionsSkeleton(sectionCount) {
    var total = sectionCount > 0 ? sectionCount : 2;
    var html = '';
    for (var i = 0; i < total; i++) {
      html += `
        <section class="mim-exh-block mim-exh-block--skeleton" aria-hidden="true">
          <header class="mim-exh-block__header">
            <span class="mim-exh-block__cover mim-skeleton-block"></span>
            <div class="mim-exh-block__intro">
              <span class="mim-exh-block__kicker mim-skeleton-line">&nbsp;</span>
              <span class="mim-exh-block__title mim-skeleton-line">&nbsp;</span>
              <span class="mim-exh-block__meta mim-skeleton-line">&nbsp;</span>
              <span class="mim-exh-block__btn mim-skeleton-line">&nbsp;</span>
            </div>
          </header>
          <div class="mim-exh-block__grid">${renderExhibitionItemSkeletons(4)}</div>
        </section>`;
    }
    return html;
  }

  function renderExhibitionSection(item, shelfId, itemsByShelf, itemsState) {
    var name = escapeHtml(item.shelfname || `Exhibición ${shelfId}`);
    var total = parseInt(item.total_items, 10);
    var meta = !isNaN(total) ? `${total}${total === 1 ? ' material' : ' materiales'}` : 'Exhibición';
    var href = `/cgi-bin/koha/opac-shelves.pl?op=view&amp;shelfnumber=${encodeURIComponent(shelfId)}`;
    var items = itemsByShelf[String(shelfId)] || [];
    var sectionError = itemsState === 'error' ||
      (itemsState === 'ready' && !items.length && (isNaN(total) || total > 0));

    var errorHtml = `
        <div class="col-12 mim-load-error">
          <p class="mim-load-error__message">No se pudo cargar esta sección.</p>
          <button type="button" class="btn btn-outline-mim btn-sm" data-mim-retry="exhibition-items">Reintentar</button>
        </div>`;

    var itemsHtml;
    if (sectionError) {
      itemsHtml = errorHtml;
    } else if (itemsState !== 'ready') {
      var skeletonCount = !isNaN(total) && total > 0 ? Math.min(Math.max(total, 2), 8) : 4;
      itemsHtml = renderExhibitionItemSkeletons(skeletonCount);
    } else if (items.length) {
      itemsHtml = items.map(renderExhibitionItemCard).join('');
    } else {
      itemsHtml = '<p class="mim-exh-block__empty">Esta exhibición no tiene materiales disponibles.</p>';
    } 

    return `
      <section class="mim-exh-block" data-shelfnumber="${escapeHtml(shelfId)}">
        <header class="mim-exh-block__header"> 
          <div class="mim-exh-block__intro">
            <p class="mim-exh-block__kicker">Exhibición</p>
            <h2 class="mim-exh-block__title"><a href="${href}">${name}</a></h2>
            <p class="mim-exh-block__meta">${escapeHtml(meta)}</p>
            <a class="btn mim-exh-block__btn" href="${href}">Ver exhibición completa</a>
          </div>
        </header>
        <div class="mim-exh-block__grid">${itemsHtml}
        </div>
      </section>`;
  }

  function loadExhibitionsPage(block) {
    var container = block.querySelector('[data-mim-render="exhibiciones"]');
    if (!container) return;

    var shelvesId = String(block.getAttribute('data-mim-report-id') || '').trim();
    var itemsId = String(block.getAttribute('data-mim-items-report-id') || '').trim();
    var whitelist = parseWhitelist(block.getAttribute('data-mim-shelves'));
    var category = String(block.getAttribute('data-mim-category') || 'exhibicion').toLowerCase();
    var sectionCount = parseInt(block.getAttribute('data-mim-skeleton-count'), 10);
    if (isNaN(sectionCount) || sectionCount < 1) sectionCount = Math.min(whitelist.length, 2);

    var state = block.__mimExhibitionsState;
    if (!state) {
      state = block.__mimExhibitionsState = {
        shelves: null, shelvesError: false, items: null, itemsError: false
      };
    }

    // Instantes de inicio de cada skeleton (0 = sin skeleton / reporte en caché)
    var shelvesSkeletonAt = 0;
    var itemsSkeletonAt = 0;

    function retryShelves() {
      clearReportCache(shelvesId);
      state.shelves = null;
      state.shelvesError = false;
      shelvesSkeletonAt = 0;
      itemsSkeletonAt = 0;
      paint();
      requestShelves();
    }

    function retryItems() {
      clearReportCache(itemsId);
      state.items = null;
      state.itemsError = false;
      itemsSkeletonAt = 0;
      paint();
      requestItems();
    }

    function paint() {
      if (state.shelvesError) {
        showLoadError(container, 'exhibiciones', retryShelves);
        return;
      }
      if (state.shelves === null) {
        if (!shelvesSkeletonAt) {
          shelvesSkeletonAt = showSkeleton(container, shelvesId, renderExhibitionsSkeleton(sectionCount));
        }
        return;
      }

      var shelfRows = normalizeRows(state.shelves);
      var byId = {};
      for (var i = 0; i < shelfRows.length; i++) {
        var row = shelfRows[i] || {};
        var id = parseInt(row.shelfnumber != null ? row.shelfnumber : row[0], 10);
        if (isNaN(id)) continue;
        byId[id] = {
          shelfnumber: id,
          shelfname: row.shelfname != null ? row.shelfname : row[1],
          total_items: row.total_items != null ? row.total_items : row[2],
          cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[3],
          cover_imagenumber: row.cover_imagenumber != null ? row.cover_imagenumber : row[4],
          categoria_lista: row.categoria_lista != null ? row.categoria_lista : (row[5] != null ? row[5] : row[4])
        };
      }

      var itemsByShelf = state.items === null ? {} : groupItemsByShelf(normalizeExhibitionItemRows(state.items));
      var itemsState = state.itemsError ? 'error' : (state.items === null ? 'loading' : 'ready');
      if (itemsState === 'loading' && !itemsSkeletonAt && !hasCachedReport(itemsId)) {
        itemsSkeletonAt = nowMs();
      }
      var html = '';
      for (var j = 0; j < whitelist.length; j++) {
        var shelfId = whitelist[j];
        var item = byId[shelfId];
        if (!item) continue;
        if (category === 'exhibicion' && classifyShelf(item) !== 'exhibicion') continue;
        html += renderExhibitionSection(item, shelfId, itemsByShelf, itemsState);
      }

      if (!html) {
        showLoadError(container, 'exhibiciones', retryShelves);
        return;
      }
      container.innerHTML = html;
      if (itemsState === 'loading') {
        container.setAttribute('aria-busy', 'true');
      } else {
        container.removeAttribute('aria-busy');
      }
      var retryBtns = container.querySelectorAll('[data-mim-retry="exhibition-items"]');
      Array.prototype.forEach.call(retryBtns, function (btn) {
        btn.addEventListener('click', function () { retryItems(); });
      });
    }

    function requestShelves() {
      if (!/^\d+$/.test(shelvesId)) {
        state.shelvesError = true;
        paint();
        return;
      }
      fetchReport(shelvesId).then(function (data) {
        return waitRemaining(shelvesSkeletonAt).then(function () {
          state.shelves = data;
          paint();
        });
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM exhibiciones:', err);
        waitRemaining(shelvesSkeletonAt).then(function () {
          state.shelvesError = true;
          paint();
        });
      });
    }

    function requestItems() {
      if (!/^\d+$/.test(itemsId)) {
        state.itemsError = true;
        paint();
        return;
      }
      fetchReport(itemsId).then(function (data) {
        return waitRemaining(itemsSkeletonAt).then(function () {
          state.items = data;
          paint();
        });
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM exhibiciones (ítems):', err);
        waitRemaining(itemsSkeletonAt).then(function () {
          state.itemsError = true;
          paint();
        });
      });
    }

    paint();
    requestShelves();
    requestItems();
  }

  function initExhibitionsPage() {
    var block = document.getElementById('exhibiciones-app');
    if (!block) return;
    loadExhibitionsPage(block);
  }

  function loadCcodeBlock(block) {
    var container = block.querySelector('[data-mim-render="ccode-collections"]');
    if (!container) return;
    var whitelist = parseCcodeList(block.getAttribute('data-mim-ccodes'));
    var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();

    // Vista previa local del skeleton: data-mim-report-id="skeleton"
    if (reportId === 'skeleton') {
      container.innerHTML = renderSkeletonCards(whitelist.length);
      return;
    }

    var retry = function () {
      clearReportCache(reportId);
      loadCcodeBlock(block);
    };

    if (!/^\d+$/.test(reportId)) {
      showLoadError(container, 'cards', retry);
      return;
    }

    var startedAt = showSkeleton(container, reportId, renderSkeletonCards(whitelist.length));

    fetchReport(reportId).then(function (data) {
      return waitRemaining(startedAt).then(function () {
        var rows = normalizeRows(data);
        var html = renderCcodeCollections(rows, whitelist);
        container.removeAttribute('aria-busy');
        if (html) {
          container.innerHTML = html;
        } else {
          showLoadError(container, 'cards', retry);
        }
      });
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM ccode collections:', err);
      waitRemaining(startedAt).then(function () {
        showLoadError(container, 'cards', retry);
      });
    });
  }

  function initCcodeCollections() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="ccode-collections"]');
    if (!blocks || !blocks.length) return;
    Array.prototype.forEach.call(blocks, function (block) { loadCcodeBlock(block); });
  }

  function loadSubjectsBlock(block) {
    var container = block.querySelector('[data-mim-render="subjects"]');
    if (!container) return;
    var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();
    var limit = parseInt(block.getAttribute('data-mim-limit'), 10);
    if (isNaN(limit) || limit < 1) limit = 12;

    // Vista previa local del skeleton: data-mim-report-id="skeleton"
    if (reportId === 'skeleton') {
      container.innerHTML = renderSkeletonTags(limit);
      return;
    }

    var retry = function () {
      clearReportCache(reportId);
      loadSubjectsBlock(block);
    };

    if (!/^\d+$/.test(reportId)) {
      showLoadError(container, 'cards', retry);
      return;
    }

    var startedAt = showSkeleton(container, reportId, renderSkeletonTags(limit));

    fetchReport(reportId).then(function (data) {
      return waitRemaining(startedAt).then(function () {
        var html = renderSubjects(normalizeSubjectRows(data), limit);
        container.removeAttribute('aria-busy');
        if (!html) {
          showLoadError(container, 'cards', retry);
          return;
        }
        container.innerHTML = html;
      });
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM subjects:', err);
      waitRemaining(startedAt).then(function () {
        showLoadError(container, 'cards', retry);
      });
    });
  }

  function initSubjects() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="subjects"]');
    if (!blocks || !blocks.length) return;
    Array.prototype.forEach.call(blocks, function (block) { loadSubjectsBlock(block); });
  }

/* ---------------------------------------------------------
     Página personalizada de Colecciones (Pages / #colecciones-app)
     Reutiliza el reporte SQL de colecciones permanentes (ccode)
     usado en el home y respeta la misma estructura de tarjetas.
     --------------------------------------------------------- */

  function parseOptionalCcodeList(value) {
    if (value == null || String(value).trim() === '') return null;
    var parts = String(value).split(',');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var code = String(parts[i] || '').trim();
      if (code && out.indexOf(code) === -1) out.push(code);
    }
    return out.length ? out : null;
  }

  function renderCollectionsPageCards(rows, whitelist) {
    var byCode = {};
    var orderedItems = [];

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var rowCode = String(
        row.ccode != null
          ? row.ccode
          : (row.authorised_value != null ? row.authorised_value : row[0]) || ''
      ).trim();
      if (!rowCode) continue;

      var normalized = {
        ccode: rowCode,
        coleccion: row.coleccion != null ? row.coleccion : (row.lib_opac || row.lib || row[1]),
        total_registros: row.total_registros != null ? row.total_registros : row[2],
        cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[3],
        cover_imagenumber: row.cover_imagenumber != null ? row.cover_imagenumber : row[4]
      };

      byCode[rowCode.toLowerCase()] = normalized;
      orderedItems.push(normalized);
    }

    var itemsToRender = [];
    if (Array.isArray(whitelist) && whitelist.length) {
      for (var j = 0; j < whitelist.length; j++) {
        var code = whitelist[j];
        var item = byCode[String(code).toLowerCase()];
        if (item) {
          itemsToRender.push(item);
        }
      }
    } else {
      itemsToRender = orderedItems;
    }

    if (!itemsToRender.length) return '';

    var html = '';
    for (var k = 0; k < itemsToRender.length; k++) {
      var item = itemsToRender[k];
      var label = escapeHtml(item.coleccion || item.ccode);
      var total = parseInt(item.total_registros, 10);
      var meta = !isNaN(total)
        ? `${total}${total === 1 ? ' registro' : ' registros'}`
        : 'Ver colección';
      var href = `/cgi-bin/koha/opac-search.pl?limit=ccode:${encodeURIComponent(item.ccode)}`;
      var coverSrc = buildHighResCoverUrl(item, item.cover_biblionumber);
      var coverHtml = coverSrc
        ? `\n            <div class="mim-cat-card__cover">\n              <img src="${escapeHtml(coverSrc)}" alt="${label}" loading="lazy">\n            </div>`
        : '';
      var cardClass = coverSrc ? 'mim-cat-card' : 'mim-cat-card mim-cat-card--text';

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="${cardClass}" href="${href}">${coverHtml}
            <div class="mim-cat-card__body">
              <p class="mim-cat-card__title">${label}</p>
              <p class="mim-cat-card__meta">${escapeHtml(meta)}</p>
            </div>
          </a>
        </div>`;
    }

    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <a class="mim-cat-card mim-cat-card--more" href="/cgi-bin/koha/opac-page.pl?page_id=11">
          <div class="mim-cat-card__cover">
            <span class="mim-cat-card__more">Ver todas las colecciones</span>
          </div>
        </a>
      </div>`;

    return html;
  }

  function loadCollectionsPage(block) {
    var container = block.querySelector('[data-mim-render="colecciones-page"]');
    if (!container) return;

    var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();
    var whitelist = parseOptionalCcodeList(block.getAttribute('data-mim-ccodes'));
    var skeletonCount = parseInt(block.getAttribute('data-mim-skeleton-count'), 10);
    if (isNaN(skeletonCount) || skeletonCount < 1) {
      skeletonCount = whitelist ? whitelist.length : 8;
    } 

    var retry = function () {
      clearReportCache(reportId);
      loadCollectionsPage(block);
    };

    if (reportId === 'skeleton') {
      container.innerHTML = renderSkeletonCards(skeletonCount);
      return;
    }

    if (!/^\d+$/.test(reportId)) {
      showLoadError(container, 'cards', retry);
      return;
    }

    var startedAt = showSkeleton(container, reportId, renderSkeletonCards(skeletonCount));

    fetchReport(reportId).then(function (data) {
      return waitRemaining(startedAt).then(function () {
        var rows = normalizeRows(data);
        var html = renderCollectionsPageCards(rows, whitelist);
        container.removeAttribute('aria-busy');
        if (!html) {
          showLoadError(container, 'cards', retry);
          return;
        }
        container.innerHTML = html;
      });
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM colecciones página:', err);
      waitRemaining(startedAt).then(function () {
        showLoadError(container, 'cards', retry);
      });
    });
  }

  function initCollectionsPage() {
    var block = document.getElementById('colecciones-app');
    if (!block) return;
    loadCollectionsPage(block);
  }

  function init() {
    initCoverErrorHandler();
    initSubjects();
    initShelves();
    initExhibitionsPage();
    initCollectionsPage();
    initCcodeCollections();
    initNovedades();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* =========================================================
   4) Buscador
   Etiqueta "Todo el catálogo", placeholder alineado a la izquierda
   y orden real: input, selector, botón (también para el foco con Tab).
   ========================================================= */
(function () {
  'use strict';

  var ORDER_CLASSES = [
    'order-1', 'order-2', 'order-3', 'order-4', 'order-5',
    'order-sm-1', 'order-sm-2', 'order-sm-3', 'order-sm-4', 'order-sm-5'
  ];

  function columnOf(el) {
    return el && el.closest ? el.closest('.col, [class*="col-"]') : null;
  }

  function clearOrder(col) {
    ORDER_CLASSES.forEach(function (cls) {
      col.classList.remove(cls);
    });
  }

  function reorder(form) {
    var row = form && form.querySelector('.row');
    var q = document.getElementById('translControl1');
    var sel = document.getElementById('masthead_search');
    var btn = document.getElementById('searchsubmit');
    if (!row || !q || !sel || !btn) return;

    var qCol = columnOf(q);
    var selCol = columnOf(sel);
    var btnCol = columnOf(btn);
    if (!qCol || !selCol || !btnCol) return;

    [qCol, selCol, btnCol].forEach(clearOrder);

    row.appendChild(qCol);
    row.appendChild(selCol);
    row.appendChild(btnCol);
  }

  function init() {
    reorder(document.getElementById('searchform'));

    var opt = document.querySelector('#masthead_search option[value=""]');
    if (opt) opt.textContent = 'Todo el catálogo';
    var q = document.getElementById('translControl1');
    if (q) { q.placeholder = 'Busca por título, autor o tema'; q.style.textAlign = 'left'; }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* =========================================================
   5) Cuenta / login
   Textos "Ingresar a tu cuenta" y "¿Olvidaste tu contraseña?".
   ========================================================= */
(function () {
  'use strict';

  function init() {
    var legend = document.querySelector('#login legend');
    if (legend && /ingrese a su cuenta/i.test(legend.textContent)) legend.textContent = 'Ingresar a tu cuenta';

    var links = document.querySelectorAll('a[href*="opac-password-recovery.pl"]');
    Array.prototype.forEach.call(links, function (el) {
      if (/olvid/i.test(el.textContent)) {
        el.textContent = '¿Olvidaste tu contraseña?';
        el.setAttribute('aria-label', '¿Olvidaste tu contraseña?');
      }
    });

    var loginLabel = document.querySelector('a.loginModal-trigger .userlabel');
    if (loginLabel) loginLabel.textContent = 'Ingresar a tu cuenta';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
