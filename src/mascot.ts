// Mascotte « Général Jalapeño » (défi CESI « Mascotte d'antan ») : état et réglages.
// Le joueur garde la main : il peut la réduire, la faire taire et régler sa fréquence.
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

export interface MascotSettings {
  talk: boolean // false = se tait (ne parle que si on l'appelle)
  frequency: number // 1 (rare) à 5 (bavard)
  reduced: boolean
}

const KEY = 'jalapeno2shell:mascot'
const DEFAULTS: MascotSettings = { talk: true, frequency: 3, reduced: false }
/** Délai minimal entre deux remarques spontanées, selon le curseur de fréquence (en s). */
export const GAP_S = [90, 45, 25, 12, 5] as const
export const FREQ_LABEL = ['Rare', 'Discret', 'Normal', 'Causant', 'Bavard'] as const

function load(): MascotSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<MascotSettings> | null
    if (!v || typeof v !== 'object') return DEFAULTS
    return {
      talk: typeof v.talk === 'boolean' ? v.talk : DEFAULTS.talk,
      frequency: typeof v.frequency === 'number' ? Math.min(5, Math.max(1, Math.round(v.frequency))) : DEFAULTS.frequency,
      reduced: typeof v.reduced === 'boolean' ? v.reduced : DEFAULTS.reduced,
    }
  } catch {
    return DEFAULTS
  }
}

interface MascotState extends MascotSettings {
  bubble: Bubble | null
  menu: boolean // menu d'aide ouvert
  pending: boolean // message manqué pendant que la mascotte est réduite
  mood: Mood
  lastSpoke: number
  say: (text: string, opts?: { mood?: Mood; priority?: Priority; actions?: MascotAction[]; sticky?: boolean; force?: boolean }) => boolean
  dismiss: () => void
  setMood: (m: Mood) => void
  openMenu: () => void
  closeMenu: () => void
  update: (patch: Partial<MascotSettings>) => void
}

export const useMascot = create<MascotState>()((set, get) => {
  const save = () => {
    const { talk, frequency, reduced } = get()
    try {
      localStorage.setItem(KEY, JSON.stringify({ talk, frequency, reduced }))
    } catch {
      /* réglages gardés en mémoire seulement */
    }
  }
  return {
    ...load(),
    bubble: null,
    menu: false,
    pending: false,
    mood: 'idle',
    lastSpoke: 0,

    say: (text, opts = {}) => {
      const s = get()
      const now = Date.now()
      // force : réponse à une demande du joueur, toujours affichée
      if (!opts.force) {
        if (!s.talk || s.menu) return false
        if (opts.priority !== 'high' && now - s.lastSpoke < GAP_S[s.frequency - 1] * 1000) return false
        if (s.bubble?.sticky) return false
      }
      if (s.reduced && !opts.force) {
        set({ pending: true })
        return false
      }
      set({ bubble: { id: now + Math.random(), text, mood: opts.mood ?? 'talk', actions: opts.actions, sticky: opts.sticky }, mood: opts.mood ?? 'talk', lastSpoke: now })
      return true
    },
    dismiss: () => set({ bubble: null, mood: 'idle' }),
    setMood: (mood) => set({ mood }),
    openMenu: () => set({ menu: true, bubble: null, pending: false, reduced: false, mood: 'talk' }),
    closeMenu: () => set({ menu: false, mood: 'idle' }),
    update: (patch) => {
      set({ ...patch, ...(patch.reduced ? { bubble: null, menu: false } : {}), ...(patch.reduced === false ? { pending: false } : {}) })
      save()
    },
  }
})
