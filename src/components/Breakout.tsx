import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { EVENTS } from '../data/events'
import { ARCADE_CLEAR_MS, ARCADE_CLEAR_TOKENS, TOKENS_BRICK } from '../data/items'
import { PAL, SYMBOL_SPRITES } from '../data/sprites'
import { LAST_WING, WING_LIST } from '../data/wings'
import { sfx } from '../sound'
import { useGame } from '../store'

// « Casse-site » (défi Capgemini) : un casse-briques détourné. Le mur à casser est la frise
// du musée (une brique par année, 2006 → 2046), la raquette est le bouton « Faire demi-tour »
// du site et la balle est un jeton. La dernière aile (2037–2046) résiste : deux coups par brique.

const W = 960
const H = 600
const COLS = 11
const BW = 76
const BH = 30
const GAP = 6
const LEFT = (W - (COLS * BW + (COLS - 1) * GAP)) / 2
const TOP = 70
const PADDLE_Y = H - 46
const PADDLE_H = 22
const PADDLE_W = 150
const PADDLE_W_LARGE = 230
const PADDLE_SPEED = 720
const BALL_R = 9
const SPEED_START = 380
const SPEED_STEP = 6
const SPEED_MAX = 640
const LIVES = 3
const LARGE_MS = 10000

type Power = 'large' | 'multi'
interface Brick {
  x: number
  y: number
  year: number
  hp: number
  color: string
  power?: Power
}
interface Ball {
  x: number
  y: number
  vx: number
  vy: number
}
interface Drop {
  x: number
  y: number
  power: Power
}
interface Floater {
  x: number
  y: number
  text: string
  t: number
}
type Status = 'ready' | 'playing' | 'lost' | 'won'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Une rangée par aile, la plus ancienne en bas (on « remonte le temps » en cassant le mur).
function buildBricks(): Brick[] {
  const bricks: Brick[] = []
  const rows = [...WING_LIST].reverse()
  let k = 0
  rows.forEach((wing, row) => {
    const next = WING_LIST[WING_LIST.indexOf(wing) + 1]?.startYear ?? 2047
    const years = Array.from({ length: next - wing.startYear }, (_, i) => wing.startYear + i)
    const offset = ((COLS - years.length) * (BW + GAP)) / 2
    years.forEach((year, i) => {
      const power: Power | undefined = EVENTS[year] ? (k++ % 2 === 0 ? 'large' : 'multi') : undefined
      bricks.push({
        x: LEFT + offset + i * (BW + GAP),
        y: TOP + row * (BH + GAP),
        year,
        hp: wing.id === LAST_WING ? 2 : 1,
        color: wing.accent,
        power,
      })
    })
  })
  return bricks
}

function tokenSprite(): HTMLCanvasElement {
  const rows = SYMBOL_SPRITES.jeton
  const c = document.createElement('canvas')
  c.width = rows[0].length
  c.height = rows.length
  const g = c.getContext('2d')!
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (!PAL[ch]) return
      g.fillStyle = PAL[ch]
      g.fillRect(x, y, 1, 1)
    }),
  )
  return c
}

const BRICK_COUNT = buildBricks().length

const label = (year: number) => (EVENTS[year] ? `${year} · ${EVENTS[year].short}` : `${year}`)

