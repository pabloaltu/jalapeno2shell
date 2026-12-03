import { useEffect, useRef } from 'react'
import { GRID, GROUP_FOOTPRINT, VIEWS, VIEW_IDS } from '../data/museum'
import type { Article, ArticleKind, WingId } from '../data/views'
import { WING_LIST } from '../data/wings'
import { formatTime, loadEntries } from '../leaderboard'
import { useGame } from '../store'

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

function MapDialog() {
  const close = useGame((s) => s.closeOverlay)
  const visited = useGame((s) => s.visited)
  const current = useGame((s) => s.current)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const S = 34
  const G = 5
  const w = GRID.cols * (S + G)
  const h = GRID.rows * (S + G)
  const seen = VIEW_IDS.filter((id) => visited.includes(id))
  return (
    <div className="veil veil-map" onClick={close}>
      <div className="mapdlg" role="dialog" aria-modal="true" aria-label="Carte des salles visitées" onClick={(e) => e.stopPropagation()}>
        <span className="tag">CARTE · {seen.length} SALLE(S) VISITÉE(S)</span>
        <div className="mapgrid">
          {WING_LIST.map((wing) => (
            <div key={wing.id} className="mapwing" style={{ borderColor: wing.accent }}>
              <span className="tag" style={{ color: wing.accent }}>
                {wing.name.toUpperCase()}
              </span>
              <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
                {GROUP_FOOTPRINT[wing.id as WingId].map(({ x, y }) => (
                  <rect key={`${x},${y}`} x={x * (S + G)} y={y * (S + G)} width={S} height={S} fill="rgba(68,50,74,.35)" />
                ))}
                {seen
                  .filter((id) => VIEWS[id].group === wing.id)
                  .map((id) => (
                    <rect
                      key={id}
                      x={VIEWS[id].cell.x * (S + G)}
                      y={VIEWS[id].cell.y * (S + G)}
                      width={S}
                      height={S}
                      fill="#c0303a"
                      stroke={id === current ? '#c8ff9a' : '#12050c'}
                      strokeWidth="4"
                    />
                  ))}
              </svg>
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {seen.map((id) => (
            <li key={id}>
              {VIEWS[id].tag} : {VIEWS[id].title}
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
        <span className="cartel-meta">M : carte · Retour arrière : demi-tour · Échap : pause</span>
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
  }
}

