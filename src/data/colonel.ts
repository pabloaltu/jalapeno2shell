// Le colonel, gardien des portes du musée (et de la sortie), pose un quiz à quatre réponses.
// Les questions sont inventées par l'IA (server/colonel.ts). Ce fichier fournit le REPLI : si l'IA est
// muette, les questions sont tirées au hasard dans le contenu du musée (ailes et salles d'événements),
// donc le quiz marche toujours. L'IA sert aussi au joker « Appel à Jalo ». Ce fichier est partagé par le jeu et par le serveur :
// imports avec extension .ts, sans JSX.
import { EVENTS } from './events.ts'
import { WING_LIST } from './wings.ts'

export interface QuizQuestion {
  key: string // identifiant du sujet, pour ne jamais poser deux fois la même question
  text: string
  answers: string[] // 4 propositions, dans l'ordre affiché (A à D)
  correct: number // indice de la bonne réponse
}

/** Salle vue par le visiteur, réduite à ce dont le colonel a besoin. */
export interface SeenRoom {
  year?: number
  onMainPath: boolean // les annexes n'affichent pas le titre de l'événement
  read: boolean // la fiche a été lue
}

export const QUIZ_PENALTY_MS = 5000 // temps ajouté à chaque défaite
export const QUIZ_LENGTH_DOOR = 4 // questions pour une porte au milieu du musée
export const QUIZ_LENGTH_EXIT = 7 // questions pour la porte de sortie
export const LADDER_DOOR = ['100', '1 000', '10 000', '100 000']
export const SAFE_DOOR = [1]
export const LADDER_EXIT = ['100', '500', '1 000', '5 000', '20 000', '100 000', '1 000 000']
export const SAFE_EXIT = [2]
export const QUESTION_MAX = 300 // bornes des textes reçus par le serveur (jamais de confiance au client)
export const CHOICE_MAX = 120

// ---------- Répliques du colonel (voix de vieux militaire, il vouvoie, « soldat ») ----------
export const pick = <T>(list: readonly T[], rnd: () => number = Math.random): T => list[Math.floor(rnd() * list.length)]

export const COLONEL_LINES = {
  start: ['Garde-à-vous ! Personne ne franchit cette porte sans répondre juste à mes questions.'],
  next: ['Question suivante, soldat. Réfléchissez bien.', 'On ne se relâche pas ! Suivante.', 'Voyons si la mémoire tient la distance.'],
  lock: ['Réponse verrouillée. Voyons cela…', 'Vous êtes sûr ? Trop tard, c’est verrouillé.', 'Hmm… Je regarde ma fiche.'],
  right: ['Exact, soldat ! Vous avez l’œil.', 'Bonne réponse. Continuez comme ça.', 'Correct. Le musée n’a pas de secret pour vous.'],
  won: ['Impeccable, soldat. La porte est à vous !', 'Pas une faute ! Je m’écarte, rompez !'],
  lost: ['Faux ! Retournez relire les fiches, soldat.', 'Mauvaise réponse. La mémoire flanche, hein ?'],
  fifty: ['Deux mauvaises réponses de moins. Ne gâchez pas ma générosité.', 'Cinquante-cinquante ! Il en reste deux.'],
  wait: ['Je prépare mes questions, soldat. Un instant…'],
  offline: ['L’état-major ne répond pas : je pose mes questions habituelles.'],
  phone: ['Appelons le général Jalo. Il connaît le musée par cœur… ou presque.'],
} as const

// ---------- Contenu du musée utilisable pour les questions ----------
const END_YEAR = Number(WING_LIST[WING_LIST.length - 1].range.split('–')[1])
const START_YEAR = WING_LIST[0].startYear
const EVENT_YEARS = Object.keys(EVENTS).map(Number)

/** Aile qui contient une année (la dernière dont le début est antérieur). */
const wingOfYear = (year: number) => [...WING_LIST].reverse().find((w) => w.startYear <= year) ?? WING_LIST[0]

