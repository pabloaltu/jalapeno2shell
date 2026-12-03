import { VIEWS } from '../data/museum'
import { formatTime } from '../leaderboard'
import { useGame } from '../store'
import { Icon } from './Icon'
import { MiniMap } from './MiniMap'

function Clock() {
  const ms = useGame((s) => s.elapsedMs)
  return (
    <div className="plate clock" aria-hidden="true">
      <span className="tag">TEMPS</span>
      <span className="room-title">{formatTime(ms)}</span>
    </div>
  )
}

// Bouton « demi-tour » à position fixe, au pied du visiteur : toujours au même endroit.
function BackButton() {
  const current = useGame((s) => s.current)
  const canGoBack = useGame((s) => s.history.length > 0)
  const goBack = useGame((s) => s.goBack)
  if (!canGoBack) return null
  const deadEnd = VIEWS[current].deadEnd
  return (
    <button
      type="button"
      className={`backbtn${deadEnd ? ' attention' : ''}`}
      onClick={goBack}
      aria-label="Faire demi-tour : revenir à la pièce précédente (Retour arrière)"
    >
      <Icon name="back" size={20} />
      Faire demi-tour
    </button>
  )
}

export function Hud() {
  const current = useGame((s) => s.current)
  const oil = useGame((s) => s.oil)
  const toggleMap = useGame((s) => s.toggleMap)
  const togglePause = useGame((s) => s.togglePause)
  const view = VIEWS[current]

  return (
    <>
      <div className="hud-tl">
        <button type="button" className="slot sq48" aria-label="Pause (Échap)" onClick={togglePause}>
          <svg width="18" height="18" viewBox="0 0 18 18" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="3" y="2" width="4" height="14" fill="currentColor" />
            <rect x="11" y="2" width="4" height="14" fill="currentColor" />
          </svg>
        </button>
        <div className="plate">
          <span className="tag">{view.tag}</span>
          <span className="room-title">{view.title}</span>
        </div>
        <Clock />
      </div>

      <div className="hud-tr hint" role="status">
        {view.hint}
      </div>

      <BackButton />

      <div className="hud-bottom">
        <div className="oil">
          <span className="tag">LANTERNE</span>
          <div className="bar" role="img" aria-label={`Huile de la lanterne : ${oil} %`}>
            <div className="fill" style={{ width: `${oil}%` }} />
          </div>
        </div>
        <div className="slots">
          <button type="button" className="slot sq52" aria-label="Carte (M)" onClick={toggleMap}>
            <Icon name="map" size={24} />
          </button>
          <button type="button" className="slot sq52" aria-label="Inventaire (bientôt disponible)" disabled>
            <Icon name="bag" size={24} />
          </button>
        </div>
      </div>

      <MiniMap />
    </>
  )
}
