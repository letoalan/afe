/* ============================================================================
 * Fichier : js/map.js
 * Rôle    : Initialise la carte Leaflet des 3 stations avec repli SVG hors-ligne.
 * ============================================================================ */

(function (global) {
  'use strict';

  // Référence interne vers l'instance Leaflet si elle est active
  let mapInstance = null;

  /**
   * Affiche une carte vectorielle SVG interactive lorsque Leaflet/tuiles échouent.
   * @param {HTMLElement} container - Élément hôte de la carte.
   */
  function renderOfflineFallbackMap(container) {
    // Injecte un schéma vectoriel fidèle de la vallée de la Glane avec 3 repères
    container.innerHTML = [
      '<svg class="offline-map-svg" viewBox="0 0 800 410" xmlns="http://www.w3.org/2000/svg" aria-label="Carte schématique hors-ligne de la Glane">',
      '  <rect width="800" height="410" fill="#eef3ef"/>',
      '  <path d="M0,250 C140,210 260,290 420,235 C560,185 670,225 800,190 L800,245 C670,280 560,240 420,290 C260,345 140,265 0,305 Z" fill="#76a2a2" opacity="0.65"/>',
      '  <path d="M40,65 Q210,30 390,95 T760,80" fill="none" stroke="#8C5C32" stroke-width="3" stroke-dasharray="7 6" opacity="0.55"/>',
      '  <text x="26" y="34" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#253D2C">Vallée de la Glane · Saint-Junien (mode hors-ligne)</text>',
      '  <text x="580" y="228" font-family="Georgia, serif" font-size="14" font-style="italic" fill="#253D2C">La Glane</text>',
      '  <g data-jump="ornithologie" style="cursor:pointer"><circle cx="320" cy="185" r="16" fill="#327845" stroke="#fff" stroke-width="3"/><text x="320" y="190" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">1</text><rect x="342" y="168" width="198" height="32" rx="8" fill="#fff" stroke="#327845"/><text x="352" y="189" font-size="13" fill="#253D2C">1. Ornithologie (45.9040, 0.9025)</text></g>',
      '  <g data-jump="biotope" style="cursor:pointer"><circle cx="265" cy="120" r="16" fill="#8C5C32" stroke="#fff" stroke-width="3"/><text x="265" y="125" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">2</text><rect x="287" y="103" width="184" height="32" rx="8" fill="#fff" stroke="#8C5C32"/><text x="297" y="124" font-size="13" fill="#253D2C">2. Biotope (45.9044, 0.9024)</text></g>',
      '  <g data-jump="lichens" style="cursor:pointer"><circle cx="485" cy="312" r="16" fill="#327845" stroke="#fff" stroke-width="3"/><text x="485" y="317" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">3</text><rect x="507" y="295" width="198" height="32" rx="8" fill="#fff" stroke="#327845"/><text x="517" y="316" font-size="13" fill="#253D2C">3. Lichens Go (45.9040, 0.9027)</text></g>',
      '</svg>'
    ].join('\n');

    // Rend chaque repère SVG cliquable pour ouvrir l'article correspondant
    container.querySelectorAll('[data-jump]').forEach((pin) => {
      pin.addEventListener('click', () => {
        if (global.AFE_TABS) global.AFE_TABS.setActiveTab(pin.dataset.jump, true);
      });
    });
  }

  /**
   * Initialise la carte Leaflet avec les points de window.AFE_MAP_POINTS.
   */
  function initMap() {
    const container = document.getElementById('glane-map');
    const resetBtn = document.getElementById('map-reset-btn');
    const points = global.AFE_MAP_POINTS || [];
    if (!container || !points.length) return;

    // Bascule immédiatement sur le repli SVG si Leaflet n'est pas chargé
    if (!global.L) {
      renderOfflineFallbackMap(container);
      return;
    }

    try {
      // Crée la carte centrée sur la vallée de la Glane à Saint-Junien
      mapInstance = global.L.map('glane-map', { scrollWheelZoom: false }).setView([45.90412, 0.90255], 17);
      const tiles = global.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(mapInstance);

      // Surveille les erreurs réseau sur les tuiles pour activer le mode hors-ligne
      let tileErrorCount = 0;
      tiles.on('tileerror', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 4 && mapInstance) {
          mapInstance.remove();
          mapInstance = null;
          renderOfflineFallbackMap(container);
        }
      });

      // Ajoute les 3 marqueurs et prépare le cadrage automatique
      const bounds = [];
      points.forEach((pt, idx) => {
        bounds.push(pt.coords);
        const marker = global.L.circleMarker(pt.coords, {
          radius: 10,
          fillColor: idx === 1 ? '#8C5C32' : '#327845',
          color: '#FFFFFF',
          weight: 3,
          opacity: 1,
          fillOpacity: 0.95
        }).addTo(mapInstance);

        // Construit le contenu de la popup avec un bouton vers l'article
        const popupEl = document.createElement('div');
        popupEl.innerHTML = '<strong>' + pt.title + '</strong><br>' + pt.desc + '<br>';
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.textContent = "Voir l'article";
        jumpBtn.style.cssText = 'margin-top:6px;padding:4px 10px;border-radius:6px;border:1px solid #327845;background:#327845;color:#fff;cursor:pointer;';
        jumpBtn.addEventListener('click', () => {
          if (global.AFE_TABS) global.AFE_TABS.setActiveTab(pt.id, true);
        });
        popupEl.appendChild(jumpBtn);
        marker.bindPopup(popupEl);
      });

      // Ajuste le zoom pour englober tous les points et branche le bouton Recentrer
      mapInstance.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (mapInstance) mapInstance.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
        });
      }
    } catch (_) {
      renderOfflineFallbackMap(container);
    }
  }

  /**
   * Recalcule les dimensions de la carte après changement d'onglet.
   */
  function refreshSize() {
    if (mapInstance) {
      setTimeout(() => mapInstance.invalidateSize(), 180);
    }
  }

  global.AFE_MAP = { initMap, refreshSize, renderOfflineFallbackMap };
})(window);
