import { useState, type FormEvent } from 'react'
import { COVER } from '../data/cover'
import { YEARS } from '../data/museum'
import { MERCHANT, SYMBOL_SPRITES } from '../data/sprites'
import { formatTime } from '../leaderboard'
import { NAME_MAX, useGame } from '../store'
import { Icon } from './Icon'
import { JaloSprite } from './Jalo'
import { Pixel } from './Pixel'

const BG = `${import.meta.env.BASE_URL}assets/views/musee/couloir-a.png`

const TRIAL_ICON = {
  murs: <Pixel rows={['GGGGGGGG', 'GgggGggG', 'GgGGgGgG', 'GggGgggG', 'GGgGgGGG', 'GgggGggG', 'GGGGGGGG']} size={34} />,
  portes: <Icon name="door" size={30} />,
  marchand: <Pixel rows={MERCHANT} size={34} />,
  quiz: <JaloSprite sheet="colonelBloque" scale={0.6} />,
  casino: <Pixel rows={SYMBOL_SPRITES.jalapeno} size={34} />,
} as const

// Page de garde : ce qu'est le jeu, à quoi il sert, comment y jouer, quelles épreuves l'attendent.
export function CoverScreen() {
  const leave = useGame((s) => s.leaveCover)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  return (
    <div className="screen" style={{ backgroundImage: `url(${BG})` }}>
      <section className="cartel cover" aria-labelledby="cover-title">
        <header className="cover-head">
          <JaloSprite sheet="portrait" scale={1.1} />
          <div>
            <span className="tag">{COVER.tag}</span>
            <h1 className="cartel-title big" id="cover-title">
              {COVER.title}
            </h1>
          </div>
        </header>

        <div className="cover-grid">
          <div className="cover-col">
            <h2 className="cover-h">{COVER.what.title}</h2>
            <p className="cartel-text">{COVER.what.text}</p>
            <h2 className="cover-h">{COVER.purpose.title}</h2>
            <p className="cartel-text">{COVER.purpose.text}</p>
            <h2 className="cover-h">{COVER.how.title}</h2>
            <ul className="cover-steps">
              {COVER.how.steps.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="cover-keys" aria-label="Raccourcis clavier">
              {COVER.how.keys.map(([k, label]) => (
                <span key={k}>
                  <kbd>{k}</kbd> {label}
                </span>
              ))}
            </p>
          </div>

          <div className="cover-col">
            <h2 className="cover-h">{COVER.trials.title}</h2>
            <ul className="trials">
              {COVER.trials.list.map((t) => (
                <li key={t.id} className="trial">
                  <span className="trial-icon">{TRIAL_ICON[t.id]}</span>
                  <span>
                    <strong>{t.name}</strong> {t.text}
                  </span>
                </li>
              ))}
              <li className="trial boss">
                <span className="trial-icon">
                  <JaloSprite sheet="colonelBloque" scale={0.8} />
                </span>
                <span>
                  <strong>{COVER.trials.exit.name}</strong> {COVER.trials.exit.text}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="row">
          <button type="button" className="btn ghost" onClick={() => openLeaderboard()}>
            Classement
          </button>
          <button type="button" className="btn" autoFocus onClick={leave}>
            {COVER.start}
          </button>
        </div>
      </section>
    </div>
  )
}

export function StartScreen() {
  const savedName = useGame((s) => s.playerName)
  const enter = useGame((s) => s.enter)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  const showCover = useGame((s) => s.showCover)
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
          <button type="button" className="btn ghost" onClick={showCover}>
            Règles
          </button>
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
