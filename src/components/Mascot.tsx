import { useEffect, useRef, useState } from 'react'
import spriteUrl from '../assets/mascot/jalapeno.png'
import blinkUrl from '../assets/mascot/jalapeno-blink.png'
import { HINT_COST } from '../data/items'
import { LINES, NAME, pick } from '../data/mascotLines'
import type { WingId } from '../data/views'
import { onGameEvent, type GameEvent } from '../events'
import { FREQ_LABEL, useMascot, type MascotAction } from '../mascot'
import { useGame } from '../store'

// Général Jalapeño (défi CESI « Mascotte d'antan ») : il réagit à ce qui se passe,
// propose une aide utile (un indice qui montre le chemin principal) et se laisse
// réduire, taire ou régler. Tout passe aussi par une zone aria-live (sous-titres).

const IDLE_OFFER_MS = 45000
const SLEEP_MS = 120000
const SPRITE_W = 47
const SPRITE_H = 64
const SCALE = 2.5
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Ce qu'on peut faire dans la salle actuelle, en quelques phrases. */
function describeRoom(): string {
  const g = useGame.getState()
  const v = g.museum.views[g.current]
  const out: string[] = []
  if (v.hotspots.some((h) => h.kind === 'exit')) out.push('La sortie est devant toi : clique sur la porte.')
  if (v.deadEnd) out.push('C’est une impasse : fais demi-tour (Retour arrière).')
  if (v.walls.some((w) => !g.broken.includes(w.id)))
    out.push(g.equipped ? 'Un mur fissuré : vise-le (F) et tire. Certains sont des leurres.' : 'Un mur fissuré : il te faudrait une arme pour l’ouvrir.')
  if (v.hotspots.some((h) => h.kind === 'go' && h.door !== undefined))
    out.push('Une porte du temps : son effet change toutes les 3 secondes, le badge l’annonce.')
  for (const st of v.stations) {
    if (st.kind === 'merchant') out.push('Un marchand : échange tes jetons contre de l’énergie, de l’huile ou du temps.')
    if (st.kind === 'slot') out.push('Une machine à sous : les chances sont affichées, la maison gagne un peu à la longue.')
    if (st.kind === 'arcade')
      out.push(g.arcadePlayed.includes(st.id) ? 'La borne d’arcade : ta partie est jouée.' : 'Une borne d’arcade : casse le mur du temps, le chrono est suspendu pendant la partie.')
  }
  if (v.pickups.some((p) => !g.taken.includes(p.id))) out.push('Quelque chose brille au sol : ramasse-le.')
  const art = v.hotspots.find((h) => h.kind === 'examine')
  if (art?.kind === 'examine' && art.article.kind !== 'info' && !g.read.includes(`${art.article.year}:${art.article.title}`))
    out.push('La fiche n’est pas encore lue : +3 jetons.')
  return out.length ? out.slice(0, 3).join(' ') : 'Rien de spécial ici. Avance, soldat !'
}

function giveHint() {
  const g = useGame.getState()
  const free = g.tokens < HINT_COST
  const r = g.requestHint()
  const m = useMascot.getState()
  m.closeMenu()
  const text = r === 'go' ? pick(LINES.hintGo) : r === 'back' ? pick(LINES.hintBack) : pick(LINES.hintNone)
  m.say(free && r !== 'none' ? `${text} ${pick(LINES.hintFree)}` : text, { force: true, mood: 'talk' })
}

const offerActions = (): MascotAction[] => [
  { label: `Oui, un indice (${useGame.getState().tokens < HINT_COST ? 'gratuit' : `${HINT_COST} jetons`})`, run: giveHint },
  { label: 'Non merci', run: () => useMascot.getState().dismiss() },
]

