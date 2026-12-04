// Génération aléatoire (avec graine) du musée-labyrinthe sur une grille.
//
// Le visiteur a une orientation. Chaque image impose ses sorties, relatives à cette
// orientation, pour que ce qu'on voit corresponde à ce qu'on peut faire :
//   porte     → devant
//   couloir   → devant + à droite (le passage visible sur l'image)
//   carrefour → à gauche + à droite
//   impasse   → aucune (demi-tour)
//   salle     → devant (grande salle vidée, bureau du général Jalo)
//   salon     → à droite (salon de jeu et sa machine à sous)
//   echoppe   → devant (le marchand, porte de service)
// Chaque aile a une échoppe, un salon de jeu et une grande salle, à une place tirée au sort.
// Le chemin principal traverse les années dans l'ordre (entrée → 4 ailes séparées par
// des sas → sortie). Chaque bifurcation non choisie par le chemin principal ouvre une
// branche en cul-de-sac. La disposition change à chaque visite.

import { EVENTS } from './events'
import { ANNEX_FUN_FACTS, MAIN_FUN_FACTS, POP, POP_FICTION_FROM, type PopItem } from './popculture'
import { WEAPONS } from './items'
import { DOOR_CYCLE_MS, DOOR_ORDER } from './doors'
import { FLOOR, MERCHANT_BAKED, SLOTS, SLOT_BAKED, TABLE_BAKED, THEME_SLOTS, WALLS, type Rel } from './templates'
import type { Article, Hotspot, ItemId, Pickup, Station, StyleId, TemplateId, View, ViewId, Wall, WingId } from './views'
import { FIRST_WING, LAST_WING, WING_LIST } from './wings'

export interface Museum {
  seed: number
  views: Record<ViewId, View>
  entry: ViewId
  total: number
}

const EXITS: Record<TemplateId, Rel[]> = {
  porte: ['F'],
  couloir: ['F', 'R'],
  carrefour: ['L', 'R'],
  impasse: [],
  salle: ['F'],
  salon: ['R'],
  echoppe: ['F'],
  blackjack: ['F'],
  quiz: ['F'],
}
const SPECIAL: TemplateId[] = ['echoppe', 'salon', 'blackjack', 'salle'] // salles uniques de chaque aile
// le Grand Quiz du Colonel : une seule salle par musée, dans une aile tirée au sort
const QUIZ_ROOMS = 1
const DX = [0, 1, 0, -1] // 0 = nord, 1 = est, 2 = sud, 3 = ouest
const DY = [-1, 0, 1, 0]
const turn = (heading: number, rel: Rel) => (rel === 'F' ? heading : rel === 'R' ? (heading + 1) % 4 : (heading + 3) % 4)
const key = (x: number, y: number) => `${x},${y}`
const LAST_YEAR = 2046

