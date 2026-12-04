import { create } from 'zustand'
import { drawReel, evaluate, type SpinResult } from './data/casino'
import {
  MIRROR_ROOMS,
  TELEPORT_MAX,
  TELEPORT_MIN,
  WARP_GAIN_MS,
  WARP_LOSS_MS,
  WARP_LUCK,
  doorEffect,
  type DoorEffect,
} from './data/doors'
import {
  DECOY_PENALTY_MS,
  HINT_COST,
  AMMO_FIRST_WEAPON,
  AMMO_NEW_WEAPON,
  AMMO_PICKUP,
  HOURGLASS_MS,
  ITEMS,
  OIL_COST,
  OIL_DIM,
  OIL_FLASK,
  OIL_WING,
  PRODUCTS,
  TOKENS_READ,
  TOKENS_SHORTCUT,
  TOKENS_START,
  TOKENS_WING,
  WALL_HP,
  type IntroId,
  type ProductId,
} from './data/items'
import { generateMuseum, randomSeed, type Museum } from './data/museum'
import { QUIZ_PENALTY_MS, type SeenRoom } from './data/colonel'
import type { Article, Hotspot, ItemId, Pickup, Station, StyleId, ViewId } from './data/views'
import { EGGS, type EggId } from './data/eggs'
import { emit } from './events'
import { submitScore, type Submitted } from './leaderboard'
import { computeScore } from './score'

export type Overlay =
  | { type: 'map' }
  | { type: 'pause' }
  | { type: 'inventory' }
  | { type: 'intro'; id: IntroId; then?: Overlay } // « Compris » ouvre ensuite `then`
  | { type: 'shop'; station: string }
  | { type: 'slot'; station: string }
  | { type: 'blackjack'; station: string }
  | { type: 'quiz'; room: ViewId }
  | { type: 'leaderboard'; highlight?: number }
  | { type: 'cartel'; article: Article }
  | null

export type Phase = 'cover' | 'start' | 'playing' | 'finished' // cover : page de garde (règles du jeu)
export type ShotOutcome = 'empty' | 'miss' | 'hit' | 'break' | 'decoy'

export interface Result extends Partial<Omit<Submitted, 'online' | 'score'>> {
  ms: number
  rooms: number
  clicks: number
  tokens: number
  doors: number
  score: number
  at: number
  online: boolean | null // null : envoi au serveur en cours
}

export type MoveDir = 'fwd' | 'back' | 'tele' | 'warp'

const NAME_KEY = 'jalapeno2shell:name'
const INTROS_KEY = 'jalapeno2shell:intros'
const OIL_START = 100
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

// Salles vues par le visiteur, pour choisir les questions du colonel.
export const seenRooms = (s: { visited: ViewId[]; museum: Museum; read: string[] }): SeenRoom[] =>
  s.visited.map((id) => {
    const v = s.museum.views[id]
    const read = v.hotspots.some((h) => h.kind === 'examine' && s.read.includes(`${h.article.year}:${h.article.title}`))
    return { year: v.year, onMainPath: v.order !== undefined, read }
  })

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
  moveDir: 'fwd' as MoveDir,
  overlay: null as Overlay,
  seenStyles: [] as StyleId[],
  banner: null as StyleId | null,
  result: null as Result | null,
  // --- inventaire et tir ---
  inventory: {} as Partial<Record<ItemId, number>>,
  ammo: 0, // munitions de l'arme
  equipped: null as ItemId | null,
  aiming: false,
  taken: [] as string[], // objets ramassés
  wallHp: {} as Record<string, number>,
  broken: [] as string[], // murs abattus
  toast: null as { text: string; id: number } | null,
  // --- économie ---
  tokens: TOKENS_START,
  read: [] as string[], // fiches déjà lues (récompensées une seule fois)
  sold: {} as Record<string, number>, // ventes par marchand et produit
  // --- portes du temps ---
  mirror: 0, // salles restantes vues en miroir
  doors: 0, // portes du temps franchies avec un effet (classement)
  jumps: [] as string[], // téléportations (pointillés sur la carte)
  // --- aide de la mascotte ---
  visits: {} as Record<ViewId, number>,
  recent: [] as boolean[], // nouvelles salles parmi les derniers déplacements
  hint: null as { room: ViewId; id: string } | null, // passage mis en évidence par l'indice
  // --- Grand Quiz du Colonel ---
  quizDone: [] as ViewId[], // salles dont le colonel a ouvert la porte (la sortie comprise)
  // --- easter eggs ---
  eggs: [] as EggId[],
})

