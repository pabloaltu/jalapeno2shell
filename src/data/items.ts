import type { ItemId } from './views'

export interface ItemInfo {
  id: ItemId
  name: string
  desc: string
  kind: 'weapon' | 'consumable' | 'ammo'
  damage?: number // dégâts par tir (armes)
  cost?: number // munitions par tir (armes)
  wing?: number // rang de l'aile où l'arme se trouve (0 = première)
}

// Une arme par aile, de plus en plus puissante : on la trouve au début de son aile.
export const ITEMS: Record<ItemId, ItemInfo> = {
  pompe: {
    id: 'pompe',
    name: 'Fusil à pompe',
    desc: 'Une gerbe de plombs : 2 dégâts, 1 munition par tir. Un mur fissuré cède en 3 tirs.',
    kind: 'weapon',
    damage: 2,
    cost: 1,
    wing: 0,
  },
  laser: {
    id: 'laser',
    name: 'Fusil laser',
    desc: 'Un rayon précis : 3 dégâts, 1 munition par tir. Un mur fissuré cède en 2 tirs.',
    kind: 'weapon',
    damage: 3,
    cost: 1,
    wing: 1,
  },
  plasma: {
    id: 'plasma',
    name: 'Canon à plasma',
    desc: 'Lourd mais dévastateur : 6 dégâts, 2 munitions par tir. Un mur fissuré cède en un tir.',
    kind: 'weapon',
    damage: 6,
    cost: 2,
    wing: 2,
  },
  piment: {
    id: 'piment',
    name: 'Lance-piments',
    desc: 'Bricolé dans les ruines, il projette des jalapeños explosifs : 6 dégâts, 1 munition. Un mur cède en un tir.',
    kind: 'weapon',
    damage: 6,
    cost: 1,
    wing: 3,
  },
  energie: {
    id: 'energie',
    name: 'Recharge de munitions',
    desc: 'Chargée aussitôt dans l’arme : +8 munitions.',
    kind: 'ammo',
  },
  huile: {
    id: 'huile',
    name: "Fiole d'huile",
    desc: 'Remplit la lanterne de 25 %.',
    kind: 'consumable',
  },
}

/** Les armes, dans l'ordre des ailes. */
export const WEAPONS = (Object.values(ITEMS) as ItemInfo[]).filter((i) => i.kind === 'weapon').sort((a, b) => a.wing! - b.wing!)

export const AMMO_PICKUP = 8 // recharge ramassée ou achetée
export const AMMO_FIRST_WEAPON = 10 // munitions fournies avec la première arme
export const AMMO_NEW_WEAPON = 6 // … et avec chacune des suivantes
export const OIL_FLASK = 25
export const OIL_COST = 2 // huile consommée à chaque nouvelle salle découverte (à 4 %, la lanterne était vide bien avant la sortie)
export const OIL_WING = 20 // huile ajoutée en entrant dans une nouvelle aile
export const OIL_DIM = 30 // en dessous, la salle s'assombrit
export const WALL_HP = 6
export const DECOY_PENALTY_MS = 2000

// ---------- Économie : jetons (jamais d'argent réel) ----------
export const TOKENS_START = 5
export const TOKENS_READ = 3 // première lecture d'une fiche
export const TOKENS_WING = 10 // arrivée dans une nouvelle aile
export const TOKENS_SHORTCUT = 5 // passage dérobé ouvert
export const HOURGLASS_MS = 10000
export const HINT_COST = 2 // indice de la mascotte (gratuit si l'on n'a plus assez de jetons)

export type ProductId = 'munitions' | 'huile' | 'sablier'

export interface Product {
  id: ProductId
  name: string
  desc: string
  price: number
  stock: number // quantité par marchand
  item?: ItemId // objet ajouté à l'inventaire ; sinon effet immédiat
}

export const PRODUCTS: Product[] = [
  { id: 'munitions', name: 'Recharge de munitions', desc: '+8 munitions, chargées aussitôt dans l’arme.', price: 6, stock: 3 },
  { id: 'huile', name: "Fiole d'huile", desc: 'Remplit la lanterne de 25 %.', price: 5, stock: 2, item: 'huile' },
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
    text: 'Échangez vos jetons contre des munitions, de l’huile ou des secondes. On gagne des jetons en lisant les fiches, en changeant d’aile et en ouvrant des passages dérobés.',
  },
  portes: {
    title: 'Les portes du temps',
    text: 'Certaines portes changent d’effet toutes les 3 secondes : calme, miroir, téléportation ou saut temporel. Le badge au-dessus indique l’effet actuel : choisissez votre moment pour passer.',
  },
  casino: {
    title: 'La machine à sous du temps',
    text: 'Misez des jetons, jamais d’argent réel. Les chances de chaque combinaison sont affichées : à long terme, la maison gagne toujours un peu. À vous de décider si le risque vaut le coup.',
  },
  quiz: {
    title: 'Le Grand Quiz du Colonel',
    text: 'Un vieux colonel garde cette porte. Répondez juste à ses questions sur le musée, avec l’aide de deux jokers (50 : 50 et appel à Jalo, qui consulte une IA), et il vous laissera passer. Une erreur coûte quelques secondes.',
  },
  blackjack: {
    title: 'La table du général',
    text: 'Le général Jalo tient la banque. Approchez-vous de 21 sans le dépasser : Carte pour tirer, Rester pour s’arrêter. Les règles sont affichées, et le croupier peut même vous conseiller. Jetons seulement, jamais d’argent réel.',
  },
} as const
export type IntroId = keyof typeof INTROS
