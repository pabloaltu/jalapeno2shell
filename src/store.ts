import { create } from 'zustand'
import { ENTRY_VIEW, VIEWS } from './data/museum'
import type { Article, StyleId, ViewId } from './data/views'
import { addEntry } from './leaderboard'

export type Overlay =
  | { type: 'map' }
  | { type: 'pause' }
  | { type: 'leaderboard'; highlight?: number }
  | { type: 'cartel'; article: Article }
  | null

export type Phase = 'start' | 'playing' | 'finished'

export interface Result {
  ms: number
  rank: number
  rooms: number
  clicks: number
  at: number
}

const SCANLINES_KEY = 'jalapeno2shell:scanlines'
const NAME_KEY = 'jalapeno2shell:name'
const OIL_START = 100
const OIL_COST = 1 // huile consommée à chaque nouvelle salle découverte
export const NAME_MAX = 16

const read = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* stockage indisponible : réglage gardé en mémoire seulement */
  }
}

const fresh = () => ({
  phase: 'start' as Phase,
  current: ENTRY_VIEW,
  history: [] as ViewId[],
  visited: [ENTRY_VIEW] as ViewId[],
  oil: OIL_START,
  elapsedMs: 0,
  clicks: 0,
  nav: 0,
  moveDir: 'fwd' as 'fwd' | 'back',
  overlay: null as Overlay,
  seenStyles: [] as StyleId[],
  banner: null as StyleId | null,
  result: null as Result | null,
})

interface GameState extends ReturnType<typeof fresh> {
  playerName: string
  scanlines: boolean

  enter: (name: string) => boolean
  tick: (dt: number) => void
  goTo: (id: ViewId) => void
  goBack: () => void
  openCartel: (article: Article) => void
  toggleMap: () => void
  togglePause: () => void
  openLeaderboard: (highlight?: number) => void
  closeOverlay: () => void
  finish: () => void
  reset: () => void
  dismissBanner: () => void
  setScanlines: (on: boolean) => void
}

export const useGame = create<GameState>()((set, get) => ({
  ...fresh(),
  playerName: read(NAME_KEY) ?? '',
  scanlines: read(SCANLINES_KEY) === '1',

  enter: (rawName) => {
    const name = rawName.trim().slice(0, NAME_MAX)
    if (!name) return false
    write(NAME_KEY, name)
    set({ ...fresh(), playerName: name, phase: 'playing' })
    return true
  },

  tick: (dt) => set((s) => ({ elapsedMs: s.elapsedMs + dt })),

  goTo: (id) => {
    const { current, history, visited, oil, seenStyles } = get()
    if (id === current || !VIEWS[id]) return
    const isNew = !visited.includes(id)
    const style = VIEWS[id].style
    const announce = style !== 'passage' && !seenStyles.includes(style)
    set((s) => ({
      current: id,
      history: [...history, current],
      visited: isNew ? [...visited, id] : visited,
      oil: isNew ? Math.max(0, oil - OIL_COST) : oil,
      overlay: null,
      clicks: s.clicks + 1,
      nav: s.nav + 1,
      moveDir: 'fwd',
      seenStyles: announce ? [...seenStyles, style] : seenStyles,
      banner: announce ? style : s.banner,
    }))
  },

  goBack: () => {
    const { history } = get()
    if (history.length === 0) return
    set((s) => ({
      current: history[history.length - 1],
      history: history.slice(0, -1),
      overlay: null,
      clicks: s.clicks + 1,
      nav: s.nav + 1,
      moveDir: 'back',
    }))
  },

  openCartel: (article) => set((s) => ({ overlay: { type: 'cartel', article }, clicks: s.clicks + 1 })),
  toggleMap: () => set((s) => ({ overlay: s.overlay?.type === 'map' ? null : { type: 'map' } })),
  togglePause: () => set((s) => ({ overlay: s.overlay?.type === 'pause' ? null : { type: 'pause' } })),
  openLeaderboard: (highlight) => set({ overlay: { type: 'leaderboard', highlight } }),
  closeOverlay: () => set({ overlay: null }),

  finish: () => {
    const s = get()
    if (s.phase !== 'playing') return
    const at = Date.now()
    const rooms = s.visited.length
    const rank = addEntry({ name: s.playerName, ms: s.elapsedMs, rooms, clicks: s.clicks + 1, at })
    set({
      phase: 'finished',
      overlay: null,
      result: { ms: s.elapsedMs, rank, rooms, clicks: s.clicks + 1, at },
    })
  },

  reset: () => set({ ...fresh() }),
  dismissBanner: () => set({ banner: null }),

  setScanlines: (on) => {
    write(SCANLINES_KEY, on ? '1' : '0')
    set({ scanlines: on })
  },
}))
