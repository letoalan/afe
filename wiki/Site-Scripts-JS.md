# Scripts interactifs du site (`js/*.js`)

Documentation exhaustive de chaque fichier et de chaque fonction côté client.

---

## `js/render.js` (`window.AFE_RENDER`)
Construit le DOM de manière sûre (via `textContent`) à partir des fichiers `js/data-*.js`.

- **`createEl(tag, className, text)`**
  - *Paramètres* : `tag` (`string`), `className` (`string`), `text` (`string`).
  - *Retour* : `HTMLElement`.
  - *Rôle* : Instancie une balise HTML et injecte le texte sans interprétation HTML (prévention XSS).
- **`buildPhotoFigure(photo)`**
  - *Paramètres* : `photo` (`Object` contenant `src`, `alt`, `caption`, `lightboxCaption`, `contain`, `cat`).
  - *Retour* : `HTMLElement` (`<figure>`).
  - *Rôle* : Crée une vignette photo avec attributs `data-lightbox` et chargement différé `loading="lazy"`.
- **`buildArticleSection(art)`**
  - *Paramètres* : `art` (`Object` issu de `window.AFE_ARTICLES`).
  - *Retour* : `HTMLElement` (`<section class="tab-panel is-visible">`).
  - *Rôle* : Assemble l'en-tête d'article, la colonne texte (paragraphes, callout, citations) et la colonne média.
- **`renderSiteContent()`**
  - *Rôle* : Injecte les articles dans `#articles-mount` et les vignettes dans `#gallery-grid`.

## `js/tabs.js` (`window.AFE_TABS`)
Gère la navigation monopage par onglets dans le header.

- **`setActiveTab(tabId, shouldScroll)`**
  - *Paramètres* : `tabId` (`string` : `'all'`, `'ornithologie'`, `'biotope'`, `'lichens'`, `'carte'`), `shouldScroll` (`boolean`).
  - *Rôle* : Met à jour les classes `.is-active` / `aria-pressed` des boutons, bascule `.is-visible` sur les panneaux, synchronise le hash URL (`history.replaceState`) et déclenche `AFE_MAP.refreshSize()`.
- **`initTabs()`**
  - *Rôle* : Branche les clics sur `.nav-btn[data-tab]`, `[data-tab-jump]` et `[data-tab-link]`, et restaure l'onglet indiqué par `window.location.hash`.

## `js/map.js` (`window.AFE_MAP`)
Affiche la carte interactive Leaflet et son repli SVG hors-ligne.

- **`renderOfflineFallbackMap(container)`**
  - *Paramètres* : `container` (`HTMLElement`).
  - *Rôle* : Injecte une carte SVG interactive de la Glane dont les 3 repères renvoient vers les onglets.
- **`initMap()`**
  - *Rôle* : Initialise Leaflet sur `#glane-map`, charge les tuiles CARTO, bascule vers le repli SVG en cas d'erreur réseau (`tileerror >= 4`), place les 3 marqueurs et configure `#map-reset-btn`.
- **`refreshSize()`**
  - *Rôle* : Appelle `mapInstance.invalidateSize()` après un changement d'onglet.

## `js/lightbox.js` (`window.AFE_LIGHTBOX`)
Gère les filtres de la galerie et la fenêtre modale photo.

- **`initGalleryFilters()`** : Filtre les vignettes de `#gallery-grid` par attribut `data-cat` lors des clics sur `.filter-btn[data-filter]`.
- **`initLightbox()`** : Ouvre `#lightbox` au clic sur `[data-lightbox]` et le ferme via `#lightbox-close`, le fond sombre ou la touche `Escape`.
  - **`closeLightbox()`** (interne) : Retire `.is-open` et vide `src`.

## `js/main.js`
- **`bootstrapSite()`** : Appelle dans l'ordre `AFE_RENDER.renderSiteContent()`, `AFE_TABS.initTabs()`, `AFE_LIGHTBOX.initGalleryFilters()`, `AFE_LIGHTBOX.initLightbox()` et `AFE_MAP.initMap()`.
