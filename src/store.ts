import { create } from 'zustand'
import { START_VIEW, type CartelId, type ViewId } from './data/views'

export type Overlay = { type: 'map' } | { type: 'pause' } | { type: 'cartel'; id: CartelId } | null

const SCANLINES_KEY = 'jalapeno2shell:scanlines'
const OIL_START = 72
const OIL_COST = 8 // coût en huile à chaque nouvelle salle découverte

const readScanlines = () => {
  try {
    return localStorage.getItem(SCANLINES_KEY) === '1'
  } catch {
    return false
  }
}

interface GameState {
  current: ViewId
  history: ViewId[] // pièces précédentes (pour « retour »)
  visited: ViewId[]
  oil: number // huile de la lanterne, en %
  overlay: Overlay
  scanlines: boolean

  goTo: (id: ViewId) => void
  goBack: () => void
  openCartel: (id: CartelId) => void
  toggleMap: () => void
  togglePause: () => void
  closeOverlay: () => void
  setScanlines: (on: boolean) => void
}

export const useGame = create<GameState>()((set, get) => ({
  current: START_VIEW,
  history: [],
  visited: [START_VIEW],
  oil: OIL_START,
  overlay: null,
  scanlines: readScanlines(),

  goTo: (id) => {
    const { current, history, visited, oil } = get()
    if (id === current) return
    const isNew = !visited.includes(id)
    set({
      current: id,
      history: [...history, current],
      visited: isNew ? [...visited, id] : visited,
      oil: isNew ? Math.max(0, oil - OIL_COST) : oil,
      overlay: null,
    })
  },

  goBack: () => {
    const { history } = get()
    if (history.length === 0) return
    set({ current: history[history.length - 1], history: history.slice(0, -1), overlay: null })
  },

  openCartel: (id) => set({ overlay: { type: 'cartel', id } }),
  toggleMap: () => set((s) => ({ overlay: s.overlay?.type === 'map' ? null : { type: 'map' } })),
  togglePause: () => set((s) => ({ overlay: s.overlay?.type === 'pause' ? null : { type: 'pause' } })),
  closeOverlay: () => set({ overlay: null }),

  setScanlines: (on) => {
    try {
      localStorage.setItem(SCANLINES_KEY, on ? '1' : '0')
    } catch {
      /* stockage indisponible : on garde le réglage en mémoire */
    }
    set({ scanlines: on })
  },
}))