// Réactions aux événements du jeu.
function useReactions() {
  useEffect(() => {
    let streak = 0
    let lastLoop = 0
    let deadEnds = 0
    let reads = 0
    let decoys = 0
    const timers: number[] = []
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
    const say = useMascot.getState().say

    const onEvent = (e: GameEvent) => {
      const g = useGame.getState()
      switch (e.type) {
        case 'enter': {
          const v = g.museum.views[e.view]
          if (e.newWing && e.newWing !== 'passage') say(pick(LINES.wing[e.newWing as WingId]), { priority: 'high' })
          else if (v.hotspots.some((h) => h.kind === 'exit')) say(pick(LINES.exitNear), { priority: 'high', mood: 'cheer' })
          else if (e.visits >= 3 && e.recentNew <= 1 && Date.now() - lastLoop > 60000) {
            lastLoop = Date.now()
            say(pick(LINES.loop), { priority: 'high', mood: 'worry', sticky: true, actions: offerActions() })
          } else if (v.deadEnd && deadEnds < 2 && e.isNew) {
            deadEnds++
            say(pick(LINES.deadEnd), { priority: 'high', mood: 'worry' })
          } else if (v.order === undefined && e.isNew) say(pick(LINES.annex))
          break
        }
        case 'pickup':
          if (e.item === 'laser') say(pick(LINES.laser), { priority: 'high', mood: 'cheer' })
          if (e.item === 'plasma') say(pick(LINES.plasma), { priority: 'high', mood: 'cheer' })
          break
        case 'shot':
          if (e.outcome === 'decoy') say(pick(LINES.decoy), { priority: decoys++ === 0 ? 'high' : 'low', mood: 'worry' })
          if (e.outcome === 'break') say(pick(LINES.break), { mood: 'cheer' })
          break
        case 'noEnergy':
          say(pick(LINES.noEnergy), { priority: 'high', mood: 'worry' })
          break
        case 'oil':
          say(pick(LINES.lowOil), { priority: 'high', mood: 'worry' })
          break
        case 'door':
          if (e.effect === 'inversion') say(pick(LINES.mirror), { priority: 'high', mood: 'worry' })
          else if (e.effect === 'teleport') say(pick((e.detail ?? 0) > 0 ? LINES.teleportFwd : LINES.teleportBack), { mood: (e.detail ?? 0) > 0 ? 'cheer' : 'worry' })
          else if (e.effect === 'saut') say(pick((e.detail ?? 0) < 0 ? LINES.warpGood : LINES.warpBad), { mood: (e.detail ?? 0) < 0 ? 'cheer' : 'worry' })
          break
        case 'read':
          if (e.reward && reads++ < 2) say(pick(LINES.read), { mood: 'cheer' })
          break
        case 'buy':
          say(pick(LINES.buy))
          break
        case 'spin':
          // on attend l'arrêt des rouleaux avant de commenter
          streak = e.result.payout === 0 ? streak + 1 : 0
          if (streak >= 3) {
            streak = 0
            later(1300, () => say(pick(LINES.slotStreak), { priority: 'high', mood: 'worry' }))
          } else if (e.result.kind === 'triple' && e.result.payout >= e.stake * 12)
            later(1300, () => say(pick(LINES.slotBig), { priority: 'high', mood: 'cheer' }))
          break
        case 'arcade':
          say(pick(e.cleared ? LINES.arcadeWin : LINES.arcadeEnd), { priority: e.cleared ? 'high' : 'low', mood: 'cheer' })
          break
        case 'back':
        case 'hint':
          break
      }
    }
    const off = onGameEvent(onEvent)
    return () => {
      off()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])
}

// Inactivité : proposition d'aide (façon trombone d'antan), puis petite sieste.
function useIdle() {
  useEffect(() => {
    let last = Date.now()
    let offered = false
    const activity = () => {
      last = Date.now()
      offered = false
      const m = useMascot.getState()
      if (m.mood === 'sleep') {
        m.setMood('idle')
        m.say(pick(LINES.wake), { mood: 'talk' })
      }
    }
    const id = window.setInterval(() => {
      const g = useGame.getState()
      const m = useMascot.getState()
      if (g.phase !== 'playing' || g.overlay) {
        last = Date.now()
        return
      }
      const idle = Date.now() - last
      if (idle > SLEEP_MS && m.mood !== 'sleep' && !m.menu) {
        if (m.bubble?.sticky) m.dismiss()
        m.setMood('sleep')
      } else if (idle > IDLE_OFFER_MS && !offered) {
        offered = true
        m.say(pick(LINES.idle), { priority: 'high', sticky: true, actions: offerActions() })
      }
    }, 1000)
    window.addEventListener('pointermove', activity)
    window.addEventListener('keydown', activity)
    window.addEventListener('pointerdown', activity)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pointermove', activity)
      window.removeEventListener('keydown', activity)
      window.removeEventListener('pointerdown', activity)
    }
  }, [])
}

function useBlink() {
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    if (reducedMotion()) return
    let t = 0
    const schedule = () => {
      t = window.setTimeout(() => {
        setClosed(true)
        t = window.setTimeout(() => {
          setClosed(false)
          schedule()
        }, 160)
      }, 2500 + Math.random() * 3000)
    }
    schedule()
    return () => window.clearTimeout(t)
  }, [])
  return closed
}

/** Réglages de la mascotte (aussi présents dans la fenêtre Pause). */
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

