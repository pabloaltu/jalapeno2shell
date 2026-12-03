import type { ItemId } from './views'

export interface ItemInfo {
  id: ItemId
  name: string
  desc: string
  kind: 'weapon' | 'consumable'
  damage?: number // dégâts par tir (armes)
  cost?: number // énergie consommée par tir (armes)
}

export const ITEMS: Record<ItemId, ItemInfo> = {
  laser: {
    id: 'laser',
    name: 'Pistolet laser',
    desc: 'Tir précis. 1 énergie par tir, 1 dégât. Un mur fissuré cède en 3 tirs.',
    kind: 'weapon',
    damage: 1,
    cost: 1,
  },
  plasma: {
    id: 'plasma',
    name: 'Canon à plasma',
    desc: 'Lourd mais dévastateur. 3 énergie par tir, 3 dégâts : un mur fissuré cède en un tir.',
    kind: 'weapon',
    damage: 3,
    cost: 3,
  },
  energie: {
    id: 'energie',
    name: "Cellule d'énergie",
    desc: "Recharge vos armes de 8 points d'énergie.",
    kind: 'consumable',
  },
  huile: {
    id: 'huile',
    name: "Fiole d'huile",
    desc: 'Remplit la lanterne de 25 %.',
    kind: 'consumable',
  },
}

export const ENERGY_CELL = 8
export const ENERGY_START_WITH_LASER = 10
export const OIL_FLASK = 25
export const WALL_HP = 3
export const DECOY_PENALTY_MS = 2000

// Descriptions très courtes affichées à la première rencontre avec un défi.
export const INTROS = {
  murs: {
    title: 'Murs fissurés',
    text: "Certains murs fissurés cachent un raccourci, d'autres sont des leurres qui vous font perdre du temps. Dégainez une arme (F ou clic droit), visez à la souris et tirez.",
  },
} as const
export type IntroId = keyof typeof INTROS
