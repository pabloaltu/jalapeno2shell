import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ITEMS } from '../data/items'
import type { Hotspot } from '../data/views'
import { STAGE } from '../data/views'
import { STYLES } from '../data/wings'
import { useGame } from '../store'
import { Icon } from './Icon'
import { ItemIcon } from './ItemIcon'
import { Pixel } from './Pixel'
import { MERCHANT, SLOT_MACHINE } from '../data/sprites'
import { Walls } from './Walls'

// Champ de vision resserré (zoom) : la souris fait pivoter le regard sur toute l'image.
const ZOOM = 1.3
const MAX_X = ((ZOOM - 1) * STAGE.width) / 2
const MAX_Y = ((ZOOM - 1) * STAGE.height) / 2
const MUZZLE = { x: 1045, y: 575 } // bouche du canon, en coordonnées de l'écran de jeu
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Fx {
  id: number
  x: number
  y: number
  kind: string
  color: string
}

export function Scene() {
  const current = useGame((s) => s.current)
  const view = useGame((s) => s.museum.views[s.current])
  const nav = useGame((s) => s.nav)
  const moveDir = useGame((s) => s.moveDir)
  const aiming = useGame((s) => s.aiming)
  const equipped = useGame((s) => s.equipped)
  const taken = useGame((s) => s.taken)
  const goTo = useGame((s) => s.goTo)
  const finish = useGame((s) => s.finish)
  const openCartel = useGame((s) => s.openCartel)
  const pickUp = useGame((s) => s.pickUp)
  const shoot = useGame((s) => s.shoot)
  const toggleAim = useGame((s) => s.toggleAim)
  const openStation = useGame((s) => s.openStation)
  const layer = useRef<HTMLDivElement>(null)
  const cross = useRef<HTMLDivElement>(null)
  const gun = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const pointer = useRef({ x: STAGE.width / 2, y: STAGE.height / 2 }) // dernière position du curseur
  const [fx, setFx] = useState<Fx[]>([])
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

  const placeCross = () => {
    if (cross.current) cross.current.style.transform = `translate(${pointer.current.x}px, ${pointer.current.y}px)`
  }
  // en dégainant, le viseur apparaît tout de suite sous le curseur
  useEffect(() => {
    if (aiming) placeCross()
  }, [aiming, equipped])

  // Coordonnées de la souris dans le repère 1280×720 de l'écran de jeu.
  const stagePoint = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * STAGE.width, y: ((e.clientY - r.top) / r.height) * STAGE.height, r }
  }

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const { x, y } = stagePoint(e)
    const nx = Math.max(-1, Math.min(1, (x / STAGE.width) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, (y / STAGE.height) * 2 - 1))
    target.current = { x: -nx * MAX_X, y: -ny * MAX_Y }
    if (reducedMotion()) {
      pos.current = { ...target.current } // sans animation : déplacement direct
      apply()
    }
    pointer.current = { x, y }
    placeCross()
  }

  const onShoot = (e: MouseEvent<HTMLDivElement>) => {
    if (!aiming) return
    const wallEl = (e.target as HTMLElement).closest<HTMLElement>('[data-wall]')
    let { x, y, r } = stagePoint(e)
    if (e.detail === 0 && wallEl) {
      // tir au clavier (Entrée sur un mur) : on vise le centre du mur
      const b = wallEl.getBoundingClientRect()
      x = ((b.left + b.width / 2 - r.left) / r.width) * STAGE.width
      y = ((b.top + b.height / 2 - r.top) / r.height) * STAGE.height
    }
    if (e.detail !== 0) {
      pointer.current = { x, y }
      placeCross()
    }
    const outcome = shoot(wallEl?.dataset.wall)
    if (outcome === 'empty') return
    const color = equipped === 'plasma' ? '#b36bff' : '#6fd04a'
    const id = Date.now() + Math.random()
    setFx((list) => [...list, { id, x, y, kind: outcome, color }])
    window.setTimeout(() => setFx((list) => list.filter((f) => f.id !== id)), 400)
    gun.current?.classList.remove('recoil')
    void gun.current?.offsetWidth
    gun.current?.classList.add('recoil')
    if (wallEl && (outcome === 'hit' || outcome === 'decoy')) {
      wallEl.classList.remove('shake')
      void wallEl.offsetWidth
      wallEl.classList.add('shake')
    }
  }

  const activate = (h: Hotspot) => {
    if (h.kind === 'go') goTo(h.to)
    else if (h.kind === 'exit') finish()
    else openCartel(h.article)
  }

  return (
    <div
      className={`scene${aiming ? ' aiming' : ''}`}
      onMouseMove={onMove}
      onClick={onShoot}
      onContextMenu={(e) => {
        e.preventDefault()
        toggleAim()
      }}
    >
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
          <Walls walls={view.walls} />
          {view.stations.map((st) => {
            const label = st.kind === 'merchant' ? 'Parler au marchand' : 'Jouer à la machine à sous'
            return (
              <button
                key={st.id}
                type="button"
                className={`hot station station-${st.kind}`}
                aria-label={label}
                style={{ left: st.rect.x, top: st.rect.y, width: st.rect.w, height: st.rect.h }}
                onClick={(e) => {
                  e.stopPropagation() // pas de tir sur les personnages
                  openStation(st.id, st.kind)
                }}
              >
                <Pixel rows={st.kind === 'merchant' ? MERCHANT : SLOT_MACHINE} size={st.rect.h} />
                <span className="lbl">{label}</span>
              </button>
            )
          })}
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
          {view.pickups
            .filter((p) => !taken.includes(p.id))
            .map((p) => (
              <button
                key={p.id}
                type="button"
                className="hot pickup"
                aria-label={`Ramasser : ${ITEMS[p.item].name}`}
                style={{ left: p.x, top: p.y }}
                onClick={(e) => {
                  e.stopPropagation() // ramasser ne tire pas, même en mode visée
                  pickUp(p)
                }}
              >
                <ItemIcon id={p.item} size={52} />
                <span className="lbl">Ramasser : {ITEMS[p.item].name}</span>
              </button>
            ))}
        </div>
      </div>

      {aiming && equipped && (
        <>
          <svg className="fx" width={STAGE.width} height={STAGE.height} aria-hidden="true">
            {fx.map((f) => (
              <g key={f.id}>
                <line x1={MUZZLE.x} y1={MUZZLE.y} x2={f.x} y2={f.y} stroke={f.color} strokeWidth="6" className="beam" />
                <line x1={MUZZLE.x} y1={MUZZLE.y} x2={f.x} y2={f.y} stroke="#fff" strokeWidth="2" className="beam" />
                <g className={`impact impact-${f.kind}`} transform={`translate(${f.x} ${f.y})`}>
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <rect key={k} x={-3} y={-3} width={6} height={6} fill={f.kind === 'decoy' ? '#d6c8b4' : f.color} style={{ ['--a' as string]: `${k * 60}deg` }} />
                  ))}
                </g>
              </g>
            ))}
          </svg>
          <div className="crosshair" ref={cross} aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 40 40" shapeRendering="crispEdges">
              <rect x="18" y="2" width="4" height="12" fill="#c8ff9a" />
              <rect x="18" y="26" width="4" height="12" fill="#c8ff9a" />
              <rect x="2" y="18" width="12" height="4" fill="#c8ff9a" />
              <rect x="26" y="18" width="12" height="4" fill="#c8ff9a" />
              <rect x="18" y="18" width="4" height="4" fill="#fff" />
            </svg>
          </div>
          <div className="gun" ref={gun} aria-hidden="true">
            <ItemIcon id={equipped} size={210} flip />
          </div>
        </>
      )}
    </div>
  )
}
