import { useSound } from '../sound'

const pct = (v: number) => `${Math.round(v * 100)} %`

/** Réglages du son (fenêtre Pause). */
export function SoundSettingsForm() {
  const muted = useSound((s) => s.muted)
  const music = useSound((s) => s.music)
  const sfx = useSound((s) => s.sfx)
  const toggleMute = useSound((s) => s.toggleMute)
  const setVolume = useSound((s) => s.setVolume)
  return (
    <fieldset className="mascot-settings">
      <legend>Son</legend>
      <label className="check">
        <input type="checkbox" checked={muted} onChange={toggleMute} />
        Couper le son (touche S)
      </label>
      {(['music', 'sfx'] as const).map((bus) => {
        const v = bus === 'music' ? music : sfx
        return (
          <label className="range" key={bus}>
            <span>
              {bus === 'music' ? 'Musique' : 'Effets'} : <strong>{pct(v)}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(v * 100)}
              disabled={muted}
              aria-valuetext={pct(v)}
              onChange={(e) => setVolume(bus, Number(e.target.value) / 100)}
            />
          </label>
        )
      })}
      <span className="cartel-meta">Musique : « Clockwork Castle Gambit », en boucle. Bruitages générés par le jeu (Web Audio).</span>
    </fieldset>
  )
}

/** Bouton haut-parleur du HUD. */
export function MuteButton() {
  const muted = useSound((s) => s.muted)
  const toggleMute = useSound((s) => s.toggleMute)
  return (
    <button type="button" className="slot sq48" aria-pressed={muted} aria-label={muted ? 'Remettre le son (S)' : 'Couper le son (S)'} onClick={toggleMute}>
      <svg width="22" height="22" viewBox="0 0 22 22" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M3 8h4l5-4v14l-5-4H3z" fill="currentColor" />
        {muted ? (
          <path d="M15 8l5 6M20 8l-5 6" stroke="currentColor" strokeWidth="2.5" />
        ) : (
          <>
            <rect x="15" y="8" width="2" height="6" fill="currentColor" />
            <rect x="18" y="6" width="2" height="10" fill="currentColor" />
          </>
        )}
      </svg>
    </button>
  )
}
