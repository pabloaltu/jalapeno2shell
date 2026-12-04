import type { IconName, Rect, TemplateId, WingId } from './views'

export type Rel = 'F' | 'R' | 'L' // devant, droite, gauche (relatif à l'orientation)

export interface Slot {
  rect: Rect
  icon: IconName
}

// Zones cliquables de chaque décor (coordonnées du prototype, identiques pour les décors A et B).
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
  // grande salle vidée : passage au fond, socle vide à gauche (le bureau du général est à droite)
  salle: {
    forward: { rect: { x: 591, y: 268, w: 98, h: 128 }, icon: 'forward' },
    art: { rect: { x: 418, y: 352, w: 76, h: 110 }, icon: 'eye' },
  },
  // salon de jeu : passage sur le bord droit, tableau accroché au mur gauche
  salon: {
    // le passage est sur le bord : zone élargie pour rester atteignable malgré le zoom de la caméra
    side: { rect: { x: 1090, y: 60, w: 190, h: 560 }, icon: 'right' },
    // le tableau du décor est coupé par le bord de l'image : un tableau est dessiné ici (SalonPainting, Scene.tsx)
    art: { rect: { x: 172, y: 150, w: 118, h: 210 }, icon: 'eye' },
  },
  // table de blackjack : porte de sortie au fond à droite, tableau à gauche
  blackjack: {
    forward: { rect: { x: 832, y: 234, w: 96, h: 234 }, icon: 'door' },
    art: { rect: { x: 86, y: 194, w: 178, h: 207 }, icon: 'eye' },
  },
  // Grand Quiz du Colonel : la porte au fond (bloquée par le colonel), panneaux lumineux de part et d'autre
  quiz: {
    forward: { rect: { x: 585, y: 211, w: 110, h: 235 }, icon: 'door' },
    art: { rect: { x: 408, y: 245, w: 91, h: 111 }, icon: 'eye' },
  },
  // échoppe : porte de service derrière l'étal, fioles sur le comptoir
  echoppe: {
    forward: { rect: { x: 795, y: 245, w: 96, h: 209 }, icon: 'door' },
    art: { rect: { x: 412, y: 328, w: 126, h: 52 }, icon: 'eye' },
  },
} as const satisfies Record<TemplateId, Record<string, Slot>>

// Ajustements par thème : dans les galeries moderne et futuriste, les tableaux et le passage
// du couloir ne sont pas tout à fait au même endroit (coordonnées des prototypes).
type SlotRects = Partial<Record<TemplateId, Partial<Record<string, Rect>>>>
const NEW_WALLS: SlotRects = {
  couloir: { art: { x: 306, y: 214, w: 110, h: 207 } },
  porte: { art: { x: 149, y: 181, w: 167, h: 206 } },
  carrefour: { art: { x: 574, y: 270, w: 133, h: 99 } },
  impasse: { art: { x: 518, y: 216, w: 243, h: 162 } },
  blackjack: { art: { x: 98, y: 210, w: 160, h: 177 } },
}
export const THEME_SLOTS: Partial<Record<WingId, SlotRects>> = {
  moderne: { ...NEW_WALLS, couloir: { ...NEW_WALLS.couloir, side: { x: 853, y: 139, w: 123, h: 461 } } },
  futur: { ...NEW_WALLS, couloir: { ...NEW_WALLS.couloir, side: { x: 853, y: 154, w: 123, h: 446 } } },
}

// Pans de mur pleins (ni passage ni tableau) pouvant porter un mur fissuré.
export const WALLS: Record<TemplateId, Partial<Record<Rel, Rect>>> = {
  couloir: { L: { x: 40, y: 110, w: 200, h: 260 } },
  porte: { L: { x: 330, y: 115, w: 85, h: 265 }, R: { x: 865, y: 115, w: 120, h: 265 } },
  carrefour: { F: { x: 425, y: 200, w: 130, h: 180 } },
  impasse: { L: { x: 70, y: 90, w: 220, h: 300 }, R: { x: 990, y: 90, w: 220, h: 300 } },
  salle: {},
  salon: {},
  echoppe: {},
  blackjack: {},
  quiz: {},
}

// Emplacement au sol des objets à ramasser (hors zones cliquables et HUD).
export const FLOOR: Partial<Record<TemplateId, { x: number; y: number }>> = {
  couloir: { x: 330, y: 520 },
  porte: { x: 300, y: 540 },
  carrefour: { x: 220, y: 580 },
  impasse: { x: 360, y: 560 },
}

// Personnages et machines déjà dessinés dans les décors.
export const MERCHANT_BAKED: Rect = { x: 595, y: 199, w: 140, h: 170 }
// le tapis de la table (sous la porte de sortie, qui garde sa zone)
export const TABLE_BAKED: Rect = { x: 330, y: 472, w: 620, h: 96 }
export const SLOT_BAKED = { rect: { x: 582, y: 253, w: 117, h: 88 }, lever: { x: 710, y: 219, w: 60, h: 118 } }
