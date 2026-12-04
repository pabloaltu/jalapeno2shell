// Le Grand Quiz du Colonel : état AFFICHÉ par l'écran du quiz.
//
// Ce module ne contient volontairement aucune logique de jeu : ni questions, ni bonnes
// réponses, ni progression. C'est la partie IA qui pilote le quiz. Elle :
//   1. enregistre ses rappels avec   useQuiz.getState().register({ start, answer, joker, restart })
//      start(room)  : le joueur ouvre le quiz dans la salle `room` (poser la 1re question)
//      answer(i)    : le joueur choisit la réponse i (0 à 3)
//      joker(kind)  : '5050' ou 'jalo'
//      restart()    : le joueur recommence après une défaite
//      stop()       : le joueur ferme le quiz (annuler les rappels en attente)
//   2. met l'écran à jour avec        useQuiz.getState().show({ ... })   (voir QuizView)
//   3. une fois le quiz gagné, ouvre la porte : useGame.getState().openQuizDoor(room)
//      (ou affiche phase 'won' : le bouton « Passer la porte » l'ouvre lui-même)
//
// Tant qu'aucune IA n'est branchée, l'écran l'indique et le colonel laisse passer le joueur
// (sinon la visite serait bloquée).
import { create } from 'zustand'

export type QuizPhase = 'idle' | 'ask' | 'reveal' | 'right' | 'lost' | 'won'
export type Joker = '5050' | 'jalo'

export interface QuizView {
  phase: QuizPhase
  step: number // question en cours (0 = première), surligne l'échelle des gains
  ladder: string[] // gains affichés, du premier au dernier palier
  safe: number[] // paliers assurés (affichés en blanc)
  line: string // réplique du colonel
  question: string // texte de la question
  answers: string[] // les 4 propositions (A, B, C, D)
  selected: number | null // réponse choisie (clignote pendant 'reveal')
  correct: number | null // bonne réponse à montrer en vert ('right', 'lost', 'won')
  removed: number[] // réponses retirées par le 50 : 50
  jokers: Record<Joker, boolean> // jokers encore disponibles
  hint: string | null // réponse de Jalo à l'« appel à Jalo »
}

export interface QuizHandlers {
  start?: (room: string) => void
  answer?: (index: number) => void
  joker?: (kind: Joker) => void
  restart?: () => void
  stop?: () => void
}

export const DEFAULT_LADDER = ['100', '500', '1 000', '5 000', '20 000', '100 000', '1 000 000']

const EMPTY: QuizView = {
  phase: 'idle',
  step: 0,
  ladder: DEFAULT_LADDER,
  safe: [2],
  line: 'Garde-à-vous ! Personne ne franchit cette porte sans répondre juste à mes questions.',
  question: '',
  answers: [],
  selected: null,
  correct: null,
  removed: [],
  jokers: { '5050': true, jalo: true },
  hint: null,
}

interface QuizState extends QuizView {
  handlers: QuizHandlers
  /** Pilotage par la partie IA : remplace une partie de l'affichage. */
  show: (patch: Partial<QuizView>) => void
  /** Remet l'écran à zéro (nouvelle partie, nouvelle salle). */
  reset: () => void
  register: (handlers: QuizHandlers) => void
}

export const useQuiz = create<QuizState>()((set) => ({
  ...EMPTY,
  handlers: {},
  show: (patch) => set(patch),
  reset: () => set({ ...EMPTY }),
  register: (handlers) => set({ handlers }),
}))

/** Vrai si une IA a branché ses rappels. */
export const quizReady = () => !!useQuiz.getState().handlers.start
