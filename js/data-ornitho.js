/* ============================================================================
 * Fichier : js/data-ornitho.js
 * Rôle    : Contient les données structurées de l'article 1 (Ornithologie).
 * Source  : article-afe.html (nettoyé des blocs modèles et de la page 2 vide).
 * ============================================================================ */

// Initialise le registre global des articles s'il n'existe pas encore
window.AFE_ARTICLES = window.AFE_ARTICLES || [];

// Ajoute l'article 1 (atelier ornithologie) au registre du site
window.AFE_ARTICLES.push({
  // Identifiant unique utilisé pour l'onglet et l'ancre URL (#ornithologie)
  id: 'ornithologie',
  // Libellé affiché dans la pastille d'en-tête de l'article
  badge: 'Article 1 · Ornithologie',
  // Titre principal de la section
  title: "L'intervention de « La Soupape Sauvage »",
  // Date et lieu de l'observation
  dateLabel: 'Saint-Junien · 2 décembre 2026',
  // Texte d'introduction contextualisant l'association intervenante
  paragraphsBefore: [
    "Dans une forêt, à Saint-Junien, au bord de la Glane, le 2 décembre 2026, nous avons observé l'intervention de l'association « La Soupape Sauvage » qui est composée de deux membres. Elle ne possède pas de subvention et le matériel est financé par les classes dans lesquelles ils interviennent. L'association est spécialisée dans l'ornithologie. Le but de cette association est d'éduquer les classes et les enfants dans la découverte de la nature et de la biodiversité."
  ],
  // Encadré pédagogique définissant la notion clé
  callout: {
    warm: false,
    title: 'Ornithologie',
    text: "C'est la science qui étudie les oiseaux."
  },
  // Sous-titre annonçant le déroulé pratique
  subheading: "Description de l'activité observée",
  // Paragraphes décrivant l'activité et le ressenti des élèves
  paragraphsAfter: [
    "Tout d'abord, l'intervenant a montré aux élèves comment bien utiliser des jumelles ; les élèves s'entraînaient à observer de faux oiseaux disposés sur des arbres. Ils les ont ensuite identifiés à l'aide d'une fiche montrant les différentes espèces d'oiseaux. Pendant une vingtaine de minutes, ils devaient observer et faire l'inventaire de tous les oiseaux qu'ils ont vus.",
    "Nous avons par la suite interviewé l'intervenant pour lui poser des questions ; nous avons appris que ce genre d'intervention se passe dehors, dans la nature active. Les élèves ont aussi répondu à quelques questions, notamment sur leur ressenti. Les avis sont assez mitigés : un premier élève nous a dit qu'il n'avait pas forcément apprécié l'activité car il avait l'impression de ne rien apprendre, tandis qu'un deuxième élève nous a partagé sa joie en disant : « J'aime trop, je suis trop fan ! » Nous supposons que l'activité a été globalement appréciée, malgré le manque de présence d'oiseaux."
  ],
  // Photographie principale et paire de fiches redressées associées
  mediaMain: {
    src: 'assets/photos/oiseaux-arbre-glane.jpg',
    alt: "Tronc moussu au bord de la Glane avec leurres d'oiseaux",
    caption: "Entraînement aux jumelles sur un arbre moussu au bord de la Glane.",
    lightboxCaption: "Observation aux jumelles de leurres d'oiseaux installés sur un tronc moussu au bord de la Glane."
  },
  mediaPairs: [
    {
      src: 'assets/photos/fiche-oiseaux-1.jpg',
      alt: "Fiche d'identification des oiseaux des jardins recto",
      caption: "Fiche d'identification (recto)",
      contain: true,
      lightboxCaption: "Fiche de comptage de l'Observatoire des oiseaux des jardins (recto)."
    },
    {
      src: 'assets/photos/fiche-oiseaux-2.jpg',
      alt: "Fiche d'identification des oiseaux des jardins verso",
      caption: "Fiche d'identification (verso)",
      contain: true,
      lightboxCaption: "Fiche de comptage de l'Observatoire des oiseaux des jardins (verso, sittelle torchepot et geai des chênes cochés)."
    }
  ]
});
