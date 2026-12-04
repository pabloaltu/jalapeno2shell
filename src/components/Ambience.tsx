import { useEffect, useRef, useState } from 'react'
import { DOGE_WORDS } from '../data/eggs'
import { onGameEvent } from '../events'
import { STAGE } from '../data/views'
import { STYLES } from '../data/wings'
import { useGame } from '../store'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Lueur de lanterne qui vacille + poussière en suspension. Purement décoratif.
export function Ambience() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx || reducedMotion()) return
    const dust = Array.from({ length: 40 }, () => ({
      x: Math.random() * STAGE.width,
      y: Math.random() * STAGE.height,
      s: Math.random() < 0.8 ? 2 : 4,
      vx: (Math.random() - 0.5) * 8,
      vy: -2 - Math.random() * 6,
      a: 0.15 + Math.random() * 0.35,
    }))
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, STAGE.width, STAGE.height)
      for (const p of dust) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.y < -4) p.y = STAGE.height + 4
        if (p.x < -4) p.x = STAGE.width + 4
        if (p.x > STAGE.width + 4) p.x = -4
        ctx.fillStyle = `rgba(255,240,210,${p.a})`
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s) // pixels nets
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <>
      <canvas ref={canvas} className="dust" width={STAGE.width} height={STAGE.height} aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
    </>
  )
}

// Bandeau annonçant l'entrée dans une nouvelle aile.
export function WingBanner() {
  const banner = useGame((s) => s.banner)
  const dismiss = useGame((s) => s.dismissBanner)

  useEffect(() => {
    if (!banner) return
    const t = window.setTimeout(dismiss, 3200)
    return () => window.clearTimeout(t)
  }, [banner, dismiss])

  if (!banner) return null
  const st = STYLES[banner]
  return (
    <div className="wing-banner" role="status" key={banner} style={{ borderColor: st.accent }}>
      <span className="tag" style={{ color: st.accent }}>
        NOUVELLE AILE · {st.range}
      </span>
      <span className="wing-name">{st.name}</span>
      <span className="wing-tone">{st.tone}</span>
    </div>
  )
}

// Easter egg « doge » : le musée se met à parler comme un shiba inu pendant quelques secondes.
export function DogeWow() {
  const [words, setWords] = useState<{ text: string; x: number; y: number; color: string; r: number }[]>([])
  useEffect(() => {
    let t = 0
    const off = onGameEvent((e) => {
      if (e.type !== 'egg' || e.id !== 'doge') return
      const colors = ['#ff5fd2', '#6fd04a', '#ecc858', '#3ec7c7', '#ff8a3c', '#b36bff']
      setWords(DOGE_WORDS.map((text, i) => ({ text, x: 120 + Math.random() * 980, y: 110 + Math.random() * 440, color: colors[i % colors.length], r: Math.random() * 16 - 8 })))
      window.clearTimeout(t)
      t = window.setTimeout(() => setWords([]), 5000)
    })
    return () => {
      off()
      window.clearTimeout(t)
    }
  }, [])
  if (words.length === 0) return null
  return (
    <div className="doge" aria-hidden="true">
      {words.map((w, i) => (
        <span key={i} style={{ left: w.x, top: w.y, color: w.color, transform: `rotate(${w.r}deg)`, animationDelay: `${i * 0.15}s` }}>
          {w.text}
        </span>
      ))}
    </div>
  )
}
