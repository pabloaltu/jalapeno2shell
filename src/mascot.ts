// Mascotte « Général Jalo » (défi CESI « Mascotte d'antan ») : état et réglages.
// Le joueur garde la main : trois niveaux de parole (muet, normal, bavard) et la réduction dans un coin.
import { create } from 'zustand'

export type Mood = 'idle' | 'talk' | 'cheer' | 'worry' | 'sleep'
export type Priority = 'low' | 'high' // « high » : aide ou danger, ignore le délai mais pas le silence

export interface MascotAction {
  label: string
  run: () => void
}

export interface Bubble {
  id: number
  text: string
  mood: Mood
  actions?: MascotAction[]
  sticky?: boolean // reste affichée jusqu'à une réponse
}

export type Parole = 'muet' | 'normal' | 'bavard'

export interface MascotSettings {
  parole: Parole // muet : il ne parle que si on l'appelle
  reduced: boolean
}

const KEY = 'jalapeno2shell:mascot'
const HELLO = ['À ton service, soldat. Que puis-je faire pour toi ?', 'Général Jalo, au rapport ! Un indice, un conseil ?']
const DEFAULTS: MascotSettings = { parole: 'normal', reduced: false }
/** Délai minimal entre deux remarques spontanées (en s). */
const GAP_S: Record<Parole, number> = { muet: Infinity, normal: 30, bavard: 8 }
export const PAROLES: { id: Parole; label: string; desc: string }[] = [
  { id: 'muet', label: 'Muet', desc: 'il ne parle que si on l’appelle (H)' },
  { id: 'normal', label: 'Normal', desc: 'les remarques utiles' },
  { id: 'bavard', label: 'Bavard', desc: 'il commente tout' },
]

function load(): MascotSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as (Partial<MascotSettings> & { talk?: boolean; frequency?: number }) | null
    if (!v || typeof v !== 'object') return DEFAULTS
    // anciens réglages (case « se taire » et curseur à 5 crans) convertis en 3 niveaux
    const legacy: Parole | null = v.talk === false ? 'muet' : typeof v.frequency === 'number' ? (v.frequency >= 4 ? 'bavard' : 'normal') : null
    const parole = v.parole === 'muet' || v.parole === 'normal' || v.parole === 'bavard' ? v.parole : (legacy ?? DEFAULTS.parole)
    return { parole, reduced: typeof v.reduced === 'boolean' ? v.reduced : DEFAULTS.reduced }
  } catch {
    return DEFAULTS
  }
}

interface MascotState extends MascotSettings {
  bubble: Bubble | null
  menu: boolean // dialogue avec le général ouvert
  lines: string[] // répliques du dialogue (« Suite » pour avancer)
  index: number
  onStage: boolean // le général est dans le décor de la salle (accueil, bureau)
  hold: boolean // la bulle est survolée : elle ne s'efface pas
  pending: boolean // message manqué pendant que la mascotte est réduite
  mood: Mood
  lastSpoke: number
  say: (text: string, opts?: { mood?: Mood; priority?: Priority; actions?: MascotAction[]; sticky?: boolean; force?: boolean }) => boolean
  dismiss: () => void
  setMood: (m: Mood) => void
  openMenu: (lines?: string[]) => void
  closeMenu: () => void
  next: () => void
  skip: () => void
  answer: (text: string) => void
  setOnStage: (on: boolean) => void
  setHold: (on: boolean) => void
  update: (patch: Partial<MascotSettings>) => void
}

export const useMascot = create<MascotState>()((set, get) => {
  const save = () => {
    const { parole, reduced } = get()
    try {
      localStorage.setItem(KEY, JSON.stringify({ parole, reduced }))
    } catch {
      /* réglages gardés en mémoire seulement */
    }
  }
  return {
    ...load(),
    bubble: null,
    menu: false,
    lines: [],
    index: 0,
    onStage: false,
    hold: false,
    pending: false,
    mood: 'idle',
    lastSpoke: 0,

    say: (text, opts = {}) => {
      const s = get()
      const now = Date.now()
      // force : réponse à une demande du joueur, toujours affichée
      if (!opts.force) {
        if (s.parole === 'muet' || s.menu) return false
        if (opts.priority !== 'high' && now - s.lastSpoke < GAP_S[s.parole] * 1000) return false
        if (s.bubble?.sticky) return false
      }
      if (s.reduced && !s.onStage && !opts.force) {
        set({ pending: true })
        return false
      }
      set({ bubble: { id: now + Math.random(), text, mood: opts.mood ?? 'talk', actions: opts.actions, sticky: opts.sticky }, mood: opts.mood ?? 'talk', lastSpoke: now })
      return true
    },
    dismiss: () => set({ bubble: null, mood: 'idle' }),
    setMood: (mood) => set({ mood }),
    openMenu: (lines) => set({ menu: true, lines: lines ?? [HELLO[Math.floor(Math.random() * HELLO.length)]], index: 0, bubble: null, pending: false, mood: 'talk' }),
    closeMenu: () => set({ menu: false, mood: 'idle' }),
    next: () => set((s) => ({ index: Math.min(s.lines.length - 1, s.index + 1) })),
    skip: () => set((s) => ({ index: Math.max(0, s.lines.length - 1) })),
    answer: (text) => set({ lines: [text], index: 0 }),
    setOnStage: (onStage) => set({ onStage }),
    setHold: (hold) => set({ hold }),
    update: (patch) => {
      set({ ...patch, ...(patch.reduced ? { bubble: null } : {}), ...(patch.reduced === false ? { pending: false } : {}) })
      save()
    },
  }
})