const HINTS: Record<TemplateId, string> = {
  couloir: "Le couloir continue au fond ; un passage s'ouvre à droite.",
  porte: 'Une porte entrouverte vous fait face.',
  carrefour: 'Deux galeries partent sur les côtés.',
  impasse: "Cul-de-sac. Approchez le curseur du bas de l'écran pour faire demi-tour.",
  salle: 'Une grande salle vidée de ses œuvres. Le passage continue au fond.',
  salon: "Une machine à sous trône au milieu du salon. Un passage s'ouvre à droite.",
  echoppe: "Un marchand a installé son étal ici. La porte de service mène plus loin.",
  blackjack: 'Le général tient la banque. Une partie de blackjack ? La porte de sortie est au fond.',
  quiz: 'Le colonel bloque la porte. Répondez juste à ses questions pour passer.',
}

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/views/${name}.png`

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- Contenu du chemin principal (ordre chronologique) ----------
interface MainSpec {
  id: ViewId
  style: StyleId
  year?: number
  tag: string
  title: string
  hint?: string
  article: Article
  fixed?: TemplateId // entrée, sas et sortie sont des portes
  exit?: boolean // la porte de cette salle termine la visite
}

const info = (year: number, title: string, meta: string, text: string): Article => ({ year, title, meta, text, kind: 'info' })

// Fiche de culture pop : une page par trouvaille (salles annexes, années sans article).
const cultureArticle = (year: number, items: PopItem[], title: string, meta: string): Article => ({
  year,
  title,
  meta,
  text: items.map((i) => `${i.title}. ${i.text}`).join('\n\n'),
  kind: year >= POP_FICTION_FROM ? 'culture-fiction' : 'culture',
  items,
})

function mainSpecs(): MainSpec[] {
  const list: MainSpec[] = [
    {
      id: 'entree',
      style: 'passage',
      tag: 'ENTRÉE',
      title: "Hall d'entrée",
      hint: 'Bienvenue. Cliquez sur la porte pour commencer la visite.',
      fixed: 'porte',
      article: info(2026, "Bienvenue au musée de Jalapeville", 'Hall d’entrée', 'Quarante ans d’inventions, de 2006 à 2046, dans un labyrinthe qui change à chaque visite. Trouvez la sortie : votre temps sera enregistré.'),
    },
  ]
  WING_LIST.forEach((w, wi) => {
    if (wi > 0) {
      const prev = WING_LIST[wi - 1]
      list.push({
        id: `sas-${prev.id}-${w.id}`,
        style: 'passage',
        tag: `SAS · ${w.startYear - 1} → ${w.startYear}`,
        title: `Sas vers l'aile ${w.name}`,
        hint: 'Un sas entre deux époques. Cliquez sur la porte.',
        fixed: 'porte',
        article: info(w.startYear, `Vers l'aile ${w.name}`, `${prev.name} → ${w.name}`, `Vous quittez l'aile ${prev.name} (${prev.range}) pour l'aile ${w.name} (${w.range}) : ${w.tone}.`),
      })
    }
    const count = (WING_LIST[wi + 1]?.startYear ?? LAST_YEAR + 1) - w.startYear
    for (let i = 0; i < count; i++) {
      const year = w.startYear + i
      const ev = EVENTS[year]
      list.push({
        id: `${w.id}-${year}`,
        style: w.id,
        year,
        tag: `${w.name.toUpperCase()} · ${year}`,
        title: ev ? ev.short : (POP[year]?.short ?? `L'an ${year}`),
        article: ev
          ? { year, title: ev.title, meta: `${w.name} · ${year}`, text: ev.text, kind: ev.chapters.every((c) => c.kind === 'reel') ? 'reel' : 'anticipation', chapters: ev.chapters }
          : cultureArticle(year, POP[year]?.items.slice(0, MAIN_FUN_FACTS) ?? [], POP[year]?.short ?? `${year} en fun facts`, `${w.name} · ${year} · culture pop et fun facts`),
      })
    }
  })
  list.push({
    id: 'sortie',
    style: 'passage',
    tag: 'SORTIE',
    title: 'La sortie du musée',
    hint: 'Le colonel garde la porte de sortie. Cliquez sur lui et répondez à ses questions pour l’ouvrir.',
    fixed: 'quiz', // le colonel barre la sortie, comme les portes du quiz
    exit: true,
    article: info(LAST_YEAR, 'Merci de votre visite', 'Sortie', 'Vous avez traversé quarante ans d’innovation. Le colonel garde la porte : répondez à ses questions pour voir votre temps.'),
  })
  return list
}

// ---------- Placement sur la grille ----------
interface Placed {
  spec: MainSpec | null // null = salle de branche (annexe)
  id: ViewId
  template: TemplateId
  x: number
  y: number
  heading: number // orientation à l'entrée dans la salle
  exits: Partial<Record<Rel, ViewId | 'EXIT'>>
  style: StyleId
  year?: number
  parentTitle?: string
  order: number // rang sur le chemin principal (celui du parent pour une annexe)
  walls: Wall[]
  pickups: Pickup[]
  stations: Station[]
  doors: Partial<Record<Rel, number>> // portes du temps : décalage du cycle
  decor: 'a' | 'b'
}

