/* ============================================================================
 * Fichier : js/render.js
 * Rôle    : Construit le DOM des articles et de la galerie photo sans risque XSS.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Crée un élément DOM avec une classe optionnelle et du texte échappé.
   * @param {string} tag - Nom de la balise HTML (ex: 'p', 'div', 'h2').
   * @param {string} [className] - Classes CSS à appliquer.
   * @param {string} [text] - Contenu textuel sûr (via textContent).
   * @returns {HTMLElement} Élément créé.
   */
  function createEl(tag, className, text) {
    // Instancie l'élément demandé dans le document courant
    const el = document.createElement(tag);
    // Applique la classe CSS si fournie
    if (className) el.className = className;
    // Injecte le texte de façon sécurisée (sans interprétation HTML)
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  /**
   * Construit une figure photographique cliquable pour la lightbox.
   * @param {Object} photo - Objet photo { src, alt, caption, lightboxCaption, contain, cat }.
   * @returns {HTMLElement} Balise <figure> prête à insérer.
   */
  function buildPhotoFigure(photo) {
    // Prépare la classe CSS (mode contain optionnel pour les fiches papier)
    const cls = photo.contain ? 'photo-figure is-contain' : 'photo-figure';
    const fig = createEl('figure', cls);
    // Marque la figure comme cliquable pour le module lightbox.js
    fig.setAttribute('data-lightbox', 'true');
    fig.dataset.src = photo.src;
    fig.dataset.caption = photo.lightboxCaption || photo.fullCaption || photo.caption || '';
    if (photo.cat) fig.dataset.cat = photo.cat;

    // Crée l'image en chargement différé pour accélérer l'affichage initial
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.alt || photo.caption || '';
    img.loading = 'lazy';
    fig.appendChild(img);

    // Ajoute la légende visible sous l'image si elle existe
    if (photo.caption) {
      fig.appendChild(createEl('figcaption', '', photo.caption));
    }
    return fig;
  }

  /**
   * Construit une section complète pour un article issu de window.AFE_ARTICLES.
   * @param {Object} art - Données structurées de l'article.
   * @returns {HTMLElement} Section <section class="tab-panel is-visible">.
   */
  function buildArticleSection(art) {
    // Crée le panneau d'onglet visible par défaut dans la vue globale
    const panel = createEl('section', 'tab-panel is-visible');
    panel.id = art.id;
    panel.dataset.panel = art.id;
    panel.setAttribute('aria-labelledby', 'title-' + art.id);

    // Cadre principal blanc de l'article
    const card = createEl('div', 'article-section');
    const header = createEl('div', 'section-header');
    const titleWrap = createEl('div');
    titleWrap.appendChild(createEl('span', 'section-badge', art.badge));
    const h2 = createEl('h2', '', art.title);
    h2.id = 'title-' + art.id;
    titleWrap.appendChild(h2);
    header.appendChild(titleWrap);
    header.appendChild(createEl('span', 'section-date', art.dateLabel));
    card.appendChild(header);

    // Grille 2 colonnes : prose à gauche, médias à droite
    const grid = createEl('div', 'article-grid');
    const prose = createEl('div', 'article-prose');

    // Paragraphes d'introduction
    (art.paragraphsBefore || []).forEach((txt) => prose.appendChild(createEl('p', '', txt)));

    // Encadré pédagogique éventuel
    if (art.callout) {
      const box = createEl('div', art.callout.warm ? 'callout-box is-warm' : 'callout-box');
      box.appendChild(createEl('div', 'callout-title', art.callout.title));
      box.appendChild(createEl('p', '', art.callout.text));
      prose.appendChild(box);
    }

    // Sous-titre et paragraphes suivants éventuels
    if (art.subheading) prose.appendChild(createEl('h3', '', art.subheading));
    (art.paragraphsAfter || []).forEach((txt) => prose.appendChild(createEl('p', '', txt)));

    // Grille des citations éventuelles
    if (art.quotes && art.quotes.length) {
      if (art.quotesHeading) prose.appendChild(createEl('h3', '', art.quotesHeading));
      const qGrid = createEl('div', 'quotes-grid');
      art.quotes.forEach((q) => {
        const fig = createEl('figure', 'quote-card');
        fig.appendChild(createEl('blockquote', '', q.text));
        fig.appendChild(createEl('figcaption', '', q.author));
        qGrid.appendChild(fig);
      });
      prose.appendChild(qGrid);
    }

    // Colonne de droite regroupant les photographies
    const media = createEl('div', 'media-stack');
    if (art.mediaMain) media.appendChild(buildPhotoFigure(art.mediaMain));
    const pairs = art.mediaPairs || [];
    for (let i = 0; i < pairs.length; i += 2) {
      const pairWrap = createEl('div', 'media-pair');
      pairWrap.appendChild(buildPhotoFigure(pairs[i]));
      if (pairs[i + 1]) pairWrap.appendChild(buildPhotoFigure(pairs[i + 1]));
      media.appendChild(pairWrap);
    }

    grid.append(prose, media);
    card.appendChild(grid);
    panel.appendChild(card);
    return panel;
  }

  /**
   * Injecte les articles et la galerie dans les conteneurs de index.html.
   */
  function renderSiteContent() {
    // Insère chaque article avant la section Carte & Galerie
    const articlesMount = document.getElementById('articles-mount');
    if (articlesMount && Array.isArray(global.AFE_ARTICLES)) {
      global.AFE_ARTICLES.forEach((art) => {
        articlesMount.appendChild(buildArticleSection(art));
      });
    }

    // Remplit la grille des 12 photographies de la galerie
    const galleryMount = document.getElementById('gallery-grid');
    if (galleryMount && Array.isArray(global.AFE_GALLERY)) {
      global.AFE_GALLERY.forEach((photo) => {
        galleryMount.appendChild(buildPhotoFigure(photo));
      });
    }
  }

  // Expose la fonction pour un appel explicite après chargement des données
  global.AFE_RENDER = { renderSiteContent, createEl, buildPhotoFigure, buildArticleSection };
})(window);
