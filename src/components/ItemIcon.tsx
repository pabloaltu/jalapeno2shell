import type { ItemId } from '../data/views'

// Sprites pixel-art des objets, dessinés en grilles de caractères.
const PAL: Record<string, string> = {
  G: '#2e2034', // contour
  g: '#5c4862',
  W: '#d8dde8',
  B: '#3ec7c7',
  V: '#b36bff',
  c: '#6fd04a', // lueur verte jalapeño
  C: '#c8ff9a',
  O: '#c89b5a',
  Y: '#ecc858',
}

const SPRITES: Record<ItemId, string[]> = {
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
  energie: [
    '....GG....',
    '..GGGGGG..',
    '..GBBBBG..',
    '..GBCCBG..',
    '..GBCCBG..',
    '..GBBBBG..',
    '..GBCCBG..',
    '..GBCCBG..',
    '..GBBBBG..',
    '..GGGGGG..',
  ],
  huile: [
    '....GG....',
    '....OO....',
    '...GOOG...',
    '..GOOOOG..',
    '.GOYYYYOG.',
    '.GYYYYYYG.',
    '.GYYCYYYG.',
    '.GYYYYYYG.',
    '..GGGGGG..',
  ],
}

export function ItemIcon({ id, size = 32, flip = false }: { id: ItemId; size?: number; flip?: boolean }) {
  const rows = SPRITES[id]
  const w = Math.max(...rows.map((r) => r.length))
  const h = rows.length
  const scale = size / Math.max(w, h)
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={PAL[ch]} /> : null)),
      )}
    </svg>
  )
}
