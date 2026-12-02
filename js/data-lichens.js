/* ============================================================================
 * Fichier : js/data-lichens.js
 * Rôle    : Contient les données structurées de l'article 3 (Lichens Go).
 * Source  : article-afe3.html (rédigé par Inès et Salomé).
 * ============================================================================ */

// Initialise le registre global des articles s'il n'existe pas encore
window.AFE_ARTICLES = window.AFE_ARTICLES || [];

// Ajoute l'article 3 (protocole Lichens Go) au registre du site
window.AFE_ARTICLES.push({
  // Identifiant unique utilisé pour l'onglet et l'ancre URL (#lichens)
  id: 'lichens',
  // Pastille thématique
  badge: 'Article 3 · Protocole scientifique',
  // Titre de l'article
  title: 'Étude de la biodiversité par le protocole Lichens Go',
  // Signature et date originales des autrices
  dateLabel: 'Rédigé par Inès et Salomé · 02/12/2026',
  // Paragraphes exposant le lieu et le matériel du protocole
  paragraphsBefore: [
    "Dans le but du projet de l'AFE de Glane, nous nous sommes rendus dans la vallée de la Glane, en bas du Châtelard, afin d'y observer la biodiversité. Afin de découvrir davantage le site et d'étudier la biodiversité de celui-ci, des élèves ont travaillé sur les lichens présents sur différents arbres.",
    "Pour cela, ils ont utilisé du matériel spécifique tel qu'une échelle en bois divisée en 5 carreaux identiques afin d'avoir 5 espaces d'étude différents, un mètre pour pouvoir installer l'échelle à un mètre du sol, une petite loupe pour observer les lichens présents de manière plus précise et des fascicules pour déterminer différents critères liés au protocole scientifique. Pour effectuer ce protocole, les élèves ont positionné l'échelle aux 4 points cardinaux de l'arbre afin d'observer les éventuelles différences liées à la photosynthèse."
  ],
  // Encadré détaillant le travail en 3 groupes
  callout: {
    warm: true,
    title: 'Organisation en 3 groupes',
    text: "Les élèves disposaient, dans leur dossier de fascicules, d'une fiche pour noter leurs résultats. Étant divisés en 3 groupes, ils ne travaillaient pas sur le même arbre, ce qui permet d'observer différents endroits du site et de comparer les résultats de chaque zone."
  },
  // Conclusion sur les objectifs scientifiques et le ressenti
  paragraphsAfter: [
    "Le protocole scientifique a été effectué afin de mesurer et comprendre l'impact des activités humaines sur la biodiversité. Les élèves ont un avis assez mitigé sur cette sortie également à but éducatif, mais celle-ci a tout de même été assez appréciée."
  ],
  // Photographies illustrant les étapes du protocole Lichens Go
  mediaPairs: [
    {
      src: 'assets/photos/lichens-mesure-echelle.jpg',
      alt: "Installation de l'échelle à lichens avec un mètre",
      caption: 'Mesure à 1 m du sol',
      lightboxCaption: "Mesure au mètre ruban à 1 mètre du sol pour positionner l'échelle d'observation des lichens."
    },
    {
      src: 'assets/photos/lichens-echelle-tronc.jpg',
      alt: 'Échelle en bois à 5 carreaux posée contre le tronc',
      caption: 'Échelle à 5 carreaux',
      lightboxCaption: 'Grille en bois à 5 carreaux fixée sur un tronc moussu colonisé par les lichens.'
    },
    {
      src: 'assets/photos/lichens-observation-eleve.jpg',
      alt: "Élève maintenant l'échelle à lichens sur le tronc",
      caption: 'Relevé sur le terrain',
      lightboxCaption: 'Mise en place du protocole Lichens Go sur le terrain par les élèves.'
    },
    {
      src: 'assets/photos/lichens-fiche-terrain.jpg',
      alt: 'Fiche de terrain Lichens Go complétée',
      caption: 'Fiche de terrain (Chêne 1m60)',
      contain: true,
      lightboxCaption: 'Fiche de terrain Lichens Go complétée le 02/12/2026 : chêne, circonférence 1 m 60, face Nord.'
    }
  ]
});
