// Types du musée. Chaque « vue » est une image pixel-art 1280×720 avec des zones
// cliquables (hotspots) exprimées en pixels dans ce repère. Les salles sont générées
// aléatoirement dans museum.ts à partir de gabarits (templates.ts).
import type { EventChapter } from './events.ts'
import type { PopItem } from './popculture.ts'

export type ViewId = string
export type WingId = 'ruines' | 'musee' | 'moderne' | 'futur' // chaque aile a son thème de décors
export type StyleId = WingId | 'passage' // « passage » = entrée et sas entre deux ailes
// salle = grande salle d'exposition vidée (bureau du général), salon = salon de jeu, echoppe = marchand
export type TemplateId = 'couloir' | 'porte' | 'carrefour' | 'impasse' | 'salle' | 'salon' | 'echoppe' | 'blackjack' | 'quiz'
export type IconName = 'forward' | 'left' | 'right' | 'back' | 'door' | 'eye'

export type ArticleKind = 'info' | 'placeholder' | 'reel' | 'anticipation' | 'prospective' | 'fiction' | 'culture' | 'culture-fiction'

export interface Article {
  year: number
  title: string
  meta: string
  text: string
  kind: ArticleKind
  chapters?: EventChapter[] // articles complets de l'année, une image par paragraphe (voir events.ts)
  items?: PopItem[] // culture pop, mèmes et fun facts (annexes, années sans article : voir popculture.ts)
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface HotspotBase {
  id: string
  label: string // texte court affiché au survol
  aria: string // libellé complet pour les lecteurs d'écran
  icon: IconName
  rect: Rect
}

export type Hotspot = HotspotBase &
  (
    | { kind: 'go'; to: ViewId; door?: number } // door : porte du temps (décalage de son cycle, ms)
    | { kind: 'exit' } // sortie du musée : termine la partie
    | { kind: 'examine'; article: Article }
  )

export type ItemId = 'pompe' | 'laser' | 'plasma' | 'piment' | 'energie' | 'huile'

export interface Pickup {
  id: string
  item: ItemId
  x: number
  y: number
}

// Mur fissuré : un vrai ouvre un passage dérobé vers `to`, un leurre résiste.
export interface Wall {
  id: string
  rect: Rect
  real: boolean
  to?: ViewId
}

// Marchand ou machine de jeu d'une salle.
export interface Station {
  id: string
  kind: 'merchant' | 'slot' | 'blackjack'
  rect: Rect
  baked?: boolean // déjà dessiné dans le décor (échoppe, salon de jeu) : pas de sprite
  extra?: { rect: Rect; label: string } // seconde zone cliquable (levier de la machine)
}

export interface View {
  id: ViewId
  template: TemplateId
  style: StyleId
  year?: number
  tag: string // « MUSÉE · 2006 »
  title: string
  hint: string
  image: string
  overlay?: string // calque animé au-dessus du décor (marchand de l'échoppe)
  imageOpen?: string // salle du quiz : décor une fois la porte ouverte
  decor: 'a' | 'b'
  theme: WingId // jeu de décors utilisé (les sas prennent celui de l'aile qui suit)
  host?: 'greet' | 'desk' | 'croupier' | 'colonel' // le général Jalo est dans la salle : il accueille, il est à son bureau, ou il tient la banque
  cell: { x: number; y: number } // position sur la grille du labyrinthe
  heading: number // orientation du visiteur dans la salle : 0 nord, 1 est, 2 sud, 3 ouest
  order?: number // rang sur le chemin principal (absent pour les annexes)
  deadEnd: boolean
  hotspots: Hotspot[]
  walls: Wall[]
  pickups: Pickup[]
  stations: Station[]
}

export const STAGE = { width: 1280, height: 720 } as const
