// Aides concrètes du général Jalo : indice, description de la salle, renseignements sur l'aile.
import { HINT_COST } from '../data/items'
import { LINES, pick } from '../data/mascotLines'
import type { TemplateId, View } from '../data/views'
import { useMascot, type MascotAction } from '../mascot'
import { useGame } from '../store'

/** Ce qu'on peut faire dans la salle actuelle, en quelques phrases. */
export function describeRoom(): string {
  const g = useGame.getState()
  const v = g.museum.views[g.current]
  const out: string[] = []
  const blocked = v.host === 'colonel' && !g.quizDone.includes(v.id)
  if (blocked) out.push('Le colonel barre la porte : clique sur lui et réponds à ses questions. Tu as deux jokers, dont moi !')
  else if (v.hotspots.some((h) => h.kind === 'exit')) out.push('La sortie est devant toi : clique sur la porte.')
  if (v.deadEnd) out.push('C’est une impasse : fais demi-tour (Retour arrière).')
  if (v.walls.some((w) => !g.broken.includes(w.id)))
    out.push(g.equipped ? 'Un mur fissuré : vise-le (F) et tire. Certains sont des leurres.' : 'Un mur fissuré : il te faudrait une arme pour l’ouvrir.')
  if (v.hotspots.some((h) => h.kind === 'go' && h.door !== undefined))
    out.push('Une porte du temps : son effet change toutes les 3 secondes, le badge l’annonce.')
  for (const st of v.stations) {
    if (st.kind === 'merchant') out.push('Le marchand : échange tes jetons contre des munitions, de l’huile ou du temps.')
    if (st.kind === 'slot') out.push('La machine à sous : les chances sont affichées, la maison gagne un peu à la longue.')
  }
  if (v.host === 'desk') out.push('Et moi, à mon bureau : clique sur moi pour un renseignement sur l’aile.')
  if (v.pickups.some((p) => !g.taken.includes(p.id))) out.push('Quelque chose brille au sol : ramasse-le.')
  const art = v.hotspots.find((h) => h.kind === 'examine')
  if (art?.kind === 'examine' && art.article.kind !== 'info' && !g.read.includes(`${art.article.year}:${art.article.title}`))
    out.push('La fiche n’est pas encore lue : +3 jetons.')
  return out.length ? out.slice(0, 3).join(' ') : 'Rien de spécial ici. Avance, soldat !'
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

/** Renseignement donné au bureau : ce qui reste dans l'aile, où sont l'échoppe et le salon de jeu. */
export function wingIntel(): string {
  const g = useGame.getState()
  const here = g.museum.views[g.current]
  if (here.order === undefined) return 'Reviens sur le chemin principal, je t’en dirai plus.'
  const wing = Object.values(g.museum.views).filter((v) => v.order !== undefined && v.style === here.style)
  const left = Math.max(...wing.map((v) => v.order!)) - here.order
  const where = (template: TemplateId, name: string) => {
    const v: View | undefined = wing.find((x) => x.template === template)
    if (!v) return null
    const d = v.order! - here.order!
    return d > 0 ? `${name} est ${plural(d, 'salle')} plus loin` : `${name} est derrière toi`
  }
  const facts = [where('echoppe', 'l’échoppe du marchand'), where('salon', 'le salon de jeu')].filter(Boolean)
  const start = left > 0 ? `encore ${plural(left, 'salle')} avant le sas de cette aile.` : 'le sas vers l’aile suivante est tout proche.'
  const more = facts.join(', ')
  return `Un renseignement, entre nous : ${start}${more ? ` ${more[0].toUpperCase()}${more.slice(1)}.` : ''}`
}

/** Indice payant (gratuit si l'on est à court) : le passage du chemin principal clignote. */
export function giveHint() {
  const g = useGame.getState()
  const free = g.tokens < HINT_COST
  const r = g.requestHint()
  const m = useMascot.getState()
  m.closeMenu()
  const text = r === 'go' ? pick(LINES.hintGo) : r === 'back' ? pick(LINES.hintBack) : r === 'blocked' ? pick(LINES.hintBlocked) : pick(LINES.hintNone)
  m.say(free && (r === 'go' || r === 'back') ? `${text} ${pick(LINES.hintFree)}` : text, { force: true, mood: 'talk' })
}

export const hintLabel = (tokens = useGame.getState().tokens) => `Un indice (${tokens < HINT_COST ? 'gratuit' : `${HINT_COST} jetons`})`

export const offerActions = (): MascotAction[] => [
  { label: `Oui, ${hintLabel().toLowerCase()}`, run: giveHint },
  { label: 'Non merci', run: () => useMascot.getState().dismiss() },
]
