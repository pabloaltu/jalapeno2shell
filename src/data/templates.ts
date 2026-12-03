import type { IconName, Rect, TemplateId } from './views'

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
