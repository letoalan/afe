/* ============================================================================
 * Fichier : gen/wiki-generator.js
 * Rôle    : Génère la documentation Wiki Markdown du site exporté (<= maxLines).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Découpe un document Markdown ou texte en fichiers respectant maxLines.
   * @param {string} basePath - Chemin de base (ex: "wiki/Fonctions-JS.md").
   * @param {string} content - Contenu textuel complet.
   * @param {number} maxLines - Nombre maximal de lignes par fichier (défaut 200).
   * @returns {Array<{path: string, data: string}>} Liste de fichiers découpés.
   */
  function splitTextByMaxLines(basePath, content, maxLines) {
    const limit = Math.max(40, Number(maxLines) || 200);
    const lines = String(content || '').split('\n');
    if (lines.length <= limit) return [{ path: basePath, data: content }];

    const dot = basePath.lastIndexOf('.');
    const stem = dot === -1 ? basePath : basePath.slice(0, dot);
    const ext = dot === -1 ? '' : basePath.slice(dot);
    const parts = [];
    let partIndex = 1;

    for (let i = 0; i < lines.length; i += limit) {
      const slice = lines.slice(i, i + limit).join('\n');
      const suffix = partIndex === 1 ? '' : `-part${partIndex}`;
      parts.push({ path: `${stem}${suffix}${ext}`, data: slice });
      partIndex += 1;
    }
    return parts;
  }

  /**
   * Génère les pages Markdown du wiki accompagnant le site statique exporté.
   * @param {Object} meta - Métadonnées du bundle généré (projet, fichiers, articles).
   * @param {number} maxLines - Limite maximale de lignes par fichier.
   * @returns {Array<{path: string, data: string}>} Entrées wiki prêtes pour le ZIP.
   */
  function buildExportWiki(meta, maxLines) {
    const homeMd = [
      `# Wiki — ${meta.projectName}`,
      '',
      `Documentation pédagogique générée automatiquement (limite : **${maxLines} lignes max** par fichier).`,
      '',
      '## Sommaire des fichiers du site',
      '- `index.html` : Squelette HTML principal (header photo, navigation par onglets, footer).',
      '- `css/tokens.css` : Variables de la charte graphique (couleurs, polices, espacement, rayon).',
      '- `css/layout.css` : Mise en page du header, du cartouche logo, de la bannière et du footer.',
      '- `css/components.css` : Styles des articles, encadrés, citations, carte, galerie et modale.',
      ...(meta.dataFiles || []).map((f) => `- \`${f}\` : Segment de données pédagogiques (articles, carte ou photos).`),
      '- `js/render.js` : Construction sécurisée du DOM des articles et de la galerie.',
      '- `js/app.js` : Gestion des onglets, du zoom lightbox et de la carte interactive.',
      '',
      '## Pages de documentation détaillées',
      '- [Architecture HTML et CSS](Architecture-HTML-CSS.md)',
      '- [Fonctions JavaScript](Fonctions-JS.md)'
    ].join('\n');

    const htmlCssMd = [
      '# Architecture HTML et CSS',
      '',
      '## `index.html`',
      '- **Header** : Barre collante (`.topbar`) avec cartouche logo opaque (`.logo-cartouche`) et boutons `.nav-btn`.',
      '- **Hero** : Bannière photo (`.hero-banner`) avec voile de contraste et carte éditoriale opaque (`.hero-card`).',
      '- **Main** : Point de montage `#articles-mount` suivi de `#carte-galerie` (si carte ou photos présentes).',
      '- **Footer** : Pied de page sombre utilisant la variante sombre du logo dans `.footer-logo-box`.',
      '',
      '## `css/tokens.css`',
      `- Couleur primaire : \`${meta.primaryColor}\` | Secondaire : \`${meta.secondaryColor}\`.`,
      `- Polices : \`${meta.headingFont}\` (titres) et \`${meta.bodyFont}\` (corps).`,
      '',
      '## `css/layout.css` & `css/components.css`',
      '- Chaque fichier reste inférieur à la limite paramétrée et commente chaque bloc de règles.'
    ].join('\n');

    const jsMd = [
      '# Fonctions JavaScript du site généré',
      '',
      '## `js/render.js`',
      '- `el(tag, cls, txt)` : Crée un élément DOM avec texte échappé via `textContent`.',
      '- `buildFigure(src, cap, alt)` : Construit une `<figure>` cliquable pour la lightbox.',
      '- `renderAll()` : Lit `window.SITE_ARTICLES`, `window.SITE_PHOTO_MAP` et `window.SITE_GALLERY` pour remplir le DOM.',
      '',
      '## `js/app.js`',
      '- `setTab(tabId, scroll)` : Bascule la visibilité des `.tab-panel` et recalcule la carte.',
      '- `initMap()` : Initialise Leaflet sur `#site-map` ou affiche un repli hors-ligne.',
      '- `init()` : Orchestre `SITE_RENDER.renderAll()`, les écouteurs d’onglets, la lightbox et la carte.',
      '',
      '## Données découpées (`js/data-chunk-*.js`)',
      `- ${meta.articleCount} article(s), ${meta.photoCount} photo(s) et ${meta.mapCount} point(s) carte répartis en ${meta.dataFiles.length} fichier(s) de données.`
    ].join('\n');

    return [
      ...splitTextByMaxLines('wiki/Home.md', homeMd, maxLines),
      ...splitTextByMaxLines('wiki/Architecture-HTML-CSS.md', htmlCssMd, maxLines),
      ...splitTextByMaxLines('wiki/Fonctions-JS.md', jsMd, maxLines)
    ];
  }

  global.GenWikiGenerator = { splitTextByMaxLines, buildExportWiki };
})(window);
