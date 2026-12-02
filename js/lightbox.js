/* ============================================================================
 * Fichier : js/lightbox.js
 * Rôle    : Gère les filtres thématiques de la galerie et la fenêtre modale.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Initialise les boutons de filtrage par catégorie sur la galerie.
   */
  function initGalleryFilters() {
    const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const galleryItems = Array.from(document.querySelectorAll('#gallery-grid [data-cat]'));

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Récupère le filtre demandé ("all", "glane", "ornitho", "lichens")
        const filter = btn.dataset.filter;
        // Met en surbrillance le bouton de filtre sélectionné
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        // Affiche ou masque chaque vignette selon sa catégorie
        galleryItems.forEach((item) => {
          item.style.display = (filter === 'all' || item.dataset.cat === filter) ? '' : 'none';
        });
      });
    });
  }

  /**
   * Initialise la fenêtre modale d'agrandissement photographique (lightbox).
   */
  function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lightbox-close');
    if (!lightbox || !lbImg || !lbCap || !lbClose) return;

    /** Ferme la modale et vide l'attribut src pour libérer la mémoire. */
    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lbImg.src = '';
    }

    // Ouvre la modale lorsqu'un utilisateur clique sur une figure photo
    document.querySelectorAll('[data-lightbox]').forEach((fig) => {
      fig.addEventListener('click', () => {
        lbImg.src = fig.dataset.src || '';
        lbImg.alt = fig.querySelector('img')?.alt || '';
        lbCap.textContent = fig.dataset.caption || '';
        lightbox.classList.add('is-open');
      });
    });

    // Fermeture via le bouton, le clic sur le fond sombre ou la touche Échap
    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }

  global.AFE_LIGHTBOX = { initGalleryFilters, initLightbox };
})(window);
