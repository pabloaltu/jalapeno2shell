// Le colonel : la « partie IA » du Grand Quiz. Elle pilote l'écran de src/quiz.ts (questions,
// progression, jokers). L'IA du serveur invente les questions au début de chaque quiz et répond au
// joker « Appel à Jalo » ; si elle est muette, les questions sont tirées localement
// (src/data/colonel.ts) et Jalo répond « de tête » : le jeu reste jouable sans serveur.
import {
  COLONEL_LINES,
  LADDER_DOOR,
  LADDER_EXIT,
  LETTERS,
  QUIZ_LENGTH_DOOR,
  QUIZ_LENGTH_EXIT,
  QUIZ_PENALTY_MS,
  SAFE_DOOR,
  SAFE_EXIT,
  buildQuiz,
  localJalo,
  mentionsUnseenEvent,
  onlySeenYears,
  pick,
  type Choice,
  type QuizQuestion,
} from './data/colonel'
import { useQuiz } from './quiz'
import { seenRooms, useGame } from './store'

const API = `${import.meta.env.VITE_API_URL ?? ''}/api/colonel`
const TIMEOUT_MS = 15_000
const QUIZ_TIMEOUT_MS = 35_000 // le serveur laisse 30 s à l'IA pour inventer le quiz
const REVEAL_MS = 1500 // suspense entre la réponse choisie et le verdict
const NEXT_MS = 1400 // pause après une bonne réponse, avant la question suivante

/** Appel à Jalo : l'IA du serveur choisit parmi les propositions restantes ; sinon Jalo répond « de tête ». */
async function askJalo(q: QuizQuestion, choices: Choice[]): Promise<string> {
  const letter = LETTERS[q.correct]
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q.text, choices }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(String(res.status))
    const a = (await res.json()) as { letter?: unknown; comment?: unknown }
    if (typeof a.letter !== 'string' || !choices.some((c) => c.letter === a.letter)) throw new Error('lettre')
    return `Je dirais ${a.letter}. ${typeof a.comment === 'string' ? a.comment : ''}`.trim()
  } catch {
    const a = localJalo(letter, choices)
    return `Je dirais ${a.letter}. ${a.comment}`
  }
}

