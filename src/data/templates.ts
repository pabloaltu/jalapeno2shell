import type { IconName, Rect, TemplateId } from './views'

export type Rel = 'F' | 'R' | 'L' // devant, droite, gauche (relatif à l'orientation)

export interface Slot {
  rect: Rect
  icon: IconName
}

// Zones cliquables de chaque image de base (coordonnées du prototype).
// Chaque passage visible sur l'image a sa zone : couloir = fond + passage à droite.
export const SLOTS = {
  couloir: {
    forward: { rect: { x: 565, y: 250, w: 150, h: 170 }, icon: 'forward' },
    side: { rect: { x: 853, y: 169, w: 123, h: 431 }, icon: 'right' },
    art: { rect: { x: 297, y: 195, w: 121, h: 242 }, icon: 'eye' },
  },
  porte: {
    forward: { rect: { x: 583, y: 237, w: 114, h: 200 }, icon: 'door' },
    art: { rect: { x: 138, y: 164, w: 182, h: 235 }, icon: 'eye' },
  },
  carrefour: {
    left: { rect: { x: 330, y: 160, w: 170, h: 420 }, icon: 'left' },
    right: { rect: { x: 780, y: 160, w: 170, h: 420 }, icon: 'right' },
    art: { rect: { x: 566, y: 262, w: 146, h: 112 }, icon: 'eye' },
  },
  impasse: {
    art: { rect: { x: 509, y: 207, w: 260, h: 179 }, icon: 'eye' },
  },
} as const satisfies Record<TemplateId, Record<string, Slot>>

// Pans de mur pleins (ni passage ni tableau) pouvant porter un mur fissuré.
export const WALLS: Record<TemplateId, Partial<Record<Rel, Rect>>> = {
  couloir: { L: { x: 40, y: 110, w: 200, h: 260 } },
  porte: { L: { x: 330, y: 115, w: 85, h: 265 }, R: { x: 865, y: 115, w: 120, h: 265 } },
  carrefour: { F: { x: 425, y: 200, w: 130, h: 180 } },
  impasse: { L: { x: 70, y: 90, w: 220, h: 300 }, R: { x: 990, y: 90, w: 220, h: 300 } },
}

// Emplacement au sol des objets à ramasser (hors zones cliquables et HUD).
export const FLOOR: Record<TemplateId, { x: number; y: number }> = {
  couloir: { x: 330, y: 520 },
  porte: { x: 300, y: 540 },
  carrefour: { x: 220, y: 580 },
  impasse: { x: 360, y: 560 },
}

// Emplacements des personnages et machines (taille du sprite comprise), hors zones cliquables.
export const MERCHANT_SPOT: Record<TemplateId, Rect> = {
  couloir: { x: 1000, y: 400, w: 128, h: 192 },
  porte: { x: 1010, y: 400, w: 128, h: 192 },
  carrefour: { x: 965, y: 400, w: 128, h: 192 },
  impasse: { x: 1000, y: 400, w: 128, h: 192 },
}
export const ARCADE_SPOT = MERCHANT_SPOT // la borne d'arcade prend la place du marchand
export const SLOT_SPOT: Record<TemplateId, Rect> = {
  couloir: { x: 160, y: 430, w: 112, h: 160 },
  porte: { x: 170, y: 430, w: 112, h: 160 },
  carrefour: { x: 190, y: 430, w: 112, h: 160 },
  impasse: { x: 200, y: 430, w: 112, h: 160 },
}
