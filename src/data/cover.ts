// Textes de la page d'accueil (carrousel affiché avant la saisie du nom). À modifier ici, sans toucher au code.
import { DECOY_PENALTY_MS } from './items'
import { QUIZ_LENGTH_DOOR, QUIZ_LENGTH_EXIT, QUIZ_PENALTY_MS } from './colonel'

export const COVER = {
  tag: 'ÉQUIPE JALAPEÑO2SHELL',
  title: 'Musée de Jalapeville',
  what: {
    title: 'Le jeu',
    text: [
      'Découvrez l’histoire comme jamais vue avant ! Explorez à la première personne les grandes étapes de l’humanité à travers un décor en pixel-art.',
      'Retracez, à travers un décor qui évolue, ce qui a provoqué la chute comme le salut de la race humaine entre les années 2006 et 2046.',
    ],
  },
  purpose: {
    title: 'L’objectif',
    text: [
      'Jouez afin d’arriver sur le classement principal. Le score que vous obtenez et le temps que vous mettez à traverser le musée définissent votre rang.',
      'Vous ne serez pas seul : Jalo, votre guide, est là pour vous aider à avancer à l’aide d’indices ou d’astuces en tous genres. Bonne chance dans cette aventure !',
    ],
  },
  how: {
    title: 'Comment jouer',
    steps: [
      'Cliquez sur les portes et les flèches pour avancer, tourner ou faire demi-tour (Retour arrière).',
      'Cliquez sur l’œil d’une salle pour lire sa fiche : elle vous servira pour répondre au colonel.',
      'Trouvez la sortie le plus vite possible : votre temps, vos jetons et vos salles décident du score.',
      'Chaque nouvelle salle use la lanterne : ramassez l’huile, elle se verse toute seule quand la lumière baisse.',
    ],
    keys: [
      ['M', 'carte'],
      ['I', 'inventaire'],
      ['F', 'viser'],
      ['H', 'aide de Jalo'],
      ['S', 'son'],
      ['Échap', 'pause'],
    ] as const,
  },
  trials: {
    title: 'Les épreuves',
    list: [
      { id: 'murs', name: 'Murs fissurés', text: `Tirez dessus : un vrai mur ouvre un raccourci, un leurre vous coûte ${DECOY_PENALTY_MS / 1000} s.` },
      { id: 'portes', name: 'Portes du temps', text: 'Leur effet change toutes les 3 s : miroir, téléportation, saut temporel… Choisissez votre moment.' },
      { id: 'marchand', name: 'Marchands du temps', text: 'Ces silhouettes encapuchonnées échangent vos jetons contre des munitions, de l’huile ou des secondes.' },
      { id: 'quiz', name: 'Le Grand Quiz du Colonel', text: `Un colonel barre une porte : répondez juste à ses ${QUIZ_LENGTH_DOOR} questions sur les salles déjà visitées, avec deux jokers (50 : 50 et appel à Jalo).` },
      { id: 'casino', name: 'Machine à sous & blackjack', text: 'Tentez votre chance avec des jetons, jamais d’argent réel. La maison gagne un peu.' },
    ],
    exit: {
      name: 'Le Colonel, gardien de la sortie',
      text: `Il garde la dernière porte avec ${QUIZ_LENGTH_EXIT} questions sur le musée, de plus en plus difficiles. Une erreur : +${QUIZ_PENALTY_MS / 1000} s et on recommence avec de nouvelles questions.`,
    },
  },
  start: 'Commencer l’aventure',
} as const
