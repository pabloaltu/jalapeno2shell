import { NAME } from '../data/mascotLines'
import { PAROLES, useMascot } from '../mascot'

/** Réglages de la mascotte (dans son dialogue et dans la fenêtre Pause). */
export function MascotSettingsForm() {
  const parole = useMascot((s) => s.parole)
  const reduced = useMascot((s) => s.reduced)
  const update = useMascot((s) => s.update)
  return (
    <fieldset className="mascot-settings">
      <legend>{NAME}</legend>
      <div className="parole" role="radiogroup" aria-label="Parole du général">
        <span className="parole-title">Parole</span>
        {PAROLES.map((p) => (
          <label key={p.id} className={`parole-opt${parole === p.id ? ' on' : ''}`}>
            <input type="radio" name="parole" value={p.id} checked={parole === p.id} onChange={() => update({ parole: p.id })} />
            <span>{p.label}</span>
          </label>
        ))}
      </div>
      <span className="parole-desc">{PAROLES.find((p) => p.id === parole)?.desc}</span>
      <label className="check">
        <input type="checkbox" checked={reduced} onChange={(e) => update({ reduced: e.target.checked })} />
        Réduire la mascotte dans un coin
      </label>
    </fieldset>
  )
}
