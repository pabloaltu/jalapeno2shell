import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { DOOR_CYCLE_MS, DOOR_INFO, doorEffect, doorRemaining } from '../data/doors'
import { ITEMS, OIL_DIM } from '../data/items'
import type { Hotspot, IconName, ItemId } from '../data/views'
import { STAGE } from '../data/views'
import { STYLES } from '../data/wings'
import { useGame } from '../store'
import { Icon } from './Icon'
import { ItemIcon } from './ItemIcon'
import { useMascot } from '../mascot'
import { JaloStage } from './Jalo'
import { ColonelStage } from './Quiz'
import { Walls } from './Walls'
import { mediaUrl } from '../media'
import { popImage } from '../data/popculture'

// Champ de vision resserré (zoom) : la souris fait pivoter le regard sur toute l'image.
const ZOOM = 1.3
const MAX_X = ((ZOOM - 1) * STAGE.width) / 2
const MAX_Y = ((ZOOM - 1) * STAGE.height) / 2
const MUZZLE = { x: 1045, y: 575 } // bouche du canon, en coordonnées de l'écran de jeu
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Vue en miroir (porte d'inversion) : gauche et droite échangées, textes gardés lisibles.
const swapText = (s: string) => s.replace(/droite|gauche/, (m) => (m === 'droite' ? 'gauche' : 'droite'))
const swapIcon = (i: IconName): IconName => (i === 'left' ? 'right' : i === 'right' ? 'left' : i)

const STATION_LABEL = { merchant: 'Parler au marchand', slot: 'Jouer à la machine à sous', blackjack: 'Jouer au blackjack' }

// Les bords de l'image sont hors champ (zoom de la caméra) : les repères restent dans la zone visible.
const VISIBLE = { left: ((ZOOM - 1) * STAGE.width) / 2 / ZOOM + 30, right: STAGE.width - ((ZOOM - 1) * STAGE.width) / 2 / ZOOM - 30 }

/** Repère toujours visible d'un passage latéral : sans lui, on ne devine pas toujours une sortie à gauche ou à droite. */
function Cue({ h, icon }: { h: Hotspot; icon: IconName }) {
  if (icon !== 'left' && icon !== 'right') return null
  const cx = Math.max(VISIBLE.left, Math.min(VISIBLE.right, h.rect.x + h.rect.w / 2))
  return (
    <span className={`cue cue-${icon}`} style={{ left: cx - h.rect.x, top: Math.min(h.rect.h - 40, h.rect.h * 0.55) }} aria-hidden="true">
      <Icon name={icon} size={30} />
      <b>{icon === 'left' ? 'GAUCHE' : 'DROITE'}</b>
    </span>
  )
}

/** Tableau accroché au mur gauche du salon de jeu : celui du décor est coupé par le bord de l'image. */
function SalonPainting({ h }: { h: Extract<Hotspot, { kind: 'examine' }> }) {
  const first = h.article.items?.[0]
  const img = first ? popImage(h.article.year, first.title) : h.article.chapters?.[0]?.paragraphs[0]?.image && `musee/${h.article.chapters[0].paragraphs[0].image}`
  return (
    <div className="painting" style={{ left: h.rect.x, top: h.rect.y, width: h.rect.w, height: h.rect.h }} aria-hidden="true">
      <div className="painting-canvas">
        <span>{h.article.year}</span>
        {img && <img src={mediaUrl(img)} alt="" onError={(e) => (e.currentTarget.hidden = true)} />}
      </div>
    </div>
  )
}

// Porte du temps : son effet change au rythme du chronomètre ; le badge l'annonce.
function DoorHot({ h, mirrored, hinted, onGo }: { h: Extract<Hotspot, { kind: 'go' }>; mirrored: boolean; hinted: boolean; onGo: () => void }) {
  const offset = h.door ?? 0
  const cycle = useGame((s) => Math.floor((s.elapsedMs + offset) / DOOR_CYCLE_MS))
  const running = useGame((s) => s.overlay?.type !== 'pause' && s.overlay?.type !== 'intro')
  const effect = doorEffect(offset, useGame.getState().elapsedMs)
  const info = DOOR_INFO[effect]
  const remaining = doorRemaining(offset, useGame.getState().elapsedMs)
  const label = mirrored ? swapText(h.label) : h.label
  return (
    <button
      type="button"
      className={`hot door door-${effect}${hinted ? ' hinted' : ''}`}
      aria-label={`${h.aria}. Porte du temps, effet actuel : ${info.name}. ${info.desc}`}
      style={{ left: h.rect.x, top: h.rect.y, width: h.rect.w, height: h.rect.h, ['--door' as string]: info.color }}
      onClick={onGo}
    >
      <span className="door-badge" key={cycle} aria-hidden="true">
        {info.short}
        <i className="door-timer" style={{ animationDuration: `${remaining}ms`, animationPlayState: running ? 'running' : 'paused' }} />
      </span>
      <span className="lbl">
        <Icon name={mirrored ? swapIcon(h.icon) : h.icon} />
        {label} · {info.name}
      </span>
    </button>
  )
}

interface Fx {
  id: number
  x: number
  y: number
  kind: string
  color: string
  width: number
  pellets: { x: number; y: number }[] // points d'impact (plusieurs pour le fusil à pompe)
}

// Signature visuelle de chaque arme.
const WEAPON_FX: Partial<Record<ItemId, { color: string; width: number; pellets: number; spread: number }>> = {
  pompe: { color: '#ffb347', width: 3, pellets: 7, spread: 38 },
  laser: { color: '#6fd04a', width: 6, pellets: 1, spread: 0 },
  plasma: { color: '#b36bff', width: 12, pellets: 1, spread: 0 },
  piment: { color: '#e0402a', width: 9, pellets: 1, spread: 0 },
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
  const requestExit = useGame((s) => s.requestExit) // la sortie est gardée par le colonel
  const openCartel = useGame((s) => s.openCartel)
  const pickUp = useGame((s) => s.pickUp)
  const shoot = useGame((s) => s.shoot)
  const toggleAim = useGame((s) => s.toggleAim)
  const openStation = useGame((s) => s.openStation)
  const setOnStage = useMascot((s) => s.setOnStage)
  const passDoor = useGame((s) => s.passDoor)
  const mirrored = useGame((s) => s.mirror > 0)
  const hint = useGame((s) => (s.hint?.room === s.current ? s.hint.id : null))
  const layer = useRef<HTMLDivElement>(null)
  const cross = useRef<HTMLDivElement>(null)
  const gun = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const pointer = useRef({ x: STAGE.width / 2, y: STAGE.height / 2 }) // dernière position du curseur
  const [fx, setFx] = useState<Fx[]>([])
  const style = STYLES[view.style]
  const quizOpen = useGame((s) => s.quizDone.includes(s.current)) // porte du colonel ouverte
  // la lanterne s'épuise : la salle s'assombrit sous OIL_DIM %
  const darkness = useGame((s) => (s.oil >= OIL_DIM ? 0 : ((OIL_DIM - s.oil) / OIL_DIM) * 0.85))

  // le général Jalo est-il dans le décor de cette salle ? (le coin de l'écran se vide alors)
  useEffect(() => {
    setOnStage(!!view.host && view.host !== 'colonel')
    return () => setOnStage(false)
  }, [view.host, setOnStage])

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
    // en miroir, le regard part aussi à l'envers
    const nx = Math.max(-1, Math.min(1, (x / STAGE.width) * 2 - 1)) * (mirrored ? -1 : 1)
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
    const style = (equipped && WEAPON_FX[equipped]) || WEAPON_FX.laser!
    const pellets = Array.from({ length: style.pellets }, (_, i) =>
      i === 0 ? { x, y } : { x: x + (Math.random() - 0.5) * 2 * style.spread, y: y + (Math.random() - 0.5) * 2 * style.spread },
    )
    const id = Date.now() + Math.random()
    setFx((list) => [...list, { id, x, y, kind: outcome, color: style.color, width: style.width, pellets }])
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
    if (h.kind === 'go' && h.door !== undefined) passDoor(h)
    else if (h.kind === 'go') goTo(h.to)
    else if (h.kind === 'exit') requestExit()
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
          <div className={`world${mirrored ? ' mirror' : ''}`}>
          <img
            className="scene-img"
            src={quizOpen && view.imageOpen ? view.imageOpen : view.image}
            style={{ filter: style.filter }}
            alt={`${view.title} : vue à la première personne, aile ${style.name}`}
            width={STAGE.width}
            height={STAGE.height}
            draggable={false}
          />
          {view.overlay && <img className="scene-img bob" src={view.overlay} style={{ filter: style.filter }} alt="" width={STAGE.width} height={STAGE.height} draggable={false} />}
          <Walls walls={view.walls} />
          {view.stations.map((st) => {
            const label = STATION_LABEL[st.kind]
            const open = (e: MouseEvent) => {
              e.stopPropagation() // pas de tir sur les personnages ni les machines
              openStation(st.id, st.kind)
            }
            return (
              <span key={st.id}>
                <button
                  type="button"
                  className={`hot station station-${st.kind}${st.baked ? ' baked' : ''}`}
                  aria-label={label}
                  style={{ left: st.rect.x, top: st.rect.y, width: st.rect.w, height: st.rect.h }}
                  onClick={open}
                >
                  <span className="lbl">{label}</span>
                </button>
                {st.extra && (
                  <button
                    type="button"
                    className="hot station baked"
                    aria-label={st.extra.label}
                    style={{ left: st.extra.rect.x, top: st.extra.rect.y, width: st.extra.rect.w, height: st.extra.rect.h }}
                    onClick={open}
                  >
                    <span className="lbl">{st.extra.label}</span>
                  </button>
                )}
              </span>
            )
          })}
          {view.template === 'salon' &&
            view.hotspots.map((h) => (h.kind === 'examine' ? <SalonPainting key={`p${h.id}`} h={h} /> : null))}
          {view.hotspots.filter((h) => !(view.host === 'colonel' && !quizOpen && (h.kind === 'go' || h.kind === 'exit'))).map((h) =>
            h.kind === 'go' && h.door !== undefined ? (
              <DoorHot key={h.id} h={h} mirrored={mirrored} hinted={hint === h.id} onGo={() => activate(h)} />
            ) : (
              <button
                key={h.id}
                type="button"
                className={`hot${hint === h.id ? ' hinted' : ''}`}
                aria-label={`${mirrored ? `${h.aria} (vue en miroir)` : h.aria}${hint === h.id ? ' — indice : chemin principal' : ''}`}
                style={{ left: h.rect.x, top: h.rect.y, width: h.rect.w, height: h.rect.h }}
                onClick={() => activate(h)}
              >
                <span className="lbl">
                  <Icon name={mirrored ? swapIcon(h.icon) : h.icon} />
                  {mirrored ? swapText(h.label) : h.label}
                </span>
                <Cue h={h} icon={mirrored ? swapIcon(h.icon) : h.icon} />
              </button>
            ),
          )}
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
          {view.host === 'colonel' ? <ColonelStage /> : view.host && <JaloStage host={view.host} />}
          </div>
        </div>
      </div>

      {darkness > 0 && <div className="darkness" style={{ opacity: darkness }} aria-hidden="true" />}
      {aiming && equipped && (
        <>
          <svg className="fx" width={STAGE.width} height={STAGE.height} aria-hidden="true">
            {fx.map((f) => (
              <g key={f.id}>
                {f.pellets.map((p, i) => (
                  <g key={i}>
                    <line x1={MUZZLE.x} y1={MUZZLE.y} x2={p.x} y2={p.y} stroke={f.color} strokeWidth={f.width} className="beam" />
                    <line x1={MUZZLE.x} y1={MUZZLE.y} x2={p.x} y2={p.y} stroke="#fff" strokeWidth={Math.max(1, f.width / 3)} className="beam" />
                  </g>
                ))}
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
