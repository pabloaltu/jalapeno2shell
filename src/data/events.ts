// Événements issus de « idée d'event dans les pièces.txt ». Textes PROVISOIRES :
// à remplacer par les vrais articles. Années réassignables librement.
// Les ailes Archives et Présent n'ont pas encore de contenu (fiches provisoires).

export interface EventEntry {
  short: string // titre court (plaque de la salle)
  title: string // titre complet (cartel)
  text: string
}

export const EVENTS: Record<number, EventEntry> = {
  // --- Horizon (2027–2036) ---
  2028: {
    short: 'Casque VR nouvelle génération',
    title: 'Sony dévoile un casque virtuel nouvelle génération',
    text: "Plus léger, sans câble, il efface la frontière entre la pièce et l'écran. Texte provisoire.",
  },
  2029: {
    short: 'GTA7 en réalité virtuelle',
    title: 'Sortie de GTA7, entièrement en réalité virtuelle',
    text: 'Pour la première fois, la ville se parcourt à hauteur d’yeux, manette abandonnée. Texte provisoire.',
  },
  2031: {
    short: 'Scanner à ondes gravitationnelles',
    title: 'Le scanner à ondes gravitationnelles',
    text: 'Un instrument qui lit les déformations de l’espace-temps pour « voir » l’invisible. Texte provisoire.',
  },
  2033: {
    short: 'Carte graphique quantique',
    title: 'La première carte graphique quantique, la 16090',
    text: 'Elle multiplie la puissance de calcul par 10⁴ par rapport à la génération précédente. Texte provisoire.',
  },
  2035: {
    short: 'Fin de la conduite humaine',
    title: 'Conduire est interdit aux humains en Europe',
    text: 'Par sécurité, partout en Europe, sauf pour le loisir sur circuit. Texte provisoire.',
  },
  // --- Spéculatif (2037–2046) ---
  2038: {
    short: 'Humain sans vieillissement',
    title: 'Le premier humain génétiquement modifié sans limite de régénération',
    text: 'Ses cellules ne sont plus limitées en cycles de régénération : il ne vieillit pas. Fiction assumée.',
  },
  2040: {
    short: 'Internet par la pensée',
    title: 'Implants cérébraux : tout Internet par la pensée',
    text: 'Un implant donne accès à toutes les informations du réseau, sans écran ni clavier. Fiction assumée.',
  },
  2042: {
    short: 'Bugatti Halapegno',
    title: 'La Bugatti Halapegno dépasse les 600 km/h',
    text: 'Son turbo propulse l’air tout en produisant de l’hydrogène liquide : +15 % de puissance au-delà de 300 km/h. Fiction assumée.',
  },
  2044: {
    short: 'Moteur BX-alpfa',
    title: 'Le moteur BX-alpfa atteint 99 % de rendement',
    text: 'Presque aucune énergie perdue : le moteur parfait n’est plus une légende. Fiction assumée.',
  },
  2046: {
    short: 'Robot humanoïde sur Mars',
    title: 'Le premier robot humanoïde à IA intégrée sur Mars',
    text: 'Il explore, décide et répare seul, à des millions de kilomètres de tout opérateur. Fiction assumée.',
  },
}
