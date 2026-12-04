// Le Sphinx, père de Jalapeño, garde la sortie du musée. Il pose UNE question sur ce que le
// visiteur a vu pendant sa visite ; la réponse libre est jugée par une IA (server/sphinx.ts).
// Ce fichier est partagé par le jeu et par le serveur : imports avec extension .ts, sans JSX.
import { EVENTS } from './events.ts'
import { WING_LIST } from './wings.ts'

export type SphinxQuestion =
  | { kind: 'event'; year: number } // « que s'est-il passé dans la salle de l'année … ? »
  | { kind: 'wing'; wing: string } // « que contenait l'aile … ? » (si aucune salle d'événement n'a été vue)
  | { kind: 'museum' } // question générale, toujours possible

export const SPHINX_PENALTY_MS = 5000 // temps ajouté à chaque réponse refusée
export const ANSWER_MIN = 3
export const ANSWER_MAX = 300

/** Salle vue par le visiteur, réduite à ce dont le Sphinx a besoin. */
export interface SeenRoom {
  year?: number
  wing: string // WingId, ou « passage »
  onMainPath: boolean // les annexes n'affichent pas le titre de l'événement
  read: boolean // la fiche a été lue
}

const wingName = (id: string) => WING_LIST.find((w) => w.id === id)?.name ?? id

/** Choisit la question : de préférence une salle dont le visiteur a lu la fiche, jamais deux fois la même. */
export function pickQuestion(seen: SeenRoom[], asked: string[], rnd: () => number = Math.random): SphinxQuestion {
  const events = seen.filter((r) => r.onMainPath && r.year !== undefined && EVENTS[r.year] && !asked.includes(`event:${r.year}`))
  const pool = events.some((r) => r.read) ? events.filter((r) => r.read) : events
  if (pool.length > 0) return { kind: 'event', year: pool[Math.floor(rnd() * pool.length)].year! }
  const wings = [...new Set(seen.map((r) => r.wing))].filter((w) => w !== 'passage' && !asked.includes(`wing:${w}`))
  if (wings.length > 0) return { kind: 'wing', wing: wings[Math.floor(rnd() * wings.length)] }
  return { kind: 'museum' }
}

export const questionKey = (q: SphinxQuestion) => (q.kind === 'event' ? `event:${q.year}` : q.kind === 'wing' ? `wing:${q.wing}` : 'museum')

/** Énoncé affiché au joueur. */
export function questionText(q: SphinxQuestion): string {
  if (q.kind === 'event') {
    // on ne donne que l'année : le titre de la salle, c'est justement ce dont le visiteur doit se souvenir
    return `Tu as traversé la salle de l'an ${q.year}. Dis-moi ce que tu y as appris : de quelle invention ou de quel événement parlait-elle ?`
  }
  if (q.kind === 'wing') {
    const w = WING_LIST.find((x) => x.id === q.wing)
    return `Tu as foulé l'aile « ${wingName(q.wing)} »${w ? ` (${w.range})` : ''}. Quelle époque, quelle ambiance et quels thèmes y as-tu rencontrés ?`
  }
  return 'Dis-moi, voyageur : sur quelle période s’étend ce musée, et que raconte-t-il ?'
}

/** Ce que l'IA doit savoir pour juger : la bonne réponse, que le joueur ne voit jamais. */
export function questionReference(q: SphinxQuestion): string {
  if (q.kind === 'event') {
    const ev = EVENTS[q.year]
    return ev ? `Année ${q.year} : ${ev.title}. ${ev.text}` : `Année ${q.year}.`
  }
  if (q.kind === 'wing') {
    const w = WING_LIST.find((x) => x.id === q.wing)
    return w ? `Aile ${w.name} (${w.range}) : ${w.tone}.` : `Aile ${q.wing}.`
  }
  return 'Le musée de Jalapeville couvre quarante ans d’innovation, de 2006 à 2046, en quatre ailes : Musée (2006–2015), Moderne (2016–2026), Futur (2027–2036) et Ruines (2037–2046, fiction).'
}

const STOP = new Set(['les', 'des', 'une', 'dans', 'pour', 'par', 'sur', 'avec', 'qui', 'que', 'est', 'sont', 'son', 'ses', 'aux', 'cette', 'plus', 'tout', 'texte', 'provisoire', 'fiction', 'assumee', 'musee', 'annee'])
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP.has(w))

/** Jugement de secours, sans IA (serveur injoignable) : la réponse doit reprendre quelques mots-clés. */
export function localJudge(q: SphinxQuestion, answer: string): { accepted: boolean; comment: string } {
  const ref = new Set(words(questionReference(q)))
  const got = new Set(words(answer))
  const hits = [...got].filter((w) => ref.has(w) || [...ref].some((r) => r.length >= 5 && w.length >= 5 && (r.startsWith(w) || w.startsWith(r)))).length
  const accepted = hits >= 2
  return accepted
    ? { accepted, comment: 'Mes yeux de pierre sont fatigués, mais ta réponse tient debout. Passe.' }
    : { accepted, comment: 'Ta réponse ne ressemble pas à ce que racontent ces murs. Reviens sur tes pas, ou relis une fiche.' }
}
