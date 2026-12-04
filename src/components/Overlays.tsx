import { useEffect, useRef, useState } from 'react'
import type { Article, ArticleKind, ItemId, StyleId, View, WingId } from '../data/views'
import { ODDS, PAIR_MULT, P_LOSE, RTP, STAKES, SYMBOLS, deNoun, pct, symbolInfo, type SpinResult, type SymbolId } from '../data/casino'
import { INTROS, ITEMS, PRODUCTS, WEAPONS, type IntroId } from '../data/items'
import type { EventChapter } from '../data/events'
import { popImage, type PopItem } from '../data/popculture'
import { EGGS, EGG_LIST } from '../data/eggs'
import { STYLES, WING_LIST } from '../data/wings'
import { mediaUrl } from '../media'
import { fetchBoard, formatTime, type Board, type Entry, type Ranking } from '../leaderboard'
import { SCORE_RULES } from '../score'
import { edgeKey, useGame } from '../store'
import { BlackjackTable } from './Blackjack'
import { Carousel } from './Carousel'
import { QuizPanel } from './Quiz'
import { MascotSettingsForm } from './MascotSettings'
import { SoundSettingsForm } from './SoundSettings'
import { ItemIcon } from './ItemIcon'
import { Pixel } from './Pixel'
import { SYMBOL_SPRITES } from '../data/sprites'
import merchantMusee from '../assets/merchant/musee.png'
import merchantModerne from '../assets/merchant/moderne.png'
import merchantFutur from '../assets/merchant/futur.png'
import merchantRuines from '../assets/merchant/ruines.png'

const KIND_LABEL: Record<ArticleKind, string> = {
  info: 'INFO',
  placeholder: 'CONTENU PROVISOIRE',
  reel: 'FAIT RÉEL',
  anticipation: 'ANTICIPATION',
  prospective: 'PROSPECTIVE',
  fiction: 'FICTION ASSUMÉE',
  culture: 'CULTURE POP & FUN FACTS',
  'culture-fiction': 'CULTURE POP IMAGINÉE',
}

function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => ref.current?.focus(), [])
  return ref
}

function CartelDialog({ article }: { article: Article }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const wide = !!(article.chapters || article.items)
  return (
    <div className="veil" onClick={close}>
      <div className={wide ? 'cartel article' : 'cartel'} role="dialog" aria-modal="true" aria-label="Cartel" onClick={(e) => e.stopPropagation()}>
        <div className="cartel-head">
          <div>
            <span className="tag">CARTEL · {KIND_LABEL[article.kind]}</span>
            <span className="cartel-title">{article.title}</span>
            <span className="cartel-meta">{article.meta}</span>
          </div>
          <button type="button" className="btn" ref={btn} onClick={close}>
            Fermer
          </button>
        </div>
        {article.chapters ? (
          <CartelChapters chapters={article.chapters} />
        ) : article.items ? (
          <CartelItems year={article.year} items={article.items} />
        ) : (
          <span className="cartel-text">{article.text}</span>
        )}
      </div>
    </div>
  )
}

// Articles complets de l'année, en carrousel : une page par paragraphe, avec son image pixel art
// (bucket S3). Plus besoin de faire défiler. Sans S3 (dev local), l'image manquante est masquée.
function CartelChapters({ chapters }: { chapters: EventChapter[] }) {
  const many = chapters.length > 1
  const pages = chapters.flatMap((c) =>
    c.paragraphs.map((p, i) => ({
      key: `${c.id}:${i}`,
      title: many ? c.title : undefined,
      node: (
        <div className="cartel-page">
          {(many || c.kind === 'anticipation' || c.secret) && (
            <h3 className="cartel-chapter-title">
              {many && c.title}
              {c.secret && <span className="cartel-badge secret">SALLE SECRÈTE</span>}
              {c.kind === 'anticipation' && <span className="cartel-badge">ANTICIPATION</span>}
            </h3>
          )}
          <img
            className="cartel-img"
            src={mediaUrl(`musee/${p.image}`)}
            alt=""
            width={1280}
            height={720}
            onError={(e) => (e.currentTarget.hidden = true)}
          />
          <p className="cartel-text">{p.text}</p>
        </div>
      ),
    })),
  )
  return <Carousel slides={pages} label="Texte de la fiche" className="cartel-carousel" />
}

