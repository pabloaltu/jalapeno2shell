// Score d'une partie (défi Lasergame « Dédale » : score, portes, clics, temps).
// Partagé par le jeu et par le serveur de classement, qui le recalcule lui-même.

export interface RunStats {
  ms: number // temps de la partie
  rooms: number // salles visitées
  clicks: number // actions
  tokens: number // jetons en fin de partie
  doors: number // portes du temps franchies avec un effet
}

export const SCORE_RULES = {
  base: 10000,
  perSecond: -10,
  perRoom: 25,
  perToken: 5,
  perDoor: 100,
  perClick: -2,
} as const

export function computeScore(r: RunStats): number {
  const s =
    SCORE_RULES.base +
    Math.floor(r.ms / 1000) * SCORE_RULES.perSecond +
    r.rooms * SCORE_RULES.perRoom +
    r.tokens * SCORE_RULES.perToken +
    r.doors * SCORE_RULES.perDoor +
    r.clicks * SCORE_RULES.perClick
  return Math.max(0, Math.round(s))
}