function tryGenerate(seed: number): Placed[] | null {
  const rnd = mulberry32(seed)
  const shuffle = <T,>(arr: T[]) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const specs = mainSpecs()
  // salles uniques imposées : une échoppe, un salon de jeu et une grande salle par aile
  const forced = new Map<number, TemplateId>()
  for (const wing of WING_LIST) {
    const idx = specs.flatMap((s, i) => (s.style === wing.id ? [i] : []))
    shuffle(idx.slice(1, -1))
      .slice(0, SPECIAL.length)
      .forEach((i, k) => forced.set(i, SPECIAL[k]))
  }
  for (const wing of shuffle([...WING_LIST]).slice(0, QUIZ_ROOMS)) {
    // dans la seconde moitié de l'aile : le colonel n'interroge que sur des salles déjà vues, il en faut assez
    const all = specs.flatMap((s, i) => (s.style === wing.id ? [i] : []))
    const idx = all.slice(Math.ceil(all.length / 2), -1).filter((i) => !forced.has(i))
    const at = shuffle(idx)[0]
    if (at !== undefined) forced.set(at, 'quiz')
  }
  const used = new Set<string>()
  const placed: Placed[] = new Array(specs.length)
  const branches: { parent: number; rel: Rel; x: number; y: number; dir: number }[] = []
  let budget = 200_000

  // Recherche en profondeur avec retour arrière : garantit que rien ne se chevauche.
  const place = (i: number, x: number, y: number, heading: number): boolean => {
    if (--budget < 0) return false
    const spec = specs[i]
    used.add(key(x, y))
    if (i === specs.length - 1) {
      placed[i] = { spec, id: spec.id, template: 'quiz', x, y, heading, exits: { F: 'EXIT' }, style: spec.style, year: spec.year, order: i, walls: [], pickups: [], stations: [], doors: {}, decor: 'a' }
      return true
    }
    const special = forced.get(i)
    const templates: TemplateId[] = spec.fixed ? [spec.fixed] : special ? [special] : shuffle(['porte', 'couloir', 'couloir', 'carrefour', 'carrefour'])
    const tried = new Set<string>()
    for (const template of templates) {
      for (const cont of shuffle(EXITS[template])) {
        if (tried.has(template + cont)) continue
        tried.add(template + cont)
        const dir = turn(heading, cont)
        const nx = x + DX[dir]
        const ny = y + DY[dir]
        if (used.has(key(nx, ny))) continue
        const other = EXITS[template].find((r) => r !== cont)
        let bx = 0
        let by = 0
        let bdir = 0
        if (other) {
          bdir = turn(heading, other)
          bx = x + DX[bdir]
          by = y + DY[bdir]
          if (used.has(key(bx, by))) continue
          used.add(key(bx, by)) // réserve la première case de la branche
        }
        const nBranches = branches.length
        if (other) branches.push({ parent: i, rel: other, x: bx, y: by, dir: bdir })
        if (place(i + 1, nx, ny, dir)) {
          placed[i] = {
            spec,
            id: spec.id,
            template,
            x,
            y,
            heading,
            exits: { [cont]: specs[i + 1].id },
            style: spec.style,
            year: spec.year,
            order: i,
            walls: [],
            pickups: [],
            stations: [],
            doors: {},
            decor: 'a',
          }
          return true
        }
        branches.length = nBranches
        if (other) used.delete(key(bx, by))
      }
    }
    used.delete(key(x, y))
    return false
  }

  if (!place(0, 0, 0, 0)) return null

  // Branches en cul-de-sac : 1 à 3 salles (portes puis impasse), si la place le permet.
  const extra: Placed[] = []
  for (const b of branches) {
    const parent = placed[b.parent]
    const wanted = 1 + Math.floor(rnd() * 3)
    let { x, y } = b
    const ids: string[] = []
    const cells: [number, number][] = [[x, y]]
    for (let k = 1; k < wanted; k++) {
      const nx = x + DX[b.dir]
      const ny = y + DY[b.dir]
      if (used.has(key(nx, ny))) break
      used.add(key(nx, ny))
      cells.push([nx, ny])
      x = nx
      y = ny
    }
    cells.forEach((_, k) => ids.push(`${parent.id}-annexe-${b.rel}${k + 1}`))
    parent.exits[b.rel] = ids[0]
    cells.forEach(([cx, cy], k) => {
      const last = k === cells.length - 1
      extra.push({
        spec: null,
        id: ids[k],
        template: last ? 'impasse' : 'porte',
        x: cx,
        y: cy,
        heading: b.dir,
        exits: last ? {} : { F: ids[k + 1] },
        style: parent.style,
        year: parent.year,
        parentTitle: parent.spec?.title,
        order: parent.order,
        walls: [],
        pickups: [],
        stations: [],
        doors: {},
        decor: 'a',
      })
    })
  }
  const all = [...placed, ...extra]
  decorate(all, shuffle, rnd)
  return all
}