// Culture pop, Internet, mèmes et fun facts : une trouvaille par page, en vignette.
const POP_COLOR: Record<string, string> = {
  MÈME: '#c0303a',
  INTERNET: '#2f7fd0',
  'JEU VIDÉO': '#6fd04a',
  ÉCRANS: '#b36bff',
  MUSIQUE: '#ff8a3c',
  SPORT: '#1f9a8a',
  SCIENCE: '#3ec7c7',
  'FUN FACT': '#ecc858',
  'EASTER EGG': '#ff5fd2',
}
function CartelItems({ year, items }: { year: number; items: PopItem[] }) {
  const pages = items.map((it, i) => ({
    key: `${i}:${it.title}`,
    title: it.title,
    node: (
      <div className={`pop-page${it.tag === 'EASTER EGG' ? ' egg' : ''}`}>
        <div className="pop-card" style={{ ['--pop' as string]: POP_COLOR[it.tag] ?? '#ecc858' }} aria-hidden="true">
          <span className="pop-year">{year}</span>
          <span className="pop-tag">{it.tag}</span>
          <span className="pop-glyph">{POP_GLYPH[it.tag] ?? '★'}</span>
          {/* vignette pixel art du bucket S3 ; tant qu'elle n'y est pas, la carte dessinée en CSS reste visible */}
          <img className="pop-img" src={mediaUrl(popImage(year, it.title))} alt="" width={320} height={320} onError={(e) => (e.currentTarget.hidden = true)} />
        </div>
        <div className="pop-body">
          <span className="cartel-badge">{it.tag}</span>
          <h3 className="pop-title">{it.title}</h3>
          <p className="cartel-text">{it.text}</p>
        </div>
      </div>
    ),
  }))
  return <Carousel slides={pages} label="Trouvailles de la salle" className="cartel-carousel" />
}
const POP_GLYPH: Record<string, string> = {
  MÈME: ':-)',
  INTERNET: 'www',
  'JEU VIDÉO': 'A+B',
  ÉCRANS: '[>]',
  MUSIQUE: '♪',
  SPORT: '1-0',
  SCIENCE: '∗',
  'FUN FACT': '!',
  'EASTER EGG': '?',
}

// Symboles des salles sur la carte, selon ce qu'on peut y faire.
const MAP_MARKS = [
  { glyph: 'E', label: 'entrée' },
  { glyph: '$', label: 'marchand' },
  { glyph: '7', label: 'machine à sous' },
  { glyph: '♠', label: 'blackjack' },
  { glyph: 'J', label: 'bureau du général' },
  { glyph: 'S', label: 'sortie' },
] as const
function roomMark(v: View, entry: string) {
  const glyph =
    v.id === entry ? 'E'
    : v.hotspots.some((h) => h.kind === 'exit') ? 'S'
    : v.stations.some((s) => s.kind === 'merchant') ? '$'
    : v.stations.some((s) => s.kind === 'slot') ? '7'
    : v.stations.some((s) => s.kind === 'blackjack') ? '♠'
    : v.host === 'desk' ? 'J'
    : null
  return MAP_MARKS.find((m) => m.glyph === glyph) ?? null
}

