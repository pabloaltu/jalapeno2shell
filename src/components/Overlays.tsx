import { useEffect, useRef } from 'react'
import { CARTELS } from '../data/cartels'
import { VIEWS, VIEW_IDS, WING_FOOTPRINT, WING_GRID, WING_NAME } from '../data/views'
import { useGame } from '../store'

function CartelDialog({ id }: { id: keyof typeof CARTELS }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useRef<HTMLButtonElement>(null)
  const c = CARTELS[id]
  useEffect(() => btn.current?.focus(), [])
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label="Cartel du tableau" onClick={(e) => e.stopPropagation()}>
        <span className="tag">CARTEL · {WING_NAME.toUpperCase()}</span>
        <span className="cartel-title">{c.title}</span>
        <span className="cartel-meta">{c.meta}</span>
        <span className="cartel-text">{c.text}</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

function MapDialog() {
  const close = useGame((s) => s.closeOverlay)
  const visited = useGame((s) => s.visited)
  const current = useGame((s) => s.current)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => btn.current?.focus(), [])
  const S = 56
  const G = 8
  const w = WING_GRID.cols * (S + G)
  const h = WING_GRID.rows * (S + G)
  return (
    <div className="veil veil-map" onClick={close}>
      <div className="mapdlg" role="dialog" aria-modal="true" aria-label="Carte des salles visitées" onClick={(e) => e.stopPropagation()}>
        <span className="tag">CARTE · {WING_NAME.toUpperCase()}</span>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role="img" aria-label="Plan des salles visitées">
          {WING_FOOTPRINT.map(([x, y]) => (
            <rect key={`${x},${y}`} x={x * (S + G)} y={y * (S + G)} width={S} height={S} fill="rgba(68,50,74,.35)" />
          ))}
          {VIEW_IDS.filter((id) => visited.includes(id)).map((id) => {
            const { x, y } = VIEWS[id].cell
            return (
              <g key={id}>
                <rect
                  x={x * (S + G)}
                  y={y * (S + G)}
                  width={S}
                  height={S}
                  fill="#c0303a"
                  stroke={id === current ? '#fff0a8' : '#12050c'}
                  strokeWidth="4"
                />
                <text x={x * (S + G) + S / 2} y={y * (S + G) + S / 2 + 6} textAnchor="middle" fontFamily="Silkscreen, monospace" fontSize="18" fill="#fff0a8">
                  {VIEW_IDS.indexOf(id) + 1}
                </text>
              </g>
            )
          })}
        </svg>
        <ul className="maplist">
          {VIEW_IDS.filter((id) => visited.includes(id)).map((id) => (
            <li key={id} aria-current={id === current ? 'location' : undefined}>
              {VIEW_IDS.indexOf(id) + 1}. {VIEWS[id].title}
              {id === current ? ' (vous êtes ici)' : ''}
            </li>
          ))}
        </ul>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

function PauseDialog() {
  const close = useGame((s) => s.closeOverlay)
  const scanlines = useGame((s) => s.scanlines)
  const setScanlines = useGame((s) => s.setScanlines)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => btn.current?.focus(), [])
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label="Pause" onClick={(e) => e.stopPropagation()}>
        <span className="tag">PAUSE</span>
        <span className="cartel-title">Musée-labyrinthe</span>
        <label className="check">
          <input type="checkbox" checked={scanlines} onChange={(e) => setScanlines(e.target.checked)} />
          Lignes de balayage (effet CRT)
        </label>
        <span className="cartel-meta">M : carte · Retour arrière : pièce précédente · Échap : pause</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Reprendre
        </button>
      </div>
    </div>
  )
}

export function Overlays() {
  const overlay = useGame((s) => s.overlay)
  if (!overlay) return null
  if (overlay.type === 'cartel') return <CartelDialog id={overlay.id} />
  if (overlay.type === 'map') return <MapDialog />
  return <PauseDialog />
}
