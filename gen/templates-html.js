/* ============================================================================
 * Fichier : gen/templates-html.js
 * Rôle    : Génère le squelette index.html du site exporté (<= 200 lignes).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Échappe les caractères spéciaux HTML pour prévenir toute injection.
   * @param {string} str - Chaîne brute.
   * @returns {string} Chaîne échappée.
   */
  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /**
   * Construit le document index.html complet du site statique généré.
   * @param {Object} params - Paramètres (charter, articles, dataFiles, médias).
   * @returns {string} Code HTML commenté ligne à ligne.
   */
  function buildExportIndexHtml(params) {
    const { charter, articles, dataFiles, includeMap, includeGallery, heroSrc, logoPrimaryPath, logoDarkPath } = params;
    // Boutons d'onglets du header générés à partir de la liste des articles
    const navButtons = [
      '          <button type="button" class="nav-btn is-active" data-tab="all" aria-pressed="true">Tout afficher</button>',
      ...articles.map((a, i) => `          <button type="button" class="nav-btn" data-tab="${escHtml(a.id)}" aria-pressed="false">${i + 1}. ${escHtml(a.title)}</button>`),
      ...(includeMap || includeGallery ? [`          <button type="button" class="nav-btn" data-tab="carte-galerie" aria-pressed="false">${includeMap ? 'Carte &amp; Galerie' : 'Galerie photo'}</button>`] : [])
    ].join('\n');

    // Section optionnelle regroupant la carte et la galerie photo
    const mapGalSection = (includeMap || includeGallery) ? [
      '    <section class="tab-panel is-visible" id="carte-galerie" data-panel="carte-galerie">',
      '      <div class="article-section">',
      `        <div class="section-header"><div><span class="section-badge">Exploration</span><h2>${includeMap ? 'Carte &amp; Galerie' : 'Galerie photo'}</h2></div></div>`,
      includeMap ? '        <div id="site-map" class="map-canvas" role="region" aria-label="Carte des observations"></div>' : '',
      includeGallery ? '        <h3 style="color:var(--color-primary);margin:20px 0 12px;">Galerie photographique</h3><div class="gallery-grid" id="gallery-grid"></div>' : '',
      '      </div>',
      '    </section>'
    ].filter(Boolean).join('\n') : '';

    return [
      '<!DOCTYPE html>',
      '<!-- Squelette HTML généré automatiquement (<= 200 lignes, commenté) -->',
      '<html lang="fr">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      `  <title>${escHtml(charter.project.name)}</title>`,
      '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;700&family=Cormorant+Garamond:wght@600;700&display=swap">',
      includeMap ? '  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">' : '',
      '  <link rel="stylesheet" href="css/tokens.css">',
      '  <link rel="stylesheet" href="css/layout.css">',
      '  <link rel="stylesheet" href="css/components.css">',
      '</head>',
      '<body>',
      '  <header id="accueil">',
      '    <div class="topbar"><div class="topbar-inner">',
      '      <a href="#accueil" class="logo-cartouche" data-tab-link="all">',
      logoPrimaryPath ? `        <img src="${escHtml(logoPrimaryPath)}" alt="Logo ${escHtml(charter.project.name)}">` : '',
      `        <span><span class="logo-title">${escHtml(charter.project.name)}</span><span class="logo-sub">${escHtml(charter.project.values)}</span></span>`,
      '      </a>',
      '      <nav class="nav-buttons" aria-label="Navigation principale">',
      navButtons,
      '      </nav>',
      '    </div></div>',
      '    <div class="hero-banner">',
      heroSrc ? `      <img class="hero-bg" src="${escHtml(heroSrc)}" alt="${escHtml(charter.project.name)}">` : '',
      '      <div class="hero-scrim" aria-hidden="true"></div>',
      '      <div class="hero-content-wrap"><div class="hero-card">',
      `        <span class="hero-eyebrow">${escHtml(charter.project.values)}</span>`,
      `        <h1>${escHtml(charter.project.name)}</h1>`,
      `        <p style="margin:0;">${escHtml(charter.project.description)}</p>`,
      '        <div class="hero-actions">',
      articles[0] ? `          <button type="button" class="btn btn-primary" data-tab-jump="${escHtml(articles[0].id)}">Découvrir les articles</button>` : '',
      (includeMap || includeGallery) ? `          <button type="button" class="btn btn-secondary" data-tab-jump="carte-galerie">${includeMap ? 'Carte &amp; photos' : 'Voir la galerie'}</button>` : '',
      '        </div>',
      '      </div>',
      logoPrimaryPath ? `      <div class="hero-logo-badge"><img src="${escHtml(logoPrimaryPath)}" alt=""></div>` : '',
      '      </div></div>',
      '  </header>',
      '  <main class="container" id="contenu">',
      '    <div id="articles-mount"></div>',
      mapGalSection,
      '  </main>',
      '  <footer class="site-footer"><div class="footer-inner"><div class="footer-brand">',
      logoDarkPath ? `    <div class="footer-logo-box"><img src="${escHtml(logoDarkPath)}" alt="Logo fond sombre"></div>` : '',
      `    <div><strong>${escHtml(charter.project.name)}</strong><br><span style="opacity:0.85;">${escHtml(charter.project.audience)}</span></div>`,
      '  </div><a href="#accueil" class="footer-top-link" data-tab-link="all">Haut de page</a></div></footer>',
      '  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true"><div class="lightbox-dialog"><img id="lightbox-img" src="" alt=""><div class="lightbox-bar"><span id="lightbox-caption"></span><button type="button" class="nav-btn" id="lightbox-close">Fermer</button></div></div></div>',
      includeMap ? '  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>' : '',
      ...dataFiles.map((f) => `  <script src="${escHtml(f)}"></script>`),
      '  <script src="js/render.js"></script>',
      '  <script src="js/app.js"></script>',
      '</body>',
      '</html>'
    ].filter(Boolean).join('\n');
  }

  global.GenTemplatesHtml = { escHtml, buildExportIndexHtml };
})(window);