// Carte progressive : seulement les salles visitées et les passages empruntés.
// Elle sert à revenir sur ses pas (chemin du retour en vert), pas à trouver la suite.
function MapDialog() {
  const close = useGame((s) => s.closeOverlay)
  const museum = useGame((s) => s.museum)
  const visited = useGame((s) => s.visited)
  const edges = useGame((s) => s.edges)
  const jumps = useGame((s) => s.jumps)
  const history = useGame((s) => s.history)
  const current = useGame((s) => s.current)
  const ms = useGame((s) => s.elapsedMs)
  const btn = useFocusOnMount<HTMLButtonElement>()

  const rooms = visited.map((id) => museum.views[id])
  const xs = rooms.map((r) => r.cell.x)
  const ys = rooms.map((r) => r.cell.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const cols = Math.max(...xs) - minX + 1
  const rows = Math.max(...ys) - minY + 1
  const S = Math.max(12, Math.min(40, Math.floor(Math.min(860 / cols, 420 / rows) / 1.3)))
  const step = S * 1.3
  const pad = S / 2
  const w = pad * 2 + (cols - 1) * step + S
  const h = pad * 2 + (rows - 1) * step + S
  const cx = (v: View) => pad + (v.cell.x - minX) * step + S / 2
  const cy = (v: View) => pad + (v.cell.y - minY) * step + S / 2

  const trail = [...history, current]
  const back = new Set(trail.slice(1).map((id, i) => edgeKey(trail[i], id)))
  const here = museum.views[current]
  const r = S * 0.3

  return (
    <div className="veil veil-map" onClick={close}>
      <div className="mapdlg" role="dialog" aria-modal="true" aria-label="Carte des salles visitées et temps" onClick={(e) => e.stopPropagation()}>
        <div className="maphead">
          <span className="tag">CARTE · {visited.length} SALLE(S) VISITÉE(S)</span>
          <span className="maptime">
            <span className="tag">TEMPS</span> {formatTime(ms)}
          </span>
        </div>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
          {edges.map((e) => {
            const [a, b] = e.split('|').map((id) => museum.views[id])
            return (
              <line
                key={e}
                x1={cx(a)}
                y1={cy(a)}
                x2={cx(b)}
                y2={cy(b)}
                stroke={back.has(e) ? '#6fd04a' : '#5c4862'}
                strokeWidth={Math.max(3, S * 0.28)}
              />
            )
          })}
          {jumps.map((e) => {
            const [a, b] = e.split('|').map((id) => museum.views[id])
            return (
              <line
                key={`j${e}`}
                x1={cx(a)}
                y1={cy(a)}
                x2={cx(b)}
                y2={cy(b)}
                stroke="#b36bff"
                strokeWidth={Math.max(2, S * 0.14)}
                strokeDasharray={`${S * 0.3} ${S * 0.25}`}
              />
            )
          })}
          {rooms.map((v) => (
            <rect
              key={v.id}
              x={cx(v) - S / 2}
              y={cy(v) - S / 2}
              width={S}
              height={S}
              fill={STYLES[v.style].accent}
              stroke={v.id === current ? '#c8ff9a' : '#12050c'}
              strokeWidth={v.id === current ? 4 : 2}
            />
          ))}
          {/* ce qu'on trouve dans chaque salle visitée (sauf celle où l'on est : la flèche) */}
          {rooms
            .filter((v) => v.id !== current)
            .map((v) => {
              const mark = roomMark(v, museum.entry)
              return mark ? (
                <text key={`m${v.id}`} x={cx(v)} y={cy(v) + S * 0.22} textAnchor="middle" fontFamily="'Jersey 15', sans-serif" fontWeight={700} fontSize={S * 0.66} fill="#12050c">
                  {mark.glyph}
                </text>
              ) : null
            })}
          <polygon
            points={`0,${-r} ${r * 0.85},${r * 0.75} ${-r * 0.85},${r * 0.75}`}
            transform={`translate(${cx(here)} ${cy(here)}) rotate(${here.heading * 90})`}
            fill="#12050c"
          />
        </svg>
        <div className="legend">
          <span>
            <i className="swatch" style={{ background: '#6fd04a' }} /> chemin du retour
          </span>
          <span>
            <i className="swatch dashed" /> téléportation
          </span>
          {MAP_MARKS.map((m) => (
            <span key={m.glyph}>
              {m.glyph} : {m.label}
            </span>
          ))}
          <span>▲ : vous</span>
          {WING_LIST.map((wing) => (
            <span key={wing.id}>
              <i className="swatch" style={{ background: wing.accent }} /> {wing.name}
            </span>
          ))}
        </div>
        <ul className="sr-only">
          {rooms.map((v) => (
            <li key={v.id}>
              {v.tag} : {v.title}
              {roomMark(v, museum.entry) ? ` (${roomMark(v, museum.entry)!.label})` : ''}
              {v.id === current ? ' (vous êtes ici)' : ''}
            </li>
          ))}
        </ul>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

function LeaderboardDialog({ highlight }: { highlight?: number }) {
  const close = useGame((s) => s.closeOverlay)
  const result = useGame((s) => s.result)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const [by, setBy] = useState<Ranking>('score')
  const [board, setBoard] = useState<Board | null>(null)

  useEffect(() => {
    let live = true
    fetchBoard(by).then((b) => live && setBoard(b))
    return () => {
      live = false
    }
  }, [by])

  // ma partie : par identifiant serveur, ou par horodatage hors ligne
  const mine = (e: Entry) => (result?.id !== undefined && e.id === result.id) || (e.id === undefined && e.at === (highlight ?? result?.at))
  const entries = board?.entries ?? []
  const tab = (id: Ranking, label: string) => (
    <button type="button" role="tab" aria-selected={by === id} className={`btn ghost${by === id ? ' on' : ''}`} onClick={() => setBy(id)}>
      {label}
    </button>
  )

  return (
    <div className="veil" onClick={close}>
      <div className="cartel board" role="dialog" aria-modal="true" aria-label="Classement" onClick={(e) => e.stopPropagation()}>
        <span className="tag">
          CLASSEMENT · {board ? (board.online ? `EN LIGNE · ${board.total} PARTIE${board.total > 1 ? 'S' : ''}` : 'HORS LIGNE (CE NAVIGATEUR)') : 'CHARGEMENT…'}
        </span>
        <div className="row tabs" role="tablist" aria-label="Trier le classement">
          {tab('score', 'Meilleurs scores')}
          {tab('time', 'Meilleurs temps')}
        </div>
        {board && entries.length === 0 ? (
          <p className="cartel-text">Aucune partie enregistrée. Soyez le premier à sortir du musée !</p>
        ) : (
          <table aria-busy={!board}>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Nom</th>
                <th scope="col">Score</th>
                <th scope="col">Temps</th>
                <th scope="col">Salles</th>
                <th scope="col">Portes</th>
                <th scope="col">Clics</th>
                <th scope="col">Jetons</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={`${e.id ?? e.at}-${e.name}`} className={mine(e) ? 'me' : undefined}>
                  <td>{e.rank ?? i + 1}</td>
                  <td>{e.name}</td>
                  <td>{(e.score ?? 0).toLocaleString('fr-FR')}</td>
                  <td>{formatTime(e.ms)}</td>
                  <td>{e.rooms}</td>
                  <td>{e.doors ?? '–'}</td>
                  <td>{e.clicks}</td>
                  <td>{e.tokens ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <span className="cartel-meta">
          Score = {SCORE_RULES.base.toLocaleString('fr-FR')} − {-SCORE_RULES.perSecond} par seconde + {SCORE_RULES.perRoom} par salle + {SCORE_RULES.perDoor} par porte du temps + {SCORE_RULES.perToken} par jeton − {-SCORE_RULES.perClick} par clic.
        </span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

// Inventaire : une grille d'icônes ; un clic affiche la fiche de l'objet et son action.
// Les quatre armes (une par aile) ont toujours leur case, même avant d'être trouvées.
function InventoryDialog() {
  const close = useGame((s) => s.closeOverlay)
  const inventory = useGame((s) => s.inventory)
  const ammo = useGame((s) => s.ammo)
  const oil = useGame((s) => s.oil)
  const equipped = useGame((s) => s.equipped)
  const equip = useGame((s) => s.equip)
  const consumeItem = useGame((s) => s.consumeItem)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const has = (id: ItemId) => (inventory[id] ?? 0) > 0
  const others = (Object.keys(ITEMS) as ItemId[]).filter((id) => ITEMS[id].kind === 'consumable' && has(id))
  const [sel, setSel] = useState<ItemId | null>(equipped ?? WEAPONS.find((w) => has(w.id))?.id ?? others[0] ?? null)
  const item = sel ? ITEMS[sel] : null
  const owned = sel ? has(sel) : false

  const cell = (id: ItemId) => {
    const it = ITEMS[id]
    const known = has(id)
    const label = known
      ? `${it.name}${it.kind === 'consumable' ? `, ×${inventory[id]}` : ''}${equipped === id ? ', équipée' : ''}`
      : `Arme de l’aile ${WING_LIST[it.wing ?? 0]?.name} : pas encore trouvée`
    return (
      <button
        key={id}
        type="button"
        className={`invcell${sel === id ? ' sel' : ''}${known ? '' : ' unknown'}${equipped === id ? ' equipped' : ''}`}
        aria-pressed={sel === id}
        aria-label={label}
        title={label}
        onClick={() => setSel(id)}
      >
        {known ? <ItemIcon id={id} size={44} /> : <span className="q" aria-hidden="true">?</span>}
        {known && it.kind === 'consumable' && <span className="count">×{inventory[id]}</span>}
        {equipped === id && <span className="eq" aria-hidden="true">É</span>}
      </button>
    )
  }

  return (
    <div className="veil" onClick={close}>
      <div className="cartel inv" role="dialog" aria-modal="true" aria-label="Inventaire" onClick={(e) => e.stopPropagation()}>
        <span className="tag">INVENTAIRE</span>
        <div className="invstats">
          <span>
            Munitions <strong>{ammo}</strong>
          </span>
          <span>
            Lanterne <strong>{oil} %</strong>
          </span>
        </div>
        <div className="invgrid" aria-label="Armes, une par aile">
          {WEAPONS.map((w) => cell(w.id))}
        </div>
        {others.length > 0 && (
          <div className="invgrid" aria-label="Objets">
            {others.map(cell)}
          </div>
        )}
        <div className="invdetail" aria-live="polite">
          {item ? (
            <>
              <span className="invicon">{owned ? <ItemIcon id={item.id} size={56} /> : <span className="q">?</span>}</span>
              <div className="invtext">
                <strong>{owned ? item.name : 'Arme inconnue'}</strong>
                <span>{owned ? item.desc : `Elle se trouve au début de l’aile ${WING_LIST[item.wing ?? 0]?.name}.`}</span>
                {owned && item.kind === 'weapon' && (
                  <span className="invmeta">
                    Dégâts {item.damage} · {item.cost} munition{(item.cost ?? 1) > 1 ? 's' : ''} par tir
                  </span>
                )}
              </div>
              {owned && item.kind === 'weapon' && (
                <button type="button" className="btn ghost" disabled={equipped === item.id} onClick={() => equip(item.id)}>
                  {equipped === item.id ? 'Équipée' : 'Équiper'}
                </button>
              )}
              {owned && item.kind === 'consumable' && (
                <button type="button" className="btn ghost" onClick={() => consumeItem(item.id)}>
                  Utiliser
                </button>
              )}
            </>
          ) : (
            <p className="cartel-text">Votre sac est vide. Les armes se trouvent au début de chaque aile, l’huile dans les annexes.</p>
          )}
        </div>
        <span className="cartel-meta">I : inventaire · F ou clic droit : viser / ranger l’arme · les recharges de munitions se chargent aussitôt</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Fermer
        </button>
      </div>
    </div>
  )
}

// Description très courte d'un défi, montrée la première fois qu'on le rencontre.
function IntroDialog({ id }: { id: IntroId }) {
  const close = useGame((s) => s.closeOverlay)
  const btn = useFocusOnMount<HTMLButtonElement>()
  const intro = INTROS[id]
  return (
    <div className="veil" onClick={close}>
      <div className="cartel" role="dialog" aria-modal="true" aria-label={intro.title} onClick={(e) => e.stopPropagation()}>
        <span className="tag">DÉFI · LE CHRONOMÈTRE EST ARRÊTÉ</span>
        <span className="cartel-title">{intro.title}</span>
        <span className="cartel-text">{intro.text}</span>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Compris
        </button>
      </div>
    </div>
  )
}

// le marchand tel qu'il est dessiné dans l'échoppe de chaque aile
const MERCHANT_IMG: Record<WingId, string> = { musee: merchantMusee, moderne: merchantModerne, futur: merchantFutur, ruines: merchantRuines }

const MERCHANTS: Record<StyleId, string> = {
  ruines: 'Gaspard, pilleur de vestiges',
  musee: 'Inès, revendeuse de gadgets',
  moderne: 'Unité K-7, distributeur ambulant',
  futur: 'Oracle Pimentée, marchande de futurs',
  passage: 'Colporteur du sas',
}

function ShopDialog({ station }: { station: string }) {
  const close = useGame((s) => s.closeOverlay)
  const style = useGame((s) => s.museum.views[s.current].style)
  const theme = useGame((s) => s.museum.views[s.current].theme)
  const tokens = useGame((s) => s.tokens)
  const sold = useGame((s) => s.sold)
  const buy = useGame((s) => s.buy)
  const btn = useFocusOnMount<HTMLButtonElement>()
  return (
    <div className="veil" onClick={close}>
      <div className="cartel shop" role="dialog" aria-modal="true" aria-label="Marchand" onClick={(e) => e.stopPropagation()}>
        <div className="shophead">
          <img className="shop-merchant" src={MERCHANT_IMG[theme]} alt="" width={84} height={88} />
          <div>
            <span className="tag">MARCHAND · {STYLES[style].name.toUpperCase()}</span>
            <span className="cartel-title">{MERCHANTS[style]}</span>
            <span className="purse">
              <Pixel rows={SYMBOL_SPRITES.jeton} size={18} /> {tokens} jetons
            </span>
          </div>
        </div>
        <ul className="invlist">
          {PRODUCTS.map((p) => {
            const left = p.stock - (sold[`${station}:${p.id}`] ?? 0)
            const reason = left <= 0 ? 'Épuisé' : tokens < p.price ? 'Trop cher' : null
            return (
              <li key={p.id}>
                <span className="invicon">{p.item ? <ItemIcon id={p.item} size={40} /> : p.id === 'munitions' ? <ItemIcon id="energie" size={40} /> : <Pixel rows={HOURGLASS} size={40} />}</span>
                <span className="invtext">
                  <strong>
                    {p.name} · {p.price} jetons
                  </strong>
                  <span>
                    {p.desc} Stock : {Math.max(0, left)}.
                  </span>
                </span>
                <button
                  type="button"
                  className="btn ghost"
                  disabled={reason !== null}
                  aria-label={`Acheter ${p.name} pour ${p.price} jetons${reason ? ` (${reason.toLowerCase()})` : ''}`}
                  onClick={() => buy(station, p.id)}
                >
                  {reason ?? 'Acheter'}
                </button>
              </li>
            )
          })}
        </ul>
        <button type="button" className="btn" ref={btn} onClick={close}>
          Au revoir
        </button>
      </div>
    </div>
  )
}

const HOURGLASS = ['GGGGGGGG', '.GYYYYG.', '..GYYG..', '...GG...', '...GG...', '..GwYG..', '.GYYYYG.', 'GGGGGGGG']

const SPIN_STOPS = [600, 900, 1200] // arrêt de chaque rouleau (ms)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function resultText(r: SpinResult): string {
  if (r.kind === 'triple') return `Trois ${symbolInfo(r.symbol!).plural} ! +${r.payout} jetons`
  if (r.kind === 'pair') return `Une paire ${deNoun(symbolInfo(r.symbol!).plural)} : mise remboursée (+${r.payout})`
  return 'Perdu : la maison garde la mise.'
}

function SlotDialog() {
  const close = useGame((s) => s.closeOverlay)
  const tokens = useGame((s) => s.tokens)
  const spin = useGame((s) => s.spin)
  const award = useGame((s) => s.award)
  const [stake, setStake] = useState(STAKES[0])
  const [reels, setReels] = useState<SymbolId[]>(['jalapeno', 'robot', 'fusee'])
  const [stopped, setStopped] = useState(3) // nombre de rouleaux arrêtés
  const [message, setMessage] = useState('Choisissez une mise puis lancez.')
  const [last, setLast] = useState<SpinResult | null>(null)
  const timers = useRef<number[]>([])
  const btn = useFocusOnMount<HTMLButtonElement>()
  const spinning = stopped < 3

  // fermer la machine en cours de partie annule les animations (le gain est alors versé tout de suite)
  const pending = useRef<(() => void) | null>(null)
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      pending.current?.()
    },
    [],
  )

  const onClose = () => {
    if (!spinning) close()
  }

  const launch = () => {
    const res = spin(stake)
    if (!res) return
    setLast(null)
    const settle = () => {
      pending.current = null
      setReels(res.reels)
      setStopped(3)
      setLast(res)
      setMessage(resultText(res))
      if (res.payout > 0) award(res.payout)
    }
    pending.current = () => {
      if (res.payout > 0) award(res.payout)
    }
    if (reducedMotion()) return settle()
    setStopped(0)
    setMessage('Les rouleaux tournent…')
    let done = 0 // rouleaux arrêtés
    const tick = () => {
      setReels((rs) => rs.map((sym, i) => (i < done ? res.reels[i] : SYMBOLS[(SYMBOLS.findIndex((s) => s.id === sym) + 1 + i) % SYMBOLS.length].id)))
      timers.current.push(window.setTimeout(tick, 70))
    }
    tick()
    SPIN_STOPS.forEach((ms, i) => {
      timers.current.push(
        window.setTimeout(() => {
          done = i + 1
          if (i < 2) {
            setReels((rs) => rs.map((sym, k) => (k <= i ? res.reels[k] : sym)))
            setStopped(i + 1)
          } else {
            timers.current.forEach((t) => window.clearTimeout(t))
            timers.current = []
            settle()
          }
        }, ms),
      )
    })
  }

  return (
    <div className="veil" onClick={onClose}>
      <div className="cartel slotdlg" role="dialog" aria-modal="true" aria-label="Machine à sous du temps" onClick={(e) => e.stopPropagation()}>
        <span className="tag">MACHINE À SOUS DU TEMPS · JEU SANS ARGENT RÉEL</span>
        <div className={`reels${last && last.payout > stake ? ' win' : ''}`} aria-hidden="true">
          {reels.map((sym, i) => (
            <div key={i} className={`reel${i >= stopped ? ' spin' : ''}`}>
              <Pixel rows={SYMBOL_SPRITES[sym]} size={64} />
            </div>
          ))}
        </div>
        <p className="slotmsg" role="status" aria-live="polite">
          {message}
        </p>
        <div className="row stakes" role="group" aria-label="Mise">
          <span className="purse">
            <Pixel rows={SYMBOL_SPRITES.jeton} size={18} /> {tokens} jetons
          </span>
          {STAKES.map((v) => (
            <button
              key={v}
              type="button"
              className={`btn ghost${stake === v ? ' on' : ''}`}
              aria-pressed={stake === v}
              disabled={spinning}
              onClick={() => setStake(v)}
            >
              Mise {v}
            </button>
          ))}
          <button type="button" className="btn" disabled={spinning || tokens < stake} onClick={launch}>
            Lancer ({stake})
          </button>
        </div>
        <table className="odds">
          <caption>Chances par tour (affichées en toute transparence)</caption>
          <thead>
            <tr>
              <th scope="col">Combinaison</th>
              <th scope="col">Gain</th>
              <th scope="col">Chance</th>
            </tr>
          </thead>
          <tbody>
            {ODDS.map((o) => (
              <tr key={o.id}>
                <td>
                  <Pixel rows={SYMBOL_SPRITES[o.id]} size={16} /> ×3 {o.plural}
                </td>
                <td>×{o.triple}</td>
                <td>{pct(o.pTriple, 2)}</td>
              </tr>
            ))}
            <tr>
              <td>Une paire</td>
              <td>×{PAIR_MULT}</td>
              <td>{pct(ODDS.reduce((n, o) => n + o.pPair, 0))}</td>
            </tr>
            <tr>
              <td>Rien</td>
              <td>×0</td>
              <td>{pct(P_LOSE)}</td>
            </tr>
          </tbody>
        </table>
        <span className="cartel-meta">
          Retour moyen ≈ {pct(RTP)} de la mise : sur la durée, la maison garde ≈ {pct(1 - RTP)}.
        </span>
        <button type="button" className="btn" ref={btn} disabled={spinning} onClick={onClose}>
          Quitter la machine
        </button>
      </div>
    </div>
  )
}

function PauseDialog() {
  const close = useGame((s) => s.closeOverlay)
  const reset = useGame((s) => s.reset)
  const openLeaderboard = useGame((s) => s.openLeaderboard)
  const eggs = useGame((s) => s.eggs)
  const btn = useFocusOnMount<HTMLButtonElement>()
  return (
    <div className="veil" onClick={close}>
      <div className="cartel pause" role="dialog" aria-modal="true" aria-label="Pause" onClick={(e) => e.stopPropagation()}>
        <span className="tag">PAUSE · LE CHRONOMÈTRE EST ARRÊTÉ</span>
        <span className="cartel-title">Musée de Jalapeville</span>
        <div className="settings-row">
          <SoundSettingsForm />
          <MascotSettingsForm />
        </div>
        <span className="cartel-meta">Portes du temps : leur badge change toutes les 3 s (calme, miroir, téléport, saut ±).</span>
        <span className="cartel-meta">Jetons : fiches lues, nouvelles ailes, passages dérobés. Jeu sans argent réel.</span>
        <span className="cartel-meta">Sortie : le colonel garde la porte et pose des questions sur le musée. Jalo, aidé d’une IA, peut vous souffler la réponse.</span>
        <span className="cartel-meta">H ou Ctrl+K : appeler le général Jalo (indice, aide)</span>
        <span className="cartel-meta">M : carte · I : inventaire · F / clic droit : viser · Retour arrière : demi-tour · S : son · Échap : pause</span>
        <span className="cartel-meta">
          Easter eggs trouvés : {eggs.length} / {EGG_LIST.length}
          {eggs.length === 0 && ' · des indices se cachent dans les fiches des salles annexes'}
        </span>
        {eggs.length > 0 && (
          <span className="eggs-found">
            {eggs.map((id) => (
              <span key={id}>{EGGS[id].name}</span>
            ))}
          </span>
        )}
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => openLeaderboard()}>
            Classement
          </button>
          <button type="button" className="btn ghost" onClick={reset}>
            Abandonner
          </button>
          <button type="button" className="btn" ref={btn} onClick={close}>
            Reprendre
          </button>
        </div>
      </div>
    </div>
  )
}

export function Overlays() {
  const overlay = useGame((s) => s.overlay)
  if (!overlay) return null
  switch (overlay.type) {
    case 'cartel':
      return <CartelDialog article={overlay.article} />
    case 'map':
      return <MapDialog />
    case 'leaderboard':
      return <LeaderboardDialog highlight={overlay.highlight} />
    case 'pause':
      return <PauseDialog />
    case 'inventory':
      return <InventoryDialog />
    case 'intro':
      return <IntroDialog id={overlay.id} />
    case 'shop':
      return <ShopDialog station={overlay.station} />
    case 'slot':
      return <SlotDialog />
    case 'blackjack':
      return <BlackjackTable />
    case 'quiz':
      return <QuizPanel room={overlay.room} />
  }
}

