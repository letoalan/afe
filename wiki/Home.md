# Wiki du projet AFE Glane & Générateur statique

Ce wiki documente **chaque fichier** et **chaque fonction** du projet dans un objectif pédagogique.
Toutes les sorties (code HTML, CSS, JavaScript et pages Wiki) sont découpées en ensembles de fichiers de **200 lignes maximum**, commentés ligne à ligne.

---

## Vue d'ensemble des modules

### 1. Site statique AFE Glane
- `index.html` — Squelette HTML principal (header photo, cartouche logo, onglets, carte, galerie, footer).
- `css/tokens.css` — Variables CSS extraites de `afe-glane-autumn.json` (`#327845`, `#8C5C32`, `#253D2C`, etc.).
- `css/topbar.css` — Styles de la barre fixe, du cartouche logo et des boutons d'onglets.
- `css/hero.css` — Styles de la bannière photo de la Glane et du cartouche d'accueil.
- `css/sections.css` — Styles des cartes d'accès rapide, des articles, des encadrés et des citations.
- `css/interactive.css` — Styles de la carte, des filtres galerie, du pied de page sombre et de la lightbox.
- `js/data-ornitho.js` — Données de l'article 1 (*La Soupape Sauvage*).
- `js/data-biotope.js` — Données de l'article 2 (*Le biotope de la Glane en automne*).
- `js/data-lichens.js` — Données de l'article 3 (*Protocole Lichens Go*).
- `js/data-media.js` — Coordonnées des 3 points carte et catalogue des 12 photos.
- `js/render.js` — Construction DOM sécurisée des articles et de la galerie.
- `js/tabs.js` — Navigation par onglets et synchronisation avec le hash URL.
- `js/map.js` — Carte interactive Leaflet et repli SVG hors-ligne.
- `js/lightbox.js` — Filtres thématiques de la galerie et fenêtre modale photo.
- `js/main.js` — Point d'entrée orchestrant le démarrage du site.

### 2. Outil d'automatisation (`generateur.html`)
- `generateur.html` — Interface glisser-déposer côté navigateur (zéro serveur requis).
- `css/generator-ui.css` — Feuille de style de l'interface d'édition et de prévisualisation.
- `gen/zip-builder.js` — Construction d'archives `.zip` (PKZIP STORE + CRC-32 + UTF-8).
- `gen/image-utils.js` — Hachage FNV-1a, décodage DataURL, orientation EXIF et recadrage logos.
- `gen/charter-parser.js` — Normalisation de la charte graphique et détection des textes modèles.
- `gen/storymap-parser.js` — Parsing des JSON/HTML NewStoryMaps (`pages/blocks` et `steps/chapters`).
- `gen/html-parser.js` — Parsing des pages HTML organisées standards via `DOMParser`.
- `gen/templates-css.js` — Génération des feuilles CSS modulaires (`tokens`, `layout`, `components`).
- `gen/templates-js.js` — Génération des scripts JS modulaires (`render.js`, `app.js`) du site exporté.
- `gen/templates-html.js` — Génération du squelette `index.html` du site exporté.
- `gen/wiki-generator.js` — Génération automatique du wiki du site exporté (`<= maxLinesPerFile`).
- `gen/bundle-builder.js` — Découpage des données en chunks `<= maxLinesPerFile` et assemblage ZIP.
- `gen/file-ingestor.js` — Ingestion, déduplication et routage des fichiers déposés.
- `gen/ui-controller.js` — Contrôleur reliant formulaire charte, listes, aperçu et export ZIP.

---

## Navigation du Wiki
1. [Site HTML et CSS](Site-HTML-CSS.md)
2. [Données JavaScript du site](Site-Data-JS.md)
3. [Scripts interactifs du site](Site-Scripts-JS.md)
4. [Parseurs et médias du générateur](Generator-Parsers.md)
5. [Templates, Wiki exporté et ZIP](Generator-Output-ZIP.md)
