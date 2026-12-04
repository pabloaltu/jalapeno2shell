import { useState, type FormEvent } from 'react'
import { YEARS } from '../data/museum'
import { formatTime } from '../leaderboard'
import { NAME_MAX, useGame } from '../store'

const BG = `${import.meta.env.BASE_URL}assets/views/musee/couloir-a.png`

export function StartScreen() {
  const savedName = useGame((s) => s.playerName)
  const enter = useGame((s) => s.enter)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  const [name, setName] = useState(savedName)
  const [error, setError] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!enter(name)) setError(true)
  }

  return (
    <div className="screen" style={{ backgroundImage: `url(${BG})` }}>
      <form className="cartel start" onSubmit={submit}>
        <span className="tag">JALAPEÑO2SHELL · 2006 → 2046</span>
        <h1 className="cartel-title big">Musée de Jalapeville</h1>
        <p className="cartel-text">
          De 2006 à 2046 : {YEARS} années d’innovation, un labyrinthe différent à chaque visite. Trouvez la sortie le plus vite possible et inscrivez votre temps au classement.
        </p>
        <label className="field">
          <span>Votre nom</span>
          <input
            type="text"
            value={name}
            maxLength={NAME_MAX}
            autoFocus
            autoComplete="nickname"
            aria-invalid={error}
            aria-describedby={error ? 'name-error' : undefined}
            onChange={(e) => {
              setName(e.target.value)
              setError(false)
            }}
          />
        </label>
        {error && (
          <span id="name-error" className="error" role="alert">
            Entrez un nom pour entrer dans le musée.
          </span>
        )}
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => openLeaderboard()}>
            Classement
          </button>
          <button type="submit" className="btn">
            Entrer dans le musée
          </button>
        </div>
      </form>
    </div>
  )
}

export function EndScreen() {
  const result = useGame((s) => s.result)
  const name = useGame((s) => s.playerName)
  const reset = useGame((s) => s.reset)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  const total = useGame((s) => s.museum.total)
  if (!result) return null
  return (
    <div className="screen" style={{ backgroundImage: `url(${BG})` }}>
      <div className="cartel start" role="dialog" aria-modal="true" aria-label="Fin de la visite">
        <span className="tag">SORTIE DU MUSÉE</span>
        <h1 className="cartel-title big">Bravo, {name} !</h1>
        <p className="cartel-text">Vous avez traversé quarante ans d’innovation en :</p>
        <p className="final-time" aria-label={`Temps : ${formatTime(result.ms)}`}>
          {formatTime(result.ms)}
        </p>
        <p className="final-score">
          <span className="tag">SCORE</span> {result.score.toLocaleString('fr-FR')}
        </p>
        <p className="cartel-meta" role="status" aria-live="polite">
          {result.online === null
            ? 'Envoi au classement…'
            : `${result.online ? 'Classement en ligne' : 'Serveur injoignable : classement local'} · rang n°${result.rank} au score, n°${result.rankTime} au temps, sur ${result.total} partie${(result.total ?? 0) > 1 ? 's' : ''}`}
        </p>
        <p className="cartel-meta">
          {result.rooms} salles sur {total} · {result.clicks} actions · {result.tokens} jetons · {result.doors} porte(s) du temps
        </p>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => openLeaderboard(result.at)}>
            Classement
          </button>
          <button type="button" className="btn" onClick={reset}>
            Rejouer
          </button>
        </div>
      </div>
    </div>
  )
}
