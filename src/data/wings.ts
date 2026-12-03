import type { StyleId, WingId } from './views'

export interface StyleInfo {
  id: StyleId
  name: string
  range: string
  tone: string
  accent: string // couleur des cadres de l'interface dans cette aile
  filter: string // filtre CSS appliqué à l'image de la salle (teinte / matière)
}

// Quatre ailes chronologiques de 10 ans, plus le style neutre des sas.
export const WING_LIST: ReadonlyArray<StyleInfo & { id: WingId; startYear: number }> = [
  {
    id: 'archives',
    name: 'Archives',
    range: '2006–2015',
    tone: 'Smartphone, réseaux sociaux, cloud',
    startYear: 2006,
    accent: '#c89b5a',
    filter: 'sepia(0.6) saturate(0.85) brightness(0.95)', // briques patinées, ambre
  },
  {
    id: 'present',
    name: 'Présent',
    range: '2016–2026',
    tone: 'IA générative, VE, ARN messager',
    startYear: 2016,
    accent: '#c0303a',
    filter: 'none', // velours rouge d'origine
  },
  {
    id: 'horizon',
    name: 'Horizon',
    range: '2027–2036',
    tone: 'Prospective crédible',
    startYear: 2027,
    accent: '#3ec7c7',
    filter: 'hue-rotate(165deg) saturate(1.1) brightness(1.05)', // reflets froids, chrome
  },
  {
    id: 'speculatif',
    name: 'Spéculatif',
    range: '2037–2046',
    tone: 'Fiction assumée et signalée comme telle',
    startYear: 2037,
    accent: '#b36bff',
    filter: 'hue-rotate(255deg) saturate(1.3) contrast(1.05)', // néon violet
  },
]

export const STYLES: Record<StyleId, StyleInfo> = {
  archives: WING_LIST[0],
  present: WING_LIST[1],
  horizon: WING_LIST[2],
  speculatif: WING_LIST[3],
  passage: {
    id: 'passage',
    name: 'Sas du temps',
    range: '',
    tone: 'Entre deux époques',
    accent: '#d8dde8',
    filter: 'grayscale(0.85) brightness(1.08) contrast(1.05)',
  },
}
