/* ============================================================================
 * Fichier : gen/zip-builder.js
 * Rôle    : Assemble une archive ZIP standard (STORE + CRC32 + noms UTF-8).
 * Note    : Aucun paquet externe requis ; fonctionne hors-ligne sur file://.
 * ============================================================================ */

(function (global) {
  'use strict';

  /**
   * Pré-calcule la table de correspondance CRC-32 (polynôme IEEE 802.3).
   * @returns {Uint32Array} Table de 256 entiers non signés sur 32 bits.
   */
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        // Applique la division polynomiale bit à bit
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  /**
   * Calcule la somme de contrôle CRC-32 d'un tableau d'octets.
   * @param {Uint8Array} bytes - Contenu binaire du fichier.
   * @returns {number} Entier CRC-32 non signé.
   */
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  /**
   * Convertit une date JS au format horodatage MS-DOS exigé par PKZIP.
   * @param {Date} date - Date courante.
   * @returns {{dosTime: number, dosDate: number}} Champs 16 bits DOS.
   */
  function toDosDateTime(date) {
    const d = date || new Date();
    const year = Math.max(1980, d.getFullYear());
    const dosTime = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() >> 1) & 0x1f);
    const dosDate = (((year - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
    return { dosTime, dosDate };
  }

  /**
   * Encode une chaîne de caractères en octets UTF-8.
   * @param {string} str - Chaîne source.
   * @returns {Uint8Array} Octets UTF-8.
   */
  function encodeUtf8(str) {
    return new TextEncoder().encode(str);
  }

  /**
   * Construit un Blob ZIP prêt au téléchargement à partir d'une liste d'entrées.
   * @param {Array<{path: string, data: Uint8Array|string}>} entries - Fichiers à archiver.
   * @returns {Blob} Archive ZIP de type application/zip.
   */
  function buildZipBlob(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const now = toDosDateTime(new Date());

    for (const entry of entries) {
      // Nettoie les éventuels slashs initiaux dans le chemin d'archive
      const cleanPath = entry.path.replace(/^\/+/, '');
      const nameBytes = encodeUtf8(cleanPath);
      const dataBytes = typeof entry.data === 'string'
        ? encodeUtf8(entry.data)
        : (entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data));

      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Construit l'en-tête local PKZIP (30 octets + nom de fichier)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // Active l'indicateur UTF-8
      lv.setUint16(8, 0, true);      // Méthode 0 = STORE (sans perte)
      lv.setUint16(10, now.dosTime, true);
      lv.setUint16(12, now.dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Construit l'entrée du répertoire central (46 octets + nom de fichier)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, now.dosTime, true);
      cv.setUint16(14, now.dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    }

    // Calcule la taille totale du répertoire central puis écrit le bloc EOCD (22 octets)
    const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  // Expose les utilitaires sur l'espace global window
  global.SimpleZip = { buildZipBlob, crc32, toDosDateTime };
})(window);
