/* ============================================================================
 * Fichier : gen/templates-js.js
 * Rôle    : Génère les scripts JS modulaires du site exporté (<= 200 lignes).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Génère js/render.js pour le site exporté (rendu sécurisé des articles et galerie).
   * @returns {string} Code JS commenté ligne à ligne.
   */
  function buildRenderJs() {
    return [
      '/* ==========================================================================',
      ' * Fichier : js/render.js — Génère le DOM des articles et de la galerie.',
      ' * ========================================================================== */',
      '(function (global) {',
      "  'use strict';",
      '  /** Crée un nœud DOM avec classe et texte échappé (protection XSS). */',
      '  function el(tag, cls, txt) {',
      '    const node = document.createElement(tag);',
      '    if (cls) node.className = cls;',
      '    if (txt) node.textContent = txt;',
      '    return node;',
      '  }',
      '  /** Construit une vignette photographique cliquable pour la lightbox. */',
      '  function buildFigure(src, cap, alt) {',
      "    const fig = el('figure', 'photo-figure');",
      "    fig.setAttribute('data-lightbox', 'true');",
      '    fig.dataset.src = src;',
      "    fig.dataset.caption = cap || '';",
      "    const img = document.createElement('img');",
      "    img.src = src; img.alt = alt || cap || ''; img.loading = 'lazy';",
      '    fig.appendChild(img);',
      "    if (cap) fig.appendChild(el('figcaption', '', cap));",
      '    return fig;',
      '  }',
      '  /** Injecte tous les articles de window.SITE_ARTICLES dans #articles-mount. */',
      '  function renderAll() {',
      "    const mount = document.getElementById('articles-mount');",
      '    const photoMap = global.SITE_PHOTO_MAP || {};',
      '    (global.SITE_ARTICLES || []).forEach((art, idx) => {',
      "      const sec = el('section', 'tab-panel is-visible');",
      '      sec.id = art.id; sec.dataset.panel = art.id;',
      "      const card = el('div', 'article-section');",
      "      const hdr = el('div', 'section-header');",
      "      const left = el('div');",
      "      left.appendChild(el('span', 'section-badge', 'Article ' + (idx + 1) + ' · ' + art.sourceType));",
      "      left.appendChild(el('h2', '', art.title));",
      '      hdr.appendChild(left);',
      "      if (art.subtitle) hdr.appendChild(el('span', 'section-meta', art.subtitle));",
      '      card.appendChild(hdr);',
      "      const prose = el('div', 'article-prose');",
      "      const media = el('div', 'media-stack');",
      '      (art.blocks || []).forEach((b) => {',
      "        if (b.kind === 'subheading') prose.appendChild(el('h3', '', b.text));",
      "        else if (b.kind === 'paragraph') prose.appendChild(el('p', '', b.text));",
      "        else if (b.kind === 'callout') { const box = el('div', 'callout-box'); box.appendChild(el('p', '', b.text)); prose.appendChild(box); }",
      "        else if (b.kind === 'quote') prose.appendChild(el('blockquote', 'quote-card', b.text));",
      "        else if (b.kind === 'image' && photoMap[b.photoId]) { const p = photoMap[b.photoId]; media.appendChild(buildFigure(p.src, b.caption || p.caption, art.title)); }",
      '      });',
      "      const grid = el('div', media.children.length ? 'article-grid' : '');",
      '      grid.appendChild(prose);',
      '      if (media.children.length) grid.appendChild(media);',
      '      card.appendChild(grid); sec.appendChild(card); mount.appendChild(sec);',
      '    });',
      "    const gMount = document.getElementById('gallery-grid');",
      '    if (gMount) (global.SITE_GALLERY || []).forEach((p) => gMount.appendChild(buildFigure(p.src, p.caption || p.name, p.name)));',
      '  }',
      '  global.SITE_RENDER = { el, buildFigure, renderAll };',
      '})(window);'
    ].join('\n');
  }

  /**
   * Génère js/app.js (navigation par onglets, lightbox et carte interactive).
   * @param {string} primaryColor - Couleur principale pour les marqueurs carte.
   * @returns {string} Code JS commenté ligne à ligne.
   */
  function buildAppJs(primaryColor) {
    return [
      '/* ==========================================================================',
      ' * Fichier : js/app.js — Onglets, modale lightbox et carte interactive.',
      ' * ========================================================================== */',
      '(function (global) {',
      "  'use strict';",
      '  let mapInstance = null;',
      '  /** Active un onglet et recalcule la taille de la carte si visible. */',
      '  function setTab(tabId, scroll) {',
      "    document.querySelectorAll('.nav-btn[data-tab]').forEach((b) => {",
      '      const on = b.dataset.tab === tabId;',
      "      b.classList.toggle('is-active', on);",
      "      b.setAttribute('aria-pressed', on ? 'true' : 'false');",
      '    });',
      "    document.querySelectorAll('.tab-panel[data-panel]').forEach((p) => {",
      "      p.classList.toggle('is-visible', tabId === 'all' || p.dataset.panel === tabId);",
      '    });',
      '    if (scroll) {',
      "      const target = tabId === 'all' ? document.getElementById('contenu') : document.getElementById(tabId);",
      "      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });",
      '    }',
      "    if (mapInstance && (tabId === 'all' || tabId === 'carte-galerie')) setTimeout(() => mapInstance.invalidateSize(), 160);",
      '  }',
      '  /** Initialise la carte Leaflet ou un schéma SVG en mode hors-ligne. */',
      '  function initMap() {',
      '    const pts = global.SITE_MAP_POINTS || [];',
      "    const el = document.getElementById('site-map');",
      '    if (!el || !pts.length) return;',
      '    if (global.L) {',
      '      mapInstance = global.L.map(el, { scrollWheelZoom: false }).setView(pts[0].coords, 15);',
      "      global.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(mapInstance);",
      '      const bounds = pts.map((pt) => {',
      `        global.L.circleMarker(pt.coords, { radius: 9, fillColor: '${primaryColor}', color: '#fff', weight: 3, fillOpacity: 0.95 })`,
      "          .addTo(mapInstance).bindPopup('<strong>' + pt.title + '</strong><br>' + pt.desc);",
      '        return pt.coords;',
      '      });',
      '      if (bounds.length > 1) mapInstance.fitBounds(bounds, { padding: [45, 45], maxZoom: 17 });',
      '    } else {',
      "      el.innerHTML = '<div style=\"padding:24px\"><strong>Points relevés :</strong><ul>' + pts.map((p) => '<li>' + p.title + '</li>').join('') + '</ul></div>';",
      '    }',
      '  }',
      '  /** Démarre le rendu, la navigation et la fenêtre modale photo. */',
      '  function init() {',
      '    if (global.SITE_RENDER) global.SITE_RENDER.renderAll();',
      "    document.querySelectorAll('.nav-btn[data-tab]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab, b.dataset.tab !== 'all')));",
      "    document.querySelectorAll('[data-tab-jump], [data-tab-link]').forEach((a) => a.addEventListener('click', (e) => { if (a.tagName === 'A') e.preventDefault(); setTab(a.dataset.tabJump || a.dataset.tabLink, true); }));",
      "    const lb = document.getElementById('lightbox'), lbImg = document.getElementById('lightbox-img'), lbCap = document.getElementById('lightbox-caption');",
      "    document.querySelectorAll('[data-lightbox]').forEach((f) => f.addEventListener('click', () => { lbImg.src = f.dataset.src; lbCap.textContent = f.dataset.caption || ''; lb.classList.add('is-open'); }));",
      "    document.getElementById('lightbox-close').addEventListener('click', () => lb.classList.remove('is-open'));",
      "    lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('is-open'); });",
      '    initMap();',
      '  }',
      "  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();",
      '})(window);'
    ].join('\n');
  }

  global.GenTemplatesJs = { buildRenderJs, buildAppJs };
})(window);
