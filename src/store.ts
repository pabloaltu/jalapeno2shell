import { create } from 'zustand'
import {
  DECOY_PENALTY_MS,
  ENERGY_CELL,
  ENERGY_START_WITH_LASER,
  ITEMS,
  OIL_FLASK,
  WALL_HP,
  type IntroId,
} from './data/items'
import { generateMuseum, randomSeed, type Museum } from './data/museum'
import type { Article, ItemId, Pickup, StyleId, ViewId } from './data/views'
import { addEntry } from './leaderboard'

export type Overlay =
  | { type: 'map' }
  | { type: 'pause' }
  | { type: 'inventory' }
  | { type: 'intro'; id: IntroId }
  | { type: 'leaderboard'; highlight?: number }
  | { type: 'cartel'; article: Article }
  | null

export type Phase = 'start' | 'playing' | 'finished'
export type ShotOutcome = 'empty' | 'miss' | 'hit' | 'break' | 'decoy'

export interface Result {
  ms: number
  rank: number
  rooms: number
  clicks: number
  at: number
}

const SCANLINES_KEY = 'jalapeno2shell:scanlines'
const NAME_KEY = 'jalapeno2shell:name'
const INTROS_KEY = 'jalapeno2shell:intros'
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
const readIntros = (): IntroId[] => {
  try {
    const v: unknown = JSON.parse(read(INTROS_KEY) ?? '[]')
    return Array.isArray(v) ? (v as IntroId[]) : []
  } catch {
    return []
  }
}

export const edgeKey = (a: ViewId, b: ViewId) => (a < b ? `${a}|${b}` : `${b}|${a}`)

const fresh = (museum: Museum = generateMuseum(randomSeed())) => ({
  phase: 'start' as Phase,
  museum,
  current: museum.entry,
  history: [] as ViewId[],
  visited: [museum.entry] as ViewId[],
  edges: [] as string[], // passages empruntés (pour la carte)
  oil: OIL_START,
  elapsedMs: 0,
  clicks: 0,
  nav: 0,
  moveDir: 'fwd' as 'fwd' | 'back',
  overlay: null as Overlay,
  seenStyles: [] as StyleId[],
  banner: null as StyleId | null,
  result: null as Result | null,
  // --- inventaire et tir ---
  inventory: {} as Partial<Record<ItemId, number>>,
  energy: 0,
  equipped: null as ItemId | null,
  aiming: false,
  taken: [] as string[], // objets ramassés
  wallHp: {} as Record<string, number>,
  broken: [] as string[], // murs abattus
  toast: null as { text: string; id: number } | null,
})

interface GameState extends ReturnType<typeof fresh> {
  playerName: string
  scanlines: boolean
  seenIntros: IntroId[]

  enter: (name: string) => boolean
  tick: (dt: number) => void
  goTo: (id: ViewId) => void
  goBack: () => void
  openCartel: (article: Article) => void
  toggleMap: () => void
  togglePause: () => void
  toggleInventory: () => void
  openLeaderboard: (highlight?: number) => void
  closeOverlay: () => void
  finish: () => void
  reset: () => void
  dismissBanner: () => void
  setScanlines: (on: boolean) => void

  pickUp: (p: Pickup) => void
  equip: (id: ItemId | null) => void
  consumeItem: (id: ItemId) => void
  toggleAim: () => void
  shoot: (wallId?: string) => ShotOutcome
  showToast: (text: string) => void
  dismissToast: () => void
}

