import type { SymbolId } from './casino'

// Sprites pixel-art décrits par des grilles de caractères (rendus par components/Pixel.tsx).
export const PAL: Record<string, string> = {
  G: '#2e2034', // contour
  g: '#5c4862',
  b: '#12050c',
  W: '#d8dde8',
  w: '#f4ead6',
  B: '#3ec7c7',
  V: '#b36bff',
  c: '#6fd04a', // vert jalapeño
  C: '#c8ff9a',
  O: '#c89b5a',
  Y: '#ecc858',
  R: '#7a1426', // velours
  r: '#c0303a',
  S: '#d8a070', // peau
}

// Marchand au chapeau jalapeño, plateau de marchandises à la main.
export const MERCHANT = [
  '.......Cc.......',
  '......GccG......',
  '.....GcCccG.....',
  '....GccccccG....',
  '...GGGGGGGGGG...',
  '....GSSSSSSG....',
  '....GSbSSbSG....',
  '....GSSSSSSG....',
  '....GSSrrSSG....',
  '.....GSSSSG.....',
  '...GGRRRRRRGG...',
  '..GRRRRYYRRRRG..',
  '.GRRRRRYYRRRRRG.',
  '.GRRrRRRRRRrRRG.',
  'GSGRRRRRRRRRRGSG',
  'GSGRRRRRRRRRRGSG',
  'GOOOOOOOOOOOOOOG',
  'GOYbOcObOBbOYOOG',
  'GGGGGGGGGGGGGGGG',
  '..GRRRRRRRRRRG..',
  '..GRRRRRRRRRRG..',
  '..GRRRrRRrRRRG..',
  '..GRRRRRRRRRRG..',
  '..GGGG....GGGG..',
]

export const SLOT_MACHINE = [
  '....GYYYYG....',
  '...GYCCCCYG...',
  'GGGGGGGGGGGGGG',
  'GRRRRRRRRRRRRG',
  'GRYYYYYYYYYYRG',
  'GRRRRRRRRRRRRG',
  'GRGGGGGGGGGGRG',
  'GRGWWGWWGWWGRG',
  'GRGWcGWYGWBGRG',
  'GRGWWGWWGWWGRG',
  'GRGGGGGGGGGGRG',
  'GRRRRRRRRRRRRG',
  'GRRRRbbbbRRRRG',
  'GRRRRRRRRRRRRG',
  'GrrrrrrrrrrrrG',
  'GRRYRRYRRYRRRG',
  'GRRRRRRRRRRRRG',
  'GRRRRRRRRRRRRG',
  'GGGGGGGGGGGGGG',
  '.GG........GG.',
]

export const SYMBOL_SPRITES: Record<SymbolId, string[]> = {
  jalapeno: ['....Cc..', '...cc...', '..cccc..', '.ccCccc.', '.cccccc.', '.ccccc..', '..ccc...', '...c....'],
  jeton: ['..YYYY..', '.YOOOOY.', 'YOYYYYOY', 'YOYOOYOY', 'YOYOOYOY', 'YOYYYYOY', '.YOOOOY.', '..YYYY..'],
  ampoule: ['..YYYY..', '.YwwwwY.', '.YwYYwY.', '.YwwwwY.', '..YwwY..', '...GG...', '...gg...', '...GG...'],
  robot: ['...BB...', '.GGGGGG.', '.GWWWWG.', '.GbWWbG.', '.GWWWWG.', '.GGrrGG.', 'GGWWWWGG', '.GW..WG.'],
  fusee: ['...WW...', '..WWWW..', '..WBBW..', '..WWWW..', '..WWWW..', '.rWWWWr.', 'rr.YY.rr', '...YY...'],
}

// Le Sphinx, père de Jalapeño : gardien de la sortie. Décrit par sa moitié gauche, puis reflété.
const mirror = (half: string[]) => half.map((r) => r + [...r].reverse().join(''))
export const SPHINX = mirror([
  '......GGGGGG',
  '....GGccCccc',
  '...GccYccYcc',
  '..GcYcccccYc',
  '..GcYGGGGGGG',
  '.GccYGSSSSSS',
  '.GcYcGSSbbSS',
  '.GcYcGSSSSSS',
  '.GcYcGSSSSSg',
  '.GcYcGSSSSrr',
  '.GcYcGGSSSSS',
  '.GcYccGGSSSS',
  'GcYccccGGYYY',
  'GcYcccGOGYOY',
  'GcYccGOOOGYY',
  'GGcYGOOOOOGG',
  'GOGGOOOOOOOO',
  'GOOGOOOOOOOO',
  'GOOOGOOOOOOO',
  'GOOOOGOOOOOO',
  'GOOOOOGGGGGG',
  'GOOOOOOOOOGG',
  'GGGGGGGGGGGG',
])