function MascotMenu() {
  const close = useMascot((s) => s.closeMenu)
  const tokens = useGame((s) => s.tokens)
  const toggleMap = useGame((s) => s.toggleMap)
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => first.current?.focus(), [])
  return (
    <div className="mascot-bubble mascot-menu" role="dialog" aria-label={`Aide du ${NAME}`}>
      <span className="tag">{NAME.toUpperCase()} · À TON SERVICE</span>
      <div className="mascot-actions">
        <button type="button" className="btn" ref={first} onClick={giveHint}>
          Un indice ({tokens < HINT_COST ? 'gratuit' : `${HINT_COST} jetons`})
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            close()
            useMascot.getState().say(describeRoom(), { force: true })
          }}
        >
          Que faire ici ?
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            close()
            toggleMap()
          }}
        >
          Retrouver mon chemin (carte)
        </button>
      </div>
      <MascotSettingsForm />
      <button type="button" className="btn ghost" onClick={close}>
        Fermer (Échap)
      </button>
    </div>
  )
}

function SpeechBubble() {
  const bubble = useMascot((s) => s.bubble)
  const dismiss = useMascot((s) => s.dismiss)
  const [hover, setHover] = useState(false)
  // disparition automatique, le temps de lire (sauf si on survole ou si une réponse est attendue)
  useEffect(() => {
    if (!bubble || bubble.sticky || hover) return
    const t = window.setTimeout(dismiss, 2500 + bubble.text.length * 55)
    return () => window.clearTimeout(t)
  }, [bubble, hover, dismiss])
  if (!bubble) return null
  return (
    <div className="mascot-bubble" key={bubble.id} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <p>{bubble.text}</p>
      {bubble.actions && (
        <div className="mascot-actions">
          {bubble.actions.map((a, i) => (
            <button key={a.label} type="button" className={`btn${i > 0 ? ' ghost' : ''}`} onClick={a.run}>
              {a.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="bubble-close" aria-label="Fermer la bulle" onClick={dismiss}>
        ×
      </button>
    </div>
  )
}

export function Mascot() {
  const phase = useGame((s) => s.phase)
  const reduced = useMascot((s) => s.reduced)
  const menu = useMascot((s) => s.menu)
  const mood = useMascot((s) => s.mood)
  const pending = useMascot((s) => s.pending)
  const bubble = useMascot((s) => s.bubble)
  const openMenu = useMascot((s) => s.openMenu)
  const closeMenu = useMascot((s) => s.closeMenu)
  const update = useMascot((s) => s.update)
  const closed = useBlink()
  useReactions()
  useIdle()

  // accueil à l'entrée, félicitations à la sortie
  useEffect(() => {
    const m = useMascot.getState()
    if (phase === 'playing') m.say(pick(LINES.welcome), { priority: 'high' })
    if (phase === 'finished') m.say('Mission accomplie, soldat ! Ton temps est inscrit au classement.', { force: !m.reduced && m.talk, mood: 'cheer' })
    if (phase === 'start') {
      m.dismiss()
      m.closeMenu()
    }
  }, [phase])

  if (phase === 'start') return null

  if (reduced) {
    return (
      <button type="button" className="mascot-tab" aria-label={`Afficher le ${NAME}${pending ? ' (il a quelque chose à te dire)' : ''}`} onClick={() => update({ reduced: false })}>
        <img src={spriteUrl} alt="" width={SPRITE_W} height={SPRITE_H} />
        {pending && <span className="mascot-pending" aria-hidden="true">!</span>}
      </button>
    )
  }

  return (
    <div className={`mascot mood-${mood}`}>
      {/* sous-titres pour les lecteurs d'écran */}
      <div className="sr-only" role="status" aria-live="polite">
        {bubble?.text}
      </div>
      <button
        type="button"
        className="mascot-btn"
        aria-expanded={menu}
        aria-label={`${NAME}, la mascotte : ${menu ? 'fermer' : 'ouvrir'} l’aide (H)`}
        onClick={() => (menu ? closeMenu() : openMenu())}
      >
        <img
          key={bubble?.id ?? 'calme'}
          src={closed || mood === 'sleep' ? blinkUrl : spriteUrl}
          alt=""
          width={SPRITE_W * SCALE}
          height={SPRITE_H * SCALE}
          draggable={false}
        />
        {mood === 'sleep' && (
          <span className="zzz" aria-hidden="true">
            z<span>z</span>
            <span>Z</span>
          </span>
        )}
      </button>
      {menu ? <MascotMenu /> : <SpeechBubble />}
    </div>
  )
}
