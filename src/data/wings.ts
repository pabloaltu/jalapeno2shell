import type { StyleId, WingId } from './views'

export interface StyleInfo {
  id: StyleId
  name: string
  range: string
  tone: string
  accent: string // couleur des cadres de l'interface dans cette aile
  filter: string // filtre CSS appliqué à l'image de la salle
}

// Quatre ailes chronologiques, chacune avec son thème de décors (dossier public/assets/views/<id>) :
// le musée classique, la galerie moderne, le futur… puis ce qu'il en restera, les ruines.
// L'ordre de cette liste fixe l'ordre de visite (et donc les années de chaque aile).
export const WING_LIST: ReadonlyArray<StyleInfo & { id: WingId; startYear: number }> = [
  {
    id: 'musee',
    name: 'Musée',
    range: '2006–2015',
    tone: 'Smartphone, réseaux sociaux, cloud',
    startYear: 2006,
    accent: '#c0303a', // velours rouge
    filter: 'none',
  },
  {
    id: 'moderne',
    name: 'Moderne',
    range: '2016–2026',
    tone: 'IA générative, VE, ARN messager',
    startYear: 2016,
    accent: '#d49a5a', // parquet de la galerie
    filter: 'none',
  },
  {
    id: 'futur',
    name: 'Futur',
    range: '2027–2036',
    tone: 'Prospective crédible',
    startYear: 2027,
    accent: '#4fe3d8', // néons
    filter: 'none',
  },
  {
    id: 'ruines',
    name: 'Ruines',
    range: '2037–2046',
    tone: 'Fiction assumée : le musée, longtemps après',
    startYear: 2037,
    accent: '#8fae5a', // mousse sur la pierre
    filter: 'none',
  },
]

export const STYLES: Record<StyleId, StyleInfo> = {
  musee: WING_LIST[0],
  moderne: WING_LIST[1],
  futur: WING_LIST[2],
  ruines: WING_LIST[3],
  passage: {
    id: 'passage',
    name: 'Sas du temps',
    range: '',
    tone: 'Entre deux époques',
    accent: '#d8dde8',
    filter: 'grayscale(0.85) brightness(1.08) contrast(1.05)',
  },
}

/** Première et dernière aile de la visite (décors de l'entrée et de la sortie, aile de fiction). */
export const FIRST_WING = WING_LIST[0].id
export const LAST_WING = WING_LIST[WING_LIST.length - 1].id
/** Aile 2016–2026, celle de la borne d'arcade. */
export const ARCADE_WING = WING_LIST.find((w) => w.startYear === 2016)!.id
