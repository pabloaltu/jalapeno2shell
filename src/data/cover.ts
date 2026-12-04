// Textes de la page de garde (affichée avant la saisie du nom). À modifier ici, sans toucher au code.
import { DECOY_PENALTY_MS, TOKENS_READ } from './items'
import { QUIZ_LENGTH_DOOR, QUIZ_LENGTH_EXIT, QUIZ_PENALTY_MS } from './colonel'

export const COVER = {
  tag: 'JALAPEÑO2SHELL · PAGE DE GARDE',
  title: 'Musée de Jalapeville',
  what: {
    title: 'Le jeu',
    text: 'Une exploration en pixel-art, à la première personne. Vous êtes enfermé dans un musée-labyrinthe qui retrace quarante ans d’innovation, de 2006 à 2046, en quatre ailes : Musée, Moderne, Futur et Ruines. Le plan change à chaque visite.',
  },
  purpose: {
    title: 'À quoi il sert',
    text: `Découvrir en jouant l’histoire récente des technologies : faits réels, prospective crédible, puis fiction assumée. Chaque salle a sa fiche à lire (+${TOKENS_READ} jetons). Le chronomètre pousse à aller vite, le colonel vérifie que vous avez retenu quelque chose en chemin.`,
  },
  how: {
    title: 'Comment jouer',
    steps: [
      'Cliquez sur les portes et les flèches pour avancer, tourner ou faire demi-tour (Retour arrière).',
      'Cliquez sur l’œil d’une salle pour lire sa fiche : elle vous servira pour répondre au colonel.',
      'Trouvez la sortie le plus vite possible : votre temps, vos jetons et vos salles décident du score.',
      'Chaque nouvelle salle use la lanterne : cherchez de l’huile.',
    ],
    keys: [
      ['M', 'carte'],
      ['I', 'inventaire'],
      ['F', 'viser'],
      ['H', 'aide du général'],
      ['S', 'son'],
      ['Échap', 'pause'],
    ] as const,
  },
  trials: {
    title: 'Les épreuves',
    list: [
      { id: 'murs', name: 'Murs fissurés', text: `Tirez dessus : un vrai mur ouvre un raccourci, un leurre vous coûte ${DECOY_PENALTY_MS / 1000} s.` },
      { id: 'portes', name: 'Portes du temps', text: 'Leur effet change toutes les 3 s : miroir, téléportation, saut temporel… Choisissez votre moment.' },
      { id: 'marchand', name: 'Marchands du temps', text: 'Échangez vos jetons contre des munitions, de l’huile ou des secondes.' },
      { id: 'quiz', name: 'Le Grand Quiz du Colonel', text: `Un colonel barre une porte : répondez juste à ses ${QUIZ_LENGTH_DOOR} questions sur le musée, avec deux jokers (50 : 50 et appel à Jalo, qui consulte une IA).` },
      { id: 'casino', name: 'Machine à sous & blackjack', text: 'Tentez votre chance avec des jetons, jamais d’argent réel. La maison gagne un peu.' },
    ],
    exit: {
      name: 'Le Colonel, gardien de la sortie',
      text: `Il garde la dernière porte avec ${QUIZ_LENGTH_EXIT} questions tirées au hasard sur le musée, de plus en plus difficiles. Une erreur : +${QUIZ_PENALTY_MS / 1000} s et on recommence avec de nouvelles questions. Les deux jokers vous aident.`,
    },
  },
  start: 'Commencer l’aventure',
} as const
