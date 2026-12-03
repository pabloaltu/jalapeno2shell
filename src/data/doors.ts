// Portes du temps (défi Lasergame « Dédale ») : leur effet change toutes les quelques
// secondes, au rythme du chronomètre de la partie. On choisit le moment où l'on passe.

export type DoorEffect = 'calme' | 'inversion' | 'teleport' | 'saut'

export const DOOR_CYCLE_MS = 3000
export const DOOR_ORDER: DoorEffect[] = ['calme', 'inversion', 'teleport', 'saut']
export const MIRROR_ROOMS = 3 // salles vues en miroir après une porte d'inversion
export const TELEPORT_MIN = 2 // la téléportation déplace de 2 à 5 salles du chemin principal,
export const TELEPORT_MAX = 5 // en avant ou en arrière
export const WARP_GAIN_MS = 10000 // saut temporel favorable : −10 s
export const WARP_LOSS_MS = 8000 // saut temporel défavorable : +8 s
export const WARP_LUCK = 0.5

export const DOOR_INFO: Record<DoorEffect, { name: string; short: string; color: string; desc: string }> = {
  calme: { name: 'Porte calme', short: 'CALME', color: '#d8dde8', desc: 'Un passage ordinaire.' },
  inversion: { name: 'Inversion', short: 'MIROIR', color: '#3ec7c7', desc: `Le monde s’inverse pendant ${MIRROR_ROOMS} salles : gauche et droite échangées.` },
  teleport: { name: 'Téléportation', short: 'TÉLÉPORT', color: '#b36bff', desc: `Vous déplace de ${TELEPORT_MIN} à ${TELEPORT_MAX} salles, en avant… ou en arrière.` },
  saut: { name: 'Saut temporel', short: 'SAUT ±', color: '#ecc858', desc: `Le chronomètre bondit : −${WARP_GAIN_MS / 1000} s ou +${WARP_LOSS_MS / 1000} s.` },
}

/** Effet d'une porte à un instant donné du chronomètre. */
export const doorEffect = (offset: number, elapsedMs: number): DoorEffect =>
  DOOR_ORDER[Math.floor((elapsedMs + offset) / DOOR_CYCLE_MS) % DOOR_ORDER.length]

/** Temps restant avant le prochain changement d'effet. */
export const doorRemaining = (offset: number, elapsedMs: number) => DOOR_CYCLE_MS - ((elapsedMs + offset) % DOOR_CYCLE_MS)
