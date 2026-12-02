# Parseurs et médias du générateur (`gen/*.js`)

Documentation des modules chargés d'ingérer les fichiers sources (NewStoryMaps JSON/HTML, HTML standards, chartes, logos et photos).

---

## `gen/image-utils.js` (`window.GenImageUtils`)
- **`hashBytes(bytes)`**
  - *Paramètres* : `bytes` (`Uint8Array`).
  - *Retour* : `string` (`longueur-h1-h2`).
  - *Rôle* : Calcule un hachage synchrone FNV-1a 64 bits pour dédupliquer les images sans dépendre de `crypto.subtle`.
- **`dataUrlToBytes(dataUrl)`**
  - *Paramètres* : `dataUrl` (`string`).
  - *Retour* : `{ bytes: Uint8Array, mime: string } | null`.
  - *Rôle* : Décode les images embarquées en Base64 ou URL-encodées.
- **`computeLogoTrimBox(bitmap)`**
  - *Paramètres* : `bitmap` (`ImageBitmap | HTMLImageElement`).
  - *Retour* : `{ sx, sy, sw, sh }`.
  - *Rôle* : Calcule la boîte englobante du logo en rognant les marges uniformes tout en préservant une zone libre (`clearSpace`).
- **`processImageBlob(blob, options)`**
  - *Paramètres* : `blob` (`Blob`), `options` (`{ maxDim, quality, trimUniformMargin, preservePng }`).
  - *Retour* : `Promise<{ bytes, mime, ext, width, height, blobUrl }>`.
  - *Rôle* : Corrige l'orientation EXIF (`imageOrientation: 'from-image'`), redimensionne, recadre si demandé et compresse via `<canvas>`.

## `gen/charter-parser.js` (`window.GenCharterParser`)
- **`DEFAULT_CHARTER`** : Objet de repli si aucune charte graphique n'est fournie.
- **`extractCharterFields(raw)`**
  - *Paramètres* : `raw` (`Object` JSON).
  - *Retour* : `Object | null`.
  - *Rôle* : Unifie les champs `project`, `colors`, `typography`, `layout`, `logo`, `imagery` et `example` depuis une charte standalone ou un export NewStoryMaps (`themeTokens` / `graphicCharter`).
- **`buildBoilerplateSet(charter)`** : Rassemble les textes exemples de la charte à nettoyer.
- **`isLikelyBoilerplate(text, boilerSet)`** : Retourne `true` si un bloc élève ne contient qu'un texte résiduel du modèle.

## `gen/storymap-parser.js` (`window.GenStoryMapParser`)
- **`slugify(str)`** : Normalise une chaîne en identifiant d'ancre sans accent.
- **`inferTitleFromContent(blocks, fallbackName)`** : Déduit un titre pertinent quand le titre brut est générique.
- **`parseRichPages(jsonObj, charterHint, boilerSet, registerImageFn, sourceFilename)`** : Extrait les blocs (`title`, `text`, `callout`, `image`) des pages non vides.
- **`extractMapPoints(jsonObj, sourceFilename)`** : Extrait les géométries `Point` de `maps[].layers[].features[]`.
- **`parseNewStoryMapsJson(jsonObj, sourceFilename, registerImageFn)`** : Prend en charge à la fois le format `pages` et le format `steps`/`chapters`.

## `gen/html-parser.js` (`window.GenHtmlParser`)
- **`extractInlineCssCharter(doc, title, metaDesc)`** : Détecte `--primary`, `--bg` et `--text` dans les `<style>` d'un HTML standard.
- **`parseStandardHtml(htmlText, sourceFilename, registerImageFn)`** : Parse un document HTML organisé via `DOMParser` (`h1`–`h3`, `p`, `blockquote`, `ul`/`ol`, `img`).
