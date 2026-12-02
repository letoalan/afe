/* ============================================================================
 * Fichier : js/tabs.js
 * Rôle    : Gère la navigation par onglets, le défilement doux et l'URL hash.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Active un onglet donné ("all", "ornithologie", "biotope", "lichens", "carte").
   * @param {string} tabId - Identifiant de l'onglet à afficher.
   * @param {boolean} shouldScroll - Défile vers la section cible si true.
   */
  function setActiveTab(tabId, shouldScroll) {
    // Récupère tous les boutons de navigation et panneaux d'onglets
    const navButtons = Array.from(document.querySelectorAll('.nav-btn[data-tab]'));
    const panels = Array.from(document.querySelectorAll('.tab-panel[data-panel]'));

    // Met à jour l'état visuel et ARIA de chaque bouton du header
    navButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Affiche soit tous les panneaux ("all"), soit uniquement l'onglet demandé
    panels.forEach((panel) => {
      const show = tabId === 'all' || panel.dataset.panel === tabId;
      panel.classList.toggle('is-visible', show);
    });

    // Synchronise l'ancre URL sans provoquer de saut brutal du navigateur
    const nextHash = tabId === 'all' ? '#accueil' : '#' + tabId;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
    }

    // Fait défiler jusqu'au contenu ou jusqu'à l'article sélectionné
    if (shouldScroll) {
      const target = tabId === 'all'
        ? document.getElementById('contenu')
        : document.getElementById(tabId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Recalcule la taille de la carte Leaflet si elle vient d'être rendue visible
    if (global.AFE_MAP && typeof global.AFE_MAP.refreshSize === 'function') {
      if (tabId === 'all' || tabId === 'carte') {
        global.AFE_MAP.refreshSize();
      }
    }
  }

  /**
   * Initialise les écouteurs sur les boutons du header, cartes et liens.
   */
  function initTabs() {
    // Clic sur les boutons principaux du menu collant
    document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveTab(btn.dataset.tab, btn.dataset.tab !== 'all');
      });
    });

    // Clic sur les cartes de synthèse, boutons du hero et liens logo/footer
    document.querySelectorAll('[data-tab-jump], [data-tab-link]').forEach((el) => {
      el.addEventListener('click', (event) => {
        const targetTab = el.dataset.tabJump || el.dataset.tabLink;
        if (!targetTab) return;
        if (el.tagName === 'A') event.preventDefault();
        setActiveTab(targetTab, true);
      });
    });

    // Restaure l'onglet correspondant à l'ancre URL au chargement initial
    const initialHash = window.location.hash.replace('#', '');
    if (['ornithologie', 'biotope', 'lichens', 'carte'].includes(initialHash)) {
      setActiveTab(initialHash, false);
    }
  }

  // Expose les fonctions pour l'initialisation et la carte interactive
  global.AFE_TABS = { setActiveTab, initTabs };
})(window);
