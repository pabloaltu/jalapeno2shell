import { VIEWS } from '../data/views'
import { useGame } from '../store'
import { Icon } from './Icon'
import { MiniMap } from './MiniMap'

export function Hud() {
  const current = useGame((s) => s.current)
  const oil = useGame((s) => s.oil)
  const canGoBack = useGame((s) => s.history.length > 0)
  const goBack = useGame((s) => s.goBack)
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
          <span className="tag">{view.room}</span>
          <span className="room-title">{view.title}</span>
        </div>
      </div>

      <div className="hud-tr hint" role="status">
        {view.hint}
      </div>

      <div className="hud-bottom">
        <div className="oil">
          <span className="tag">LANTERNE</span>
          <div className="bar" role="img" aria-label={`Huile de la lanterne : ${oil} %`}>
            <div className="fill" style={{ width: `${oil}%` }} />
          </div>
        </div>
        <div className="slots">
          <button type="button" className="slot sq52" aria-label="Retour à la pièce précédente (Retour arrière)" disabled={!canGoBack} onClick={goBack}>
            <Icon name="back-arrow" size={24} />
          </button>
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
