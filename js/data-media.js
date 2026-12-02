/* ============================================================================
 * Fichier : js/data-media.js
 * Rôle    : Regroupe les points géolocalisés des 3 articles et les 12 photos.
 * ============================================================================ */

// Liste des points GPS extraits des 3 exports NewStoryMaps autour de Saint-Junien
window.AFE_MAP_POINTS = [
  {
    id: 'ornithologie',
    title: '1. Atelier Ornithologie — La Soupape Sauvage',
    coords: [45.90404, 0.90251],
    desc: 'Observation aux jumelles et fiche oiseaux des jardins.'
  },
  {
    id: 'biotope',
    title: '2. Site du Biotope — La Glane en automne',
    coords: [45.90437, 0.90244],
    desc: "Étude de l'eau calme, du sol humide et des feuilles mortes."
  },
  {
    id: 'lichens',
    title: '3. Station Lichens Go — Inès & Salomé',
    coords: [45.90398, 0.90268],
    desc: 'Relevé sur chêne à 1 m du sol aux 4 points cardinaux.'
  }
];

// Liste complète des 12 photographies optimisées pour la galerie filtrable
window.AFE_GALLERY = [
  { cat: 'glane', src: 'assets/photos/glane-rapides-mousse.jpg', alt: 'Courant de la Glane sur les rochers moussus', caption: 'Rapides de la Glane', fullCaption: "La Glane s'écoulant entre les blocs granitiques recouverts de mousse." },
  { cat: 'glane', src: 'assets/photos/glane-berge-automne.jpg', alt: 'Berge sableuse de la Glane', caption: 'Berge sableuse', fullCaption: 'Berge sableuse bordant la Glane en automne.' },
  { cat: 'glane', src: 'assets/photos/glane-reflets-calmes.jpg', alt: 'Reflets dans la Glane', caption: 'Zone calme et reflets', fullCaption: 'Reflets des branches dans une portion calme de la rivière.' },
  { cat: 'glane', src: 'assets/photos/foret-automne-talus.jpg', alt: "Forêt d'automne", caption: "Sous-bois d'automne", fullCaption: 'Sous-bois automnal en bas du Châtelard.' },
  { cat: 'glane', src: 'assets/photos/biotope-sol-lierre.jpg', alt: 'Terrier et lierre au sol', caption: 'Terrier, lierre et mousse', fullCaption: 'Terrier et végétation rampante (lierre, mousse) dans le talus.' },
  { cat: 'ornitho', src: 'assets/photos/oiseaux-arbre-glane.jpg', alt: "Leurres d'oiseaux sur un arbre moussu", caption: 'Leurres ornithologiques', fullCaption: "Leurres d'oiseaux installés pour l'entraînement aux jumelles." },
  { cat: 'ornitho', src: 'assets/photos/fiche-oiseaux-1.jpg', alt: 'Fiche oiseaux recto', caption: 'Fiche oiseaux (recto)', contain: true, fullCaption: "Fiche d'observation des oiseaux des jardins — recto." },
  { cat: 'ornitho', src: 'assets/photos/fiche-oiseaux-2.jpg', alt: 'Fiche oiseaux verso', caption: 'Fiche oiseaux (verso)', contain: true, fullCaption: "Fiche d'observation des oiseaux des jardins — verso." },
  { cat: 'lichens', src: 'assets/photos/lichens-mesure-echelle.jpg', alt: 'Mesure sur le tronc avec un mètre', caption: 'Mesure à 1 m du sol', fullCaption: 'Positionnement du mètre à 1 mètre du sol pour le protocole Lichens Go.' },
  { cat: 'lichens', src: 'assets/photos/lichens-echelle-tronc.jpg', alt: 'Grille en bois à 5 carreaux', caption: 'Grille à 5 carreaux', fullCaption: "Grille à 5 carreaux contre l'écorce du chêne." },
  { cat: 'lichens', src: 'assets/photos/lichens-observation-eleve.jpg', alt: 'Élève observant les lichens', caption: 'Protocole sur le terrain', fullCaption: 'Observation des lichens sur le terrain.' },
  { cat: 'lichens', src: 'assets/photos/lichens-fiche-terrain.jpg', alt: 'Fiche de terrain Lichens Go', caption: 'Fiche de terrain complétée', contain: true, fullCaption: 'Fiche de terrain Lichens Go complétée (Chêne 1m60).' }
];
