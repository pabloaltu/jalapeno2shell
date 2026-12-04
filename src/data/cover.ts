// Textes de la page de garde (affichée avant la saisie du nom). À modifier ici, sans toucher au code.
import { DECOY_PENALTY_MS, TOKENS_READ } from './items'
import { SPHINX_PENALTY_MS } from './sphinx'

export const COVER = {
  tag: 'JALAPEÑO2SHELL · PAGE DE GARDE',
  title: 'Musée de Jalapeville',
  what: {
    title: 'Le jeu',
    text: 'Une exploration en pixel-art, à la première personne. Vous êtes enfermé dans un musée-labyrinthe qui retrace quarante ans d’innovation, de 2006 à 2046, en quatre ailes : Musée, Moderne, Futur et Ruines. Le plan change à chaque visite.',
  },
  purpose: {
    title: 'À quoi il sert',
    text: `Découvrir en jouant l’histoire récente des technologies : faits réels, prospective crédible, puis fiction assumée. Chaque salle a sa fiche à lire (+${TOKENS_READ} jetons). Le chronomètre pousse à aller vite, le Sphinx vérifie que vous avez retenu quelque chose en chemin.`,
  },
  how: {
    title: 'Comment jouer',
    steps: [
      'Cliquez sur les portes et les flèches pour avancer, tourner ou faire demi-tour (Retour arrière).',
      'Cliquez sur l’œil d’une salle pour lire sa fiche : c’est elle qui sert de réponse au Sphinx.',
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
      { id: 'quiz', name: 'Le Grand Quiz du Colonel', text: 'Un colonel barre une porte : répondez juste à ses questions, avec deux jokers (50 : 50 et appel à Jalo).' },
      { id: 'casino', name: 'Machine à sous & blackjack', text: 'Tentez votre chance avec des jetons, jamais d’argent réel. La maison gagne un peu.' },
    ],
    sphinx: {
      name: 'Le Sphinx, père de Jalapeño',
      text: `Il garde la sortie. Il pose une question sur ce que vous avez vu pendant la visite : écrivez votre réponse, une IA l’analyse et décide si elle est concevable pour vous laisser passer. Réponse refusée : +${SPHINX_PENALTY_MS / 1000} s et une nouvelle question.`,
    },
  },
  start: 'Commencer l’aventure',
} as const