/** Questions inventées par l'IA du serveur ; lève une erreur si elle est muette ou si le résultat est inutilisable. */
async function fetchQuiz(count: number, years: number[], strict: boolean, signal: AbortSignal): Promise<QuizQuestion[]> {
  const res = await fetch(`${API}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ count, years, strict }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(QUIZ_TIMEOUT_MS)]),
  })
  if (!res.ok) throw new Error(String(res.status))
  const list = ((await res.json()) as { questions?: unknown }).questions
  if (!Array.isArray(list)) throw new Error('questions')
  const out: QuizQuestion[] = []
  for (const item of list) {
    const q = item as Partial<QuizQuestion> & { answers?: unknown }
    const ok =
      typeof q.text === 'string' &&
      Array.isArray(q.answers) &&
      q.answers.length === 4 &&
      q.answers.every((a) => typeof a === 'string' && a) &&
      Number.isInteger(q.correct) &&
      q.correct! >= 0 &&
      q.correct! < 4
    if (ok) out.push({ key: `ia:${out.length}`, text: q.text!, answers: q.answers as string[], correct: q.correct! })
  }
  if (out.length === 0) throw new Error('vide')
  return out.slice(0, count)
}

interface Run {
  room: string
  questions: QuizQuestion[] // vide tant que le colonel prépare son quiz
  step: number
  abort: AbortController
}

let run: Run | null = null
let timer = 0

const show = useQuiz.getState().show

const stop = () => {
  window.clearTimeout(timer)
  run?.abort.abort() // plus besoin du quiz en préparation
  run = null // les rappels en attente (suspense, appel à Jalo) comparent leur partie à celle-ci et s'annulent
}

/** Rappel différé, ignoré si la partie a changé ou été fermée entre-temps. */
const later = (r: Run, ms: number, fn: () => void) => {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (run === r) fn()
  }, ms)
}

function ask(r: Run) {
  const q = r.questions[r.step]
  show({
    phase: 'ask',
    step: r.step,
    line: pick(r.step === 0 ? COLONEL_LINES.start : COLONEL_LINES.next),
    question: q.text,
    answers: q.answers,
    selected: null,
    correct: null,
    removed: [],
    hint: null,
  })
}

function start(room: string) {
  stop()
  const g = useGame.getState()
  const exit = g.museum.views[room]?.hotspots.some((h) => h.kind === 'exit') ?? false // la grande porte : le quiz complet
  const count = exit ? QUIZ_LENGTH_EXIT : QUIZ_LENGTH_DOOR
  const seen = seenRooms(g)
  const r: Run = { room, questions: [], step: 0, abort: new AbortController() }
  run = r
  // écran d'attente pendant que l'IA invente les questions (aucun bouton tant que la phase est « idle »)
  show({
    phase: 'idle',
    ladder: exit ? LADDER_EXIT : LADDER_DOOR,
    safe: exit ? SAFE_EXIT : SAFE_DOOR,
    jokers: { '5050': true, jalo: true },
    step: 0,
    line: pick(COLONEL_LINES.wait),
    question: '',
    answers: [],
    selected: null,
    correct: null,
    removed: [],
    hint: null,
  })
  // salles vues : fiches lues d'abord, pour que l'IA puise dans ce que le joueur a pu apprendre
  const read = seen.filter((s) => s.onMainPath && s.read && s.year !== undefined).map((s) => s.year!)
  const visitedYears = seen.filter((s) => s.onMainPath && s.year !== undefined).map((s) => s.year!)
  const years = [...new Set([...read, ...visitedYears])]
  // porte du milieu : le colonel n'interroge que sur ce que le joueur a déjà traversé
  const strict = !exit
  const allowed = new Set(visitedYears)
  const fair = (q: QuizQuestion) => !strict || (onlySeenYears(q.text, allowed) && !mentionsUnseenEvent(q.text, allowed))
  fetchQuiz(count, years, strict, r.abort.signal)
    .then((ai) => {
      // si l'IA en a inventé moins que prévu (ou hors sujet), on complète avec des questions locales (sans doublon de texte)
      const kept = ai.filter(fair)
      const texts = new Set(kept.map((q) => q.text))
      const more = buildQuiz(count, seen, Math.random, strict).filter((q) => !texts.has(q.text))
      return { questions: [...kept, ...more].slice(0, count), offline: false }
    })
    .catch(() => ({ questions: buildQuiz(count, seen, Math.random, strict), offline: true }))
    .then(({ questions, offline }) => {
      if (run !== r) return // quiz fermé ou relancé pendant l'attente
      r.questions = questions
      ask(r)
      if (offline) show({ line: pick(COLONEL_LINES.offline) })
    })
}

function answer(i: number) {
  const r = run
  const s = useQuiz.getState()
  if (!r || s.phase !== 'ask' || s.removed.includes(i)) return
  const q = r.questions[r.step]
  show({ phase: 'reveal', selected: i, line: pick(COLONEL_LINES.lock) })
  later(r, REVEAL_MS, () => {
    if (i !== q.correct) {
      useGame.getState().quizLost()
      show({ phase: 'lost', correct: q.correct, line: `${pick(COLONEL_LINES.lost)} +${QUIZ_PENALTY_MS / 1000} s au chrono.` })
    } else if (r.step === r.questions.length - 1) {
      show({ phase: 'won', correct: q.correct, line: pick(COLONEL_LINES.won) })
    } else {
      show({ phase: 'right', correct: q.correct, line: pick(COLONEL_LINES.right) })
      later(r, NEXT_MS, () => {
        r.step++
        ask(r)
      })
    }
  })
}

function joker(kind: '5050' | 'jalo') {
  const r = run
  const s = useQuiz.getState()
  if (!r || s.phase !== 'ask' || !s.jokers[kind]) return
  const q = r.questions[r.step]
  const live = q.answers.map((text, i) => ({ i, text })).filter((a) => !s.removed.includes(a.i))
  if (kind === '5050') {
    const wrong = live.filter((a) => a.i !== q.correct).sort(() => Math.random() - 0.5).slice(0, 2)
    show({ removed: [...s.removed, ...wrong.map((a) => a.i)], jokers: { ...s.jokers, '5050': false }, line: pick(COLONEL_LINES.fifty) })
    return
  }
  show({ jokers: { ...s.jokers, jalo: false }, hint: 'Jalo cherche dans ses souvenirs…', line: pick(COLONEL_LINES.phone) })
  const step = r.step
  void askJalo(q, live.map((a) => ({ letter: LETTERS[a.i], text: a.text }))).then((hint) => {
    // la réponse arrive après coup : on l'ignore si le joueur a déjà répondu ou fermé le quiz
    if (run === r && r.step === step && useQuiz.getState().phase === 'ask') show({ hint })
  })
}

/** Branche le colonel sur l'écran du quiz. À appeler une fois au démarrage (main.tsx). */
export function registerColonel() {
  useQuiz.getState().register({
    start,
    answer,
    joker,
    restart: () => run && start(run.room),
    stop,
  })
}
