// Génération du musée : entrée → 4 ailes de 10 salles (une par année, 2006–2046),
// reliées par 3 sas de transition → sortie. Les carrefours ouvrent sur des annexes
// (impasses facultatives). Tout est dérivé de données : ajouter du contenu = éditer events.ts.

import { EVENTS } from './events'
import { SLOTS } from './templates'
import type { Article, Hotspot, TemplateId, View, ViewId, WingId, StyleId } from './views'
import { STYLES, WING_LIST } from './wings'

const image = (t: TemplateId) => `${import.meta.env.BASE_URL}assets/views/${t}.png`

// Cycle de gabarits d'une aile ; la dernière salle est toujours une porte vers le sas.
const CYCLE: TemplateId[] = ['couloir', 'porte', 'carrefour']
const LAST_YEAR = 2046

const HINTS: Record<TemplateId, string> = {
  couloir: 'Cliquez au fond pour avancer.',
  porte: 'La porte du fond est entrouverte. Cliquez dessus.',
  carrefour: "Deux galeries : l'une poursuit la visite, l'autre mène à une annexe.",
  impasse: "Cul-de-sac. Utilisez « Faire demi-tour » en bas de l'écran.",
}

interface Spec {
  id: ViewId
  template: TemplateId
  style: StyleId
  group: WingId
  year?: number
  tag: string
  title: string
  hint: string
  article: Article
  next?: ViewId | 'EXIT'
  branch?: ViewId
  branchSide?: 'left' | 'right'
  isAlcove?: boolean
}

const infoArticle = (year: number, title: string, meta: string, text: string): Article => ({
  year,
  title,
  meta,
  text,
  kind: 'info',
})

const chain: Spec[] = []
const alcoves: Spec[] = []

chain.push({
  id: 'entree',
  template: 'porte',
  style: 'passage',
  group: 'archives',
  tag: 'ENTRÉE',
  title: "Hall d'entrée",
  hint: 'Bienvenue. Cliquez sur la porte pour commencer la visite.',
  article: infoArticle(2026, "Bienvenue au musée de l'innovation de Jalapville", 'Hall d’entrée', 'Quarante ans d’inventions, de 2006 à 2046. Avancez de salle en salle jusqu’à la sortie : votre temps sera enregistré.'),
})

let carrefourCount = 0

WING_LIST.forEach((w, wi) => {
  if (wi > 0) {
    const prev = WING_LIST[wi - 1]
    chain.push({
      id: `sas-${prev.id}-${w.id}`,
      template: 'porte',
      style: 'passage',
      group: w.id,
      tag: `SAS · ${w.startYear - 1} → ${w.startYear}`,
      title: `Sas vers l'aile ${w.name}`,
      hint: 'Un sas entre deux époques. Cliquez sur la porte.',
      article: infoArticle(w.startYear, `Vers l'aile ${w.name}`, `${prev.name} → ${w.name}`, `Vous quittez l'aile ${prev.name} (${prev.range}) pour l'aile ${w.name} (${w.range}) : ${w.tone}.`),
    })
  }

  // une salle par année : jusqu'au début de l'aile suivante (le Présent couvre 2016–2026)
  const count = (WING_LIST[wi + 1]?.startYear ?? LAST_YEAR + 1) - w.startYear
  Array.from({ length: count }, (_, i): TemplateId => (i === count - 1 ? 'porte' : CYCLE[i % CYCLE.length])).forEach((template, i) => {
    const year = w.startYear + i
    const ev = EVENTS[year]
    const kind: Article['kind'] = ev ? (w.id === 'speculatif' ? 'fiction' : 'prospective') : 'placeholder'
    const article: Article = ev
      ? { year, title: ev.title, meta: `${w.name} · ${year}`, text: ev.text, kind }
      : {
          year,
          title: `Fiche ${year}`,
          meta: `${w.name} · ${year}`,
          text: 'Le contenu de cette année sera ajouté prochainement.',
          kind,
        }
    const id = `${w.id}-${year}`
    const spec: Spec = {
      id,
      template,
      style: w.id,
      group: w.id,
      year,
      tag: `${w.name.toUpperCase()} · ${year}`,
      title: ev ? ev.short : `L'an ${year}`,
      hint: HINTS[template],
      article,
    }
    if (template === 'carrefour') {
      const alcoveId = `${id}-annexe`
      spec.branch = alcoveId
      spec.branchSide = carrefourCount++ % 2 === 0 ? 'right' : 'left'
      alcoves.push({
        id: alcoveId,
        template: 'impasse',
        style: w.id,
        group: w.id,
        year,
        tag: `${w.name.toUpperCase()} · ANNEXE ${year}`,
        title: `Annexe ${year}`,
        hint: HINTS.impasse,
        isAlcove: true,
        article: {
          year,
          title: `Annexe ${year}`,
          meta: `${w.name} · ${year}`,
          text: 'Une petite salle à l’écart. Contenu à venir.',
          kind: 'placeholder',
        },
      })
    }
    chain.push(spec)
  })
})

