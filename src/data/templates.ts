import type { IconName, Rect, TemplateId } from './views'

export interface Slot {
  rect: Rect
  icon: IconName
  label: string
}

// Zones cliquables de chaque image de base (coordonnées du prototype).
export const SLOTS = {
  couloir: {
    forward: { rect: { x: 565, y: 250, w: 150, h: 170 }, icon: 'forward', label: 'Avancer' },
    art: { rect: { x: 297, y: 195, w: 121, h: 242 }, icon: 'eye', label: 'Examiner' },
  },
  porte: {
    forward: { rect: { x: 583, y: 237, w: 114, h: 200 }, icon: 'door', label: 'Ouvrir la porte' },
    art: { rect: { x: 138, y: 164, w: 182, h: 235 }, icon: 'eye', label: 'Examiner' },
  },
  carrefour: {
    left: { rect: { x: 330, y: 160, w: 170, h: 420 }, icon: 'left', label: 'Galerie de gauche' },
    right: { rect: { x: 780, y: 160, w: 170, h: 420 }, icon: 'right', label: 'Galerie de droite' },
    art: { rect: { x: 566, y: 262, w: 146, h: 112 }, icon: 'eye', label: 'Examiner' },
  },
  impasse: {
    art: { rect: { x: 509, y: 207, w: 260, h: 179 }, icon: 'eye', label: 'Examiner' },
  },
} as const satisfies Record<TemplateId, Record<string, Slot>>
