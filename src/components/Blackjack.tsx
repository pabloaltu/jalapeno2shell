import { useEffect, useRef, useState } from 'react'
import { RESHUFFLE_AT, RULES, STAKES, advice, dealerPlays, handValue, isBlackjack, isRed, newShoe, settle, type Card, type Outcome } from '../data/blackjack'
import { emit } from '../events'
import { useMascot } from '../mascot'
import { useGame } from '../store'

// Table de blackjack : le général Jalo, derrière sa table dans le décor, tient la banque et
// commente chaque main dans sa bulle. Le tapis s'ouvre en bas de l'écran, sans masquer le croupier.

type Phase = 'bet' | 'play' | 'done'
const DEALER_STEP_MS = 450
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// le sabot reste le même d'une visite de table à l'autre (comme au casino)
let shoe: Card[] = newShoe()
const draw = () => {
  if (shoe.length < RESHUFFLE_AT) shoe = newShoe()
  emit({ type: 'deal' })
  return shoe.pop()!
}

function croupier(text: string) {
  useMascot.getState().say(text, { force: true, mood: 'talk' })
}

const LINE: Record<Outcome, (p: number, d: number) => string> = {
  blackjack: () => 'Blackjack ! Chapeau bas, soldat.',
  win: (p, d) => (d > 21 ? `La banque saute à ${d} ! Vous gagnez.` : `${p} contre ${d}. Victoire, je m’incline.`),
  push: (p) => `Égalité à ${p}. Je vous rends la mise.`,
  lose: (p, d) => (d === 21 && p !== 21 ? 'Blackjack pour la banque ! Désolé, soldat.' : `${d} contre ${p}. La banque gagne !`),
  bust: (p) => `${p} : vous sautez ! La banque ramasse.`,
}

function CardView({ card, hidden, index }: { card: Card; hidden?: boolean; index: number }) {
  if (hidden) return <div className="card back" style={{ animationDelay: `${index * 0.08}s` }} aria-label="Carte cachée" role="img" />
  return (
    <div className={`card${isRed(card) ? ' red' : ''}`} style={{ animationDelay: `${index * 0.08}s` }} role="img" aria-label={`${card.rank} ${card.suit}`}>
      <span>{card.rank}</span>
      <span className="suit" aria-hidden="true">
        {card.suit}
      </span>
    </div>
  )
}

