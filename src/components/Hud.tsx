import { useEffect, useRef, useState } from 'react'
import { ITEMS } from '../data/items'
import { useGame } from '../store'
import { Icon } from './Icon'
import { ItemIcon } from './ItemIcon'
import { MuteButton } from './SoundSettings'
import { Pixel } from './Pixel'
import { SYMBOL_SPRITES } from '../data/sprites'

// Messages courts (objet ramassé, leurre, énergie…), lus par les lecteurs d'écran.
function Toast() {
  const toast = useGame((s) => s.toast)
  const dismiss = useGame((s) => s.dismissToast)
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(dismiss, 2400)
    return () => window.clearTimeout(t)
  }, [toast, dismiss])
  return (
    <div className="toast-zone" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          {toast.text}
        </div>
      )}
    </div>
  )
}

function WeaponSlot() {
  const equipped = useGame((s) => s.equipped)
  const ammo = useGame((s) => s.ammo)
  const aiming = useGame((s) => s.aiming)
  const toggleAim = useGame((s) => s.toggleAim)
  if (!equipped) return null
  return (
    <button
      type="button"
      className={`slot weapon${aiming ? ' on' : ''}`}
      aria-pressed={aiming}
      aria-label={`${ITEMS[equipped].name}, ${ammo} munition${ammo > 1 ? 's' : ''} : ${aiming ? 'ranger' : 'viser'} (F ou clic droit)`}
      onClick={toggleAim}
    >
      <ItemIcon id={equipped} size={34} />
      <span className={`energy${ammo === 0 ? ' empty' : ''}`}>{ammo}</span>
    </button>
  )
}

// « Faire demi-tour » : invisible tant que le curseur n'approche pas du bas de l'écran.
// Reste accessible au clavier (visible au focus) et via la touche Retour arrière.
function BackButton() {
  const deadEnd = useGame((s) => s.museum.views[s.current].deadEnd)
  const canGoBack = useGame((s) => s.history.length > 0)
  const goBack = useGame((s) => s.goBack)
  const hinted = useGame((s) => s.hint?.room === s.current && s.hint.id === 'back')
  const btn = useRef<HTMLButtonElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = btn.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      // zone d'apparition proportionnelle à la taille affichée du bouton (suit la mise à l'échelle)
      setNear(Math.abs(dx) < r.width * 1.3 && Math.abs(dy) < r.height * 3.5)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [canGoBack])

  if (!canGoBack) return null
  return (
    <button
      ref={btn}
      type="button"
      className={`backbtn${near || hinted ? ' near' : ''}${deadEnd || hinted ? ' attention' : ''}${hinted ? ' hinted' : ''}`}
      onClick={goBack}
      aria-label="Faire demi-tour : revenir à la pièce précédente (Retour arrière)"
    >
      <Icon name="back" size={20} />
      Faire demi-tour
    </button>
  )
}

// Compteur de jetons : rebondit à chaque variation.
function Tokens() {
  const tokens = useGame((s) => s.tokens)
  return (
    <div className="tokens" role="img" aria-label={`${tokens} jeton${tokens > 1 ? "s" : ""}`} title="Jetons (jamais d'argent réel)">
      <Pixel rows={SYMBOL_SPRITES.jeton} size={22} />
      <span key={tokens} className="count">
        {tokens}
      </span>
    </div>
  )
}

export function Hud() {
  const view = useGame((s) => s.museum.views[s.current])
  const oil = useGame((s) => s.oil)
  const toggleMap = useGame((s) => s.toggleMap)
  const togglePause = useGame((s) => s.togglePause)
  const toggleInventory = useGame((s) => s.toggleInventory)
  const mirror = useGame((s) => s.mirror)
  const quizOpen = useGame((s) => s.quizDone.includes(s.current))
  // une fois le quiz gagné, la consigne « répondez au colonel » n'a plus lieu d'être
  const exit = view.hotspots.some((h) => h.kind === 'exit')
  const hint =
    view.host === 'colonel' && quizOpen
      ? exit
        ? 'Le colonel s’est écarté : la porte de sortie est ouverte. Cliquez dessus pour voir votre temps.'
        : 'Le colonel s’est écarté : la porte est ouverte, la visite continue.'
      : view.hint

  return (
    <>
      <div className="hud-tl">
        <button type="button" className="slot sq48" aria-label="Pause (Échap)" onClick={togglePause}>
          <svg width="18" height="18" viewBox="0 0 18 18" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="3" y="2" width="4" height="14" fill="currentColor" />
            <rect x="11" y="2" width="4" height="14" fill="currentColor" />
          </svg>
        </button>
        <MuteButton />
        <div className="plate">
          <span className="tag">{view.tag}</span>
          <span className="room-title">{view.title}</span>
        </div>
      </div>

      <div className="hud-tr">
        <div className="hint" role="status">
          {hint}
        </div>
        {mirror > 0 && (
          <div className="mirror-flag" role="status">
            MIROIR · encore {mirror} salle{mirror > 1 ? 's' : ''}
          </div>
        )}
      </div>

      <BackButton />

      <div className="hud-bottom">
        <div className="oil">
          <span className="tag">LANTERNE</span>
          <div className="bar" role="img" aria-label={`Huile de la lanterne : ${oil} %`}>
            <div className="fill" style={{ width: `${oil}%` }} />
          </div>
          <Tokens />
        </div>
        <div className="slots">
          <button type="button" className="slot sq52" aria-label="Carte et temps (M)" onClick={toggleMap}>
            <Icon name="map" size={24} />
          </button>
          <button type="button" className="slot sq52" aria-label="Inventaire (I)" onClick={toggleInventory}>
            <Icon name="bag" size={24} />
          </button>
          <WeaponSlot />
        </div>
      </div>

      <Toast />
    </>
  )
}