export function BreakoutDialog() {
  const close = useGame((s) => s.closeOverlay)
  const run = useGame((s) => s.arcadeRun)
  const arcadeLaunch = useGame((s) => s.arcadeLaunch)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<Status>('ready')
  const [lives, setLives] = useState(LIVES)
  const [ticker, setTicker] = useState('Le mur du temps : 41 briques, une par année.')

  // tout l'état du jeu vit dans une ref : la boucle d'animation ne passe pas par React
  const game = useRef({
    bricks: [] as Brick[],
    balls: [] as Ball[],
    drops: [] as Drop[],
    floaters: [] as Floater[],
    paddleX: W / 2,
    largeUntil: 0,
    speed: SPEED_START,
    status: 'ready' as Status,
    lives: LIVES,
    keys: { left: false, right: false },
    now: 0,
  })

  const paddleW = () => (game.current.now < game.current.largeUntil ? PADDLE_W_LARGE : PADDLE_W)

  const setGameStatus = (s: Status) => {
    game.current.status = s
    setStatus(s)
  }

  const launch = useCallback(() => {
    const g = game.current
    if (g.status !== 'ready') return
    arcadeLaunch()
    const a = (Math.random() * 0.6 - 0.3) // léger angle aléatoire
    g.balls = [{ x: g.paddleX, y: PADDLE_Y - BALL_R - 1, vx: Math.sin(a) * g.speed, vy: -Math.cos(a) * g.speed }]
    game.current.status = 'playing'
    setStatus('playing')
  }, [arcadeLaunch])

  useEffect(() => {
    const { arcadeBrick, arcadeEnd } = useGame.getState()
    const g = game.current
    g.bricks = buildBricks()
    const ctx = canvas.current!.getContext('2d')!
    const coin = tokenSprite()
    const calm = reducedMotion()
    let raf = 0
    let last = performance.now()

    const hitBrick = (b: Brick) => {
      b.hp--
      sfx('brick')
      if (b.hp > 0) return
      g.bricks = g.bricks.filter((x) => x !== b)
      g.speed = Math.min(SPEED_MAX, g.speed + SPEED_STEP)
      arcadeBrick()
      setTicker(label(b.year))
      if (!calm) g.floaters.push({ x: b.x + BW / 2, y: b.y, text: String(b.year), t: 0 })
      if (b.power) g.drops.push({ x: b.x + BW / 2, y: b.y + BH / 2, power: b.power })
      if (g.bricks.length === 0) {
        g.drops = []
        setGameStatus('won')
        arcadeEnd(true)
      }
    }

    const step = (dt: number) => {
      const pw = paddleW()
      const dir = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0)
      g.paddleX = Math.max(pw / 2, Math.min(W - pw / 2, g.paddleX + dir * PADDLE_SPEED * dt))
      g.floaters.forEach((f) => (f.t += dt))
      g.floaters = g.floaters.filter((f) => f.t < 0.9)
      if (g.status !== 'playing') return

      // bonus qui tombent des briques « événement »
      for (const d of g.drops) d.y += 170 * dt
      g.drops = g.drops.filter((d) => {
        if (d.y > H) return false
        if (d.y >= PADDLE_Y - 8 && d.y <= PADDLE_Y + PADDLE_H && Math.abs(d.x - g.paddleX) <= pw / 2 + 10) {
          sfx('bonus')
          if (d.power === 'large') {
            g.largeUntil = g.now + LARGE_MS
            setTicker('Bonus : raquette élargie')
          } else {
            const src = g.balls[0]
            if (src) for (const s of [-1, 1]) g.balls.push({ x: src.x, y: src.y, vx: src.vx + s * 120, vy: src.vy })
            setTicker('Bonus : trois jetons en jeu')
          }
          return false
        }
        return true
      })

      // sous-pas pour éviter de traverser les briques à grande vitesse
      const n = Math.ceil((g.speed * dt) / 5)
      const h = dt / n
      for (let i = 0; i < n && g.status === 'playing'; i++) {
        for (const ball of g.balls) {
          ball.x += ball.vx * h
          ball.y += ball.vy * h
          if (ball.x < BALL_R) {
            ball.x = BALL_R
            ball.vx = Math.abs(ball.vx)
            sfx('bounce')
          } else if (ball.x > W - BALL_R) {
            ball.x = W - BALL_R
            ball.vx = -Math.abs(ball.vx)
            sfx('bounce')
          }
          if (ball.y < BALL_R) {
            ball.y = BALL_R
            ball.vy = Math.abs(ball.vy)
            sfx('bounce')
          }
          // raquette : l'angle de rebond dépend du point d'impact
          if (ball.vy > 0 && ball.y + BALL_R >= PADDLE_Y && ball.y - BALL_R <= PADDLE_Y + PADDLE_H && Math.abs(ball.x - g.paddleX) <= pw / 2 + BALL_R) {
            const off = Math.max(-1, Math.min(1, (ball.x - g.paddleX) / (pw / 2)))
            const a = off * (Math.PI / 3)
            ball.vx = Math.sin(a) * g.speed
            ball.vy = -Math.cos(a) * g.speed
            ball.y = PADDLE_Y - BALL_R
            sfx('paddle')
          }
          for (const b of g.bricks) {
            const cx = Math.max(b.x, Math.min(ball.x, b.x + BW))
            const cy = Math.max(b.y, Math.min(ball.y, b.y + BH))
            const dx = ball.x - cx
            const dy = ball.y - cy
            if (dx * dx + dy * dy > BALL_R * BALL_R) continue
            // côté touché : on rebondit sur l'axe de moindre pénétration
            const overlapX = Math.min(ball.x + BALL_R - b.x, b.x + BW - (ball.x - BALL_R))
            const overlapY = Math.min(ball.y + BALL_R - b.y, b.y + BH - (ball.y - BALL_R))
            if (overlapX < overlapY) ball.vx = ball.x < b.x + BW / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx)
            else ball.vy = ball.y < b.y + BH / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy)
            // la vitesse suit la progression
            const norm = Math.hypot(ball.vx, ball.vy) || 1
            ball.vx = (ball.vx / norm) * g.speed
            ball.vy = (ball.vy / norm) * g.speed
            hitBrick(b)
            break
          }
        }
        g.balls = g.balls.filter((b) => b.y - BALL_R < H)
        if (g.balls.length === 0 && g.status === 'playing') {
          g.lives--
          setLives(g.lives)
          sfx('lifeLost')
          g.drops = []
          if (g.lives <= 0) {
            setGameStatus('lost')
            arcadeEnd(false)
          } else {
            setGameStatus('ready')
            setTicker(`Jeton perdu ! Encore ${g.lives} essai${g.lives > 1 ? 's' : ''}.`)
          }
        }
      }
    }

    const draw = () => {
      ctx.fillStyle = '#12050c'
      ctx.fillRect(0, 0, W, H)
      // fond : lignes d'arcade
      ctx.fillStyle = 'rgba(122, 20, 38, 0.25)'
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const b of g.bricks) {
        ctx.fillStyle = '#000'
        ctx.fillRect(b.x + 3, b.y + 3, BW, BH)
        ctx.fillStyle = b.color
        ctx.fillRect(b.x, b.y, BW, BH)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
        ctx.fillRect(b.x, b.y, BW, 4)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
        ctx.fillRect(b.x, b.y + BH - 4, BW, 4)
        if (b.hp === 1 && b.color === WING_LIST[3].accent) {
          // brique du futur fissurée
          ctx.fillStyle = '#12050c'
          ctx.fillRect(b.x + 20, b.y + 8, 4, 4)
          ctx.fillRect(b.x + 24, b.y + 12, 4, 4)
          ctx.fillRect(b.x + 28, b.y + 16, 4, 4)
          ctx.fillRect(b.x + 50, b.y + 10, 4, 4)
          ctx.fillRect(b.x + 46, b.y + 14, 4, 4)
        }
        ctx.fillStyle = '#12050c'
        ctx.font = '13px Silkscreen, monospace'
        ctx.fillText(String(b.year), b.x + BW / 2, b.y + BH / 2 + 1)
        if (b.power) {
          ctx.fillStyle = '#c8ff9a'
          ctx.fillRect(b.x + BW - 10, b.y + 6, 4, 4)
        }
      }
      for (const d of g.drops) {
        ctx.fillStyle = d.power === 'large' ? '#6fd04a' : '#ecc858'
        ctx.fillRect(d.x - 16, d.y - 8, 32, 16)
        ctx.fillStyle = '#12050c'
        ctx.font = '11px Silkscreen, monospace'
        ctx.fillText(d.power === 'large' ? '<->' : '×3', d.x, d.y + 1)
      }
      // raquette : le bouton « Faire demi-tour » du musée
      const pw = paddleW()
      const px = g.paddleX - pw / 2
      ctx.fillStyle = '#000'
      ctx.fillRect(px + 4, PADDLE_Y + 4, pw, PADDLE_H)
      ctx.fillStyle = '#2a0f18'
      ctx.fillRect(px, PADDLE_Y, pw, PADDLE_H)
      ctx.strokeStyle = pw > PADDLE_W ? '#6fd04a' : '#e6c66a'
      ctx.lineWidth = 3
      ctx.strokeRect(px + 1.5, PADDLE_Y + 1.5, pw - 3, PADDLE_H - 3)
      ctx.fillStyle = '#f4ead6'
      ctx.font = '11px Silkscreen, monospace'
      ctx.fillText('FAIRE DEMI-TOUR', g.paddleX, PADDLE_Y + PADDLE_H / 2 + 1)
      // balles : des jetons
      ctx.imageSmoothingEnabled = false
      const balls = g.status === 'ready' ? [{ x: g.paddleX, y: PADDLE_Y - BALL_R - 1 }] : g.status === 'playing' ? g.balls : []
      for (const b of balls) ctx.drawImage(coin, b.x - BALL_R, b.y - BALL_R, BALL_R * 2, BALL_R * 2)
      for (const f of g.floaters) {
        ctx.globalAlpha = 1 - f.t / 0.9
        ctx.fillStyle = '#c8ff9a'
        ctx.font = '16px Silkscreen, monospace'
        ctx.fillText(f.text, f.x, f.y - f.t * 50)
        ctx.globalAlpha = 1
      }
    }

    const loop = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000)
      last = t
      g.now += dt * 1000
      step(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onKey = (e: KeyboardEvent, down: boolean) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'q' || k === 'a') g.keys.left = down
      else if (k === 'arrowright' || k === 'd') g.keys.right = down
      else if ((k === ' ' || k === 'enter') && down) {
        if ((e.target as HTMLElement).tagName === 'BUTTON') return // laisser les boutons fonctionner
        launch()
      } else return
      e.preventDefault()
    }
    const kd = (e: KeyboardEvent) => onKey(e, true)
    const ku = (e: KeyboardEvent) => onKey(e, false)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    canvas.current!.focus()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [launch])

  const onPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const pw = paddleW()
    game.current.paddleX = Math.max(pw / 2, Math.min(W - pw / 2, ((e.clientX - r.left) / r.width) * W))
  }

  const bricks = run?.bricks ?? 0
  const over = status === 'won' || status === 'lost'
  const gain = bricks * TOKENS_BRICK + (status === 'won' ? ARCADE_CLEAR_TOKENS : 0)

  return (
    <div className="veil">
      <div className="breakout" role="dialog" aria-modal="true" aria-label="Casse-site : casse-briques du mur du temps">
        <div className="bk-head">
          <span className="tag">CASSE-SITE · LE MUR DU TEMPS · LE CHRONOMÈTRE EST ARRÊTÉ</span>
          <span className="bk-stats">
            <span aria-label={`${lives} essais restants`}>ESSAIS {'■'.repeat(lives)}{'□'.repeat(LIVES - lives)}</span>
            <span>
              BRIQUES {bricks}/{BRICK_COUNT}
            </span>
            <span>+{bricks * TOKENS_BRICK} JETONS</span>
          </span>
        </div>
        <div className="bk-screen">
          <canvas
            ref={canvas}
            width={W}
            height={H}
            tabIndex={0}
            aria-label="Aire de jeu. Flèches ou souris pour déplacer la raquette, Espace pour lancer le jeton."
            onPointerMove={onPointer}
            onClick={launch}
          />
          {status === 'ready' && <div className="bk-prompt">CLIC OU ESPACE POUR LANCER LE JETON</div>}
          {over && (
            <div className="bk-over">
              <span className="cartel-title">{status === 'won' ? 'Mur du temps abattu !' : 'GAME OVER'}</span>
              <span>
                {bricks} brique{bricks > 1 ? 's' : ''} cassée{bricks > 1 ? 's' : ''} : +{gain} jetons
                {status === 'won' ? ` et −${ARCADE_CLEAR_MS / 1000} s au chronomètre` : ''}
              </span>
              <button type="button" className="btn" autoFocus onClick={close}>
                Retour au musée
              </button>
            </div>
          )}
        </div>
        <p className="bk-ticker" role="status" aria-live="polite">
          {ticker}
        </p>
        <div className="row bk-foot">
          <span className="cartel-meta">
            ← → ou souris : raquette · Espace : lancer · briques marquées d’un point vert : bonus · le futur résiste (2 coups)
          </span>
          {!over && (
            <button type="button" className="btn ghost" onClick={close}>
              {status === 'ready' && !run?.launched ? 'Partir sans jouer' : 'Abandonner'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
