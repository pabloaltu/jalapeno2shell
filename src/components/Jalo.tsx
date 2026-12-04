import { useEffect, useRef, useState, type CSSProperties } from 'react'
import assisUrl from '../assets/mascot/jalo-assis.png'
import croupierUrl from '../assets/mascot/jalo-croupier.png'
import colBloqueUrl from '../assets/mascot/colonel-bloque.png'
import colOuvreUrl from '../assets/mascot/colonel-ouvre.png'
import colQuestionUrl from '../assets/mascot/colonel-question.png'
import marcheUrl from '../assets/mascot/jalo-marche.png'
import parleUrl from '../assets/mascot/jalo-parle.png'
import portraitUrl from '../assets/mascot/jalo-portrait.png'
import { CROUPIER, LINES, NAME, NAME_LC, pick } from '../data/mascotLines'
import { useMascot } from '../mascot'
import { useGame } from '../store'
import { describeRoom, giveHint, hintLabel, wingIntel } from './jaloHelp'
import { MascotSettingsForm } from './MascotSettings'
import { useBlink } from './useBlink'

// Le général Jalo, dessiné en planches de 4 images (pixels natifs) :
//   parle   : sourire, bouche entrouverte, bouche ouverte, yeux fermés
//   marche  : en marche, au garde-à-vous
//   assis   : à son bureau (l'image 3 a les yeux fermés : il dort)
//   portrait: tête parlante du dialogue (52 × 50)
//   croupier: bras ouverts derrière la table de blackjack
// Le colonel (Grand Quiz) : bras écartés devant la porte, désignant la porte, tête parlante (56 × 56)
const SHEETS = {
  croupier: { url: croupierUrl, w: 80, h: 80 },
  colonelBloque: { url: colBloqueUrl, w: 80, h: 80 },
  colonelOuvre: { url: colOuvreUrl, w: 80, h: 80 },
  colonelQuestion: { url: colQuestionUrl, w: 56, h: 56 },
  parle: { url: parleUrl, w: 80, h: 80 },
  marche: { url: marcheUrl, w: 80, h: 80 },
  assis: { url: assisUrl, w: 80, h: 80 },
  portrait: { url: portraitUrl, w: 52, h: 50 },
} as const
export type Sheet = keyof typeof SHEETS

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Une planche : animée en boucle (play) ou figée sur une image. */
export function JaloSprite({ sheet, scale, play = false, frame = 0, duration = 0.72 }: { sheet: Sheet; scale: number; play?: boolean; frame?: number; duration?: number }) {
  const s = SHEETS[sheet]
  const w = s.w * scale
  const h = s.h * scale
  const style = {
    '--w': `${w}px`,
    '--h': `${h}px`,
    '--d': `${duration}s`,
    backgroundImage: `url(${s.url})`,
    backgroundPosition: play ? undefined : `${-frame * w}px 0`,
  } as CSSProperties
  return <div className={`spr${play ? ' play' : ''}`} style={style} aria-hidden="true" />
}

/** Portrait qui parle le temps de « dire » le texte, puis sourit et cligne des yeux. */
function TalkingPortrait({ text }: { text: string }) {
  const [talking, setTalking] = useState(true)
  const blink = useBlink()
  useEffect(() => {
    const t = window.setTimeout(() => setTalking(false), Math.min(6000, 1200 + text.length * 45))
    return () => window.clearTimeout(t)
  }, [text])
  return <JaloSprite sheet="portrait" scale={4} play={talking} frame={blink ? 3 : 0} duration={0.6} />
}

const WALK_MS = 4200

// Accueil : la Nuit de l'Info (début décembre) et les homonymes ont droit à une réplique de plus.
function greetScript(player: string): string[] {
  const lines: string[] = [...LINES.greet]
  const now = new Date()
  if (now.getMonth() === 11 && now.getDate() <= 10) lines.splice(2, 0, LINES.greetNight)
  if (/^jal[oa]/i.test(player.trim())) lines.splice(1, 0, LINES.greetImpostor)
  return lines
}

/**
 * Le général dans le décor (comme dans le prototype) :
 * - « greet » : dans le hall, il arrive du fond en marchant puis interpelle le visiteur ;
 * - « desk » : dans les grandes salles vidées, il est assis à son bureau ;
 * - « croupier » : derrière la table de blackjack, il tient la banque.
 * Un clic ouvre le dialogue (ou la table). Ses remarques s'affichent dans sa bulle.
 */
