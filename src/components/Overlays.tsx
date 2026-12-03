import { useEffect, useRef } from 'react'
import type { Article, ArticleKind, ItemId, View } from '../data/views'
import { INTROS, ITEMS, type IntroId } from '../data/items'
import { STYLES, WING_LIST } from '../data/wings'
import { formatTime, loadEntries } from '../leaderboard'
import { edgeKey, useGame } from '../store'
import { ItemIcon } from './ItemIcon'

const KIND_LABEL: Record<ArticleKind, string> = {
  info: 'INFO',
  placeholder: 'CONTENU PROVISOIRE',
  reel: 'FAIT RÉEL',
  prospective: 'PROSPECTIVE',
  fiction: 'FICTION ASSUMÉE',
}

function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => ref.current?.focus(), [])
  return ref
}

function CartelDialog({ article }: { article: Article }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useFocusOnMount<HTMLButtonElement>()
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label="Cartel" onClick={(e) => e.stopPropagation()}>
        <span className="tag">CARTEL · {KIND_LABEL[article.kind]}</span>
        <span className="cartel-title">{article.title}</span>
        <span className="cartel-meta">{article.meta}</span>
        <span className="cartel-text">{article.text}</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

// Carte progressive : seulement les salles visitées et les passages empruntés.
// Elle sert à revenir sur ses pas (chemin du retour en vert), pas à trouver la suite.
function MapDialog() {
  const close = useGame((s) => s.closeOverlay)
  const museum = useGame((s) => s.museum)
  const visited = useGame((s) => s.visited)
  const edges = useGame((s) => s.edges)
  const history = useGame((s) => s.history)
  const current = useGame((s) => s.current)
  const ms = useGame((s) => s.elapsedMs)
  const btn = useFocusOnMount<HTMLButtonElement>()

  const rooms = visited.map((id) => museum.views[id])
  const xs = rooms.map((r) => r.cell.x)
  const ys = rooms.map((r) => r.cell.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const cols = Math.max(...xs) - minX + 1
  const rows = Math.max(...ys) - minY + 1
  const S = Math.max(12, Math.min(40, Math.floor(Math.min(860 / cols, 420 / rows) / 1.3)))
  const step = S * 1.3
  const pad = S / 2
  const w = pad * 2 + (cols - 1) * step + S
  const h = pad * 2 + (rows - 1) * step + S
  const cx = (v: View) => pad + (v.cell.x - minX) * step + S / 2
  const cy = (v: View) => pad + (v.cell.y - minY) * step + S / 2

  const trail = [...history, current]
  const back = new Set(trail.slice(1).map((id, i) => edgeKey(trail[i], id)))
  const here = museum.views[current]
  const r = S * 0.3

  return (
    <div className="veil veil-map" onClick={close}>
      <div className="mapdlg" role="dialog" aria-modal="true" aria-label="Carte des salles visitées et temps" onClick={(e) => e.stopPropagation()}>
        <div className="maphead">
          <span className="tag">CARTE · {visited.length} SALLE(S) VISITÉE(S)</span>
          <span className="maptime">
            <span className="tag">TEMPS</span> {formatTime(ms)}
          </span>
        </div>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
          {edges.map((e) => {
            const [a, b] = e.split('|').map((id) => museum.views[id])
            return (
              <line
                key={e}
                x1={cx(a)}
                y1={cy(a)}
                x2={cx(b)}
                y2={cy(b)}
                stroke={back.has(e) ? '#6fd04a' : '#5c4862'}
                strokeWidth={Math.max(3, S * 0.28)}
              />
            )
          })}
          {rooms.map((v) => (
            <rect
              key={v.id}
              x={cx(v) - S / 2}
              y={cy(v) - S / 2}
              width={S}
              height={S}
              fill={STYLES[v.style].accent}
              stroke={v.id === current ? '#c8ff9a' : '#12050c'}
              strokeWidth={v.id === current ? 4 : 2}
            />
          ))}
          <text x={cx(museum.views[museum.entry])} y={cy(museum.views[museum.entry]) + S * 0.18} textAnchor="middle" fontFamily="Silkscreen, monospace" fontSize={S * 0.5} fill="#12050c">
            E
          </text>
          <polygon
            points={`0,${-r} ${r * 0.85},${r * 0.75} ${-r * 0.85},${r * 0.75}`}
            transform={`translate(${cx(here)} ${cy(here)}) rotate(${here.heading * 90})`}
            fill="#12050c"
          />
        </svg>
        <div className="legend">
          <span>
            <i className="swatch" style={{ background: '#6fd04a' }} /> chemin du retour
          </span>
          <span>E : entrée</span>
          <span>▲ : vous</span>
          {WING_LIST.map((wing) => (
            <span key={wing.id}>
              <i className="swatch" style={{ background: wing.accent }} /> {wing.name}
            </span>
          ))}
        </div>
        <ul className="sr-only">
          {rooms.map((v) => (
            <li key={v.id}>
              {v.tag} : {v.title}
              {v.id === current ? ' (vous êtes ici)' : ''}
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

function LeaderboardDialog({ highlight }: { highlight?: number }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const entries = loadEntries().slice(0, 10)
  return (
    <div className="veil" onClick={close}>
      <div className="cartel board" role="dialog" aria-modal="true" aria-label="Classement" onClick={(e) => e.stopPropagation()}>
        <span className="tag">CLASSEMENT · MEILLEURS TEMPS</span>
        {entries.length === 0 ? (
          <p className="cartel-text">Aucun temps enregistré. Soyez le premier à sortir du musée !</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Nom</th>
                <th scope="col">Temps</th>
                <th scope="col">Salles</th>
                <th scope="col">Clics</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={`${e.at}-${e.name}`} className={e.at === highlight ? 'me' : undefined}>
                  <td>{i + 1}</td>
                  <td>{e.name}</td>
                  <td>{formatTime(e.ms)}</td>
                  <td>{e.rooms}</td>
                  <td>{e.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

function InventoryDialog() {
  const close = useGame((s) => s.closeOverlay)
  const inventory = useGame((s) => s.inventory)
  const energy = useGame((s) => s.energy)
  const equipped = useGame((s) => s.equipped)
  const equip = useGame((s) => s.equip)
  const consumeItem = useGame((s) => s.consumeItem)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const owned = (Object.keys(ITEMS) as ItemId[]).filter((id) => (inventory[id] ?? 0) > 0)
  return (
    <div className="veil" onClick={close}>
      <div className="cartel inv" role="dialog" aria-modal="true" aria-label="Inventaire" onClick={(e) => e.stopPropagation()}>
        <span className="tag">INVENTAIRE · ÉNERGIE {energy}</span>
        {owned.length === 0 ? (
          <p className="cartel-text">Votre sac est vide. Explorez les annexes : on y trouve souvent des objets.</p>
        ) : (
          <ul className="invlist">
            {owned.map((id) => {
              const it = ITEMS[id]
              return (
                <li key={id}>
                  <span className="invicon">
                    <ItemIcon id={id} size={40} />
                  </span>
                  <span className="invtext">
                    <strong>
                      {it.name}
                      {it.kind === 'consumable' ? ` ×${inventory[id]}` : ''}
                    </strong>
                    <span>{it.desc}</span>
                  </span>
                  {it.kind === 'weapon' ? (
                    <button type="button" className="btn ghost" disabled={equipped === id} onClick={() => equip(id)}>
                      {equipped === id ? 'Équipée' : 'Équiper'}
                    </button>
                  ) : (
                    <button type="button" className="btn ghost" onClick={() => consumeItem(id)}>
                      Utiliser
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        <span className="cartel-meta">I : inventaire · F ou clic droit : viser / ranger l’arme</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

// Description très courte d'un défi, montrée la première fois qu'on le rencontre.
function IntroDialog({ id }: { id: IntroId }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const intro = INTROS[id]
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label={intro.title} onClick={(e) => e.stopPropagation()}>
        <span className="tag">DÉFI · LE CHRONOMÈTRE EST ARRÊTÉ</span>
        <span className="cartel-title">{intro.title}</span>
        <span className="cartel-text">{intro.text}</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Compris
        </button>
      </div>
    </div>
  )
}

function PauseDialog() {
  const close = useGame((s) => s.closeOverlay)
  const reset = useGame((s) => s.reset)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  const scanlines = useGame((s) => s.scanlines)
  const setScanlines = useGame((s) => s.setScanlines)
  const btn = useFocusOnMount<HTMLButtonElement>()
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label="Pause" onClick={(e) => e.stopPropagation()}>
        <span className="tag">PAUSE · LE CHRONOMÈTRE EST ARRÊTÉ</span>
        <span className="cartel-title">Musée-labyrinthe</span>
        <label className="check">
          <input type="checkbox" checked={scanlines} onChange={(e) => setScanlines(e.target.checked)} />
          Lignes de balayage (effet CRT)
        </label>
        <span className="cartel-meta">M : carte · I : inventaire · F / clic droit : viser · Retour arrière : demi-tour · Échap : pause</span>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => openLeaderboard()}>
            Classement
          </button>
          <button type="button" className="btn ghost" onClick={reset}>
            Abandonner
          </button>
          <button type="button" className="btn" ref={btn} onClick={close}>
            Reprendre
          </button>
        </div>
      </div>
    </div>
  )
}

export function Overlays() {
  const overlay = useGame((s) => s.overlay)
  if (!overlay) return null
  switch (overlay.type) {
    case 'cartel':
      return <CartelDialog article={overlay.article} />
    case 'map':
      return <MapDialog />
    case 'leaderboard':
      return <LeaderboardDialog highlight={overlay.highlight} />
    case 'pause':
      return <PauseDialog />
    case 'inventory':
      return <InventoryDialog />
    case 'intro':
      return <IntroDialog id={overlay.id} />
  }
}

