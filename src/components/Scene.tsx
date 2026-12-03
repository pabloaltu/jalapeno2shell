import { useEffect, useRef, type MouseEvent } from 'react'
import type { Hotspot } from '../data/views'
import { STAGE } from '../data/views'
import { STYLES } from '../data/wings'
import { useGame } from '../store'
import { Icon } from './Icon'

// Champ de vision resserré (zoom) : la souris fait pivoter le regard sur toute l'image.
const ZOOM = 1.3
const MAX_X = ((ZOOM - 1) * STAGE.width) / 2
const MAX_Y = ((ZOOM - 1) * STAGE.height) / 2
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Scene() {
  const current = useGame((s) => s.current)
  const view = useGame((s) => s.museum.views[s.current])
  const nav = useGame((s) => s.nav)
  const moveDir = useGame((s) => s.moveDir)
  const goTo = useGame((s) => s.goTo)
  const finish = useGame((s) => s.finish)
  const openCartel = useGame((s) => s.openCartel)
  const layer = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const style = STYLES[view.style]

  const apply = () => {
    if (layer.current) layer.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) scale(${ZOOM})`
  }

  // Le regard suit la souris en douceur (interpolation à chaque image).
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const loop = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.12
      pos.current.y += (target.current.y - pos.current.y) * 0.12
      apply()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    target.current = { x: -nx * MAX_X, y: -ny * MAX_Y }
    if (reducedMotion()) {
      pos.current = { ...target.current } // sans animation : déplacement direct
      apply()
    }
  }

  const activate = (h: Hotspot) => {
    if (h.kind === 'go') goTo(h.to)
    else if (h.kind === 'exit') finish()
    else openCartel(h.article)
  }

  return (
    <div className="scene" onMouseMove={onMove}>
      <div className="scene-layer" ref={layer} style={{ transform: `scale(${ZOOM})` }}>
        {/* la clé relance l'animation de marche à chaque changement de salle */}
        <div className={`walk walk-${moveDir}`} key={`${current}:${nav}`}>
          <img
            className="scene-img"
            src={view.image}
            style={{ filter: style.filter }}
            alt={`${view.title} : vue à la première personne, aile ${style.name}`}
            width={STAGE.width}
            height={STAGE.height}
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
    </div>
  )
}
