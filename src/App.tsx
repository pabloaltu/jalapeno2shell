import { useEffect, useState, type CSSProperties } from 'react'
import { Ambience, DogeWow, WingBanner } from './components/Ambience'
import { Hud } from './components/Hud'
import { Mascot } from './components/Mascot'
import { useGameAudio } from './components/useGameAudio'
import { Overlays } from './components/Overlays'
import { Scene } from './components/Scene'
import { CoverScreen, EndScreen, StartScreen } from './components/Screens'
import { EGG_WORDS, KONAMI } from './data/eggs'
import { STAGE } from './data/views'
import { STYLES } from './data/wings'
import { useMascot } from './mascot'
import { useSound } from './sound'
import { useGame } from './store'
import { useDialogFocus } from './a11y'
import './App.css'

// Le jeu est dessiné dans un repère fixe 1280×720, mis à l'échelle pour tenir dans la fenêtre.
function useStageScale() {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const update = () => {
      const v = window.visualViewport
      setVp({ w: v?.width ?? window.innerWidth, h: v?.height ?? window.innerHeight })
    }
    update()
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])
  return { scale: Math.min(vp.w / STAGE.width, vp.h / STAGE.height), portrait: vp.h > vp.w }
}

// Chronomètre : avance seulement en partie, et s'arrête pendant la pause.
function useGameClock() {
  // arrêté aussi pendant la présentation d'un défi et le quiz du colonel (l'appel à l'IA ne compte pas)
  const talking = useMascot((s) => s.menu) // dialogue avec le général : le temps est suspendu
  const paused = (t: string | undefined) => t === 'pause' || t === 'intro' || t === 'quiz'
  const running = useGame((s) => s.phase === 'playing' && !paused(s.overlay?.type)) && !talking
  const tick = useGame((s) => s.tick)
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      tick(now - last)
      last = now
    }, 100)
    return () => window.clearInterval(id)
  }, [running, tick])
}

// Easter eggs au clavier : code Konami et mots secrets (voir data/eggs.ts).
function checkEggs(e: KeyboardEvent, buffer: string[]) {
  const g = useGame.getState()
  if (g.phase !== 'playing' || e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return
  buffer.push(e.key.toLowerCase())
  if (buffer.length > KONAMI.length) buffer.shift()
  if (buffer.join(',').endsWith(KONAMI.join(','))) g.findEgg('konami')
  const typed = buffer.filter((k) => k.length === 1).join('')
  for (const { word, egg } of EGG_WORDS) if (typed.endsWith(word)) g.findEgg(egg)
  // « Press F to Pay Respects » : dans une salle de 2014
  if (e.key.toLowerCase() === 'f' && g.museum.views[g.current].year === 2014) g.findEgg('respects')
}

function useKeyboard() {
  useEffect(() => {
    const buffer: string[] = []
    const onKey = (e: KeyboardEvent) => {
      checkEggs(e, buffer)
      const g = useGame.getState()
      const m = useMascot.getState()
      if (e.key === 'Escape') {
        if (m.menu) {
          m.closeMenu()
          return
        }
        if (g.overlay && g.overlay.type !== 'pause') g.closeOverlay()
        else if (g.aiming && !g.overlay) g.toggleAim()
        else if (g.phase === 'playing') g.togglePause()
        else g.closeOverlay()
        return
      }
      if (g.phase !== 'playing') return
      const k = e.key.toLowerCase()
      // H ou Ctrl+K : appeler la mascotte (aide)
      if ((k === 'h' && !e.ctrlKey && !e.metaKey && !g.overlay) || (k === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        if (m.menu) m.closeMenu()
        else m.openMenu()
        return
      }
      // S : couper ou remettre le son (pas pendant la saisie du nom)
      if (k === 's' && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        useSound.getState().toggleMute()
        return
      }
      if (k === 'm') {
        if (!g.overlay || g.overlay.type === 'map') g.toggleMap()
      } else if (k === 'i') {
        if (!g.overlay || g.overlay.type === 'inventory') g.toggleInventory()
      } else if (k === 'f' && !g.overlay) {
        g.toggleAim()
      } else if (e.key === 'Backspace' && !g.overlay) {
        e.preventDefault()
        g.goBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export default function App() {
  const { scale, portrait } = useStageScale()
  const phase = useGame((s) => s.phase)
  const style = useGame((s) => s.museum.views[s.current].style)
  useGameClock()
  useKeyboard()
  useGameAudio()
  useDialogFocus()

  const accent = STYLES[style].accent

  return (
    <main className="viewport">
      <div
        className="stage"
        style={{ transform: `translate(-50%, -50%) scale(${scale})`, '--accent': accent } as CSSProperties}
      >
        {phase === 'cover' && <CoverScreen />}
        {phase === 'start' && <StartScreen />}
        {phase === 'playing' && (
          <>
            <Scene />
            <Ambience />
            <Hud />
            <WingBanner />
            <DogeWow />
          </>
        )}
        {phase === 'finished' && <EndScreen />}
        <Overlays />
        <Mascot />
      </div>
      {portrait && (
        <div className="rotate-hint" role="status">
          <span aria-hidden="true">↻ </span>Tournez votre appareil pour mieux jouer
        </div>
      )}
    </main>
  )
}
