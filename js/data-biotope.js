/* ============================================================================
 * Fichier : js/data-biotope.js
 * Rôle    : Contient les données structurées de l'article 2 (Biotope & Automne).
 * Source  : article-afe (1).html (harmonisé sur la charte officielle).
 * ============================================================================ */

// Initialise le registre global des articles s'il n'existe pas encore
window.AFE_ARTICLES = window.AFE_ARTICLES || [];

// Ajoute l'article 2 (biotope et automne) au registre du site
window.AFE_ARTICLES.push({
  // Identifiant unique utilisé pour l'onglet et l'ancre URL (#biotope)
  id: 'biotope',
  // Pastille thématique de l'article
  badge: 'Article 2 · Milieu & Paysage',
  // Titre affiché en haut de la section
  title: 'Le biotope de la Glane en automne',
  // Étiquette de date
  dateLabel: "Point d'observation AFE · 2026",
  // Paragraphes scientifiques décrivant le biotope et la décomposition
  paragraphsBefore: [
    "Le site de l'AFE est un biotope. Il comprend l'eau, le sol humide, l'air, la lumière et la température. L'eau semble calme et le sol est recouvert de feuilles mortes en raison de la saison automnale. On observe plusieurs espèces végétales telles que les arbres, les plantes, du lierre, de la mousse et des feuilles. Nous pouvons également supposer la présence d'animaux.",
    "Nous remarquons que les arbres ont perdu une grande partie de leurs feuilles. Les feuilles mortes s'accumulent au sol et vont progressivement être décomposées par des organismes naturels tels que les champignons et les bactéries."
  ],
  // Sous-titre introduisant les témoignages recueillis sur le terrain
  quotesHeading: 'Paroles de terrain',
  // Liste des citations d'élèves et de l'enseignant
  quotes: [
    {
      text: "« Il fait froid, il fait faim, mais mon cœur se remplit de joie face à la beauté que nous offre la nature. Trop beau, trop merveilleux. »",
      author: '— Marie-Lou'
    },
    {
      text: '« Nature peinture. »',
      author: '— Marie'
    },
    {
      text: "« L'AFE permet de mesurer l'impact de nos activités sur la biodiversité et notre santé. »",
      author: '— Monsieur Duval'
    }
  ],
  // Paires de photographies illustrant le biotope de la Glane
  mediaPairs: [
    {
      src: 'assets/photos/glane-berge-automne.jpg',
      alt: 'Berge et rivière Glane en automne',
      caption: 'La Glane et sa berge sableuse',
      lightboxCaption: "Berge sableuse, feuilles d'automne et cours d'eau de la Glane."
    },
    {
      src: 'assets/photos/glane-reflets-calmes.jpg',
      alt: "Reflets des arbres dans l'eau calme de la Glane",
      caption: 'Eau calme et reflets',
      lightboxCaption: "Reflets des arbres d'automne dans une zone d'eau calme de la Glane."
    },
    {
      src: 'assets/photos/foret-automne-talus.jpg',
      alt: 'Talus forestier couvert de feuilles mortes',
      caption: 'Litière de feuilles mortes',
      lightboxCaption: 'Sous-bois couvert de feuilles mortes et rochers moussus.'
    },
    {
      src: 'assets/photos/biotope-sol-lierre.jpg',
      alt: 'Sol humide avec terrier, lierre et mousse',
      caption: 'Indices de faune, lierre et mousse',
      lightboxCaption: 'Terrier creusé dans le talus humide entre lierre, mousse et graminées.'
    }
  ]
});
