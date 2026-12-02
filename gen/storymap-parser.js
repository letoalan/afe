/* ============================================================================
 * Fichier : gen/storymap-parser.js
 * Rôle    : Analyse les JSON et exports HTML issus du projet NewStoryMaps.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Transforme un titre ou nom de fichier en identifiant URL sûr (slug).
   * @param {string} str - Chaîne source.
   * @returns {string} Slug en minuscules sans accents.
   */
  function slugify(str) {
    return String(str || 'article')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'article';
  }

  /**
   * Déduit un titre thématique si le titre brut est générique (ex: "Article AFE").
   * @param {Array<Object>} blocks - Blocs extraits de l'article.
   * @param {string} fallbackName - Nom du fichier d'origine sans extension.
   * @returns {string} Titre lisible pour l'onglet de navigation.
   */
  function inferTitleFromContent(blocks, fallbackName) {
    const first = blocks.find((b) => b.kind === 'paragraph' || b.kind === 'callout')?.text || '';
    if (/ornitholog|oiseaux|soupape/i.test(first)) return 'Atelier Ornithologie';
    if (/biotope|feuilles\s+mortes/i.test(first)) return 'Le Biotope en automne';
    if (/lichen/i.test(first)) return 'Protocole Lichens Go';
    const firstSentence = first.split(/[.!?\n]/)[0].trim();
    return (firstSentence && firstSentence.length <= 65) ? firstSentence : fallbackName;
  }

  /**
   * Extrait les blocs textuels et médias d'une structure NewStoryMaps "pages".
   * @param {Object} jsonObj - Objet storymap-data complet.
   * @param {Object|null} charterHint - Charte extraite du fichier.
   * @param {Set<string>} boilerSet - Textes modèles à filtrer.
   * @param {Function} registerImageFn - Callback d'enregistrement des images.
   * @param {string} sourceFilename - Nom du fichier source.
   * @returns {{blocks: Array, titleCandidates: Array, author: string, dateText: string}}
   */
  function parseRichPages(jsonObj, charterHint, boilerSet, registerImageFn, sourceFilename) {
    const CP = global.GenCharterParser;
    const blocks = [];
    const titleCandidates = [];
    let author = jsonObj.author || '';
    let dateText = '';

    for (const page of jsonObj.pages) {
      const pageBlocks = Array.isArray(page.blocks) ? page.blocks : [];
      // Vérifie si la page contient au moins un texte ou une image réelle
      const hasContent = pageBlocks.some((b) => {
        if (b.type === 'image') return !!(b.data?.url || b.data?.images?.length);
        if (b.type === 'map') return false;
        return ((b.data?.text || '').trim().length > 0);
      });
      if (!hasContent) continue;

      for (const b of pageBlocks) {
        const txt = (b.data?.text || '').trim();
        if (b.type === 'title') {
          if (!txt) continue;
          if (/^article\s+rédigé\s+par/i.test(txt)) author = txt;
          else if ((b.data?.level === 1 || !titleCandidates.length) && txt !== charterHint?.project?.name) titleCandidates.push(txt);
          else if (txt !== charterHint?.project?.name) blocks.push({ kind: 'subheading', text: txt });
        } else if (b.type === 'text') {
          if (!txt) continue;
          if (/^fait\s+le\s*:/i.test(txt)) { dateText = txt.replace(/\n+/g, ' '); continue; }
          if (/^AFE\s*\d{4}$/i.test(txt)) { dateText = dateText || txt; continue; }
          blocks.push({ kind: 'paragraph', text: txt });
        } else if (b.type === 'callout') {
          if (!txt || CP.isLikelyBoilerplate(txt, boilerSet)) continue;
          blocks.push({ kind: (txt.includes('«') || txt.includes('"')) ? 'quote' : 'callout', text: txt });
        } else if (b.type === 'image') {
          const urls = [];
          if (b.data?.url) urls.push(b.data.url);
          for (const u of b.data?.images || []) {
            if (typeof u === 'string' && !urls.includes(u)) urls.push(u);
          }
          for (const u of urls) {
            const ref = registerImageFn(u, sourceFilename);
            if (ref) blocks.push({ kind: 'image', photoId: ref.id, caption: b.data?.caption || '' });
          }
        }
      }
    }
    return { blocks, titleCandidates, author, dateText };
  }

  /**
   * Extrait les points géolocalisés depuis maps[].layers[].features[].
   * @param {Object} jsonObj - Objet storymap-data.
   * @param {string} sourceFilename - Nom du fichier source.
   * @returns {Array<{title: string, coords: number[], desc: string}>}
   */
  function extractMapPoints(jsonObj, sourceFilename) {
    const pts = [];
    for (const mp of jsonObj.maps || []) {
      for (const ly of mp.layers || []) {
        for (const ft of ly.features || []) {
          if (ft.geometryType === 'Point' && Array.isArray(ft.coordinates) && ft.coordinates.length >= 2) {
            pts.push({
              title: ft.name || jsonObj.title || sourceFilename,
              coords: [Number(ft.coordinates[1]), Number(ft.coordinates[0])],
              desc: jsonObj.subtitle || sourceFilename
            });
          }
        }
      }
    }
    return pts;
  }

  /**
   * Point d'entrée de parsing d'un JSON NewStoryMaps (rich-document ou steps).
   * @param {Object} jsonObj - JSON NewStoryMaps parsé.
   * @param {string} sourceFilename - Nom du fichier d'origine.
   * @param {Function} registerImageFn - Callback d'enregistrement des médias.
   * @returns {Object} Article normalisé prêt pour la génération.
   */
  function parseNewStoryMapsJson(jsonObj, sourceFilename, registerImageFn) {
    const CP = global.GenCharterParser;
    const charterHint = CP.extractCharterFields(jsonObj);
    const boilerSet = CP.buildBoilerplateSet(charterHint);
    let blocks = [];
    let titleCandidates = [];
    let author = jsonObj.author || '';
    let dateText = '';
    const mapPoints = extractMapPoints(jsonObj, sourceFilename);

    if (Array.isArray(jsonObj.pages) && jsonObj.pages.length) {
      const res = parseRichPages(jsonObj, charterHint, boilerSet, registerImageFn, sourceFilename);
      blocks = res.blocks;
      titleCandidates = res.titleCandidates;
      author = res.author;
      dateText = res.dateText;
    } else if (Array.isArray(jsonObj.steps) || Array.isArray(jsonObj.chapters)) {
      const list = jsonObj.steps || jsonObj.chapters;
      for (const st of list) {
        if (st.title) blocks.push({ kind: 'subheading', text: st.title });
        if (st.description || st.text) blocks.push({ kind: 'paragraph', text: st.description || st.text });
        const imgUrl = st.media?.url || st.image || st.photo;
        if (imgUrl) {
          const ref = registerImageFn(imgUrl, sourceFilename);
          if (ref) blocks.push({ kind: 'image', photoId: ref.id, caption: st.title || '' });
        }
        const center = st.camera?.center || st.location;
        if (Array.isArray(center) && center.length >= 2) {
          mapPoints.push({ title: st.title || sourceFilename, coords: [Number(center[1]), Number(center[0])], desc: (st.description || '').slice(0, 140) });
        }
      }
    }

    const firstSub = blocks.find((b) => b.kind === 'subheading')?.text;
    const rawTitle = titleCandidates[0] || jsonObj.title || '';
    const baseName = sourceFilename.replace(/\.(html?|json)$/i, '');
    let finalTitle = rawTitle;
    if (!finalTitle || (charterHint && finalTitle === charterHint.project.name) || finalTitle === 'Article AFE') {
      finalTitle = firstSub || inferTitleFromContent(blocks, baseName);
    }

    return {
      id: slugify(baseName + '-' + finalTitle.slice(0, 24)),
      sourceFilename,
      sourceType: 'NewStoryMaps',
      title: finalTitle,
      subtitle: author || dateText || jsonObj.subtitle || '',
      blocks,
      mapPoints,
      charterHint
    };
  }

  global.GenStoryMapParser = { slugify, inferTitleFromContent, parseRichPages, extractMapPoints, parseNewStoryMapsJson };
})(window);