export function JaloStage({ host }: { host: 'greet' | 'desk' | 'croupier' }) {
  const firstVisit = useGame((s) => !s.visits[s.current])
  const [arrived, setArrived] = useState(() => host !== 'greet' || !firstVisit || reducedMotion())
  const bubble = useMascot((s) => s.bubble)
  const talk = useMascot((s) => s.parole !== 'muet')
  const menu = useMascot((s) => s.menu)
  const openMenu = useMascot((s) => s.openMenu)
  const table = useGame((s) => s.museum.views[s.current].stations.find((st) => st.kind === 'blackjack'))
  const atTable = useGame((s) => s.overlay?.type === 'blackjack')
  const openStation = useGame((s) => s.openStation)

  useEffect(() => {
    if (arrived) return
    const t = window.setTimeout(() => setArrived(true), WALK_MS)
    return () => window.clearTimeout(t)
  }, [arrived])

  const theme = useGame((s) => s.museum.views[s.current].theme)
  const name = useGame((s) => s.playerName)
  const script = () => (host === 'greet' ? greetScript(name) : [...pick(LINES.desk[theme]), wingIntel()])
  const bark = host === 'greet' ? LINES.greetBark : host === 'desk' ? LINES.deskBark[theme] : CROUPIER.bark[theme]
  // à sa table, Jalo ne relaie que ce qui concerne la partie (ou ce qu'il dit en croupier), dans le même ton
  const text = bubble?.text ?? bark

  if (host === 'croupier') {
    // le bas du corps est caché par la table : on ne montre que ce qui dépasse
    return (
      <div className="jalo-host jalo-croupier">
        <button
          type="button"
          className="jhot"
          aria-label="Le général Jalo, croupier : jouer au blackjack"
          onClick={(e) => {
            e.stopPropagation()
            if (table) openStation(table.id, 'blackjack')
          }}
        >
          <span className="croupier-clip">
            <JaloSprite sheet="croupier" scale={3} play duration={0.9} />
          </span>
        </button>
        {(talk || atTable) && !menu && <div className={`jalo-say${text.length > 28 ? ' long' : ''}`}>{text}</div>}
      </div>
    )
  }

  if (!arrived) {
    return (
      <div className="jalo-walk" aria-hidden="true">
        <JaloSprite sheet="marche" scale={3} play duration={0.6} />
      </div>
    )
  }
  return (
    <div className={`jalo-host jalo-${host}`}>
      <button
        type="button"
        className="jhot"
        aria-label={`Parler au ${NAME_LC}`}
        onClick={(e) => {
          e.stopPropagation() // pas de tir sur le général
          openMenu(script())
        }}
      >
        <JaloSprite sheet={host === 'desk' ? 'assis' : 'parle'} scale={3} play duration={host === 'desk' ? 0.9 : 0.72} />
      </button>
      {talk && !menu && <div className={`jalo-say${text.length > 28 ? ' long' : ''}`}>{text}</div>}
    </div>
  )
}

type Option = { key: string; title: string; desc: string; run: () => void }

/**
 * Dialogue avec le général : portrait parlant et ses répliques (« Suite », « Passer »),
 * puis un menu d'aide numéroté (touches 1 à 5) et ses réglages.
 */
export function JaloDialog() {
  const lines = useMascot((s) => s.lines)
  const index = useMascot((s) => s.index)
  const next = useMascot((s) => s.next)
  const skip = useMascot((s) => s.skip)
  const close = useMascot((s) => s.closeMenu)
  const answer = useMascot((s) => s.answer)
  const tokens = useGame((s) => s.tokens)
  const toggleMap = useGame((s) => s.toggleMap)
  const [settings, setSettings] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const line = lines[index] ?? ''
  const first = useRef<HTMLButtonElement>(null)
  const more = index < lines.length - 1

  const options: Option[] = [
    { key: 'indice', title: hintLabel(tokens), desc: 'le passage du chemin principal s’éclaire', run: giveHint },
    { key: 'ici', title: 'Que faire ici ?', desc: 'ce que cache cette salle', run: () => answer(describeRoom()) },
    { key: 'aile', title: 'L’aile en bref', desc: 'salles restantes, marchand, jeux', run: () => answer(wingIntel()) },
    {
      key: 'carte',
      title: 'Carte',
      desc: 'retrouver son chemin',
      run: () => {
        close()
        toggleMap()
      },
    },
    { key: 'reglages', title: 'Réglages', desc: 'parole, taille', run: () => setSettings(true) },
  ]
  const choose = (o: Option) => {
    setActive(o.key)
    o.run()
  }

  // raccourcis : 1 à 5 pour les options du menu
  useEffect(() => {
    if (more || settings) return
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= options.length && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        choose(options[n - 1])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => first.current?.focus(), [line, settings])

  return (
    <div className="jalo-dialog" role="dialog" aria-label={`Le ${NAME_LC} vous parle`}>
      <div className="jalo-portrait">
        <TalkingPortrait key={`${index}:${line}`} text={line} />
      </div>
      <div className="jalo-body">
        <span className="tag">
          {NAME.toUpperCase()}
          {more ? ` · ${index + 1}/${lines.length}` : ''}
        </span>
        <p className="jalo-line" aria-live="polite">
          « {line} »
        </p>
        {more ? (
          <div className="jalo-buttons">
            <button type="button" className="btn" ref={first} onClick={next}>
              Suite
            </button>
            <button type="button" className="btn ghost" onClick={skip}>
              Passer
            </button>
          </div>
        ) : settings ? (
          <>
            <MascotSettingsForm />
            <div className="jalo-buttons">
              <button type="button" className="btn" ref={first} onClick={() => setSettings(false)}>
                Retour au menu
              </button>
            </div>
          </>
        ) : (
          <div className="jalo-menu" role="menu" aria-label="Que puis-je faire pour toi ?">
            {options.map((o, i) => (
              <button
                key={o.key}
                type="button"
                role="menuitem"
                className={`jalo-opt${active === o.key ? ' on' : ''}`}
                ref={i === 0 ? first : undefined}
                onClick={() => choose(o)}
              >
                <span className="num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="opt-text">
                  <strong>{o.title}</strong>
                  <span>{o.desc}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        <button type="button" className="jalo-close" onClick={close} aria-label="Fermer le dialogue (Échap)">
          × Fermer
        </button>
      </div>
    </div>
  )
}
