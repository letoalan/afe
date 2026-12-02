# Données JavaScript du site (`js/data-*.js`)

Les contenus des 3 articles élèves, des points cartographiques et de la galerie sont isolés dans 4 fichiers de données compatibles `file://` (chargement via `<script>` sans `fetch` CORS).

---

## `js/data-ornitho.js`
- **Rôle** : Enregistre l'article 1 (`id: 'ornithologie'`) dans `window.AFE_ARTICLES`.
- **Source** : `article-afe.html`, nettoyé de la page de débordement vide et des textes modèles de charte.
- **Champs principaux** :
  - `paragraphsBefore`, `callout` (*Ornithologie*), `subheading`, `paragraphsAfter`
  - `mediaMain` (`oiseaux-arbre-glane.jpg`) et `mediaPairs` (`fiche-oiseaux-1.jpg`, `fiche-oiseaux-2.jpg` redressées en mode `contain`).

## `js/data-biotope.js`
- **Rôle** : Enregistre l'article 2 (`id: 'biotope'`) dans `window.AFE_ARTICLES`.
- **Source** : `article-afe (1).html`, harmonisé avec la palette officielle.
- **Champs principaux** :
  - `paragraphsBefore` (description du biotope et décomposition des feuilles mortes).
  - `quotesHeading` et `quotes` (citations de Marie-Lou, Marie et Monsieur Duval).
  - `mediaPairs` (`glane-berge-automne.jpg`, `glane-reflets-calmes.jpg`, `foret-automne-talus.jpg`, `biotope-sol-lierre.jpg`).

## `js/data-lichens.js`
- **Rôle** : Enregistre l'article 3 (`id: 'lichens'`) rédigé par Inès et Salomé dans `window.AFE_ARTICLES`.
- **Source** : `article-afe3.html`, nettoyé de l'encadré contenant la consigne d'imagerie de la charte.
- **Champs principaux** :
  - `paragraphsBefore`, `callout` (*Organisation en 3 groupes*), `paragraphsAfter`.
  - `mediaPairs` (`lichens-mesure-echelle.jpg`, `lichens-echelle-tronc.jpg`, `lichens-observation-eleve.jpg`, `lichens-fiche-terrain.jpg`).

## `js/data-media.js`
- **Rôle** : Déclare deux tableaux globaux :
  - `window.AFE_MAP_POINTS` : Les 3 coordonnées GPS extraites des 3 exports NewStoryMaps (`[45.90404, 0.90251]`, `[45.90437, 0.90244]`, `[45.90398, 0.90268]`), chacune liée à l'`id` de son article.
  - `window.AFE_GALLERY` : Les 12 photographies optimisées classées par catégorie (`glane`, `ornitho`, `lichens`) avec légende courte et légende détaillée pour la lightbox.
