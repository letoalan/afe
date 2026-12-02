# Site HTML et CSS

Documentation détaillée du squelette HTML et des feuilles de style modulaires.

---

## `index.html`
- **Rôle** : Fournit la structure sémantique monopage du site AFE Glane (`<= 200` lignes).
- **Sections principales** :
  - `<header class="site-header">` : Barre collante (`.topbar`) contenant le cartouche logo [logo-primary.jpg](../assets/logos/logo-primary.jpg) et les 5 boutons `.nav-btn` (`all`, `ornithologie`, `biotope`, `lichens`, `carte`), suivie de `.hero-banner` affichant [hero-glane.jpg](../assets/photos/hero-glane.jpg) et un cartouche éditorial opaque `.hero-card`.
  - `<main class="container">` : Grille de synthèse `.overview-strip`, point de montage `#articles-mount` rempli par `js/render.js`, et section `#carte` contenant `#glane-map` et `#gallery-grid`.
  - `<footer class="site-footer">` : Pied de page sombre affichant [logo-dark.jpg](../assets/logos/logo-dark.jpg) et le lien vers [generateur.html](../generateur.html).
  - `<div class="lightbox" id="lightbox">` : Modale d'agrandissement photographique.

## `css/tokens.css`
- **Rôle** : Déclare dans `:root` les variables de `afe-glane-autumn.json` (`--color-primary: #327845`, `--color-secondary: #8C5C32`, `--color-text: #253D2C`, `--color-bg: #FFFFFF`, `--color-surface: #F3F4F4`, `--spacing: 24px`, `--radius: 12px`) ainsi que la réinitialisation `box-sizing: border-box` et la typographie de base.

## `css/topbar.css`
- **Rôle** : Met en forme `.site-header`, `.topbar`, `.logo-cartouche`, `.nav-buttons` et `.nav-btn`.

## `css/hero.css`
- **Rôle** : Met en forme `.hero-banner`, `.hero-bg`, `.hero-scrim`, `.hero-card`, `.btn` et `.hero-logo-badge`.
- **Conformité charte** : Le logo et le texte d'accueil sont toujours posés sur un cartouche opaque afin de ne jamais superposer du texte brut à une photographie chargée.

## `css/sections.css`
- **Rôle** : Met en forme `.overview-strip` / `.stat-card`, `.tab-panel` (masqué par défaut, affiché avec `.is-visible`), `.article-section`, `.article-grid`, `.callout-box`, `.quotes-grid` / `.quote-card`, `.media-stack` et `.photo-figure`.

## `css/interactive.css`
- **Rôle** : Met en forme `.map-wrapper` / `.map-canvas`, `.gallery-filters` / `.filter-btn`, `.gallery-grid`, `.site-footer` / `.footer-logo-box`, `.lightbox` et les media queries responsives (`@media (max-width: 880px)` et `560px`).

## `css/generator-ui.css`
- **Rôle** : Met en forme l'interface à deux colonnes de `generateur.html` (`.layout`, `.panel`, `.dropzone`, `.form-grid`, `.item-row`, `.photo-grid`, `.preview-shell` et `iframe#preview-frame`).
