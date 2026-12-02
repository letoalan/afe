/* ============================================================================
 * Fichier : gen/templates-css.js
 * Rôle    : Génère les feuilles CSS modulaires du site exporté (<= 200 l.).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Génère css/tokens.css à partir des couleurs et polices de la charte.
   * @param {Object} charter - Charte graphique active.
   * @returns {string} Contenu CSS commenté ligne à ligne.
   */
  function buildTokensCss(charter) {
    const c = charter.colors;
    const t = charter.typography;
    const l = charter.layout;
    return [
      '/* ==========================================================================',
      ' * Fichier : css/tokens.css — Variables visuelles issues de la charte.',
      ' * ========================================================================== */',
      ':root {',
      `  --color-primary: ${c.primary || '#327845'}; /* Couleur principale */`,
      `  --color-secondary: ${c.secondary || '#8C5C32'}; /* Couleur secondaire */`,
      `  --color-text: ${c.text || '#253D2C'}; /* Couleur du texte */`,
      `  --color-bg: ${c.background || '#FFFFFF'}; /* Fond de page */`,
      `  --color-surface: ${c.surface || '#F3F4F4'}; /* Fond des encadrés */`,
      '  --color-border: rgba(37, 61, 44, 0.16); /* Bordure discrète */',
      `  --font-heading: '${t.heading.family}', 'Cormorant Garamond', Georgia, serif;`,
      `  --font-body: '${t.body.family}', 'Bodoni Moda', Georgia, serif;`,
      `  --heading-size: ${Number(t.heading.sizePx) || 32}px;`,
      `  --body-size: ${Number(t.body.sizePx) || 16}px;`,
      `  --spacing: ${Number(l.spacingPx) || 24}px; /* Espacement standard */`,
      `  --radius: ${Number(l.radiusPx) || 12}px; /* Arrondi standard */`,
      '}',
      '/* Modèle de boîte uniforme et défilement doux */',
      '*, *::before, *::after { box-sizing: border-box; }',
      'html { scroll-behavior: smooth; }',
      'body { margin: 0; padding: 0; background: var(--color-bg); color: var(--color-text); font-family: var(--font-body); font-size: var(--body-size); line-height: 1.7; }',
      'img { max-width: 100%; display: block; }',
      'h1, h2, h3 { font-family: var(--font-heading); color: var(--color-text); margin-top: 0; line-height: 1.25; }'
    ].join('\n');
  }

  /**
   * Génère css/layout.css (barre supérieure collante, bannière hero et pied de page).
   * @returns {string} Contenu CSS commenté ligne à ligne.
   */
  function buildLayoutCss() {
    return [
      '/* ==========================================================================',
      ' * Fichier : css/layout.css — En-tête, navigation, bannière photo et footer.',
      ' * ========================================================================== */',
      '.topbar { position: sticky; top: 0; z-index: 40; background: rgba(255,255,255,0.96); border-bottom: 1px solid var(--color-border); backdrop-filter: blur(8px); }',
      '.topbar-inner { max-width: 1180px; margin: 0 auto; padding: 12px var(--spacing); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }',
      '/* Cartouche opaque autour du logo (règle de lisibilité sur tout fond) */',
      '.logo-cartouche { display: inline-flex; align-items: center; gap: 12px; background: #F4F3EF; border: 1px solid var(--color-border); border-radius: var(--radius); padding: 8px 16px; text-decoration: none; color: var(--color-text); }',
      '.logo-cartouche img { height: 44px; width: auto; object-fit: contain; }',
      '.logo-title { font-family: var(--font-heading); font-weight: 700; font-size: 1.15rem; color: var(--color-primary); display: block; }',
      '.logo-sub { font-size: 0.78rem; color: var(--color-secondary); display: block; }',
      '/* Boutons de navigation par onglets */',
      '.nav-buttons { display: flex; flex-wrap: wrap; gap: 8px; }',
      '.nav-btn { border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text); font-family: var(--font-body); font-size: 0.92rem; font-weight: 600; padding: 9px 15px; border-radius: var(--radius); cursor: pointer; }',
      '.nav-btn.is-active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }',
      '/* Bannière photo pleine largeur avec voile de contraste */',
      '.hero-banner { position: relative; min-height: 360px; display: flex; align-items: flex-end; overflow: hidden; background: var(--color-primary); border-bottom: 3px solid var(--color-primary); }',
      '.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 48%; }',
      '.hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(16,28,20,0.78) 0%, rgba(16,28,20,0.38) 60%, rgba(16,28,20,0.16) 100%); }',
      '.hero-content-wrap { position: relative; z-index: 2; width: 100%; max-width: 1180px; margin: 0 auto; padding: 36px var(--spacing); display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--spacing); }',
      '.hero-card { max-width: 650px; background: rgba(255,255,255,0.94); border-left: 5px solid var(--color-primary); border-radius: var(--radius); padding: var(--spacing); box-shadow: 0 10px 28px rgba(0,0,0,0.16); }',
      '.hero-eyebrow { font-size: 0.84rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-secondary); }',
      '.hero-card h1 { font-size: clamp(1.85rem, 3vw, 2.45rem); color: var(--color-primary); margin: 6px 0 10px; }',
      '.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }',
      '.btn { display: inline-flex; align-items: center; padding: 10px 18px; border-radius: var(--radius); font-family: var(--font-body); font-weight: 700; border: 1px solid transparent; cursor: pointer; }',
      '.btn-primary { background: var(--color-primary); color: #fff; }',
      '.btn-secondary { background: var(--color-surface); color: var(--color-secondary); border-color: var(--color-secondary); }',
      '.hero-logo-badge { background: #F4F3EF; border-radius: var(--radius); padding: 12px 16px; box-shadow: 0 8px 22px rgba(0,0,0,0.15); }',
      '.hero-logo-badge img { width: 120px; height: auto; object-fit: contain; }',
      '/* Conteneur principal et pied de page sombre */',
      '.container { max-width: 1180px; margin: 0 auto; padding: calc(var(--spacing) * 1.4) var(--spacing); }',
      '.site-footer { background: var(--color-text); color: #fff; padding: var(--spacing); margin-top: calc(var(--spacing) * 1.5); }',
      '.footer-inner { max-width: 1180px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }',
      '.footer-brand { display: flex; align-items: center; gap: 14px; }',
      '.footer-logo-box { background: #000; border-radius: var(--radius); padding: 6px 10px; }',
      '.footer-logo-box img { height: 48px; width: auto; object-fit: contain; }',
      '.footer-top-link { color: #fff; text-decoration: none; border: 1px solid rgba(255,255,255,0.3); padding: 8px 14px; border-radius: var(--radius); }'
    ].join('\n');
  }

  /**
   * Génère css/components.css (articles, encadrés, citations, carte et lightbox).
   * @returns {string} Contenu CSS commenté ligne à ligne.
   */
  function buildComponentsCss() {
    return [
      '/* ==========================================================================',
      ' * Fichier : css/components.css — Articles, encadrés, galerie, carte, modale.',
      ' * ========================================================================== */',
      '.tab-panel { display: none; margin-bottom: calc(var(--spacing) * 1.6); }',
      '.tab-panel.is-visible { display: block; }',
      '.article-section { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); padding: calc(var(--spacing) * 1.25); box-shadow: 0 2px 10px rgba(0,0,0,0.05); }',
      '.section-header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; border-bottom: 2px solid var(--color-surface); padding-bottom: 14px; margin-bottom: var(--spacing); }',
      '.section-badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: var(--color-surface); color: var(--color-primary); font-size: 0.84rem; font-weight: 700; }',
      '.section-header h2 { font-size: var(--heading-size); color: var(--color-primary); margin: 6px 0 0; }',
      '.section-meta { color: var(--color-secondary); font-weight: 700; }',
      '.article-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: var(--spacing); align-items: start; }',
      '.article-prose p { margin: 0 0 14px; }',
      '.article-prose h3 { color: var(--color-secondary); margin: 18px 0 8px; }',
      '.callout-box { background: var(--color-surface); border-left: 4px solid var(--color-primary); border-radius: var(--radius); padding: 14px 18px; margin: 16px 0; }',
      '.quote-card { background: var(--color-surface); border: 1px solid var(--color-border); border-top: 3px solid var(--color-secondary); border-radius: var(--radius); padding: 14px 18px; margin: 14px 0; font-style: italic; }',
      '.media-stack { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }',
      '.photo-figure { margin: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); overflow: hidden; cursor: zoom-in; }',
      '.photo-figure img { width: 100%; height: 240px; object-fit: cover; }',
      '.photo-figure figcaption { padding: 8px 12px; font-size: 0.86rem; }',
      '.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; }',
      '.map-canvas { width: 100%; height: 390px; border-radius: var(--radius); border: 1px solid var(--color-border); overflow: hidden; background: #e8efe9; }',
      '.lightbox { position: fixed; inset: 0; z-index: 100; background: rgba(15,25,18,0.9); display: none; align-items: center; justify-content: center; padding: 20px; }',
      '.lightbox.is-open { display: flex; }',
      '.lightbox-dialog { max-width: 920px; width: 100%; background: var(--color-bg); border-radius: var(--radius); overflow: hidden; }',
      '.lightbox-dialog img { width: 100%; max-height: 76vh; object-fit: contain; background: #141e17; }',
      '.lightbox-bar { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--color-surface); }',
      '@media (max-width: 860px) { .article-grid { grid-template-columns: 1fr; } .hero-logo-badge { display: none; } }'
    ].join('\n');
  }

  global.GenTemplatesCss = { buildTokensCss, buildLayoutCss, buildComponentsCss };
})(window);
