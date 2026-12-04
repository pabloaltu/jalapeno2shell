import { useEffect, useRef } from 'react'
import { CLICKER_CLICKS, CLICKER_WINDOW_MS, EGGS } from '../data/eggs'
import { LINES, NAME, NAME_LC, pick } from '../data/mascotLines'
import type { WingId } from '../data/views'
import { onGameEvent, type GameEvent } from '../events'
import { useMascot } from '../mascot'
import { useGame } from '../store'
import { JaloDialog, JaloSprite } from './Jalo'
import { useBlink } from './useBlink'
import { offerActions } from './jaloHelp'

// Général Jalo (défi CESI « Mascotte d'antan ») : il réagit à ce qui se passe, propose
// une aide utile (un indice qui montre le chemin principal) et se laisse réduire, taire
// ou régler. Tout passe aussi par une zone aria-live (sous-titres).
// Dans le coin de l'écran, il change de planche selon son humeur ; dans le hall et les
// grandes salles, il apparaît dans le décor (voir Jalo.tsx) et le coin se vide.

const IDLE_OFFER_MS = 45000
const SLEEP_MS = 120000

// Réactions aux événements du jeu.
function useReactions() {
  useEffect(() => {
    let streak = 0
    let tableLosses = 0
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
            say(pick(LINES.deadEnd[v.theme]), { priority: 'high', mood: 'worry' })
          } else if (v.order === undefined && e.isNew) say(pick(LINES.annex[v.theme]))
          break
        }
        case 'pickup':
          if (LINES.weapon[e.item]) say(LINES.weapon[e.item], { priority: 'high', mood: 'cheer' })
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
        case 'blackjack':
          // le croupier commente déjà chaque main ; on veille seulement aux séries de pertes
          tableLosses = e.outcome === 'lose' || e.outcome === 'bust' ? tableLosses + 1 : 0
          if (tableLosses >= 3) {
            tableLosses = 0
            later(2500, () => say(pick(LINES.tableStreak), { force: true, mood: 'worry' }))
          }
          break
        case 'egg':
          later(300, () => say(EGGS[e.id].line, { force: true, mood: 'cheer' }))
          break
        case 'deal':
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
        m.say(pick(LINES.idle[g.museum.views[g.current].theme]), { priority: 'high', sticky: true, actions: offerActions() })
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

function SpeechBubble() {
  const bubble = useMascot((s) => s.bubble)
  const dismiss = useMascot((s) => s.dismiss)
  const setHold = useMascot((s) => s.setHold)
  if (!bubble) return null
  return (
    <div className="mascot-bubble" key={bubble.id} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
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

// Les bulles s'effacent le temps de les lire (sauf survolées ou en attente d'une réponse),
// qu'elles soient dans le coin ou dans le décor.
function useBubbleTimer() {
  const bubble = useMascot((s) => s.bubble)
  const hold = useMascot((s) => s.hold)
  const dismiss = useMascot((s) => s.dismiss)
  useEffect(() => {
    if (!bubble || bubble.sticky || hold) return
    const t = window.setTimeout(dismiss, 2500 + bubble.text.length * 55)
    return () => window.clearTimeout(t)
  }, [bubble, hold, dismiss])
}

// Image de la planche selon l'humeur.
function CornerSprite() {
  const mood = useMascot((s) => s.mood)
  const bubble = useMascot((s) => s.bubble)
  const blink = useBlink()
  if (mood === 'sleep') return <JaloSprite sheet="assis" scale={2} frame={2} />
  if (mood === 'cheer') return <JaloSprite sheet="marche" scale={2} play duration={0.6} />
  if (mood === 'worry') return <JaloSprite sheet="parle" scale={2} frame={2} />
  if (bubble || mood === 'talk') return <JaloSprite sheet="parle" scale={2} play />
  return <JaloSprite sheet="parle" scale={2} frame={blink ? 3 : 0} />
}

export function Mascot() {
  const phase = useGame((s) => s.phase)
  const reduced = useMascot((s) => s.reduced)
  const menu = useMascot((s) => s.menu)
  const mood = useMascot((s) => s.mood)
  const pending = useMascot((s) => s.pending)
  const bubble = useMascot((s) => s.bubble)
  const onStage = useMascot((s) => s.onStage)
  const openMenu = useMascot((s) => s.openMenu)
  const closeMenu = useMascot((s) => s.closeMenu)
  const update = useMascot((s) => s.update)
  // pendant le Grand Quiz, le coin de l'écran est occupé par le portrait du colonel
  const quiz = useGame((s) => s.overlay?.type === 'quiz')
  const clicks = useRef<number[]>([]) // easter egg « Jalo Clicker »
  useReactions()
  useIdle()
  useBubbleTimer()

  // félicitations à la sortie ; tout se range au retour à l'accueil
  useEffect(() => {
    const m = useMascot.getState()
    if (phase === 'finished') m.say('Mission accomplie, soldat ! Ton temps est inscrit au classement.', { force: !m.reduced && m.parole !== 'muet', mood: 'cheer' })
    if (phase === 'start' || phase === 'cover') {
      m.dismiss()
      m.closeMenu()
    }
  }, [phase])

  if (phase === 'start' || phase === 'cover') return null

  const live = (
    <div className="sr-only" role="status" aria-live="polite">
      {bubble?.text}
    </div>
  )
  const dialog = menu && <JaloDialog />

  // le général est dans le décor (il parle depuis la salle), ou le colonel tient l'écran
  if ((onStage || quiz) && phase === 'playing') {
    return (
      <>
        {live}
        {dialog}
      </>
    )
  }

  if (reduced) {
    return (
      <>
        {live}
        <button type="button" className="mascot-tab" aria-label={`Afficher le ${NAME_LC}${pending ? ' (il a quelque chose à te dire)' : ''}`} onClick={() => update({ reduced: false })}>
          <JaloSprite sheet="portrait" scale={1} />
          {pending && <span className="mascot-pending" aria-hidden="true">!</span>}
        </button>
        {!menu && <SpeechBubble />}
        {dialog}
      </>
    )
  }

  // le dialogue est rendu hors du bloc de la mascotte, pour se centrer sur l'écran
  return (
    <>
    <div className={`mascot mood-${mood}`}>
      {live}
      <button
        type="button"
        className="mascot-btn"
        aria-expanded={menu}
        aria-label={`${NAME}, la mascotte : ${menu ? 'fermer' : 'ouvrir'} l’aide (H)`}
        onClick={() => {
          clicks.current = [...clicks.current.filter((t) => Date.now() - t < CLICKER_WINDOW_MS), Date.now()]
          if (clicks.current.length >= CLICKER_CLICKS && useGame.getState().findEgg('clicker')) {
            clicks.current = []
            closeMenu()
            return
          }
          if (menu) closeMenu()
          else openMenu()
        }}
      >
        <span className="mascot-hop" key={bubble?.id ?? 'calme'}>
          <CornerSprite />
        </span>
        {mood === 'sleep' && (
          <span className="zzz" aria-hidden="true">
            z<span>z</span>
            <span>Z</span>
          </span>
        )}
      </button>
      {!menu && <SpeechBubble />}
    </div>
    {dialog}
    </>
  )
}
