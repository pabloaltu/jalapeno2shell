import { NAME } from '../data/mascotLines'
import { FREQ_LABEL, useMascot } from '../mascot'

/** Réglages de la mascotte (dans son dialogue et dans la fenêtre Pause). */
export function MascotSettingsForm() {
  const talk = useMascot((s) => s.talk)
  const frequency = useMascot((s) => s.frequency)
  const reduced = useMascot((s) => s.reduced)
  const update = useMascot((s) => s.update)
  return (
    <fieldset className="mascot-settings">
      <legend>{NAME}</legend>
      <label className="check">
        <input type="checkbox" checked={!talk} onChange={(e) => update({ talk: !e.target.checked })} />
        Se taire (ne parle que si on l’appelle)
      </label>
      <label className="range">
        <span>
          Fréquence des remarques : <strong>{FREQ_LABEL[frequency - 1]}</strong>
        </span>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={frequency}
          disabled={!talk}
          aria-valuetext={FREQ_LABEL[frequency - 1]}
          onChange={(e) => update({ frequency: Number(e.target.value) })}
        />
      </label>
      <label className="check">
        <input type="checkbox" checked={reduced} onChange={(e) => update({ reduced: e.target.checked })} />
        Réduire la mascotte dans un coin
      </label>
    </fieldset>
  )
}