/** Ce que Jalo « sait » du musée : donné à l'IA du joker, jamais au joueur. */
export function museumReference(only?: readonly number[]): string {
  // `only` : années visitées (porte du milieu) ; on ne décrit alors que les ailes et salles déjà traversées
  const last = only ? Math.max(START_YEAR, ...only) : END_YEAR
  const wings = WING_LIST.filter((w) => w.startYear <= last).map((w) => `- Aile ${w.name} (${w.range}) : ${w.tone}.`).join('\n')
  const events = EVENT_YEARS.filter((y) => !only || only.includes(y)).map((y) => `- ${y} (aile ${wingOfYear(y).name}) : ${EVENTS[y].title}.`).join('\n')
  return `Le musée de Jalapeville couvre quarante ans d’innovation, de ${START_YEAR} à ${END_YEAR}, en quatre ailes.\n${wings}\nSalles d’événements :\n${events}`
}

// ---------- Tirage des questions ----------
const shuffle = <T>(list: readonly T[], rnd: () => number): T[] => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Mélange la bonne réponse avec trois leurres tirés dans `pool`. */
function withChoices(key: string, text: string, correct: string, pool: readonly string[], rnd: () => number): QuizQuestion | null {
  const decoys = shuffle([...new Set(pool)].filter((p) => p !== correct), rnd).slice(0, 3)
  if (decoys.length < 3) return null
  const answers = shuffle([correct, ...decoys], rnd)
  return { key, text, answers, correct: answers.indexOf(correct) }
}

interface Ctx {
  rnd: () => number
  used: Set<string> // sujets déjà posés
  years: () => number[] // années d'événements disponibles pour ce tirage (celles que le joueur a vues d'abord)
  strict: boolean // porte du milieu : seulement ce que le joueur a déjà vu (ailes et salles visitées)
  wings: typeof WING_LIST // ailes dont on peut parler
}

type Maker = (c: Ctx) => QuizQuestion | null

const wingNames = WING_LIST.map((w) => w.name)
const lastWing = WING_LIST[WING_LIST.length - 1]

const EASY: Maker[] = [
  (c) => {
    const w = pick(c.wings, c.rnd)
    return withChoices(`wing-range:${w.id}`, `Quelle aile du musée couvre les années ${w.range} ?`, w.name, wingNames, c.rnd)
  },
  (c) => {
    const w = pick(c.wings, c.rnd)
    return withChoices(`wing-tone:${w.id}`, `Dans quelle aile le musée parle-t-il de « ${w.tone} » ?`, w.name, wingNames, c.rnd)
  },
  (c) =>
    withChoices('span', 'De quelle année à quelle année s’étend le musée de Jalapeville ?', `${START_YEAR}–${END_YEAR}`, [
      `${START_YEAR - 6}–${END_YEAR - 6}`,
      `${START_YEAR + 10}–${END_YEAR + 10}`,
      `${START_YEAR}–${END_YEAR - 10}`,
      `${START_YEAR - 10}–${END_YEAR}`,
    ], c.rnd),
  (c) => (c.wings.includes(lastWing) ? withChoices('fiction', 'Quelle aile est présentée comme de la fiction assumée ?', lastWing.name, wingNames, c.rnd) : null),
]

/** Année d'un événement pas encore posé : parmi celles du joueur si possible, sinon n'importe laquelle. */
const eventYear = (c: Ctx): number | null => {
  const free = c.years().filter((y) => !c.used.has(`event:${y}`))
  const pool = free.length > 0 || c.strict ? free : EVENT_YEARS.filter((y) => !c.used.has(`event:${y}`))
  return pool.length > 0 ? pick(pool, c.rnd) : null
}

const MEDIUM: Maker[] = [
  (c) => {
    const y = eventYear(c)
    if (y === null) return null
    return withChoices(`event:${y}`, `Que racontait la salle de l’an ${y} ?`, EVENTS[y].short, EVENT_YEARS.map((x) => EVENTS[x].short), c.rnd)
  },
  (c) => {
    const y = eventYear(c)
    if (y === null) return null
    return withChoices(`event:${y}`, `Dans quelle aile se trouve la salle « ${EVENTS[y].short} » ?`, wingOfYear(y).name, wingNames, c.rnd)
  },
]

