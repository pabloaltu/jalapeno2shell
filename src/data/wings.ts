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
// des ruines du passé au futur, en passant par le musée classique et la galerie moderne.
export const WING_LIST: ReadonlyArray<StyleInfo & { id: WingId; startYear: number }> = [
  {
    id: 'ruines',
    name: 'Ruines',
    range: '2006–2015',
    tone: 'Smartphone, réseaux sociaux, cloud : les vestiges du web 2.0',
    startYear: 2006,
    accent: '#8fae5a', // mousse sur la pierre
    filter: 'none',
  },
  {
    id: 'musee',
    name: 'Musée',
    range: '2016–2026',
    tone: 'IA générative, VE, ARN messager',
    startYear: 2016,
    accent: '#c0303a', // velours rouge
    filter: 'none',
  },
  {
    id: 'moderne',
    name: 'Moderne',
    range: '2027–2036',
    tone: 'Prospective crédible',
    startYear: 2027,
    accent: '#d49a5a', // parquet de la galerie
    filter: 'none',
  },
  {
    id: 'futur',
    name: 'Futur',
    range: '2037–2046',
    tone: 'Fiction assumée et signalée comme telle',
    startYear: 2037,
    accent: '#4fe3d8', // néons
    filter: 'none',
  },
]

export const STYLES: Record<StyleId, StyleInfo> = {
  ruines: WING_LIST[0],
  musee: WING_LIST[1],
  moderne: WING_LIST[2],
  futur: WING_LIST[3],
  passage: {
    id: 'passage',
    name: 'Sas du temps',
    range: '',
    tone: 'Entre deux époques',
    accent: '#d8dde8',
    filter: 'grayscale(0.85) brightness(1.08) contrast(1.05)',
  },
}
