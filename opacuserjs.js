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
   3) Home dinámica
   Colecciones por ccode (952$8), exhibiciones por virtualshelves y
   temas/géneros curados; consume reportes SQL con fallback estático.
   ========================================================= */
(function () {
  'use strict';

  var MIM_SUBJECTS = {
    temas: ['Arte', 'Ciencia', 'Memoria', 'Patrimonio', 'Infancia', 'Astronomía'],
    generos: ['Novela', 'Ciencia ficción', 'Cuento', 'Poesía', 'Historieta', 'Fanzine']
  };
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

  function fetchReport(id) {
    var key = `mim_report_${id}`;
    try {
      var cached = window.sessionStorage.getItem(key);
      if (cached) return Promise.resolve(JSON.parse(cached));
    } catch (e) { /* sin cache */ }

    return fetch(`/cgi-bin/koha/svc/report?id=${encodeURIComponent(id)}`, {
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error(`Reporte ${id}: HTTP ${res.status}`);
      return res.json();
    }).then(function (data) {
      try { window.sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* sin cache */ }
      return data;
    });
  }

  function normalizeRows(data) {
    var rows = [];
    if (Array.isArray(data)) {
      if (data.length && Array.isArray(data[0])) {
        rows = data.map(function (r) {
          // soporta: shelves (5 cols) o ccodes (4 cols)
          if (r.length >= 5) return { shelfnumber: r[0], shelfname: r[1], total_items: r[2], cover_biblionumber: r[3], categoria_lista: r[4] };
          return { ccode: r[0], coleccion: r[1], total_registros: r[2], cover_biblionumber: r[3] };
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
    var coverBiblio = item && (item.cover_biblionumber != null ? item.cover_biblionumber : item.biblionumber_cover);
    var coverId = parseInt(coverBiblio, 10);
    if (!isNaN(coverId) && coverId > 0) {
      return {
        src: `/cgi-bin/koha/opac-image.pl?thumbnail=1&biblionumber=${encodeURIComponent(coverId)}`,
        alt: (item && item.shelfname ? item.shelfname : 'Colección Mediateca MIM')
      };
    }
    return MIM_SHELF_IMAGES[shelfId] || MIM_SHELF_IMAGE_DEFAULT;
  }

  function ccodeImage(item, code) {
    var coverBiblio = item && item.cover_biblionumber;
    var coverId = parseInt(coverBiblio, 10);
    if (!isNaN(coverId) && coverId > 0) {
      return {
        src: `/cgi-bin/koha/opac-image.pl?thumbnail=1&biblionumber=${encodeURIComponent(coverId)}`,
        alt: (item && (item.coleccion || item.lib) ? (item.coleccion || item.lib) : 'Colección Mediateca MIM')
      };
    }
    return MIM_CCODE_IMAGES[code] || MIM_CCODE_IMAGE_DEFAULT;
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
        categoria_lista: row.categoria_lista != null ? row.categoria_lista : row[4]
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
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">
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
    html += `
      <div class="col-6 col-md-4 col-xl-3">
        <a class="mim-cat-card mim-cat-card--more" href="/cgi-bin/koha/opac-shelves.pl?op=list&amp;public=1">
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
        cover_biblionumber: row.cover_biblionumber != null ? row.cover_biblionumber : row[3]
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
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(label)}" loading="lazy">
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

  function renderSubjects(subjects) {
    var html = '';
    for (var i = 0; i < subjects.length; i++) {
      var label = String(subjects[i] || '').trim();
      if (!label) continue;
      html += `<a class="mim-tag" href="/cgi-bin/koha/opac-search.pl?idx=su&amp;q=${encodeURIComponent(label)}">${escapeHtml(label)}</a>`;
    }
    return html;
  }

  function initShelves() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="shelves"]');
    if (!blocks || !blocks.length) return;

    var groups = {};
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();
      var container = block.querySelector('[data-mim-render="shelves"]');
      if (!container || !reportId || !/^\d+$/.test(reportId)) continue;
      if (!groups[reportId]) groups[reportId] = [];
      groups[reportId].push({
        container: container,
        whitelist: parseWhitelist(block.getAttribute('data-mim-shelves')),
        category: String(block.getAttribute('data-mim-category') || '').toLowerCase()
      });
    }

    Object.keys(groups).forEach(function (reportId) {
      fetchReport(reportId).then(function (data) {
        var rows = normalizeRows(data);
        var targets = groups[reportId];
        for (var t = 0; t < targets.length; t++) {
          var target = targets[t];
          var html = renderShelves(rows, target.whitelist, target.category);
          if (html) target.container.innerHTML = html;
        }
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM shelves:', err);
      });
    });
  }

  function initCcodeCollections() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="ccode-collections"]');
    if (!blocks || !blocks.length) return;

    Array.prototype.forEach.call(blocks, function (block) {
      var container = block.querySelector('[data-mim-render="ccode-collections"]');
      if (!container) return;
      var whitelist = parseCcodeList(block.getAttribute('data-mim-ccodes'));
      var reportId = String(block.getAttribute('data-mim-report-id') || '').trim();

      // Fallback: render desde whitelist local (enlaces permanentes por ccode) si no hay reporte
      if (!reportId || !/^\d+$/.test(reportId)) {
        container.innerHTML = renderCcodeCollections([], whitelist);
        return;
      }

      fetchReport(reportId).then(function (data) {
        var rows = normalizeRows(data);
        var html = renderCcodeCollections(rows, whitelist);
        if (html) container.innerHTML = html;
      }).catch(function (err) {
        if (window.console && console.error) console.error('MIM ccode collections:', err);
        container.innerHTML = renderCcodeCollections([], whitelist); // fallback con enlaces permanentes
      });
    });
  }

  function initSubjects() {
    var blocks = document.querySelectorAll('[data-mim-dynamic="subjects"]');
    if (!blocks || !blocks.length) return;
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var container = block.querySelector('[data-mim-render="subjects"]');
      if (!container) continue;
      var key = String(block.getAttribute('data-mim-subjects') || 'temas').toLowerCase();
      var list = MIM_SUBJECTS[key] || MIM_SUBJECTS.temas || [];
      var html = renderSubjects(list);
      if (html) container.innerHTML = html;
    }
  }

  function init() {
    initSubjects();
    initShelves();
    initCcodeCollections();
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

    var forgot = document.querySelector('#forgotpassword-main a, .forgotpassword a[href*="password-recovery"]');
    if (forgot && /olvid/i.test(forgot.textContent)) forgot.textContent = '¿Olvidaste tu contraseña?';

    var loginLabel = document.querySelector('a.loginModal-trigger .userlabel');
    if (loginLabel) loginLabel.textContent = 'Ingresar a tu cuenta';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