export function BlackjackTable() {
  const close = useGame((s) => s.closeOverlay)
  const tokens = useGame((s) => s.tokens)
  const stakeTokens = useGame((s) => s.stakeTokens)
  const award = useGame((s) => s.award)
  const [stake, setStake] = useState(STAKES[0])
  const [phase, setPhase] = useState<Phase>('bet')
  const [player, setPlayer] = useState<Card[]>([])
  const [dealer, setDealer] = useState<Card[]>([])
  const [reveal, setReveal] = useState(false)
  const [message, setMessage] = useState('Choisissez une mise, puis Distribuer.')
  const [tip, setTip] = useState<string | null>(null)
  const [rules, setRules] = useState(false)
  const [busy, setBusy] = useState(false) // la banque joue : on attend
  const timers = useRef<number[]>([])
  const first = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    croupier('Une partie, soldat ? Je tiens la banque.')
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])
  useEffect(() => first.current?.focus(), [phase])

  const say = (text: string) => {
    setMessage(text)
    croupier(text)
  }

  const finish = (p: Card[], d: Card[]) => {
    const { outcome, payout } = settle(p, d, stake)
    if (payout > 0) award(payout)
    emit({ type: 'blackjack', outcome, stake })
    setReveal(true)
    setPhase('done')
    setBusy(false)
    setTip(null)
    const net = payout - stake
    say(`${LINE[outcome](handValue(p).total, handValue(d).total)} ${net > 0 ? `+${net} jetons.` : net < 0 ? `−${stake} jetons.` : ''}`.trim())
  }

  // la banque joue carte après carte, puis on règle
  const dealerTurn = (p: Card[], d: Card[]) => {
    setPhase('done')
    setBusy(true)
    setReveal(true)
    const final = dealerPlays(d, shoe)
    if (reducedMotion()) {
      setDealer(final)
      finish(p, final)
      return
    }
    for (let i = d.length + 1; i <= final.length; i++) {
      timers.current.push(window.setTimeout(() => setDealer(final.slice(0, i)), (i - d.length) * DEALER_STEP_MS))
    }
    timers.current.push(window.setTimeout(() => finish(p, final), (final.length - d.length + 1) * DEALER_STEP_MS))
  }

  const deal = () => {
    if (!stakeTokens(stake)) {
      say(`Il vous faut ${stake} jetons pour cette mise.`)
      return
    }
    const p = [draw(), draw()]
    const d = [draw(), draw()]
    setPlayer(p)
    setDealer(d)
    setReveal(false)
    setTip(null)
    if (isBlackjack(p) || isBlackjack(d)) {
      setPhase('play')
      finish(p, d)
      return
    }
    setPhase('play')
    say(`Vous avez ${handValue(p).total}. Carte ou rester ?`)
  }

  const hit = () => {
    const p = [...player, draw()]
    setPlayer(p)
    setTip(null)
    const v = handValue(p).total
    if (v > 21) finish(p, dealer)
    else if (v === 21) dealerTurn(p, dealer)
    else say(`${v}. Encore une ?`)
  }

  const stand = () => {
    say(`Vous restez à ${handValue(player).total}. À moi.`)
    dealerTurn(player, dealer)
  }

  const counsel = () => {
    const a = advice(player, dealer[0])
    setTip(`Conseil du croupier : ${a === 'carte' ? 'tirez une carte' : 'restez'}.`)
  }

  const pv = handValue(player).total
  const dv = reveal ? handValue(dealer).total : dealer[0] ? handValue([dealer[0]]).total : 0

  return (
    <div className="table-layer">
      <div className="bj-panel" role="dialog" aria-label="Table de blackjack du général Jalo">
        <div className="bj-hands">
          <div className="bj-row">
            <span className="bj-label">BANQUE {dealer.length ? dv : ''}</span>
            {dealer.map((c, i) => (
              <CardView key={i} card={c} index={i} hidden={i === 1 && !reveal} />
            ))}
          </div>
          <div className="bj-row">
            <span className="bj-label">VOUS {player.length ? pv : ''}</span>
            {player.map((c, i) => (
              <CardView key={i} card={c} index={i} />
            ))}
          </div>
          <p className="bj-msg" role="status" aria-live="polite">
            {message}
            {tip && <span className="bj-tip"> {tip}</span>}
          </p>
        </div>
        <div className="bj-side">
          <span className="bj-label">
            JETONS {tokens} · MISE {stake}
          </span>
          {phase !== 'play' && (
            <div className="bj-stakes" role="group" aria-label="Mise">
              {STAKES.map((v) => (
                <button key={v} type="button" className={`btn ghost${stake === v ? ' on' : ''}`} aria-pressed={stake === v} disabled={busy} onClick={() => setStake(v)}>
                  {v}
                </button>
              ))}
            </div>
          )}
          <div className="bj-actions">
            {phase === 'play' ? (
              <>
                <button type="button" className="btn" ref={first} onClick={hit}>
                  Carte
                </button>
                <button type="button" className="btn" onClick={stand}>
                  Rester
                </button>
                <button type="button" className="btn ghost" onClick={counsel}>
                  Conseil
                </button>
              </>
            ) : (
              <button type="button" className="btn" ref={first} disabled={busy || tokens < stake} onClick={deal}>
                {phase === 'done' ? 'Rejouer' : 'Distribuer'}
              </button>
            )}
            <button type="button" className="btn ghost" disabled={busy} onClick={close}>
              Quitter
            </button>
          </div>
          <button type="button" className="bj-rules-btn" aria-expanded={rules} onClick={() => setRules((v) => !v)}>
            {rules ? 'Masquer les règles' : 'Règles et chances'}
          </button>
          {rules && (
            <ul className="bj-rules">
              {RULES.map((r) => (
                <li key={r}>{r}</li>
              ))}
              <li>Jeu sans argent réel.</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
