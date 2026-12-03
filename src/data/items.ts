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

// ---------- Économie : jetons (jamais d'argent réel) ----------
export const TOKENS_START = 5
export const TOKENS_READ = 3 // première lecture d'une fiche
export const TOKENS_WING = 10 // arrivée dans une nouvelle aile
export const TOKENS_SHORTCUT = 5 // passage dérobé ouvert
export const HOURGLASS_MS = 10000
export const HINT_COST = 2 // indice de la mascotte (gratuit si l'on n'a plus assez de jetons)
export const TOKENS_BRICK = 1 // casse-briques : par brique cassée
export const ARCADE_CLEAR_TOKENS = 20 // mur du temps entièrement abattu
export const ARCADE_CLEAR_MS = 15000 // … et 15 s retirées au chronomètre

export type ProductId = 'energie' | 'huile' | 'plasma' | 'sablier'

export interface Product {
  id: ProductId
  name: string
  desc: string
  price: number
  stock: number // quantité par marchand
  item?: ItemId // objet ajouté à l'inventaire ; sinon effet immédiat
}

export const PRODUCTS: Product[] = [
  { id: 'energie', name: "Cellule d'énergie", desc: "+8 énergie, à utiliser depuis l'inventaire.", price: 6, stock: 3, item: 'energie' },
  { id: 'huile', name: "Fiole d'huile", desc: 'Remplit la lanterne de 25 %.', price: 5, stock: 2, item: 'huile' },
  { id: 'plasma', name: 'Canon à plasma', desc: 'Abat un mur fissuré en un seul tir.', price: 35, stock: 1, item: 'plasma' },
  { id: 'sablier', name: 'Sablier inversé', desc: 'Retire 10 secondes au chronomètre, immédiatement.', price: 20, stock: 1 },
]

// Descriptions très courtes affichées à la première rencontre avec un défi.
export const INTROS = {
  murs: {
    title: 'Murs fissurés',
    text: "Certains murs fissurés cachent un raccourci, d'autres sont des leurres qui vous font perdre du temps. Dégainez une arme (F ou clic droit), visez à la souris et tirez.",
  },
  marchand: {
    title: 'Les marchands du temps',
    text: 'Échangez vos jetons contre de l’énergie, de l’huile ou des secondes. On gagne des jetons en lisant les fiches, en changeant d’aile et en ouvrant des passages dérobés.',
  },
  portes: {
    title: 'Les portes du temps',
    text: 'Certaines portes changent d’effet toutes les 3 secondes : calme, miroir, téléportation ou saut temporel. Le badge au-dessus indique l’effet actuel : choisissez votre moment pour passer.',
  },
  arcade: {
    title: 'Casse-site : la borne d’arcade',
    text: 'Le musée est en travaux : cassez le mur du temps, une brique par année, avec le bouton « Faire demi-tour » comme raquette. Souris ou flèches, Espace pour lancer. Une seule partie, le temps est suspendu.',
  },
  casino: {
    title: 'La machine à sous du temps',
    text: 'Misez des jetons, jamais d’argent réel. Les chances de chaque combinaison sont affichées : à long terme, la maison gagne toujours un peu. À vous de décider si le risque vaut le coup.',
  },
} as const
export type IntroId = keyof typeof INTROS