interface GameState extends ReturnType<typeof fresh> {
  playerName: string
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
  requestExit: () => void
  finish: () => void
  showCover: () => void
  leaveCover: () => void
  reset: () => void
  dismissBanner: () => void

  pickUp: (p: Pickup) => void
  equip: (id: ItemId | null) => void
  consumeItem: (id: ItemId) => void
  toggleAim: () => void
  shoot: (wallId?: string) => ShotOutcome
  showToast: (text: string) => void
  dismissToast: () => void

  openStation: (id: string, kind: Station['kind']) => void
  buy: (station: string, product: ProductId) => void
  spin: (stake: number) => SpinResult | null
  award: (amount: number) => void
  stakeTokens: (stake: number) => boolean
  openQuiz: (room: ViewId) => void
  openQuizDoor: (room: ViewId) => void
  quizLost: () => void

  findEgg: (id: EggId) => boolean
  passDoor: (h: Extract<Hotspot, { kind: 'go' }>) => DoorEffect
  requestHint: () => 'go' | 'back' | 'none' | 'blocked'
}

export const useGame = create<GameState>()((set, get) => {
  // Ouvre la courte présentation d'un défi la première fois qu'on le rencontre.
  const introOnce = (id: IntroId, then?: Overlay): Overlay | null => {
    const seen = get().seenIntros
    if (seen.includes(id)) return null
    const next = [...seen, id]
    write(INTROS_KEY, JSON.stringify(next))
    set({ seenIntros: next })
    return { type: 'intro', id, then }
  }
  const toast = (text: string) => set({ toast: { text, id: Date.now() + Math.random() } })

  // Entrée dans une salle (marche, porte du temps, passage dérobé…).
  const arrive = (id: ViewId, opts: { dir?: MoveDir; edge?: boolean; mirror?: number } = {}) => {
    const { current, history, visited, oil, seenStyles, museum, edges } = get()
    if (id === current || !museum.views[id]) return
    const view = museum.views[id]
    const isNew = !visited.includes(id)
    const edge = edgeKey(current, id)
    const addEdge = opts.edge !== false && !edges.includes(edge)
    const announce = view.style !== 'passage' && !seenStyles.includes(view.style)
    const prevOil = oil
    const nextOil = isNew ? Math.max(0, oil - OIL_COST) : oil
    set((s) => ({
      visits: { ...s.visits, [id]: (s.visits[id] ?? 0) + 1 },
      recent: [...s.recent, isNew].slice(-8),
      hint: null,
      current: id,
      history: [...history, current],
      visited: isNew ? [...visited, id] : visited,
      edges: addEdge ? [...edges, edge] : edges,
      // chaque nouvelle aile remplit un peu la lanterne (le sas a sa réserve d'huile)
      oil: announce && seenStyles.length > 0 ? Math.min(100, nextOil + OIL_WING) : nextOil,
      overlay: null,
      clicks: s.clicks + 1,
      nav: s.nav + 1,
      moveDir: opts.dir ?? 'fwd',
      mirror: opts.mirror ?? Math.max(0, s.mirror - 1),
      seenStyles: announce ? [...seenStyles, view.style] : seenStyles,
      banner: announce ? view.style : s.banner,
      // changer d'aile rapporte des jetons (pas l'arrivée dans la toute première)
      tokens: announce && seenStyles.length > 0 ? s.tokens + TOKENS_WING : s.tokens,
    }))
    if (announce && seenStyles.length > 0) toast(`Nouvelle aile : +${TOKENS_WING} jetons, lanterne +${OIL_WING} %`)
    // courtes présentations des défis rencontrés dans cette salle (enchaînées si besoin)
    const doors = view.hotspots.some((h) => h.kind === 'go' && h.door !== undefined) ? introOnce('portes') : null
    const walls = view.walls.length > 0 ? introOnce('murs', doors ?? undefined) : null
    const intro = walls ?? doors
    if (intro) set({ overlay: intro })
    // une fiole dans le sac se verse toute seule quand la lumière baisse : la lanterne ne s'éteint pas par oubli
    if (get().oil < OIL_DIM && (get().inventory.huile ?? 0) > 0) get().consumeItem('huile')
    const g = get()
    if (view.year === 2012 && view.order !== undefined && isNew) window.setTimeout(() => get().findEgg('maya'), 1500)
    emit({
      type: 'enter',
      view: id,
      isNew,
      visits: g.visits[id],
      newWing: announce ? view.style : null,
      recentNew: g.recent.filter(Boolean).length,
    })
    for (const level of [25, 10]) if (prevOil > level && nextOil <= level && g.oil <= level) emit({ type: 'oil', level })
  }

  return {
    ...fresh(),
    phase: 'cover' as Phase, // la page de garde s'affiche avant tout, à chaque chargement du jeu
    playerName: read(NAME_KEY) ?? '',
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

    goTo: (id) => arrive(id),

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
        mirror: Math.max(0, s.mirror - 1),
        hint: null,
      }))
      emit({ type: 'back' })
    },

    openCartel: (article) => {
      const s = get()
      const k = `${article.year}:${article.title}`
      const reward = article.kind !== 'info' && !s.read.includes(k)
      set({
        overlay: { type: 'cartel', article },
        clicks: s.clicks + 1,
        read: reward ? [...s.read, k] : s.read,
        tokens: reward ? s.tokens + TOKENS_READ : s.tokens,
      })
      if (reward) toast(`+${TOKENS_READ} jetons : fiche lue`)
      emit({ type: 'read', reward })
    },
    toggleMap: () => set((s) => ({ overlay: s.overlay?.type === 'map' ? null : { type: 'map' } })),
    togglePause: () => set((s) => ({ overlay: s.overlay?.type === 'pause' ? null : { type: 'pause' } })),
    toggleInventory: () => set((s) => ({ overlay: s.overlay?.type === 'inventory' ? null : { type: 'inventory' } })),
    openLeaderboard: (highlight) => set({ overlay: { type: 'leaderboard', highlight } }),
    closeOverlay: () => {
      set((s) => ({ overlay: s.overlay?.type === 'intro' ? (s.overlay.then ?? null) : null }))
    },

    showCover: () => set({ phase: 'cover' }),
    leaveCover: () => set((s) => (s.phase === 'cover' ? { phase: 'start' } : {})),

    // La porte de sortie est gardée par le colonel : tant que son quiz n'est pas gagné, elle reste fermée.
    requestExit: () => {
      const s = get()
      if (s.phase !== 'playing') return
      if (s.quizDone.includes(s.current)) get().finish()
      else get().openQuiz(s.current)
    },

    finish: () => {
      const s = get()
      if (s.phase !== 'playing') return
      const at = Date.now()
      const rooms = s.visited.length
      const run = { ms: Math.round(s.elapsedMs), rooms, clicks: s.clicks + 1, tokens: s.tokens, doors: s.doors }
      set({
        phase: 'finished',
        overlay: null,
        aiming: false,
        result: { ...run, score: computeScore(run), at, online: null },
      })
      // envoi au classement serveur (copie locale si le serveur ne répond pas)
      void submitScore({ name: s.playerName, ...run, at }, s.museum.seed).then((r) =>
        set((g) => (g.result?.at === at ? { result: { ...g.result, ...r } } : {})),
      )
    },

    reset: () => set({ ...fresh() }),
    dismissBanner: () => set({ banner: null }),

    // ---------- Inventaire ----------
    pickUp: (p) => {
      const s = get()
      if (s.taken.includes(p.id)) return
      const info = ITEMS[p.item]
      const patch: Partial<GameState> = { taken: [...s.taken, p.id], clicks: s.clicks + 1 }
      if (info.kind === 'ammo') {
        // une recharge va directement dans l'arme, sans passer par l'inventaire
        set({ ...patch, ammo: s.ammo + AMMO_PICKUP })
        toast(`+${AMMO_PICKUP} munitions`)
        emit({ type: 'pickup', item: p.item })
        return
      }
      patch.inventory = { ...s.inventory, [p.item]: (s.inventory[p.item] ?? 0) + 1 }
      if (info.kind === 'weapon') {
        // chaque nouvelle arme est plus puissante : on l'équipe tout de suite
        const first = !Object.keys(s.inventory).some((k) => ITEMS[k as ItemId].kind === 'weapon')
        patch.ammo = s.ammo + (first ? AMMO_FIRST_WEAPON : AMMO_NEW_WEAPON)
        patch.equipped = p.item
      }
      set(patch)
      if (p.item === 'huile' && s.oil < OIL_DIM) {
        get().consumeItem('huile')
        emit({ type: 'pickup', item: p.item })
        return
      }
      toast(info.kind === 'weapon' ? `${info.name} équipé` : `${info.name} ajouté à l'inventaire`)
      emit({ type: 'pickup', item: p.item })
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
      if (id === 'huile') {
        set({ inventory, oil: Math.min(100, s.oil + OIL_FLASK) })
        toast(s.oil < OIL_DIM ? 'Une fiole se verse dans la lanterne : elle brille de nouveau' : 'La lanterne brille de nouveau')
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
      if (s.ammo < cost) {
        toast('Plus de munitions : trouvez une recharge')
        emit({ type: 'noEnergy' })
        return 'empty'
      }
      const ammo = s.ammo - cost
      const wall = wallId ? s.museum.views[s.current].walls.find((w) => w.id === wallId) : undefined
      if (!wall || s.broken.includes(wall.id)) {
        set({ ammo, clicks: s.clicks + 1 })
        emit({ type: 'shot', outcome: 'miss' })
        return 'miss'
      }
      if (!wall.real) {
        set({ ammo, clicks: s.clicks + 1, elapsedMs: s.elapsedMs + DECOY_PENALTY_MS })
        toast(`Leurre ! Ce mur résiste. +${DECOY_PENALTY_MS / 1000} s`)
        emit({ type: 'shot', outcome: 'decoy' })
        return 'decoy'
      }
      const hp = (s.wallHp[wall.id] ?? WALL_HP) - (weapon.damage ?? 1)
      if (hp <= 0) {
        set({
          ammo,
          clicks: s.clicks + 1,
          broken: [...s.broken, wall.id],
          wallHp: { ...s.wallHp, [wall.id]: 0 },
          tokens: s.tokens + TOKENS_SHORTCUT,
        })
        toast(`Passage dérobé ! +${TOKENS_SHORTCUT} jetons`)
        emit({ type: 'shot', outcome: 'break' })
        return 'break'
      }
      set({ ammo, clicks: s.clicks + 1, wallHp: { ...s.wallHp, [wall.id]: hp } })
      emit({ type: 'shot', outcome: 'hit' })
      return 'hit'
    },

    showToast: toast,
    dismissToast: () => set({ toast: null }),

    // ---------- Économie ----------
    openStation: (id, kind) => {
      set((s) => ({ clicks: s.clicks + 1 }))
      const target: Overlay = kind === 'merchant' ? { type: 'shop', station: id } : kind === 'slot' ? { type: 'slot', station: id } : { type: 'blackjack', station: id }
      set({ overlay: introOnce(kind === 'merchant' ? 'marchand' : kind === 'slot' ? 'casino' : 'blackjack', target) ?? target })
    },

    buy: (station, productId) => {
      const s = get()
      const product = PRODUCTS.find((p) => p.id === productId)
      if (!product) return
      const k = `${station}:${productId}`
      const left = product.stock - (s.sold[k] ?? 0)
      if (left <= 0 || s.tokens < product.price) return
      const patch: Partial<GameState> = {
        tokens: s.tokens - product.price,
        sold: { ...s.sold, [k]: (s.sold[k] ?? 0) + 1 },
        clicks: s.clicks + 1,
      }
      if (product.item) {
        patch.inventory = { ...s.inventory, [product.item]: (s.inventory[product.item] ?? 0) + 1 }
      } else if (productId === 'munitions') {
        patch.ammo = s.ammo + AMMO_PICKUP
      } else if (productId === 'sablier') {
        patch.elapsedMs = Math.max(0, s.elapsedMs - HOURGLASS_MS)
      }
      set(patch)
      toast(productId === 'sablier' ? `−${HOURGLASS_MS / 1000} s au chronomètre` : productId === 'munitions' ? `+${AMMO_PICKUP} munitions` : `${product.name} acheté`)
      emit({ type: 'buy', product: productId })
    },

    spin: (stake) => {
      const s = get()
      if (stake <= 0 || s.tokens < stake) return null
      const result = evaluate([drawReel(), drawReel(), drawReel()], stake)
      set({ tokens: s.tokens - stake, clicks: s.clicks + 1 })
      emit({ type: 'spin', result, stake })
      return result // le gain est versé par award() à la fin de l'animation des rouleaux
    },

    award: (amount) => set((s) => ({ tokens: s.tokens + amount })),

    // ---------- Grand Quiz du Colonel (questions et jokers pilotés par src/colonel.ts) ----------
    openQuiz: (room) => {
      const target: Overlay = { type: 'quiz', room }
      set((s) => ({ clicks: s.clicks + 1, overlay: introOnce('quiz', target) ?? target }))
    },
    openQuizDoor: (room) => {
      if (get().quizDone.includes(room)) return
      set((s) => ({ quizDone: [...s.quizDone, room] }))
      toast('Le colonel s’écarte : la porte est ouverte')
      emit({ type: 'quizDoor' })
    },
    // Défaite au quiz : pénalité de temps, puis le joueur recommence avec de nouvelles questions.
    quizLost: () => set((s) => ({ elapsedMs: s.elapsedMs + QUIZ_PENALTY_MS })),
    // mise d'un jeu de table : retirée tout de suite, rendue avec le gain par award()
    stakeTokens: (stake) => {
      const s = get()
      if (stake <= 0 || s.tokens < stake) return false
      set({ tokens: s.tokens - stake, clicks: s.clicks + 1 })
      return true
    },

    // ---------- Easter eggs : quelques jetons, une seule fois par partie ----------
    findEgg: (id) => {
      const s = get()
      if (s.phase !== 'playing' || s.eggs.includes(id)) return false
      const egg = EGGS[id]
      set({ eggs: [...s.eggs, id], tokens: s.tokens + egg.reward })
      toast(`Easter egg : ${egg.name} ! +${egg.reward} jeton${egg.reward > 1 ? 's' : ''}`)
      emit({ type: 'egg', id })
      return true
    },

    // ---------- Portes du temps ----------
    passDoor: (h) => {
      const s = get()
      const effect: DoorEffect = h.door === undefined ? 'calme' : doorEffect(h.door, s.elapsedMs)
      if (effect !== 'calme') set({ doors: s.doors + 1 })
      if (effect === 'calme') arrive(h.to)
      else if (effect === 'inversion') {
        arrive(h.to, { mirror: MIRROR_ROOMS })
        emit({ type: 'door', effect })
        toast(`Inversion : le monde est en miroir pendant ${MIRROR_ROOMS} salles`)
      } else if (effect === 'saut') {
        const lucky = Math.random() < WARP_LUCK
        arrive(h.to, { dir: 'warp' })
        set((g) => ({ elapsedMs: Math.max(0, g.elapsedMs + (lucky ? -WARP_GAIN_MS : WARP_LOSS_MS)) }))
        toast(lucky ? `Saut temporel : −${WARP_GAIN_MS / 1000} s !` : `Saut temporel : +${WARP_LOSS_MS / 1000} s…`)
        emit({ type: 'door', effect, detail: lucky ? -WARP_GAIN_MS : WARP_LOSS_MS })
      } else {
        // téléportation vers une salle du chemin principal, quelques salles plus loin ou plus tôt
        const here = s.museum.views[h.to].order ?? 0
        const options = Object.values(s.museum.views).filter((v) => {
          if (v.order === undefined || v.style === 'passage') return false
          const d = Math.abs(v.order - here)
          return d >= TELEPORT_MIN && d <= TELEPORT_MAX
        })
        const dest = options[Math.floor(Math.random() * options.length)]
        if (!dest) {
          arrive(h.to)
          return effect
        }
        const from = s.current
        arrive(dest.id, { dir: 'tele', edge: false })
        const jump = edgeKey(from, dest.id)
        set((g) => ({ jumps: g.jumps.includes(jump) ? g.jumps : [...g.jumps, jump] }))
        const d = (dest.order ?? 0) - here
        toast(`Téléportation : ${Math.abs(d)} salles ${d > 0 ? 'en avant' : 'en arrière'} !`)
        emit({ type: 'door', effect, detail: d })
      }
      return effect
    },

    // ---------- Indice de la mascotte : montre le passage du chemin principal ----------
    requestHint: () => {
      const s = get()
      const view = s.museum.views[s.current]
      let target: string | null = null
      if (view.host === 'colonel' && !s.quizDone.includes(s.current)) {
        // le passage est caché derrière le colonel : rien à montrer, et rien à payer
        emit({ type: 'hint', ok: false, free: false })
        return 'blocked'
      }
      if (view.order !== undefined) {
        const next = view.hotspots.find(
          (h) => h.kind === 'exit' || (h.kind === 'go' && s.museum.views[h.to].order === view.order! + 1),
        )
        target = next?.id ?? null
      }
      if (!target && s.history.length > 0) target = 'back'
      if (!target) {
        emit({ type: 'hint', ok: false, free: false })
        return 'none'
      }
      const free = s.tokens < HINT_COST
      set({ hint: { room: s.current, id: target }, tokens: free ? s.tokens : s.tokens - HINT_COST, clicks: s.clicks + 1 })
      emit({ type: 'hint', ok: true, free })
      return target === 'back' ? 'back' : 'go'
    },
  }
})
