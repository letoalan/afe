# Templates, Wiki exporté et ZIP (`gen/*.js`)

Documentation des modules générant les sorties paramétrées (`<= maxLinesPerFile`), la documentation wiki embarquée et l'archive `.zip`.

---

## `gen/site-templates.js` (`window.GenSiteTemplates`)
- **`buildTokensCss(charter)`** : Génère `css/tokens.css` commenté ligne à ligne à partir de la charte active.
- **`buildLayoutCss()`** : Génère `css/layout.css` (topbar, cartouche logo, bannière hero, footer sombre).
- **`buildComponentsCss()`** : Génère `css/components.css` (articles, encadrés, citations, galerie, carte, modale).
- **`buildRenderJs()`** : Génère `js/render.js` contenant `el()`, `buildFigure()` et `renderAll()` pour le site exporté.
- **`buildAppJs(primaryColor)`** : Génère `js/app.js` contenant `setTab()`, `initMap()` et `init()` pour le site exporté.

## `gen/wiki-generator.js` (`window.GenWikiGenerator`)
- **`splitTextByMaxLines(basePath, content, maxLines)`** : Découpe automatiquement tout fichier Markdown dépassant `maxLines` en segments numérotés (`-part2.md`, etc.).
- **`buildExportWiki(meta, maxLines)`** : Produit `wiki/Home.md`, `wiki/Architecture-HTML-CSS.md` et `wiki/Fonctions-JS.md` pour documenter le site généré.

## `gen/bundle-builder.js` (`window.GenBundleBuilder`)
- **`escHtml(str)`** : Échappe les caractères HTML réservés.
- **`packDataChunks(statements, maxLines)`** : Répartit les instructions de données dans `js/data-chunk-1.js`, `js/data-chunk-2.js`, etc., sans jamais dépasser `maxLines` lignes par fichier (200 par défaut).
- **`buildDataStatements(articles, photos, pathByPhotoId, mapPoints)`** : Transforme articles, photos et points carte en instructions atomiques.
- **`buildExportIndexHtml(params)`** : Génère le squelette `index.html` du site exporté.
- **`generateStaticSiteBundle(state)`** : Orchestre CSS, JS, chunks de données, wiki, `previewHtml` (aperçu en mémoire) et `zipEntries`.

## `gen/zip-builder.js` (`window.SimpleZip`)
- **`crc32(bytes)`** : Calcule le CRC-32 IEEE 802.3 d'un fichier.
- **`toDosDateTime(date)`** : Encode la date au format MS-DOS PKZIP.
- **`buildZipBlob(entries)`** : Assemble les en-têtes locaux, le répertoire central et le bloc EOCD en un `Blob` `application/zip` compatible UTF-8.

## `gen/ui-controller.js` + `generateur.html`
- **`setStatus(msg)`** / **`normalizeHex(val, fallback)`** / **`syncCharterToForm()`** : Gestion du formulaire charte.
- **`queueImage(pendingJobs, srcOrBlob, nameHint, logoRole)`** / **`ingestCharterLogos(...)`** : File asynchrone d'optimisation et de déduplication des images.
- **`handleFiles(fileList)`** : Route les fichiers `.json`, `.html` et images déposés.
- **`renderLists()`** / **`rebuildPreview()`** / **`initUi()`** : Met à jour l'interface, le paramètre `maxLinesPerFile`, l'aperçu iframe et déclenche l'export `.zip`.
