import { useEffect } from 'react'
import { onGameEvent, type GameEvent } from '../events'
import { useMascot } from '../mascot'
import type { ItemId } from '../data/views'
import { setMusic, sfx, unlockAudio, type SfxName } from '../sound'
import { useGame } from '../store'

const SHOT_SOUND: Partial<Record<ItemId, SfxName>> = { pompe: 'shotgun', laser: 'laser', plasma: 'plasma', piment: 'pepper' }

// Relie le jeu au son : effets sur les événements, musique selon l'aile visitée.
export function useGameAudio() {
  // les navigateurs n'autorisent le son qu'après un geste du joueur
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // effets
  useEffect(() => {
    const timers: number[] = []
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
    const onEvent = (e: GameEvent) => {
      switch (e.type) {
        case 'enter':
          sfx('step')
          break
        case 'back':
          sfx('back')
          break
        case 'pickup':
          sfx(e.item === 'energie' ? 'reload' : 'pickup')
          break
        case 'shot':
          sfx(SHOT_SOUND[useGame.getState().equipped ?? 'laser'] ?? 'laser')
          if (e.outcome === 'hit') later(60, () => sfx('hit'))
          if (e.outcome === 'break') later(60, () => sfx('break'))
          if (e.outcome === 'decoy') later(60, () => sfx('decoy'))
          break
        case 'noEnergy':
          sfx('empty')
          break
        case 'oil':
          sfx('warn')
          break
        case 'door':
          sfx(e.effect === 'teleport' ? 'teleport' : e.effect === 'saut' ? 'warp' : 'mirror')
          break
        case 'read':
          sfx(e.reward ? 'coin' : 'page')
          break
        case 'buy':
          sfx('buy')
          break
        case 'spin': {
          // cliquetis des rouleaux, arrêts successifs, puis le verdict (mêmes instants que l'animation)
          for (let t = 0; t < 1200; t += 70) later(t, () => sfx('reel'))
          ;[600, 900, 1200].forEach((t) => later(t, () => sfx('reelStop')))
          const r = e.result
          later(1250, () => sfx(r.kind === 'triple' ? (r.payout >= e.stake * 12 ? 'jackpot' : 'win') : r.kind === 'pair' ? 'coin' : 'lose'))
          break
        }
        case 'deal':
          sfx('card')
          break
        case 'blackjack':
          later(150, () => sfx(e.outcome === 'blackjack' ? 'jackpot' : e.outcome === 'win' ? 'win' : e.outcome === 'push' ? 'coin' : 'lose'))
          break
        case 'hint':
          sfx(e.ok ? 'hint' : 'empty')
          break
      }
    }
    const off = onGameEvent(onEvent)
    return () => {
      off()
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  // musique : selon la phase et l'aile de la salle
  const phase = useGame((s) => s.phase)
  const style = useGame((s) => s.museum.views[s.current].style)
  useEffect(() => {
    if (phase === 'playing') setMusic(style)
    else setMusic('passage')
  }, [phase, style])
  useEffect(() => {
    if (phase === 'finished') sfx('fanfare')
  }, [phase])

  // le général : petit babil quand il parle, déclic à l'ouverture d'une fenêtre
  useEffect(() => {
    const offMascot = useMascot.subscribe((s, prev) => {
      if (s.bubble && s.bubble.id !== prev.bubble?.id) sfx('blip')
      if (s.menu && (s.lines !== prev.lines || s.index !== prev.index || !prev.menu)) sfx('talk')
    })
    const offGame = useGame.subscribe((s, prev) => {
      if (s.overlay && s.overlay.type !== prev.overlay?.type && s.overlay.type !== 'intro') sfx('ui')
    })
    return () => {
      offMascot()
      offGame()
    }
  }, [])
}
