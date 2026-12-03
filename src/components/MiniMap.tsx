import { VIEWS, VIEW_IDS, WING_FOOTPRINT, WING_GRID, WING_NAME } from '../data/views'
import { useGame } from '../store'

const CELL = 9
const STEP = 11

export function MiniMap() {
  const current = useGame((s) => s.current)
  const visited = useGame((s) => s.visited)
  const w = WING_GRID.cols * STEP
  const h = WING_GRID.rows * STEP
  const here = VIEWS[current].cell

  return (
    <div className="minimap" role="img" aria-label={`${WING_NAME} : ${visited.length} salle(s) visitée(s) sur ${VIEW_IDS.length}`}>
      <span className="tag">{WING_NAME.toUpperCase()}</span>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
        {WING_FOOTPRINT.map(([x, y]) => (
          <rect key={`${x},${y}`} x={1 + x * STEP} y={1 + y * STEP} width={CELL} height={CELL} fill="#44324a" />
        ))}
        {VIEW_IDS.filter((id) => visited.includes(id)).map((id) => (
          <rect key={id} x={1 + VIEWS[id].cell.x * STEP} y={1 + VIEWS[id].cell.y * STEP} width={CELL} height={CELL} fill="#c0303a" />
        ))}
        <rect
          x={1 + here.x * STEP}
          y={1 + here.y * STEP}
          width={CELL}
          height={CELL}
          fill="none"
          stroke="#fff0a8"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
