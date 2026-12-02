/* ============================================================================
 * Fichier : gen/html-parser.js
 * Rôle    : Analyse une page HTML organisée standard (hors NewStoryMaps).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Extrait d'éventuelles variables CSS de couleur intégrées dans les balises <style>.
   * @param {Document} doc - Document DOM parsé.
   * @param {string} title - Titre de la page.
   * @param {string} metaDesc - Description issue de la balise meta.
   * @returns {Object|null} Charte partielle ou null si aucun style détecté.
   */
  function extractInlineCssCharter(doc, title, metaDesc) {
    const CP = global.GenCharterParser;
    const styleText = Array.from(doc.querySelectorAll('style')).map((s) => s.textContent).join('\n');
    const mPri = styleText.match(/--(?:color-)?primary\s*:\s*(#[0-9a-fA-F]{3,8})/);
    const mBg = styleText.match(/--(?:color-)?bg(?:round)?\s*:\s*(#[0-9a-fA-F]{3,8})/);
    const mTxt = styleText.match(/--(?:color-)?text\s*:\s*(#[0-9a-fA-F]{3,8})/);

    if (!mPri && !mBg && !mTxt) return null;
    return {
      ...CP.DEFAULT_CHARTER,
      project: { ...CP.DEFAULT_CHARTER.project, name: title, description: metaDesc || CP.DEFAULT_CHARTER.project.description },
      colors: {
        ...CP.DEFAULT_CHARTER.colors,
        primary: mPri ? mPri[1] : CP.DEFAULT_CHARTER.colors.primary,
        background: mBg ? mBg[1] : CP.DEFAULT_CHARTER.colors.background,
        text: mTxt ? mTxt[1] : CP.DEFAULT_CHARTER.colors.text
      }
    };
  }

  /**
   * Convertit une page HTML organisée (<main>, <article>, <h1>..<img>) en article.
   * @param {string} htmlText - Code source HTML brut.
   * @param {string} sourceFilename - Nom du fichier d'origine.
   * @param {Function} registerImageFn - Callback d'enregistrement des images.
   * @returns {Object} Article normalisé prêt pour la génération.
   */
  function parseStandardHtml(htmlText, sourceFilename, registerImageFn) {
    const { slugify } = global.GenStoryMapParser;
    const doc = new DOMParser().parseFromString(htmlText, 'text/html');

    // Recherche le titre principal dans <main> / <article> ou <title>
    const titleEl = doc.querySelector('main h1, article h1, h1') || doc.querySelector('title');
    const title = (titleEl?.textContent || sourceFilename.replace(/\.html?$/i, '')).trim();
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';

    const root = doc.querySelector('main') || doc.querySelector('article') || doc.body;
    const blocks = [];

    if (root) {
      const seenImages = new Set();
      const nodes = root.querySelectorAll('h2, h3, p, blockquote, ul, ol, img');

      nodes.forEach((node) => {
        // Ignore les éléments situés dans des barres de navigation ou pieds de page
        if (node.closest('nav, footer, script, style')) return;
        const tag = node.tagName.toLowerCase();

        if (tag === 'h2' || tag === 'h3') {
          const t = node.textContent.trim();
          if (t && t !== title) blocks.push({ kind: 'subheading', text: t });
        } else if (tag === 'p') {
          if (node.closest('blockquote, figure')) return;
          const t = node.textContent.trim();
          if (t) blocks.push({ kind: 'paragraph', text: t });
        } else if (tag === 'blockquote') {
          const t = node.textContent.trim();
          if (t) blocks.push({ kind: 'quote', text: t });
        } else if (tag === 'ul' || tag === 'ol') {
          const items = Array.from(node.querySelectorAll('li')).map((li) => '• ' + li.textContent.trim()).join('\n');
          if (items) blocks.push({ kind: 'callout', text: items });
        } else if (tag === 'img') {
          const src = node.getAttribute('src') || '';
          if (!src || seenImages.has(src)) return;
          seenImages.add(src);
          const cap = node.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || node.getAttribute('alt') || '';
          const ref = registerImageFn(src, sourceFilename);
          if (ref) blocks.push({ kind: 'image', photoId: ref.id, caption: cap });
        }
      });
    }

    return {
      id: slugify(sourceFilename.replace(/\.html?$/i, '')),
      sourceFilename,
      sourceType: 'HTML standard',
      title,
      subtitle: metaDesc,
      blocks,
      mapPoints: [],
      charterHint: extractInlineCssCharter(doc, title, metaDesc)
    };
  }

  global.GenHtmlParser = { extractInlineCssCharter, parseStandardHtml };
})(window);
