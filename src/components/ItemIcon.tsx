import type { ItemId } from '../data/views'
import { Pixel } from './Pixel'

// Sprites pixel-art des objets (palette commune dans Pixel.tsx).
const SPRITES: Record<ItemId, string[]> = {
  // canon à droite, crosse en bois à gauche
  pompe: [
    '..................',
    '...GGGGGGGGGGGGGGG',
    'GG.GWWWWWWWWWWWWWG',
    'GOGGgggggggggggggG',
    'GOOOGGGOOOOOGGGGG.',
    'GOOOOG.GOOOOG.....',
    'GOOOG.............',
    'GGGG..............',
  ],
  // tube rouge chargé d'un jalapeño
  piment: [
    '..............cC.',
    '.GGGGGGGGGGG.ccc.',
    'GRRRRRRRRRRRGcccc',
    'GRrRRrRRrRRRGcccc',
    'GRRRRRRRRRRRG.cc.',
    '.GGGGOOGGGGGG....',
    '....GOOG.........',
    '...GOOG..........',
    '...GGGG..........',
  ],
  laser: [
    '..............',
    '..GGGGGGGGGG..',
    '.GWWWWWWWWWGcc',
    '.GWBBBBBBWWGcC',
    '.GWWWWWWWWWGcc',
    '.GGGGgggGGGG..',
    '....GgggG.....',
    '....GgggG.....',
    '...GgggG......',
    '...GGGGG......',
  ],
  plasma: [
    '..GGGGGGGGGGG...',
    '.GgWWWWWWWWWGG..',
    'GgWVVVVVVVVWWGcc',
    'GgWVCVCVCVVWWGcC',
    'GgWVVVVVVVVWWGcc',
    '.GgWWWWWWWWWGG..',
    '..GGGGggggGGG...',
    '.....GggggG.....',
    '....GggggG......',
    '....GGGGGG......',
  ],
  energie: ['....GG....', '..GGGGGG..', '..GBBBBG..', '..GBCCBG..', '..GBCCBG..', '..GBBBBG..', '..GBCCBG..', '..GBCCBG..', '..GBBBBG..', '..GGGGGG..'],
  huile: ['....GG....', '....OO....', '...GOOG...', '..GOOOOG..', '.GOYYYYOG.', '.GYYYYYYG.', '.GYYCYYYG.', '.GYYYYYYG.', '..GGGGGG..'],
}

export function ItemIcon({ id, size = 32, flip = false }: { id: ItemId; size?: number; flip?: boolean }) {
  return <Pixel rows={SPRITES[id]} size={size} flip={flip} />
}
