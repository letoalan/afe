/* ============================================================================
 * Fichier : gen/image-utils.js
 * Rôle    : Hachage binaire, décodage DataURL, orientation EXIF et recadrage.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Calcule une empreinte synchrone FNV-1a sur 64 bits pour dédupliquer les images.
   * @param {Uint8Array} bytes - Octets bruts de l'image.
   * @returns {string} Empreinte unique longueur-h1-h2.
   */
  function hashBytes(bytes) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < bytes.length; i++) {
      h1 ^= bytes[i];
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= bytes[i] ^ (i & 0xff);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return bytes.length + '-' + h1.toString(16) + '-' + h2.toString(16);
  }

  /**
   * Décode une DataURL (ex: data:image/jpeg;base64,...) en octets et type MIME.
   * @param {string} dataUrl - Chaîne DataURL.
   * @returns {{bytes: Uint8Array, mime: string}|null} Résultat décodé ou null.
   */
  function dataUrlToBytes(dataUrl) {
    const comma = dataUrl.indexOf(',');
    if (comma === -1) return null;
    const meta = dataUrl.slice(0, comma);
    const body = dataUrl.slice(comma + 1);
    const mimeMatch = meta.match(/data:([^;]+)/i);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    if (/;base64/i.test(meta)) {
      const bin = atob(body);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { bytes, mime };
    }
    return { bytes: new TextEncoder().encode(decodeURIComponent(body)), mime };
  }

  /**
   * Détecte la zone utile d'un logo en rognant les marges uniformes superflues.
   * @param {ImageBitmap|HTMLImageElement} bitmap - Image source chargée.
   * @returns {{sx: number, sy: number, sw: number, sh: number}} Rectangle de recadrage.
   */
  function computeLogoTrimBox(bitmap) {
    const sw = bitmap.width;
    const sh = bitmap.height;
    const tmp = document.createElement('canvas');
    tmp.width = sw;
    tmp.height = sh;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(bitmap, 0, 0);
    const data = tctx.getImageData(0, 0, sw, sh).data;

    // Échantillonne la couleur de fond près du coin supérieur gauche (5, 5)
    const refIdx = 4 * (5 * sw + 5);
    const bgR = data[refIdx], bgG = data[refIdx + 1], bgB = data[refIdx + 2], bgA = data[refIdx + 3];

    let minX = sw, minY = sh, maxX = -1, maxY = -1;
    // Parcourt l'image avec un pas de 2 pixels pour trouver la boîte englobante
    for (let y = 0; y < sh; y += 2) {
      for (let x = 0; x < sw; x += 2) {
        const idx = (y * sw + x) * 4;
        const diff = Math.abs(data[idx] - bgR) + Math.abs(data[idx + 1] - bgG)
          + Math.abs(data[idx + 2] - bgB) + Math.abs(data[idx + 3] - bgA);
        if (diff > 28) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) return { sx: 0, sy: 0, sw, sh };
    const bw = maxX - minX;
    const bh = maxY - minY;
    // Conserve une marge de respiration conforme à la règle clearSpace
    const padX = Math.round(bw * 0.14);
    const padY = Math.round(bh * 0.20);
    const sx = Math.max(0, minX - padX);
    const sy = Math.max(0, minY - padY);
    return {
      sx,
      sy,
      sw: Math.min(sw - sx, bw + padX * 2),
      sh: Math.min(sh - sy, bh + padY * 2)
    };
  }

  /**
   * Redresse l'orientation EXIF, redimensionne et compresse une image via canvas.
   * @param {Blob} blob - Fichier image brut.
   * @param {Object} [options] - Options { maxDim, quality, trimUniformMargin, preservePng }.
   * @returns {Promise<{bytes: Uint8Array, mime: string, ext: string, width: number, height: number, blobUrl: string}>}
   */
  async function processImageBlob(blob, options) {
    const opts = options || {};
    const maxDim = opts.maxDim || 1600;
    const quality = opts.quality || 0.84;

    // Préserve le SVG vectoriel sans le rastériser
    if (blob.type === 'image/svg+xml') {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      return { bytes, mime: 'image/svg+xml', ext: 'svg', width: 400, height: 400, blobUrl: URL.createObjectURL(blob) };
    }

    let bitmap = null;
    try {
      // Applique automatiquement la rotation EXIF (ex: photos smartphone pivotées)
      bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    } catch (_) {
      bitmap = await new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(blob);
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
        img.src = url;
      });
    }

    const box = (opts.trimUniformMargin && bitmap.width > 32 && bitmap.height > 32)
      ? computeLogoTrimBox(bitmap)
      : { sx: 0, sy: 0, sw: bitmap.width, sh: bitmap.height };

    const scale = Math.min(1, maxDim / Math.max(box.sw, box.sh));
    const dw = Math.max(1, Math.round(box.sw * scale));
    const dh = Math.max(1, Math.round(box.sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = dh;
    canvas.getContext('2d').drawImage(bitmap, box.sx, box.sy, box.sw, box.sh, 0, 0, dw, dh);
    if (typeof bitmap.close === 'function') bitmap.close();

    const outMime = (blob.type === 'image/png' && opts.preservePng) ? 'image/png' : 'image/jpeg';
    const outBlob = await new Promise((res) => canvas.toBlob(res, outMime, quality));
    const bytes = new Uint8Array(await outBlob.arrayBuffer());

    return {
      bytes,
      mime: outMime,
      ext: outMime === 'image/png' ? 'png' : 'jpg',
      width: dw,
      height: dh,
      blobUrl: URL.createObjectURL(outBlob)
    };
  }

  global.GenImageUtils = { hashBytes, dataUrlToBytes, computeLogoTrimBox, processImageBlob };
})(window);
