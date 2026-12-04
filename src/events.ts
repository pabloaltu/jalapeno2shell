// Petit bus d'événements du jeu : le store les émet, la mascotte (et plus tard les sons)
// les écoute. Ainsi la logique de jeu ne dépend pas de l'interface.
import type { Outcome } from './data/blackjack'
import type { SpinResult } from './data/casino'
import type { DoorEffect } from './data/doors'
import type { EggId } from './data/eggs'
import type { ProductId } from './data/items'
import type { ItemId, StyleId, ViewId } from './data/views'

export type GameEvent =
  | { type: 'enter'; view: ViewId; isNew: boolean; visits: number; newWing: StyleId | null; recentNew: number }
  | { type: 'back' }
  | { type: 'pickup'; item: ItemId }
  | { type: 'shot'; outcome: 'miss' | 'hit' | 'break' | 'decoy' }
  | { type: 'noEnergy' }
  | { type: 'oil'; level: number }
  | { type: 'door'; effect: DoorEffect; detail?: number }
  | { type: 'read'; reward: boolean }
  | { type: 'buy'; product: ProductId }
  | { type: 'spin'; result: SpinResult; stake: number }
  | { type: 'blackjack'; outcome: Outcome; stake: number }
  | { type: 'deal' }
  | { type: 'quizDoor' }
  | { type: 'hint'; ok: boolean; free: boolean }
  | { type: 'egg'; id: EggId }

type Listener = (e: GameEvent) => void
const listeners = new Set<Listener>()

export function emit(e: GameEvent) {
  listeners.forEach((l) => l(e))
}

export function onGameEvent(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