chain.push({
  id: 'sortie',
  template: 'porte',
  style: 'passage',
  group: 'speculatif',
  tag: 'SORTIE',
  title: 'La sortie du musée',
  hint: 'La sortie est devant vous. Cliquez sur la porte pour terminer.',
  article: infoArticle(2046, 'Merci de votre visite', 'Sortie', 'Vous avez traversé quarante ans d’innovation. Franchissez la porte pour voir votre temps.'),
})

chain.forEach((s, i) => {
  s.next = i < chain.length - 1 ? chain[i + 1].id : 'EXIT'
})

// ---------- Positions sur les minicartes (une par aile) ----------
export const GRID = { cols: 6, rows: 4 } as const
const cells = new Map<ViewId, { x: number; y: number }>()
const perGroup = new Map<WingId, Spec[]>()
chain.forEach((s) => perGroup.set(s.group, [...(perGroup.get(s.group) ?? []), s]))
perGroup.forEach((list) => {
  list.forEach((s, k) => {
    const row = Math.floor(k / GRID.cols) * 2
    const col = Math.floor(k / GRID.cols) % 2 === 0 ? k % GRID.cols : GRID.cols - 1 - (k % GRID.cols)
    cells.set(s.id, { x: col, y: row })
    if (s.branch) cells.set(s.branch, { x: col, y: row + 1 })
  })
})

// ---------- Construction des vues ----------
function hotspotsFor(s: Spec): Hotspot[] {
  const art = (slot: { rect: Hotspot['rect']; icon: Hotspot['icon'] }): Hotspot => ({
    id: 'art',
    kind: 'examine',
    article: s.article,
    label: 'Examiner',
    aria: `Examiner : ${s.article.title}`,
    icon: slot.icon,
    rect: slot.rect,
  })
  const go = (id: string, to: ViewId | 'EXIT', slot: { rect: Hotspot['rect']; icon: Hotspot['icon'] }, label: string): Hotspot =>
    to === 'EXIT'
      ? { id, kind: 'exit', label: 'Sortir du musée', aria: 'Sortir du musée', icon: slot.icon, rect: slot.rect }
      : { id, kind: 'go', to, label, aria: label, icon: slot.icon, rect: slot.rect }

  switch (s.template) {
    case 'couloir':
      return [go('forward', s.next!, SLOTS.couloir.forward, 'Avancer'), art(SLOTS.couloir.art)]
    case 'porte':
      return [go('forward', s.next!, SLOTS.porte.forward, 'Ouvrir la porte'), art(SLOTS.porte.art)]
    case 'carrefour': {
      const contLeft = s.branchSide === 'right'
      return [
        go('left', contLeft ? s.next! : s.branch!, SLOTS.carrefour.left, contLeft ? 'Poursuivre à gauche' : 'Annexe à gauche'),
        go('right', contLeft ? s.branch! : s.next!, SLOTS.carrefour.right, contLeft ? 'Annexe à droite' : 'Poursuivre à droite'),
        art(SLOTS.carrefour.art),
      ]
    }
    case 'impasse':
      return [art(SLOTS.impasse.art)]
  }
}

export const VIEWS: Record<ViewId, View> = {}
;[...chain, ...alcoves].forEach((s) => {
  VIEWS[s.id] = {
    id: s.id,
    template: s.template,
    style: s.style,
    group: s.group,
    year: s.year,
    tag: s.tag,
    title: s.title,
    hint: s.hint,
    image: image(s.template),
    cell: cells.get(s.id) ?? { x: 0, y: 0 },
    deadEnd: s.template === 'impasse',
    hotspots: hotspotsFor(s),
  }
})

export const VIEW_IDS: ViewId[] = [...chain, ...alcoves].map((s) => s.id)
export const CHAIN_IDS: ViewId[] = chain.map((s) => s.id)
export const ENTRY_VIEW: ViewId = 'entree'
export const TOTAL_ROOMS = VIEW_IDS.length

export const GROUP_FOOTPRINT: Record<WingId, ReadonlyArray<{ x: number; y: number }>> = {
  archives: [],
  present: [],
  horizon: [],
  speculatif: [],
}
VIEW_IDS.forEach((id) => {
  const v = VIEWS[id]
  ;(GROUP_FOOTPRINT[v.group] as { x: number; y: number }[]).push(v.cell)
})

export const styleOf = (id: ViewId) => STYLES[VIEWS[id].style]
