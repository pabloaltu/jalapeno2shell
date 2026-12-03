import { useEffect, useState } from 'react'
import { Hud } from './components/Hud'
import { Overlays } from './components/Overlays'
import { Scene } from './components/Scene'
import { STAGE } from './data/views'
import { useGame } from './store'
import './App.css'

// Le jeu est dessiné dans un repère fixe 1280×720, mis à l'échelle pour tenir dans la fenêtre.
function useStageScale() {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const update = () => setScale(Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return scale
}

export default function App() {
  const scale = useStageScale()
  const scanlines = useGame((s) => s.scanlines)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const g = useGame.getState()
      if (e.key === 'Escape') {
        if (g.overlay && g.overlay.type !== 'pause') g.closeOverlay()
        else g.togglePause()
      } else if (e.key === 'm' || e.key === 'M') {
        if (!g.overlay || g.overlay.type === 'map') g.toggleMap()
      } else if (e.key === 'Backspace') {
        if (!g.overlay) {
          e.preventDefault()
          g.goBack()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <Scene />
        {scanlines && <div className="scanlines" aria-hidden="true" />}
        <Hud />
        <Overlays />
      </div>
    </div>
  )
}
