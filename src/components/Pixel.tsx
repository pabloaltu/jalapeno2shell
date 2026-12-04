import { PAL } from '../data/sprites'

// Rendu de sprites pixel-art décrits par des grilles de caractères.
export function Pixel({ rows, size, flip = false, title }: { rows: readonly string[]; size: number; flip?: boolean; title?: string }) {
  const w = Math.max(...rows.map((r) => r.length))
  const h = rows.length
  const scale = size / Math.max(w, h)
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={PAL[ch]} /> : null)),
      )}
    </svg>
  )
}
