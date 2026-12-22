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

  function init() {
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
   Menú A−/A+/100% y alto contraste; preferencias en localStorage.
   ========================================================= */
(function () {
  'use strict';

  var KEY_SIZE = 'mim_accessibility_font_size';
  var KEY_CONTRAST = 'mim_accessibility_high_contrast';
  var LEVELS = [0.9, 1, 1.1, 1.2, 1.35];
  var DEFAULT_INDEX = 1;
  var ACTIVE_CLASS = 'mim-a11y-on';

  function getStored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function setStored(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* sin persistencia */ }
  }
  function readLevelIndex() {
    var v = parseFloat(getStored(KEY_SIZE));
    if (isNaN(v)) return DEFAULT_INDEX;
    var idx = LEVELS.indexOf(v);
    return idx === -1 ? DEFAULT_INDEX : idx;
  }
  function applyFontSize(index) {
    var clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    document.documentElement.style.fontSize = `${LEVELS[clamped] * 100}%`;
    setStored(KEY_SIZE, String(LEVELS[clamped]));
    return clamped;
  }
  function applyContrast(on) {
    document.documentElement.classList.toggle('mim-high-contrast', !!on);
    setStored(KEY_CONTRAST, on ? '1' : '0');
  }

  function ensureMenu(members) {
    var li = document.getElementById('mim-a11y-li');
    if (li) return li;
    li = document.createElement('li');
    li.id = 'mim-a11y-li';
    li.className = 'nav-item dropdown mim-a11y';
    li.innerHTML = `
      <a href="#" class="nav-link dropdown-toggle" id="mimA11yToggle" role="button"
        data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false"
        title="Opciones de accesibilidad" aria-label="Opciones de accesibilidad">
        <i class="fa fa-universal-access fa-fw" aria-hidden="true"></i>
        <span class="mim-a11y-label">Accesibilidad</span>
      </a>
      <div class="dropdown-menu dropdown-menu-end p-3" aria-labelledby="mimA11yToggle" role="menu" style="min-width:15rem;">
        <div class="mim-a11y-title">Accesibilidad</div>
        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
          <span id="mimA11ySizeLabel" class="mim-a11y-value">Tamaño de texto</span>
          <div class="btn-group btn-group-sm" role="group" aria-label="Tamaño de texto">
            <button type="button" class="btn btn-outline-secondary" id="mimA11ySmaller" title="Disminuir tipografía" aria-label="Disminuir tipografía">A−</button>
            <button type="button" class="btn btn-outline-secondary" id="mimA11yResetSize" title="Restablecer tamaño de texto" aria-label="Restablecer tamaño de texto">100%</button>
            <button type="button" class="btn btn-outline-secondary" id="mimA11yBigger" title="Aumentar tipografía" aria-label="Aumentar tipografía">A+</button>
          </div>
        </div>
        <div class="form-check form-switch mb-2">
          <input class="form-check-input" type="checkbox" role="switch" id="mimA11yContrast">
          <label class="form-check-label" for="mimA11yContrast">Alto contraste</label>
        </div>
        <button type="button" class="btn btn-sm btn-outline-secondary w-100" id="mimA11yResetAll">Restablecer todo</button>
      </div>`;
    members.appendChild(li);
    return li;
  }

  function wire(li) {
    if (li.getAttribute('data-mim-a11y-ready') === '1') return;
    li.setAttribute('data-mim-a11y-ready', '1');

    var smaller = li.querySelector('#mimA11ySmaller');
    var bigger = li.querySelector('#mimA11yBigger');
    var resetSize = li.querySelector('#mimA11yResetSize');
    var resetAll = li.querySelector('#mimA11yResetAll');
    var contrast = li.querySelector('#mimA11yContrast');
    var label = li.querySelector('#mimA11ySizeLabel');
    var current = readLevelIndex();

    function updateLabel() {
      label.textContent = `Tamaño de texto: ${Math.round(LEVELS[current] * 100)}%`;
      if (contrast) contrast.checked = document.documentElement.classList.contains('mim-high-contrast');
      li.classList.toggle(ACTIVE_CLASS,
        current !== DEFAULT_INDEX || document.documentElement.classList.contains('mim-high-contrast'));
    }
    function setSize(index) { current = applyFontSize(index); updateLabel(); }

    if (smaller) smaller.addEventListener('click', function () { setSize(current - 1); });
    if (bigger) bigger.addEventListener('click', function () { setSize(current + 1); });
    if (resetSize) resetSize.addEventListener('click', function () { setSize(DEFAULT_INDEX); });
    if (contrast) contrast.addEventListener('change', function () { applyContrast(contrast.checked); updateLabel(); });
    if (resetAll) resetAll.addEventListener('click', function () {
      applyFontSize(DEFAULT_INDEX);
      applyContrast(false);
      current = DEFAULT_INDEX;
      updateLabel();
    });

    var menu = li.querySelector('.dropdown-menu');
    if (menu) menu.addEventListener('click', function (e) { e.stopPropagation(); });

    current = applyFontSize(readLevelIndex());
    applyContrast(getStored(KEY_CONTRAST) === '1');
    updateLabel();
  }

  function init() {
    var members = document.getElementById('members');
    if (!members) return;
    wire(ensureMenu(members));
  }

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
  var DEFAULT_CCODES = ['COL.AST', 'CFZN', 'COL.GEN', 'COL.INF', 'COL.CN', 'MIM'];

  // Diccionario de imágenes por shelfnumber (shelves/exhibiciones)
  var MIM_SHELF_IMAGES = {
    10: { src: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Fanzines y publicaciones independientes' },
    11: { src: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Novedades incorporadas al catálogo' },
    5:  { src: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección CONAF, documentos de patrimonio' },
    3:  { src: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Observatorios históricos' },
    2:  { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Tercer paisaje, exposición' },
    14: { src: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Mediación, recursos para mediadores' }
  };
  var MIM_SHELF_IMAGE_DEFAULT = {
    src: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=540&h=654&q=80',
    alt: 'Colección Mediateca MIM'
  };

  // Diccionario de imágenes por ccode (colecciones permanentes, 952$8)
  var MIM_CCODE_IMAGES = {
    'CAV001':       { src: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección audiovisual' },
    'COMIC':        { src: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Comiteca' },
    'COL.AST':      { src: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Cultura Astronómica' },
    'COL.CN':       { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Cultura Natural' },
    'Tecnología':   { src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Equipos y Tecnología' },
    'COL.AST.INF':  { src: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Cultura Astronómica Infantil' },
    'CFZN':         { src: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Fanzinoteca' },
    'COL.FUN':      { src: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Fundacional' },
    'COL.GEN':      { src: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección General' },
    'COL.INF':      { src: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Infantil' },
    'LUDOTECA':     { src: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Ludoteca' },
    'MIM':          { src: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección MIM Ediciones' },
    'CF01':         { src: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Colección Referencia' },
    'COL.HEM':      { src: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Hemeroteca' },
    'OBJ':          { src: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=540&h=654&q=80', alt: 'Objetos bibliográficos' }
  };
  var MIM_CCODE_IMAGE_DEFAULT = MIM_SHELF_IMAGE_DEFAULT;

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
      window.sessionStorage.removeItem(`mim_report_v3_${id}`);
      window.sessionStorage.removeItem(`mim_report_v2_${id}`); // limpia caché de versión anterior
    } catch (e) { /* sin cache */ }
    delete REPORT_IN_FLIGHT[id];
  }

  function fetchReport(id) {
    var key = `mim_report_v3_${id}`;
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

  function shelfImage(item, shelfId) {
    var fallback = MIM_SHELF_IMAGES[shelfId] || MIM_SHELF_IMAGE_DEFAULT;
    var coverBiblio = item && (item.cover_biblionumber != null ? item.cover_biblionumber : item.biblionumber_cover);
    var src = buildHighResCoverUrl(item, coverBiblio);
    if (src) {
      return {
        src: src,
        alt: (item && item.shelfname ? item.shelfname : fallback.alt),
        fallbackSrc: fallback.src
      };
    }
    return { src: fallback.src, alt: fallback.alt, fallbackSrc: fallback.src };
  }

  function ccodeImage(item, code) {
    var fallback = MIM_CCODE_IMAGES[code] || MIM_CCODE_IMAGE_DEFAULT;
    var src = buildHighResCoverUrl(item, item && item.cover_biblionumber);
    if (src) {
      return {
        src: src,
        alt: (item && (item.coleccion || item.lib) ? (item.coleccion || item.lib) : fallback.alt),
        fallbackSrc: fallback.src
      };
    }
    return { src: fallback.src, alt: fallback.alt, fallbackSrc: fallback.src };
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
      var img = shelfImage(item, shelfId);

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="mim-cat-card" href="${href}">
            <div class="mim-cat-card__cover">
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" data-mim-fallback-src="${escapeHtml(img.fallbackSrc || '')}">
            </div>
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
      var item = byCode[collectionCode] || { ccode: collectionCode, coleccion: collectionCode, total_registros: null };
      var label = escapeHtml(item.coleccion || collectionCode);
      var total = parseInt(item.total_registros, 10);
      var meta = !isNaN(total) ? `${total}${total === 1 ? ' registro' : ' registros'}` : 'Ver colección';
      var href = `/cgi-bin/koha/opac-search.pl?limit=ccode:${encodeURIComponent(collectionCode)}`;
      var img = ccodeImage(item, collectionCode);

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="mim-cat-card" href="${href}">
            <div class="mim-cat-card__cover">
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(label)}" loading="lazy" data-mim-fallback-src="${escapeHtml(img.fallbackSrc || '')}">
            </div>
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
        <a class="mim-cat-card mim-cat-card--more" href="/cgi-bin/koha/opac-search.pl">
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

  function renderSkeletonCards(count, moreLabel) {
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
    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <div class="mim-cat-card mim-cat-card--more mim-cat-card--skeleton" aria-hidden="true">
          <div class="mim-cat-card__cover">
            <span class="mim-cat-card__more">${escapeHtml(moreLabel || 'Ver más')}</span>
          </div>
        </div>
      </div>`;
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

  function novedadImage(item) {
    var coverBiblio = item && item.cover_biblionumber != null ? item.cover_biblionumber : (item && item.biblionumber);
    return buildHighResCoverUrl(item, coverBiblio) || MIM_SHELF_IMAGE_DEFAULT.src;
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
      var descHtml = rawDesc ? `\n          <span class="mim-novedades__desc">${escapeHtml(rawDesc)}</span>` : '';

      html += `
        <article class="mim-novedades__item">
          <a class="mim-novedades__link" href="/cgi-bin/koha/opac-detail.pl?biblionumber=${encodeURIComponent(id)}">
            <span class="mim-novedades__cover"><img src="${escapeHtml(novedadImage(item))}" alt="${alt}" loading="lazy" data-mim-fallback-src="${escapeHtml(MIM_SHELF_IMAGE_DEFAULT.src)}"></span>
            <span class="mim-novedades__title">${title}</span>${descHtml}
            <span class="mim-novedades__go">Ver ficha</span>
          </a>
        </article>`;
      shown++;
    }
    return html;
  }

  function bindFallbackImages(container, selector, defaultSrc) {
    var images = container.querySelectorAll(selector);
    Array.prototype.forEach.call(images, function (img) {
      img.addEventListener('error', function () {
        if (img.getAttribute('data-mim-fallback') === '1') return;
        var fallback = img.getAttribute('data-mim-fallback-src') || defaultSrc;
        if (!fallback || img.src === fallback) return;
        img.setAttribute('data-mim-fallback', '1');
        img.src = fallback;
      });
    });
  }

  function bindNovedadImages(container) {
    bindFallbackImages(container, '.mim-novedades__cover img', MIM_SHELF_IMAGE_DEFAULT.src);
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

    container.innerHTML = renderNovedadesSkeleton(limit);

    fetchReport(reportId).then(function (data) {
      var html = renderNovedades(normalizeNovedadesRows(data), limit);
      if (!html) {
        showLoadError(container, 'novedades', retry);
        return;
      }
      container.innerHTML = html;
      bindNovedadImages(container);
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM novedades:', err);
      showLoadError(container, 'novedades', retry);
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
        var previewLabel = targets[p].category === 'exhibicion' ? 'Ver todas las exhibiciones' : 'Ver todas las listas';
        targets[p].container.innerHTML = renderSkeletonCards(targets[p].skeletonCount, previewLabel);
      }
      return;
    }

    var retry = function () {
      clearReportCache(reportId);
      loadShelfGroup(reportId, targets);
    };

    for (var s = 0; s < targets.length; s++) {
      var skeletonLabel = targets[s].category === 'exhibicion' ? 'Ver todas las exhibiciones' : 'Ver todas las listas';
      targets[s].container.innerHTML = renderSkeletonCards(targets[s].skeletonCount, skeletonLabel);
    }

    if (!/^\d+$/.test(reportId)) {
      for (var e = 0; e < targets.length; e++) showLoadError(targets[e].container, 'cards', retry);
      return;
    }

    fetchReport(reportId).then(function (data) {
      var rows = normalizeRows(data);
      for (var t = 0; t < targets.length; t++) {
        var target = targets[t];
        var html = renderShelves(rows, target.whitelist, target.category);
        if (html) {
          target.container.innerHTML = html;
          bindFallbackImages(target.container, '.mim-cat-card__cover img', MIM_SHELF_IMAGE_DEFAULT.src);
        } else {
          showLoadError(target.container, 'cards', retry);
        }
      }
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM shelves:', err);
      for (var t = 0; t < targets.length; t++) showLoadError(targets[t].container, 'cards', retry);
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
          // Forma legacy de 6 columnas (sin descripcion)
          return {
            shelfnumber: r[0], biblionumber: r[1], titulo: r[2], autor: r[3],
            descripcion: null, cover_biblionumber: r[4], cover_imagenumber: r[5]
          };
        });
      } else {
        rows = data;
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
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var shelfId = parseInt(row.shelfnumber != null ? row.shelfnumber : row[0], 10);
      var biblioId = parseInt(row.biblionumber != null ? row.biblionumber : row[1], 10);
      if (isNaN(shelfId) || shelfId <= 0 || isNaN(biblioId) || biblioId <= 0) continue;
      var key = String(shelfId);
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
    var coverSrc = buildHighResCoverUrl(item, coverBiblio) || MIM_SHELF_IMAGE_DEFAULT.src;
    var title = escapeHtml(truncateText(item.titulo || item.title || '', 120) || `Registro ${item.biblionumber}`);
    var author = escapeHtml(truncateText(item.autor || item.author || '', 90));
    var href = `/cgi-bin/koha/opac-detail.pl?biblionumber=${encodeURIComponent(item.biblionumber)}`;
    var authorHtml = author ? `\n          <p class="mim-exh-item__author">${author}</p>` : '';
    return `
        <article class="mim-exh-item">
          <a class="mim-exh-item__link" href="${href}">
            <span class="mim-exh-item__cover"><img src="${escapeHtml(coverSrc)}" alt="Portada de ${title}" loading="lazy" data-mim-fallback-src="${escapeHtml(MIM_SHELF_IMAGE_DEFAULT.src)}"></span>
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

  function renderExhibitionSection(item, shelfId, itemsByShelf, itemsState, onRetryItems) {
    var name = escapeHtml(item.shelfname || `Exhibición ${shelfId}`);
    var total = parseInt(item.total_items, 10);
    var meta = !isNaN(total) ? `${total}${total === 1 ? ' material' : ' materiales'}` : 'Exhibición';
    var href = `/cgi-bin/koha/opac-shelves.pl?op=view&amp;shelfnumber=${encodeURIComponent(shelfId)}`;
    var img = shelfImage(item, shelfId);
    var items = itemsByShelf[String(shelfId)] || [];
    var coverAlt = escapeHtml(img.alt || item.shelfname || name);

    var itemsHtml;
    if (itemsState === 'error') {
      itemsHtml = `
        <div class="col-12 mim-load-error">
          <p class="mim-load-error__message">No se pudo cargar esta sección.</p>
          <button type="button" class="btn btn-outline-mim btn-sm" data-mim-retry="exhibition-items">Reintentar</button>
        </div>`;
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
          <a class="mim-exh-block__cover" href="${href}" aria-label="Ver exhibición ${name}">
            <img src="${escapeHtml(img.src)}" alt="${coverAlt}" loading="lazy" data-mim-fallback-src="${escapeHtml(img.fallbackSrc || MIM_SHELF_IMAGE_DEFAULT.src)}">
          </a>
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

    function retryShelves() {
      clearReportCache(shelvesId);
      state.shelves = null;
      state.shelvesError = false;
      paint();
      requestShelves();
    }

    function retryItems() {
      clearReportCache(itemsId);
      state.items = null;
      state.itemsError = false;
      paint();
      requestItems();
    }

    function paint() {
      if (state.shelvesError) {
        showLoadError(container, 'exhibiciones', retryShelves);
        return;
      }
      if (state.shelves === null) {
        container.innerHTML = renderExhibitionsSkeleton(sectionCount);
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
      var html = '';
      for (var j = 0; j < whitelist.length; j++) {
        var shelfId = whitelist[j];
        var item = byId[shelfId];
        if (!item) continue;
        if (category === 'exhibicion' && classifyShelf(item) !== 'exhibicion') continue;
        html += renderExhibitionSection(item, shelfId, itemsByShelf, itemsState, retryItems);
      }

      if (!html) {
        showLoadError(container, 'exhibiciones', retryShelves);
        return;
      }
      container.innerHTML = html;
      var retryBtns = container.querySelectorAll('[data-mim-retry="exhibition-items"]');
      Array.prototype.forEach.call(retryBtns, function (btn) {
        btn.addEventListener('click', function () { retryItems(); });
      });
      bindFallbackImages(container, '.mim-exh-block__cover img', MIM_SHELF_IMAGE_DEFAULT.src);
      bindFallbackImages(container, '.mim-exh-item__cover img', MIM_SHELF_IMAGE_DEFAULT.src);
    }

    function requestShelves() {
      if (!/^\d+$/.test(shelvesId)) {
        state.shelvesError = true;
        paint();
        return;
      }
      fetchReport(shelvesId).then(function (data) {
        state.shelves = data;
        paint();
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM exhibiciones:', err);
        state.shelvesError = true;
        paint();
      });
    }

    function requestItems() {
      if (!/^\d+$/.test(itemsId)) {
        state.itemsError = true;
        paint();
        return;
      }
      fetchReport(itemsId).then(function (data) {
        state.items = data;
        paint();
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM exhibiciones (ítems):', err);
        state.itemsError = true;
        paint();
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
      container.innerHTML = renderSkeletonCards(whitelist.length, 'Ver todas las colecciones');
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

    container.innerHTML = renderSkeletonCards(whitelist.length, 'Ver todas las colecciones');

    fetchReport(reportId).then(function (data) {
      var rows = normalizeRows(data);
      var html = renderCcodeCollections(rows, whitelist);
      if (html) {
        container.innerHTML = html;
        bindFallbackImages(container, '.mim-cat-card__cover img', MIM_CCODE_IMAGE_DEFAULT.src);
      } else {
        showLoadError(container, 'cards', retry);
      }
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM ccode collections:', err);
      showLoadError(container, 'cards', retry);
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

    container.innerHTML = renderSkeletonTags(limit);

    fetchReport(reportId).then(function (data) {
      var html = renderSubjects(normalizeSubjectRows(data), limit);
      if (!html) {
        showLoadError(container, 'cards', retry);
        return;
      }
      container.innerHTML = html;
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM subjects:', err);
      showLoadError(container, 'cards', retry);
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
      var img = ccodeImage(item, item.ccode);

      html += `
        <div class="col-6 col-md-4 col-xl-3">
          <a class="mim-cat-card" href="${href}">
            <div class="mim-cat-card__cover">
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(label)}" loading="lazy" data-mim-fallback-src="${escapeHtml(img.fallbackSrc || '')}">
            </div>
            <div class="mim-cat-card__body">
              <p class="mim-cat-card__title">${label}</p>
              <p class="mim-cat-card__meta">${escapeHtml(meta)}</p>
            </div>
          </a>
        </div>`;
    }

    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <a class="mim-cat-card mim-cat-card--more" href="/cgi-bin/koha/opac-search.pl">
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
      container.innerHTML = renderSkeletonCards(skeletonCount, 'Ver todas las colecciones');
      return;
    }

    if (!/^\d+$/.test(reportId)) {
      showLoadError(container, 'cards', retry);
      return;
    }

    container.innerHTML = renderSkeletonCards(skeletonCount, 'Ver todas las colecciones');

    fetchReport(reportId).then(function (data) {
      var rows = normalizeRows(data);
      var html = renderCollectionsPageCards(rows, whitelist);
      if (!html) {
        showLoadError(container, 'cards', retry);
        return;
      }
      container.innerHTML = html;
      bindFallbackImages(container, '.mim-cat-card__cover img', MIM_CCODE_IMAGE_DEFAULT.src);
    }).catch(function (err) {
      if (window.console && console.error) console.error('MIM colecciones página:', err);
      showLoadError(container, 'cards', retry);
    });
  }

  function initCollectionsPage() {
    var block = document.getElementById('colecciones-app');
    if (!block) return;
    loadCollectionsPage(block);
  }

  function init() {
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