// ---------- Murs fissurés et objets ----------
const SHORTCUTS = 6 // vrais murs (raccourcis) au plus
const DECOYS = 8 // leurres au plus
const SKIP_MIN = 3 // un raccourci fait gagner entre 3 et 24 salles du chemin principal
const SKIP_MAX = 24

function decorate(all: Placed[], shuffle: <T>(a: T[]) => T[], rnd: () => number) {
  const at = new Map(all.map((p) => [key(p.x, p.y), p]))
  const real: { p: Placed; rel: Rel; to: Placed }[] = []
  const fake: { p: Placed; rel: Rel }[] = []
  for (const p of all) {
    if (p.spec?.fixed) continue // pas de mur dans l'entrée, les sas ni la sortie
    for (const rel of Object.keys(WALLS[p.template]) as Rel[]) {
      const dir = turn(p.heading, rel)
      const n = at.get(key(p.x + DX[dir], p.y + DY[dir]))
      const gain = n ? n.order - p.order : 0
      if (n?.spec && !n.spec.exit && gain >= SKIP_MIN && gain <= SKIP_MAX) real.push({ p, rel, to: n })
      else fake.push({ p, rel })
    }
  }
  const targets = new Set<ViewId>()
  for (const c of shuffle(real)) {
    if (targets.size >= SHORTCUTS) break
    if (targets.has(c.to.id)) continue
    targets.add(c.to.id)
    c.p.walls.push({ id: `${c.p.id}:${c.rel}`, rect: WALLS[c.p.template][c.rel]!, real: true, to: c.to.id })
  }
  shuffle(fake)
    .slice(0, DECOYS)
    .forEach((c) => c.p.walls.push({ id: `${c.p.id}:${c.rel}`, rect: WALLS[c.p.template][c.rel]!, real: false }))

  // Objets : une seule trouvaille par salle. Chaque aile a son arme, posée dans ses premières salles.
  const used = new Set<ViewId>()
  // décor A ou B pour chaque salle ; dans une branche annexe, les salles alternent pour ne pas paraître identiques
  for (const p of all) p.decor = rnd() < 0.5 ? 'a' : 'b'
  const byId0 = new Map(all.map((p) => [p.id, p]))
  for (const p of all) {
    const to = p.exits.F
    const next = !p.spec && to && to !== 'EXIT' ? byId0.get(to) : undefined
    if (next && !next.spec) next.decor = p.decor === 'a' ? 'b' : 'a'
  }

  // les salles uniques gardent leur décor dégagé : ni objet, ni borne
  for (const p of all) if (SPECIAL.includes(p.template) || p.template === 'quiz') used.add(p.id)
  const drop = (p: Placed | undefined, item: ItemId) => {
    const spot = p && FLOOR[p.template]
    if (!p || !spot) return
    used.add(p.id)
    p.pickups.push({ id: `${p.id}:${item}`, item, ...spot })
  }
  const free = (list: Placed[]) => shuffle(list.filter((p) => !used.has(p.id)))
  const mains = all.filter((p) => p.spec && !p.spec.fixed)
  const annexes = all.filter((p) => !p.spec)
  WEAPONS.forEach((weapon, i) => {
    const wing = WING_LIST[i]
    if (!wing) return
    const rooms = mains.filter((p) => p.style === wing.id).sort((a, b) => a.order - b.order)
    drop(free(rooms.slice(1, 4))[0] ?? free(rooms)[0], weapon.id) // de la 2e à la 4e salle de l'aile
  })
  free(annexes).slice(0, 8).forEach((p) => drop(p, 'energie'))
  free(mains).slice(0, 4).forEach((p) => drop(p, 'energie'))
  // la lanterne s'use vite : de l'huile dans les annexes et quelques salles du chemin
  free(annexes).slice(0, 6).forEach((p) => drop(p, 'huile'))
  free(mains).slice(0, 2).forEach((p) => drop(p, 'huile'))

  // Le marchand de l'échoppe et la machine du salon de jeu sont dessinés dans le décor.
  for (const p of all) {
    if (p.template === 'echoppe') p.stations.push({ id: `${p.id}:marchand`, kind: 'merchant', rect: MERCHANT_BAKED, baked: true })
    if (p.template === 'blackjack') p.stations.push({ id: `${p.id}:table`, kind: 'blackjack', rect: TABLE_BAKED, baked: true })
    if (p.template === 'salon')
      p.stations.push({ id: `${p.id}:machine`, kind: 'slot', rect: SLOT_BAKED.rect, baked: true, extra: { rect: SLOT_BAKED.lever, label: 'Tirer le levier' } })
  }

  // Portes du temps : deux par aile, sur des sorties menant à une salle du chemin principal.
  const byId = new Map(all.map((p) => [p.id, p]))
  for (const wing of WING_LIST) {
    const options = mains
      .filter((p) => p.style === wing.id && p.order >= 3 && p.template !== 'quiz') // la porte du colonel n'est pas une porte du temps
      .flatMap((p) =>
        (Object.entries(p.exits) as [Rel, ViewId | 'EXIT'][])
          .filter(([, to]) => to !== 'EXIT' && byId.get(to)?.spec)
          .map(([rel]) => ({ p, rel })),
      )
    const chosen = new Set<ViewId>()
    for (const { p, rel } of shuffle(options)) {
      if (chosen.size >= DOORS_PER_WING) break
      if (chosen.has(p.id)) continue // une seule porte du temps par salle
      chosen.add(p.id)
      p.doors[rel] = Math.floor(rnd() * DOOR_CYCLE_MS * DOOR_ORDER.length)
    }
  }
}
const DOORS_PER_WING = 2