export const useGame = create<GameState>()((set, get) => {
  // Ouvre la courte présentation d'un défi la première fois qu'on le rencontre.
  const introOnce = (id: IntroId): Overlay | null => {
    const seen = get().seenIntros
    if (seen.includes(id)) return null
    const next = [...seen, id]
    write(INTROS_KEY, JSON.stringify(next))
    set({ seenIntros: next })
    return { type: 'intro', id }
  }
  const toast = (text: string) => set({ toast: { text, id: Date.now() + Math.random() } })

  return {
    ...fresh(),
    playerName: read(NAME_KEY) ?? '',
    scanlines: read(SCANLINES_KEY) === '1',
    seenIntros: readIntros(),

    enter: (rawName) => {
      const name = rawName.trim().slice(0, NAME_MAX)
      if (!name) return false
      write(NAME_KEY, name)
      // nouveau labyrinthe à chaque visite
      set({ ...fresh(generateMuseum(randomSeed())), playerName: name, phase: 'playing' })
      return true
    },

    tick: (dt) => set((s) => ({ elapsedMs: s.elapsedMs + dt })),

    goTo: (id) => {
      const { current, history, visited, oil, seenStyles, museum, edges } = get()
      if (id === current || !museum.views[id]) return
      const isNew = !visited.includes(id)
      const style = museum.views[id].style
      const edge = edgeKey(current, id)
      const announce = style !== 'passage' && !seenStyles.includes(style)
      set((s) => ({
        current: id,
        history: [...history, current],
        visited: isNew ? [...visited, id] : visited,
        edges: edges.includes(edge) ? edges : [...edges, edge],
        oil: isNew ? Math.max(0, oil - OIL_COST) : oil,
        overlay: null,
        clicks: s.clicks + 1,
        nav: s.nav + 1,
        moveDir: 'fwd',
        seenStyles: announce ? [...seenStyles, style] : seenStyles,
        banner: announce ? style : s.banner,
      }))
      if (museum.views[id].walls.length > 0) {
        const intro = introOnce('murs')
        if (intro) set({ overlay: intro })
      }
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
    toggleInventory: () => set((s) => ({ overlay: s.overlay?.type === 'inventory' ? null : { type: 'inventory' } })),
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
        aiming: false,
        result: { ms: s.elapsedMs, rank, rooms, clicks: s.clicks + 1, at },
      })
    },

    reset: () => set({ ...fresh() }),
    dismissBanner: () => set({ banner: null }),

    setScanlines: (on) => {
      write(SCANLINES_KEY, on ? '1' : '0')
      set({ scanlines: on })
    },

    // ---------- Inventaire ----------
    pickUp: (p) => {
      const s = get()
      if (s.taken.includes(p.id)) return
      const info = ITEMS[p.item]
      const inventory = { ...s.inventory, [p.item]: (s.inventory[p.item] ?? 0) + 1 }
      const patch: Partial<GameState> = { taken: [...s.taken, p.id], inventory, clicks: s.clicks + 1 }
      if (info.kind === 'weapon') {
        if (p.item === 'laser') patch.energy = s.energy + ENERGY_START_WITH_LASER
        if (!s.equipped || p.item === 'plasma') patch.equipped = p.item
      }
      set(patch)
      toast(`${info.name} ajouté à l'inventaire`)
      if (info.kind === 'weapon') {
        const intro = introOnce('murs')
        if (intro) set({ overlay: intro })
      }
    },

    equip: (id) => set((s) => ({ equipped: id, aiming: id ? s.aiming : false })),

    consumeItem: (id) => {
      const s = get()
      const n = s.inventory[id] ?? 0
      if (n <= 0 || ITEMS[id].kind !== 'consumable') return
      const inventory = { ...s.inventory, [id]: n - 1 }
      if (id === 'energie') {
        set({ inventory, energy: s.energy + ENERGY_CELL })
        toast(`+${ENERGY_CELL} énergie`)
      } else if (id === 'huile') {
        set({ inventory, oil: Math.min(100, s.oil + OIL_FLASK) })
        toast('La lanterne brille de nouveau')
      }
    },

    toggleAim: () => {
      const s = get()
      if (!s.equipped) {
        toast('Aucune arme équipée')
        return
      }
      set({ aiming: !s.aiming })
    },

    shoot: (wallId) => {
      const s = get()
      const weapon = s.equipped ? ITEMS[s.equipped] : null
      if (!weapon) return 'empty'
      const cost = weapon.cost ?? 1
      if (s.energy < cost) {
        toast("Plus assez d'énergie : trouvez une cellule")
        return 'empty'
      }
      const energy = s.energy - cost
      const wall = wallId ? s.museum.views[s.current].walls.find((w) => w.id === wallId) : undefined
      if (!wall || s.broken.includes(wall.id)) {
        set({ energy, clicks: s.clicks + 1 })
        return 'miss'
      }
      if (!wall.real) {
        set({ energy, clicks: s.clicks + 1, elapsedMs: s.elapsedMs + DECOY_PENALTY_MS })
        toast(`Leurre ! Ce mur résiste. +${DECOY_PENALTY_MS / 1000} s`)
        return 'decoy'
      }
      const hp = (s.wallHp[wall.id] ?? WALL_HP) - (weapon.damage ?? 1)
      if (hp <= 0) {
        set({ energy, clicks: s.clicks + 1, broken: [...s.broken, wall.id], wallHp: { ...s.wallHp, [wall.id]: 0 } })
        toast("Le mur s'effondre : un passage dérobé !")
        return 'break'
      }
      set({ energy, clicks: s.clicks + 1, wallHp: { ...s.wallHp, [wall.id]: hp } })
      return 'hit'
    },

    showToast: toast,
    dismissToast: () => set({ toast: null }),
  }
})
