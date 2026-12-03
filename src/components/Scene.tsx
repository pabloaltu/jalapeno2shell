import { useRef, type MouseEvent } from 'react'
import { VIEWS, type Hotspot } from '../data/views'
import { useGame } from '../store'
import { Icon } from './Icon'

const PARALLAX_PX = 10

export function Scene() {
  const current = useGame((s) => s.current)
  const goTo = useGame((s) => s.goTo)
  const goBack = useGame((s) => s.goBack)
  const openCartel = useGame((s) => s.openCartel)
  const layer = useRef<HTMLDivElement>(null)
  const view = VIEWS[current]

  // La souris « oriente » légèrement la vue (parallaxe). Coupé si animations réduites (cf. CSS).
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = layer.current
    if (!el) return
    const r = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1
    el.style.setProperty('--px', `${(-nx * PARALLAX_PX).toFixed(2)}px`)
    el.style.setProperty('--py', `${(-ny * PARALLAX_PX).toFixed(2)}px`)
  }

  const activate = (h: Hotspot) => {
    if (h.kind === 'go') goTo(h.to)
    else if (h.kind === 'back') goBack()
    else openCartel(h.cartel)
  }

  return (
    <div className="scene" onMouseMove={onMove}>
      <div className="scene-layer" ref={layer} key={view.id}>
        <img
          className="scene-img"
          src={view.image}
          alt={`${view.title} : vue à la première personne, murs de brique, velours rouge et colonnes`}
          width={1280}
          height={720}
          draggable={false}
        />
        {view.hotspots.map((h) => (
          <button
            key={h.id}
            type="button"
            className="hot"
            aria-label={h.aria}
            style={{ left: h.rect.x, top: h.rect.y, width: h.rect.w, height: h.rect.h }}
            onClick={() => activate(h)}
          >
            <span className="lbl">
              <Icon name={h.icon} />
              {h.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
