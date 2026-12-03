import { GRID, GROUP_FOOTPRINT, TOTAL_ROOMS, VIEWS, VIEW_IDS } from '../data/museum'
import { STYLES } from '../data/wings'
import { useGame } from '../store'

const CELL = 9
const STEP = 11

// Minicarte de l'aile courante : cases sombres = plan de l'aile, rouges = salles visitées.
export function MiniMap() {
  const current = useGame((s) => s.current)
  const visited = useGame((s) => s.visited)
  const here = VIEWS[current]
  const group = here.group
  const w = GRID.cols * STEP
  const h = GRID.rows * STEP

  return (
    <div className="minimap" role="img" aria-label={`Aile ${STYLES[group].name} : ${visited.length} salle(s) visitée(s) sur ${TOTAL_ROOMS}`}>
      <span className="tag">AILE {STYLES[group].name.toUpperCase()}</span>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
        {GROUP_FOOTPRINT[group].map(({ x, y }) => (
          <rect key={`${x},${y}`} x={1 + x * STEP} y={1 + y * STEP} width={CELL} height={CELL} fill="#44324a" />
        ))}
        {VIEW_IDS.filter((id) => visited.includes(id) && VIEWS[id].group === group).map((id) => (
          <rect key={id} x={1 + VIEWS[id].cell.x * STEP} y={1 + VIEWS[id].cell.y * STEP} width={CELL} height={CELL} fill="#c0303a" />
        ))}
        <rect
          x={1 + here.cell.x * STEP}
          y={1 + here.cell.y * STEP}
          width={CELL}
          height={CELL}
          fill="none"
          stroke="#c8ff9a"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
