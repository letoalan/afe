/* ============================================================================
 * Fichier : js/main.js
 * Rôle    : Point d'entrée principal orchestrant le rendu et l'interactivité.
 * ============================================================================ */

(function () {
  'use strict';

  /**
   * Lance successivement l'injection DOM, les onglets, la galerie et la carte.
   */
  function bootstrapSite() {
    // 1. Génère les sections articles et les vignettes de la galerie
    if (window.AFE_RENDER) window.AFE_RENDER.renderSiteContent();
    // 2. Active les boutons de navigation par onglets dans le header
    if (window.AFE_TABS) window.AFE_TABS.initTabs();
    // 3. Active les filtres de la galerie et le zoom lightbox
    if (window.AFE_LIGHTBOX) {
      window.AFE_LIGHTBOX.initGalleryFilters();
      window.AFE_LIGHTBOX.initLightbox();
    }
    // 4. Initialise la carte interactive (avec repli SVG hors-ligne)
    if (window.AFE_MAP) window.AFE_MAP.initMap();
  }

  // Exécute le démarrage une fois le document prêt
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapSite);
  } else {
    bootstrapSite();
  }
})();