// ---------- Construction des vues ----------
const LABELS: Record<Rel, string> = { F: 'Avancer', R: 'Tourner à droite', L: 'Tourner à gauche' }

// Thème des décors : celui de l'aile ; le sas annonce l'aile suivante ; l'entrée et la sortie
// prennent ceux de la première et de la dernière aile.
function themeOf(p: Placed): WingId {
  if (p.style !== 'passage') return p.style
  if (p.id === 'entree') return FIRST_WING
  if (p.id === 'sortie') return LAST_WING
  const next = WING_LIST.find((w) => p.id.endsWith(`-${w.id}`))
  return next?.id ?? FIRST_WING
}

// Les annexes exposent la culture pop de l'année de leur salle parente (mèmes, Internet, jeux, fun facts),
// une ou deux trouvailles chacune, sans jamais répéter la même : deux annexes à la suite ne se ressemblent
// plus (avant, elles montraient toutes la fiche de l'année et donnaient l'impression de tourner en boucle).
// Quand l'année est épuisée, on puise dans l'année voisine la plus proche.
function annexPool() {
  const next = new Map<number, number>() // prochain groupe à montrer, par année
  const groups = (y: number) => {
    const items = POP[y]?.items ?? []
    const free = EVENTS[y] ? items : items.slice(MAIN_FUN_FACTS) // la salle principale montre déjà les premières
    const out: PopItem[][] = []
    for (let i = 0; i < free.length; i += ANNEX_FUN_FACTS) out.push(free.slice(i, i + ANNEX_FUN_FACTS))
    return out
  }
  const take = (y: number) => {
    const g = groups(y)
    const k = next.get(y) ?? 0
    if (k >= g.length) return null
    next.set(y, k + 1)
    return g[k]
  }
  return (year: number | undefined, parentTitle: string | undefined): Article => {
    const meta = parentTitle ? `Salle annexe · ${parentTitle}` : 'Salle annexe'
    const y0 = year ?? WING_LIST[0].startYear
    for (let d = 0; d <= LAST_YEAR - WING_LIST[0].startYear; d++) {
      for (const y of d === 0 ? [y0] : [y0 - d, y0 + d]) {
        const items = take(y)
        if (items) return cultureArticle(y, items, items.map((i) => i.title).join(' · '), y === y0 ? `${meta} · culture pop ${y}` : `${meta} · souvenir de ${y}`)
      }
    }
    const items = groups(y0)[0] ?? []
    return cultureArticle(y0, items, items.map((i) => i.title).join(' · ') || `Annexe ${y0}`, meta)
  }
}

