// Modèle de données du musée : chaque « vue » est une image pixel-art 1280×720
// avec des zones cliquables (hotspots) exprimées en pixels dans ce repère.
// Les contenus (textes, tableaux) sont des placeholders issus du prototype.

export type ViewId = 'couloir' | 'porte' | 'carrefour' | 'impasse'
export type CartelId = 'p_ruines' | 'p_colisee' | 'p_portrait' | 'p_nature' | 'p_grand'
export type IconName = 'forward' | 'left' | 'right' | 'back' | 'door' | 'eye'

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
    | { kind: 'go'; to: ViewId }
    | { kind: 'back' } // demi-tour : revient à la pièce précédente
    | { kind: 'examine'; cartel: CartelId }
  )

export interface View {
  id: ViewId
  room: string // « SALLE I · VUE COULOIR »
  title: string
  hint: string
  image: string
  cell: { x: number; y: number } // position sur la minicarte de l'aile
  hotspots: Hotspot[]
}

export const STAGE = { width: 1280, height: 720 } as const

export const WING_NAME = 'Aile romaine'

// Empreinte de l'aile sur la minicarte (cellules {x,y}) — reprise du prototype.
export const WING_FOOTPRINT: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [2, 0], [3, 0], [4, 0], [5, 0],
  [2, 1], [3, 1], [4, 1],
  [2, 2], [3, 2], [4, 2],
  [3, 3],
  [3, 4], [4, 4], [5, 4],
  [3, 5],
]
export const WING_GRID = { cols: 7, rows: 6 } as const

export const START_VIEW: ViewId = 'couloir'

const img = (name: string) => `${import.meta.env.BASE_URL}assets/views/${name}.png`

export const VIEWS: Record<ViewId, View> = {
  couloir: {
    id: 'couloir',
    room: 'SALLE I · VUE COULOIR',
    title: 'Couloir des bustes',
    hint: 'Cliquez au fond pour avancer, ou sur le passage à droite.',
    image: img('couloir'),
    cell: { x: 3, y: 5 },
    hotspots: [
      { id: 'avancer', kind: 'go', to: 'porte', label: 'Avancer', aria: 'Avancer', icon: 'forward', rect: { x: 565, y: 250, w: 150, h: 170 } },
      { id: 'droite', kind: 'go', to: 'impasse', label: 'Passage à droite', aria: 'Passage à droite', icon: 'right', rect: { x: 853, y: 169, w: 123, h: 431 } },
      { id: 'ruines', kind: 'examine', cartel: 'p_ruines', label: 'Examiner', aria: 'Examiner : Ruines du forum au couchant', icon: 'eye', rect: { x: 297, y: 195, w: 121, h: 242 } },
    ],
  },
  porte: {
    id: 'porte',
    room: 'SALLE II · VUE PORTE',
    title: 'Salle des rideaux',
    hint: 'La porte du fond est entrouverte. Cliquez dessus.',
    image: img('porte'),
    cell: { x: 3, y: 4 },
    hotspots: [
      { id: 'porte', kind: 'go', to: 'carrefour', label: 'Ouvrir la porte', aria: 'Ouvrir la porte', icon: 'door', rect: { x: 583, y: 237, w: 114, h: 200 } },
      { id: 'colisee', kind: 'examine', cartel: 'p_colisee', label: 'Examiner', aria: "Examiner : L'Amphithéâtre, la nuit", icon: 'eye', rect: { x: 138, y: 164, w: 182, h: 235 } },
      { id: 'portrait', kind: 'examine', cartel: 'p_portrait', label: 'Examiner', aria: "Examiner : Portrait d'un sénateur", icon: 'eye', rect: { x: 988, y: 211, w: 94, h: 200 } },
    ],
  },
  carrefour: {
    id: 'carrefour',
    room: 'SALLE III · VUE INTERSECTION',
    title: 'Le carrefour',
    hint: 'Deux galeries partent sur les côtés.',
    image: img('carrefour'),
    cell: { x: 3, y: 3 },
    hotspots: [
      { id: 'gauche', kind: 'go', to: 'couloir', label: 'Galerie de gauche', aria: 'Galerie de gauche', icon: 'left', rect: { x: 330, y: 160, w: 170, h: 420 } },
      { id: 'droite', kind: 'go', to: 'impasse', label: 'Galerie de droite', aria: 'Galerie de droite', icon: 'right', rect: { x: 780, y: 160, w: 170, h: 420 } },
      { id: 'nature', kind: 'examine', cartel: 'p_nature', label: 'Examiner', aria: 'Examiner : Nature morte aux grenades', icon: 'eye', rect: { x: 566, y: 262, w: 146, h: 112 } },
    ],
  },
  impasse: {
    id: 'impasse',
    room: 'SALLE IV · VUE CUL-DE-SAC',
    title: "L'impasse",
    hint: "Cul-de-sac. Rien d'autre que le tableau : faites demi-tour.",
    image: img('impasse'),
    cell: { x: 4, y: 4 },
    hotspots: [
      { id: 'demitour', kind: 'back', label: 'Faire demi-tour', aria: 'Faire demi-tour', icon: 'back', rect: { x: 470, y: 450, w: 340, h: 120 } },
      { id: 'grand', kind: 'examine', cartel: 'p_grand', label: 'Examiner', aria: "Examiner : L'Amphithéâtre, la nuit (grand format)", icon: 'eye', rect: { x: 509, y: 207, w: 260, h: 179 } },
    ],
  },
}

export const VIEW_IDS = Object.keys(VIEWS) as ViewId[]
