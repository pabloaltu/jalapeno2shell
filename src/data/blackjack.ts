// Blackjack contre le général Jalo (croupier). Règles affichées au joueur, jeu sans argent réel :
// la banque tire jusqu'à 16 et reste à 17, le blackjack paie 3 pour 2, l'égalité rend la mise.

export type Suit = '♠' | '♥' | '♦' | '♣'
export interface Card {
  rank: string // A, 2…10, V, D, R
  suit: Suit
}
export type Outcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust'

export const STAKES = [2, 4, 10] // mises paires : le 3 pour 2 tombe juste
export const DECKS = 4
export const RESHUFFLE_AT = 20 // cartes restantes avant de rebattre le sabot
export const RULES = [
  'La banque tire jusqu’à 16 et reste à 17.',
  'Blackjack (as + figure ou 10) payé 3 pour 2.',
  'Égalité : la mise est rendue. Plus de 21 : perdu.',
  'En suivant les conseils du croupier, la maison garde environ 1,5 % des mises (sans doubler ni séparer) ; en jouant au hasard, bien plus.',
]

const SUITS: Suit[] = ['♠', '♥', '♦', '♣']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R']

export function newShoe(rnd: () => number = Math.random): Card[] {
  const shoe: Card[] = []
  for (let d = 0; d < DECKS; d++) for (const suit of SUITS) for (const rank of RANKS) shoe.push({ rank, suit })
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[shoe[i], shoe[j]] = [shoe[j], shoe[i]]
  }
  return shoe
}

export const isRed = (c: Card) => c.suit === '♥' || c.suit === '♦'
const cardValue = (c: Card) => (c.rank === 'A' ? 11 : ['V', 'D', 'R'].includes(c.rank) ? 10 : Number(c.rank))

/** Valeur d'une main ; « soft » si un as compte encore 11. */
export function handValue(hand: Card[]): { total: number; soft: boolean } {
  let total = 0
  let aces = 0
  for (const c of hand) {
    total += cardValue(c)
    if (c.rank === 'A') aces++
  }
  while (total > 21 && aces > 0) {
    total -= 10
    aces--
  }
  return { total, soft: aces > 0 }
}

export const isBlackjack = (hand: Card[]) => hand.length === 2 && handValue(hand).total === 21

/** La banque tire jusqu'à 16 et reste à 17 (y compris 17 « soft »). */
export function dealerPlays(dealer: Card[], shoe: Card[]): Card[] {
  const hand = [...dealer]
  while (handValue(hand).total < 17) hand.push(shoe.pop()!)
  return hand
}

/** Résultat et gain total rendu au joueur (mise comprise). */
export function settle(player: Card[], dealer: Card[], stake: number): { outcome: Outcome; payout: number } {
  const p = handValue(player).total
  const d = handValue(dealer).total
  if (p > 21) return { outcome: 'bust', payout: 0 }
  const pBJ = isBlackjack(player)
  const dBJ = isBlackjack(dealer)
  if (pBJ && !dBJ) return { outcome: 'blackjack', payout: stake + (stake * 3) / 2 }
  if (dBJ && !pBJ) return { outcome: 'lose', payout: 0 }
  if (d > 21 || p > d) return { outcome: 'win', payout: stake * 2 }
  if (p === d) return { outcome: 'push', payout: stake }
  return { outcome: 'lose', payout: 0 }
}

/** Conseil du croupier : stratégie de base simplifiée (tirer ou rester), selon la carte visible de la banque. */
export function advice(player: Card[], dealerUp: Card): 'carte' | 'rester' {
  const { total, soft } = handValue(player)
  const up = cardValue(dealerUp)
  if (soft) {
    if (total <= 17) return 'carte'
    if (total === 18) return up >= 9 ? 'carte' : 'rester'
    return 'rester'
  }
  if (total <= 11) return 'carte'
  if (total === 12) return up >= 4 && up <= 6 ? 'rester' : 'carte'
  if (total <= 16) return up <= 6 ? 'rester' : 'carte'
  return 'rester'
}