function toView(p: Placed, annexArticle: ReturnType<typeof annexPool>): View {
  const article: Article = p.spec ? p.spec.article : annexArticle(p.year, p.parentTitle)
  const theme = themeOf(p)
  const base = SLOTS[p.template] as Record<string, { rect: Hotspot['rect']; icon: Hotspot['icon'] }>
  const over = THEME_SLOTS[theme]?.[p.template] ?? {}
  const slots = Object.fromEntries(Object.entries(base).map(([k, s]) => [k, { ...s, rect: over[k] ?? s.rect }]))
  const hotspots: Hotspot[] = []
  const slotOf: Record<Rel, string> = { F: 'forward', R: p.template === 'carrefour' ? 'right' : 'side', L: 'left' }
  ;(Object.entries(p.exits) as [Rel, ViewId | 'EXIT'][]).forEach(([rel, to]) => {
    const slot = slots[slotOf[rel]]
    const label = (p.template === 'porte' || p.template === 'echoppe' || p.template === 'blackjack') && rel === 'F' ? 'Ouvrir la porte' : LABELS[rel]
    hotspots.push(
      to === 'EXIT'
        ? { id: rel, kind: 'exit', label: 'Sortir du musée', aria: 'Sortir du musée par la porte ouverte par le colonel', icon: slot.icon, rect: slot.rect }
        : { id: rel, kind: 'go', to, label, aria: label, icon: slot.icon, rect: slot.rect, door: p.doors[rel] },
    )
  })
  hotspots.push({ id: 'art', kind: 'examine', article, label: 'Examiner', aria: `Examiner : ${article.title}`, icon: 'eye', rect: slots.art.rect })

  const isAnnex = !p.spec
  return {
    id: p.id,
    template: p.template,
    style: p.style,
    year: p.year,
    tag: isAnnex ? `ANNEXE · ${article.year} · CULTURE POP` : p.spec!.tag,
    title: isAnnex ? (article.items?.[0]?.title ?? 'Salle annexe') : p.spec!.title,
    hint: p.spec?.hint ?? HINTS[p.template],
    image: asset(p.template === 'quiz' ? `${theme}/quiz-bloquee-${p.decor}` : `${theme}/${p.template}-${p.decor}`),
    imageOpen: p.template === 'quiz' ? asset(`${theme}/quiz-ouverte-${p.decor}`) : undefined,
    overlay: p.template === 'echoppe' ? asset(`${theme}/echoppe-${p.decor}-marchand`) : undefined,
    theme,
    decor: p.decor,
    host: p.id === 'entree' ? 'greet' : p.template === 'salle' ? 'desk' : p.template === 'blackjack' ? 'croupier' : p.template === 'quiz' ? 'colonel' : undefined,
    cell: { x: p.x, y: p.y },
    heading: p.heading,
    order: p.spec ? p.order : undefined,
    deadEnd: p.template === 'impasse',
    hotspots,
    walls: p.walls,
    pickups: p.pickups,
    stations: p.stations,
  }
}

export function generateMuseum(seed: number): Museum {
  for (let s = seed; s < seed + 50; s++) {
    const rooms = tryGenerate(s)
    // au moins 2 vrais raccourcis par musée, sinon on tire un autre labyrinthe
    if (!rooms || rooms.reduce((n, p) => n + p.walls.filter((w) => w.real).length, 0) < 2) continue
    const views: Record<ViewId, View> = {}
    const annexArticle = annexPool()
    rooms.forEach((p) => (views[p.id] = toView(p, annexArticle)))
    return { seed: s, views, entry: 'entree', total: rooms.length }
  }
  throw new Error('Impossible de générer le musée')
}

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31)
export const YEARS = LAST_YEAR - WING_LIST[0].startYear + 1
