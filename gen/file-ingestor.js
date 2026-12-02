/* ============================================================================
 * Fichier : gen/file-ingestor.js
 * Rôle    : Ingère, déduplique et classe les fichiers déposés (JSON, HTML, img).
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Enregistre et déduplique une image (Blob, DataURL ou URL relative) dans pendingJobs.
   * @param {Object} ctx - Contexte partagé { state, photoByHash, photoByName }.
   * @param {Array<Function>} pendingJobs - File de tâches asynchrones d'image.
   * @param {string|Blob} srcOrBlob - Source image.
   * @param {string} nameHint - Nom indicatif du fichier.
   * @param {string|null} logoRole - Rôle logo ('primary'|'light'|'dark') ou null.
   * @returns {{id: string}|null} Référence vers la photo ou null.
   */
  function queueImage(ctx, pendingJobs, srcOrBlob, nameHint, logoRole) {
    const IU = global.GenImageUtils;
    const { state, photoByHash, photoByName } = ctx;

    // URL relative issue d'un HTML standard : résolution différée par nom de fichier
    if (typeof srcOrBlob === 'string' && !srcOrBlob.startsWith('data:')) {
      return { id: 'pending-name:' + srcOrBlob.split('/').pop().split('?')[0].toLowerCase() };
    }

    // Fichier image local déposé par l'utilisateur
    if (srcOrBlob instanceof Blob) {
      const placeholder = { id: 'img-' + Math.random().toString(36).slice(2, 9) };
      pendingJobs.push(async () => {
        const buf = new Uint8Array(await srcOrBlob.arrayBuffer());
        const h = IU.hashBytes(buf);
        if (!logoRole && photoByHash.has(h)) { placeholder.id = photoByHash.get(h).id; return; }
        const proc = await IU.processImageBlob(srcOrBlob, {
          maxDim: logoRole ? 800 : 1600, quality: logoRole ? 0.92 : 0.84,
          trimUniformMargin: logoRole && state.options.trimLogo, preservePng: !!logoRole
        });
        if (logoRole) state.logos[logoRole] = { ...proc, name: nameHint };
        else {
          const obj = { id: placeholder.id, hash: h, name: nameHint || 'photo.jpg', caption: '', ...proc };
          state.photos.push(obj); photoByHash.set(h, obj);
          if (nameHint) photoByName.set(nameHint.toLowerCase(), obj);
        }
      });
      return placeholder;
    }

    // DataURL base64 extraite d'un JSON/HTML NewStoryMaps
    if (typeof srcOrBlob === 'string' && srcOrBlob.startsWith('data:')) {
      const dec = IU.dataUrlToBytes(srcOrBlob);
      if (!dec) return null;
      const rawHash = IU.hashBytes(dec.bytes);
      if (!logoRole && photoByHash.has(rawHash)) return { id: photoByHash.get(rawHash).id };
      const placeholder = { id: 'img-' + Math.random().toString(36).slice(2, 9) };
      if (!logoRole) photoByHash.set(rawHash, placeholder);
      pendingJobs.push(async () => {
        const proc = await IU.processImageBlob(new Blob([dec.bytes], { type: dec.mime }), {
          maxDim: logoRole ? 800 : 1600, quality: logoRole ? 0.92 : 0.84,
          trimUniformMargin: logoRole && state.options.trimLogo, preservePng: !!logoRole
        });
        if (logoRole) state.logos[logoRole] = { ...proc, name: nameHint || `logo-${logoRole}` };
        else {
          const obj = { id: placeholder.id, hash: rawHash, name: nameHint || `image-${state.photos.length + 1}.${proc.ext}`, caption: '', ...proc };
          Object.assign(placeholder, obj); state.photos.push(obj);
        }
      });
      return placeholder;
    }
    return null;
  }

  /** Extrait les 3 variantes de logos éventuellement présentes dans une charte. */
  function ingestCharterLogos(ctx, charterObj, pendingJobs) {
    const v = charterObj?.logo?.variants || {};
    if (v.primary && !ctx.state.logos.primary) queueImage(ctx, pendingJobs, v.primary, 'logo-primary', 'primary');
    if (v.light && !ctx.state.logos.light) queueImage(ctx, pendingJobs, v.light, 'logo-light', 'light');
    if (v.dark && !ctx.state.logos.dark) queueImage(ctx, pendingJobs, v.dark, 'logo-dark', 'dark');
  }

  /**
   * Traite un lot de fichiers déposés (JSON NewStoryMaps, chartes, HTML, images).
   * @param {Object} ctx - Contexte partagé { state, photoByHash, photoByName }.
   * @param {FileList|Array<File>} fileList - Fichiers fournis par l'utilisateur.
   * @returns {Promise<void>}
   */
  async function ingestFileList(ctx, fileList) {
    const CP = global.GenCharterParser;
    const SP = global.GenStoryMapParser;
    const HP = global.GenHtmlParser;
    const { state, photoByName } = ctx;
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const pendingJobs = [];
    const textFiles = [];

    for (const f of files) {
      const low = f.name.toLowerCase();
      if (low.endsWith('.json') || low.endsWith('.html') || low.endsWith('.htm')) textFiles.push(f);
      else if (/\.(jpe?g|png|webp|svg)$/i.test(low)) {
        let role = null;
        if (/logo.*dark|^2\.(jpe?g|png|svg)$/i.test(low)) role = 'dark';
        else if (/logo.*light|^3\.(jpe?g|png|svg)$/i.test(low)) role = 'light';
        else if (/logo|^1\.(jpe?g|png|svg)$/i.test(low)) role = 'primary';
        queueImage(ctx, pendingJobs, f, f.name, role);
      }
    }

    for (const f of textFiles) {
      const text = await f.text();
      if (f.name.toLowerCase().endsWith('.json')) {
        const obj = JSON.parse(text);
        if (obj.kind === 'graphic-charter') {
          const ch = CP.extractCharterFields(obj);
          if (ch) { state.charter = ch; state.hasExplicitCharter = true; ingestCharterLogos(ctx, obj, pendingJobs); }
        } else {
          const art = SP.parseNewStoryMapsJson(obj, f.name, (u, src) => queueImage(ctx, pendingJobs, u, src, null));
          state.articles.push(art);
          if (!state.hasExplicitCharter && art.charterHint) { state.charter = art.charterHint; ingestCharterLogos(ctx, obj.graphicCharter || obj, pendingJobs); }
        }
      } else {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        const sm = doc.querySelector('script#storymap-data');
        if (sm && sm.textContent.trim()) {
          const obj = JSON.parse(sm.textContent);
          const art = SP.parseNewStoryMapsJson(obj, f.name, (u, src) => queueImage(ctx, pendingJobs, u, src, null));
          state.articles.push(art);
          if (!state.hasExplicitCharter && art.charterHint) { state.charter = art.charterHint; ingestCharterLogos(ctx, obj.graphicCharter || obj, pendingJobs); }
        } else {
          const art = HP.parseStandardHtml(text, f.name, (u, src) => queueImage(ctx, pendingJobs, u, src, null));
          state.articles.push(art);
          if (!state.hasExplicitCharter && art.charterHint) state.charter = art.charterHint;
        }
      }
    }

    await Promise.all(pendingJobs.map((j) => j()));
    state.articles.forEach((art) => {
      art.blocks = art.blocks.map((b) => {
        if (b.kind === 'image' && String(b.photoId).startsWith('pending-name:')) {
          const matched = photoByName.get(b.photoId.slice(13));
          return matched ? { ...b, photoId: matched.id } : null;
        }
        return b;
      }).filter(Boolean);
    });

    if (!state.heroPhotoId && state.photos.length) {
      state.heroPhotoId = (state.photos.find((p) => p.width > p.height) || state.photos[0]).id;
    }
  }

  global.GenFileIngestor = { queueImage, ingestCharterLogos, ingestFileList };
})(window);
