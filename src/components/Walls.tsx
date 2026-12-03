import type { Wall } from '../data/views'
import { WALL_HP } from '../data/items'
import { useGame } from '../store'
import { Icon } from './Icon'

// Fissures pseudo-aléatoires mais stables pour un mur donné.
function cracks(id: string, w: number, h: number, level: number) {
  let s = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
  const lines: string[] = []
  const branches = 3 + level * 2
  const cx = w * (0.35 + rnd() * 0.3)
  const cy = h * (0.35 + rnd() * 0.3)
  for (let b = 0; b < branches; b++) {
    const angle = (b / branches) * Math.PI * 2 + rnd()
    let x = cx
    let y = cy
    const pts = [`${x.toFixed(0)},${y.toFixed(0)}`]
    const len = (Math.min(w, h) / 2) * (0.5 + level * 0.18 + rnd() * 0.3)
    for (let k = 0; k < 5; k++) {
      const a = angle + (rnd() - 0.5) * 1.2
      x += (Math.cos(a) * len) / 5
      y += (Math.sin(a) * len) / 5
      pts.push(`${x.toFixed(0)},${y.toFixed(0)}`)
    }
    lines.push(pts.join(' '))
  }
  return { lines, cx, cy }
}

export function Walls({ walls }: { walls: Wall[] }) {
  const broken = useGame((s) => s.broken)
  const wallHp = useGame((s) => s.wallHp)
  const aiming = useGame((s) => s.aiming)
  const equipped = useGame((s) => s.equipped)
  const goTo = useGame((s) => s.goTo)
  const showToast = useGame((s) => s.showToast)

  return (
    <>
      {walls.map((wall) => {
        const { x, y, w, h } = wall.rect
        if (broken.includes(wall.id) && wall.to) {
          return (
            <div key={wall.id} className="hole" style={{ left: x, top: y, width: w, height: h }}>
              <span className="debris" aria-hidden="true" />
              <button type="button" className="hot hole-hot" aria-label="Passage dérobé" onClick={() => goTo(wall.to!)}>
                <span className="lbl">
                  <Icon name="forward" />
                  Passage dérobé
                </span>
              </button>
            </div>
          )
        }
        // les leurres ne se dégradent jamais ; les vrais murs se fissurent à chaque impact
        const damage = wall.real ? WALL_HP - (wallHp[wall.id] ?? WALL_HP) : 0
        const { lines, cx, cy } = cracks(wall.id, w, h, damage)
        return (
          <button
            key={wall.id}
            type="button"
            className="wall"
            data-wall={wall.id}
            aria-label={aiming ? 'Tirer sur le mur fissuré' : 'Mur fissuré'}
            style={{ left: x, top: y, width: w, height: h }}
            onClick={() => {
              if (aiming) return // le tir est géré par la scène
              showToast(equipped ? 'Dégainez votre arme (F ou clic droit) pour tirer sur ce mur.' : 'Un mur fissuré… Il faudrait une arme pour le tester.')
            }}
          >
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
              <ellipse cx={cx} cy={cy} rx={w * 0.32} ry={h * 0.28} fill="rgba(10,4,8,.45)" />
              {lines.map((pts, i) => (
                <polyline key={i} points={pts} fill="none" stroke="#12050c" strokeWidth={4 + damage * 1.5} strokeLinejoin="miter" />
              ))}
              {lines.map((pts, i) => (
                <polyline key={`h${i}`} points={pts} fill="none" stroke="rgba(255,220,180,.25)" strokeWidth={1} transform="translate(1 1)" />
              ))}
            </svg>
          </button>
        )
      })}
    </>
  )
}