const HARD: Maker[] = [
  (c) => {
    const y = eventYear(c)
    if (y === null) return null
    return withChoices(`event:${y}`, `En quelle année : « ${EVENTS[y].title} » ?`, String(y), EVENT_YEARS.map(String), c.rnd)
  },
]

/**
 * Tire `count` questions de difficulté croissante : générales sur les ailes, puis sur les salles
 * d'événements (de préférence celles que le joueur a visitées, fiche lue d'abord), puis les dates.
 */
export function buildQuiz(count: number, seen: SeenRoom[], rnd: () => number = Math.random, strict = false): QuizQuestion[] {
  const known = seen.filter((r) => r.onMainPath && r.year !== undefined && EVENTS[r.year])
  const read = known.filter((r) => r.read).map((r) => r.year!)
  const visited = known.map((r) => r.year!)
  const last = Math.max(START_YEAR, ...seen.filter((r) => r.onMainPath && r.year !== undefined).map((r) => r.year!))
  const ctx: Ctx = {
    rnd,
    used: new Set(),
    // les fiches lues d'abord : le joueur doit pouvoir répondre grâce à ce qu'il a lu
    years: () => (read.some((y) => !ctx.used.has(`event:${y}`)) ? read : visited),
    strict,
    wings: strict ? WING_LIST.filter((w) => w.startYear <= last) : WING_LIST,
  }
  const hard = count >= 6 ? 2 : 1
  const easy = Math.min(2, count - hard)
  const tiers = [...Array(easy).fill(EASY), ...Array(count - easy - hard).fill(MEDIUM), ...Array(hard).fill(HARD)] as Maker[][]
  const out: QuizQuestion[] = []
  for (const tier of tiers) {
    for (const make of shuffle(tier, rnd)) {
      const q = make(ctx)
      if (!q || ctx.used.has(q.key)) continue
      ctx.used.add(q.key)
      out.push(q)
      break
    }
  }
  // repli : si un palier n'a rien donné (jamais avec le contenu actuel), on complète avec des questions faciles
  for (const make of shuffle(EASY, rnd)) {
    if (out.length >= count) break
    const q = make(ctx)
    if (q && !ctx.used.has(q.key)) {
      ctx.used.add(q.key)
      out.push(q)
    }
  }
  return out
}

/**
 * Porte du milieu : la question ne cite-t-elle que des années déjà visitées ?
 * (Les réponses peuvent proposer d'autres années comme leurres, pas la question.)
 */
export function onlySeenYears(text: string, seen: ReadonlySet<number>): boolean {
  const years = text.match(/\b20[0-4]\d\b/g) ?? []
  return years.every((y) => seen.has(Number(y)) || Number(y) < START_YEAR || Number(y) > END_YEAR)
}

/** Question qui parle d'une salle ou d'une aile pas encore visitée (titre d'événement cité dans la question). */
export function mentionsUnseenEvent(text: string, seen: ReadonlySet<number>): boolean {
  const t = text.toLowerCase()
  return EVENT_YEARS.some((y) => !seen.has(y) && (t.includes(EVENTS[y].short.toLowerCase()) || t.includes(EVENTS[y].title.toLowerCase())))
}

// ---------- Appel à Jalo ----------
export interface Choice {
  letter: string // A à D, comme affiché
  text: string
}

export const LETTERS = ['A', 'B', 'C', 'D'] as const

/** Réponse de secours quand l'IA est muette : Jalo a bon souvent, mais pas toujours. */
export function localJalo(correct: string, choices: Choice[], rnd: () => number = Math.random): { letter: string; comment: string } {
  const sure = rnd() < 0.75
  const wrong = choices.filter((c) => c.letter !== correct)
  const letter = sure || wrong.length === 0 ? correct : pick(wrong, rnd).letter
  return {
    letter,
    comment: sure ? 'Je suis presque certain, soldat.' : 'Hmm… j’hésite, mais c’est mon instinct de vieux général.',
  }
}
