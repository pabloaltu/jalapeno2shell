// Classement : d'abord le serveur (défi Lasergame : classement serveur), sinon une copie
// locale (localStorage) pour jouer hors ligne. Le score est recalculé par le serveur.
import { computeScore } from './score'

export interface Entry {
  id?: number // identifiant côté serveur
  rank?: number
  name: string
  ms: number
  rooms: number
  clicks: number
  tokens?: number // jetons en fin de partie (absent des anciennes entrées)
  doors?: number // portes du temps franchies avec un effet
  score?: number
  at: number // horodatage, sert aussi d'identifiant local
}

export type Ranking = 'score' | 'time'

export interface Board {
  entries: Entry[]
  total: number
  online: boolean
}

export interface Submitted {
  rank: number // rang au score
  rankTime: number // rang au temps
  total: number
  score: number
  id?: number
  online: boolean
}

const KEY = 'jalapeno2shell:leaderboard'
const MAX_KEPT = 50
const API = `${import.meta.env.VITE_API_URL ?? ''}/api/scores`
const TIMEOUT_MS = 4000

const scoreOf = (e: Entry) => e.score ?? computeScore({ ms: e.ms, rooms: e.rooms, clicks: e.clicks, tokens: e.tokens ?? 0, doors: e.doors ?? 0 })
const byTime = (a: Entry, b: Entry) => a.ms - b.ms || a.at - b.at
const byScore = (a: Entry, b: Entry) => scoreOf(b) - scoreOf(a) || byTime(a, b)

// ---------- Copie locale ----------
export function loadEntries(by: Ranking = 'time'): Entry[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((e): e is Entry => typeof e?.name === 'string' && typeof e?.ms === 'number' && typeof e?.at === 'number')
      .map((e) => ({ ...e, score: scoreOf(e) }))
      .sort(by === 'score' ? byScore : byTime)
  } catch {
    return []
  }
}

/** Enregistre localement et renvoie les rangs locaux (1 = meilleur). */
export function addEntry(entry: Entry): { rank: number; rankTime: number; total: number } {
  const all = [...loadEntries('time'), { ...entry, score: scoreOf(entry) }].sort(byTime).slice(0, MAX_KEPT)
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* stockage indisponible : le rang reste calculé en mémoire */
  }
  const same = (e: Entry) => e.at === entry.at && e.name === entry.name
  return { rank: [...all].sort(byScore).findIndex(same) + 1, rankTime: all.findIndex(same) + 1, total: all.length }
}

// ---------- Serveur ----------
async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController()
  const t = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as T
  } finally {
    window.clearTimeout(t)
  }
}

/** Envoie la partie au serveur ; en cas d'échec, garde le classement local. */
export async function submitScore(entry: Entry, seed?: number): Promise<Submitted> {
  const local = addEntry(entry)
  try {
    const r = await call<{ id: number; rank: number; rankTime: number; total: number; score: number }>(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: entry.name, ms: Math.round(entry.ms), rooms: entry.rooms, clicks: entry.clicks, tokens: entry.tokens ?? 0, doors: entry.doors ?? 0, seed }),
    })
    return { ...r, online: true }
  } catch {
    return { ...local, score: scoreOf(entry), online: false }
  }
}

/** Les meilleurs de chaque classement : en ligne si possible, sinon la copie locale. */
export async function fetchBoard(by: Ranking, limit = 10): Promise<Board> {
  try {
    const r = await call<{ total: number; entries: Entry[] }>(`${API}?by=${by}&limit=${limit}`)
    return { entries: r.entries, total: r.total, online: true }
  } catch {
    const all = loadEntries(by)
    return { entries: all.slice(0, limit).map((e, i) => ({ ...e, rank: i + 1 })), total: all.length, online: false }
  }
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 100))
  const tenths = total % 10
  const s = Math.floor(total / 10) % 60
  const m = Math.floor(total / 600)
  return `${m}:${String(s).padStart(2, '0')}.${tenths}`
}
