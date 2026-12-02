/* ============================================================================
 * Fichier : gen/bundle-builder.js
 * Rôle    : Découpe les données (<= maxLinesPerFile) et assemble aperçu + ZIP.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Découpe les instructions JS de données en fichiers <= maxLines lignes.
   * @param {Array<string>} statements - Instructions JS atomiques.
   * @param {number} maxLines - Limite maximale de lignes par fichier.
   * @returns {Array<{path: string, data: string}>} Fichiers js/data-chunk-*.js.
   */
  function packDataChunks(statements, maxLines) {
    const limit = Math.max(40, Number(maxLines) || 200);
    const header = [
      '/* Segment de données généré automatiquement (<= ' + limit + ' lignes) */',
      'window.SITE_ARTICLES = window.SITE_ARTICLES || [];',
      'window.SITE_PHOTO_MAP = window.SITE_PHOTO_MAP || {};',
      'window.SITE_GALLERY = window.SITE_GALLERY || [];',
      'window.SITE_MAP_POINTS = window.SITE_MAP_POINTS || [];'
    ];
    const files = [];
    let current = header.slice();

    for (const stmt of statements) {
      const stmtLines = stmt.split('\n');
      if (current.length + stmtLines.length > limit && current.length > header.length) {
        files.push({ path: `js/data-chunk-${files.length + 1}.js`, data: current.join('\n') });
        current = header.slice();
      }
      current.push(...stmtLines);
    }
    if (current.length > header.length || !files.length) {
      files.push({ path: `js/data-chunk-${files.length + 1}.js`, data: current.join('\n') });
    }
    return files;
  }

  /**
   * Construit les instructions atomiques de données (articles, photos, carte).
   * @param {Array<Object>} articles - Articles nettoyés.
   * @param {Array<Object>} photos - Photos optimisées.
   * @param {Map<string, string>} pathByPhotoId - Chemins relatifs assets/photos/...
   * @param {Array<Object>} mapPoints - Points GPS agrégés.
   * @returns {Array<string>} Instructions JS prêtes à répartir en chunks.
   */
  function buildDataStatements(articles, photos, pathByPhotoId, mapPoints) {
    const stmts = [];
    photos.forEach((p) => {
      const rec = { id: p.id, src: pathByPhotoId.get(p.id), name: p.name, caption: p.caption || p.name };
      stmts.push(`window.SITE_PHOTO_MAP[${JSON.stringify(p.id)}] = ${JSON.stringify(rec)};`);
      stmts.push(`window.SITE_GALLERY.push(${JSON.stringify(rec)});`);
    });
    articles.forEach((art) => {
      const cleanArt = { id: art.id, sourceType: art.sourceType, title: art.title, subtitle: art.subtitle || '', blocks: [] };
      stmts.push(`window.SITE_ARTICLES.push(${JSON.stringify(cleanArt)});`);
      (art.blocks || []).forEach((b) => {
        stmts.push(`window.SITE_ARTICLES[window.SITE_ARTICLES.length - 1].blocks.push(${JSON.stringify(b)});`);
      });
    });
    mapPoints.forEach((pt) => stmts.push(`window.SITE_MAP_POINTS.push(${JSON.stringify(pt)});`));
    return stmts;
  }

  /**
   * Assemble tout le bundle exportable (CSS, JS, HTML, médias et Wiki <= maxLines).
   * @param {Object} state - État global de l'application générateur.
   * @returns {Object} Bundle complet { indexHtml, previewHtml, zipEntries, assetCount, textFilesSummary }.
   */
  function generateStaticSiteBundle(state) {
    const CP = global.GenCharterParser;
    const TC = global.GenTemplatesCss;
    const TJ = global.GenTemplatesJs;
    const TH = global.GenTemplatesHtml;
    const WG = global.GenWikiGenerator;
    const { slugify } = global.GenStoryMapParser;
    const maxLines = Math.max(60, Math.min(200, Number(state.options.maxLinesPerFile) || 200));
    const charter = state.charter;

    const boiler = CP.buildBoilerplateSet(charter);
    const articles = state.articles.map((art) => state.options.cleanBoilerplate
      ? { ...art, blocks: art.blocks.filter((b) => (b.kind !== 'callout' && b.kind !== 'paragraph') || !CP.isLikelyBoilerplate(b.text, boiler)) }
      : art);

    const assetFiles = [];
    const pathByPhotoId = new Map();
    const logoP = state.logos.primary || state.logos.light || state.logos.dark || null;
    const logoD = state.logos.dark || logoP;
    const logoPrimaryPath = logoP ? `assets/logos/logo-primary.${logoP.ext}` : '';
    const logoDarkPath = logoD ? (logoD === logoP ? logoPrimaryPath : `assets/logos/logo-dark.${logoD.ext}`) : '';

    if (logoP) assetFiles.push({ zipPath: logoPrimaryPath, bytes: logoP.bytes, blobUrl: logoP.blobUrl });
    if (logoD && logoD !== logoP) assetFiles.push({ zipPath: logoDarkPath, bytes: logoD.bytes, blobUrl: logoD.blobUrl });

    state.photos.forEach((p, idx) => {
      const cleanName = slugify(p.name.replace(/\.[^.]+$/, '')) || `photo-${idx + 1}`;
      const zp = `assets/photos/${String(idx + 1).padStart(2, '0')}-${cleanName}.${p.ext}`;
      pathByPhotoId.set(p.id, zp);
      assetFiles.push({ zipPath: zp, bytes: p.bytes, blobUrl: p.blobUrl });
    });

    const heroPhoto = state.photos.find((p) => p.id === state.heroPhotoId) || state.photos.find((p) => p.width >= p.height) || state.photos[0] || null;
    const heroSrc = heroPhoto ? pathByPhotoId.get(heroPhoto.id) : '';
    const allMapPoints = [];
    articles.forEach((art, idx) => (art.mapPoints || []).forEach((pt) => {
      if (Number.isFinite(pt.coords[0]) && Number.isFinite(pt.coords[1])) {
        allMapPoints.push({ articleId: art.id, title: pt.title || `${idx + 1}. ${art.title}`, coords: pt.coords, desc: pt.desc || art.title });
      }
    }));

    const includeMap = state.options.includeMap && allMapPoints.length > 0;
    const includeGallery = state.photos.length > 0;
    const tokensCss = TC.buildTokensCss(charter);
    const layoutCss = TC.buildLayoutCss();
    const componentsCss = TC.buildComponentsCss();
    const renderJs = TJ.buildRenderJs();
    const appJs = TJ.buildAppJs(charter.colors.primary || '#327845');
    const dataEntries = packDataChunks(buildDataStatements(articles, state.photos, pathByPhotoId, allMapPoints), maxLines);
    const dataFiles = dataEntries.map((d) => d.path);

    const indexHtml = TH.buildExportIndexHtml({
      charter, articles, dataFiles, includeMap, includeGallery, heroSrc, logoPrimaryPath, logoDarkPath
    });
    const wikiEntries = WG.buildExportWiki({
      projectName: charter.project.name,
      primaryColor: charter.colors.primary,
      secondaryColor: charter.colors.secondary,
      headingFont: charter.typography.heading.family,
      bodyFont: charter.typography.body.family,
      articleCount: articles.length,
      photoCount: state.photos.length,
      mapCount: allMapPoints.length,
      dataFiles
    }, maxLines);

    const textEntries = [
      { path: 'index.html', data: indexHtml },
      { path: 'css/tokens.css', data: tokensCss },
      { path: 'css/layout.css', data: layoutCss },
      { path: 'css/components.css', data: componentsCss },
      ...dataEntries,
      { path: 'js/render.js', data: renderJs },
      { path: 'js/app.js', data: appJs },
      ...wikiEntries
    ];

    // Assemble un HTML autonome en mémoire pour l'iframe d'aperçu
    let previewHtml = indexHtml
      .replace('<link rel="stylesheet" href="css/tokens.css">', `<style>\n${tokensCss}\n${layoutCss}\n${componentsCss}\n</style>`)
      .replace('<link rel="stylesheet" href="css/layout.css">', '')
      .replace('<link rel="stylesheet" href="css/components.css">', '')
      .replace('<script src="js/render.js"></script>', `<script>\n${dataEntries.map((d) => d.data).join('\n')}\n${renderJs}\n${appJs}\n</script>`)
      .replace('<script src="js/app.js"></script>', '');
    dataFiles.forEach((df) => { previewHtml = previewHtml.replace(`<script src="${df}"></script>`, ''); });
    assetFiles.forEach((af) => { previewHtml = previewHtml.split(af.zipPath).join(af.blobUrl); });

    const textFilesSummary = textEntries.map((e) => ({ path: e.path, lines: e.data.split('\n').length }));
    const zipEntries = [...textEntries, ...assetFiles.map((af) => ({ path: af.zipPath, data: af.bytes }))];
    return { indexHtml, previewHtml, zipEntries, assetCount: assetFiles.length, textFilesSummary };
  }

  global.GenBundleBuilder = { packDataChunks, buildDataStatements, generateStaticSiteBundle };
})(window);
