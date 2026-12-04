// Machine à sous du temps : 3 rouleaux, symboles pondérés, gains transparents.
// Jeu sans argent réel : on mise des jetons gagnés en visitant le musée.

export type SymbolId = 'jalapeno' | 'robot' | 'fusee' | 'ampoule' | 'jeton'

export interface SymbolInfo {
  id: SymbolId
  name: string
  plural: string
  weight: number // fréquence relative sur chaque rouleau
  triple: number // multiplicateur de la mise pour trois symboles identiques
}

export const SYMBOLS: SymbolInfo[] = [
  { id: 'jalapeno', name: 'Jalapeño', plural: 'jalapeños', weight: 1, triple: 50 },
  { id: 'robot', name: 'Robot', plural: 'robots', weight: 2, triple: 25 },
  { id: 'fusee', name: 'Fusée', plural: 'fusées', weight: 3, triple: 12 },
  { id: 'ampoule', name: 'Ampoule', plural: 'ampoules', weight: 4, triple: 6 },
  { id: 'jeton', name: 'Jeton', plural: 'jetons', weight: 5, triple: 4 },
]
export const PAIR_MULT = 1 // une paire rembourse la mise
export const STAKES = [1, 2, 5]

const TOTAL = SYMBOLS.reduce((n, s) => n + s.weight, 0)
const BY_ID = Object.fromEntries(SYMBOLS.map((s) => [s.id, s])) as Record<SymbolId, SymbolInfo>
export const symbolInfo = (id: SymbolId) => BY_ID[id]

export function drawReel(rnd: () => number = Math.random): SymbolId {
  let r = rnd() * TOTAL
  for (const s of SYMBOLS) {
    r -= s.weight
    if (r < 0) return s.id
  }
  return SYMBOLS[SYMBOLS.length - 1].id
}

export interface SpinResult {
  reels: [SymbolId, SymbolId, SymbolId]
  kind: 'triple' | 'pair' | 'none'
  symbol?: SymbolId
  payout: number
}

export function evaluate(reels: [SymbolId, SymbolId, SymbolId], stake: number): SpinResult {
  const [a, b, c] = reels
  if (a === b && b === c) return { reels, kind: 'triple', symbol: a, payout: stake * BY_ID[a].triple }
  const pair = a === b || a === c ? a : b === c ? b : undefined
  if (pair) return { reels, kind: 'pair', symbol: pair, payout: stake * PAIR_MULT }
  return { reels, kind: 'none', payout: 0 }
}

// Probabilités exactes, affichées au joueur : comprendre pourquoi « la maison gagne ».
export const ODDS = SYMBOLS.map((s) => {
  const p = s.weight / TOTAL
  return { ...s, p, pTriple: p ** 3, pPair: 3 * p * p * (1 - p) }
})
export const P_LOSE = 1 - ODDS.reduce((n, o) => n + o.pTriple + o.pPair, 0)
/** Retour moyen au joueur : part de la mise rendue, en moyenne, à chaque tour. */
export const RTP = ODDS.reduce((n, o) => n + o.pTriple * o.triple + o.pPair * PAIR_MULT, 0)

export const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits).replace('.', ',')} %` // espace insécable
/** « de jetons », « d'ampoules » */
export const deNoun = (word: string) => (/^[aeiouyéèêh]/i.test(word) ? `d’${word}` : `de ${word}`)
