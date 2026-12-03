// Classement local (localStorage). L'API est volontairement minimale pour pouvoir
// être remplacée plus tard par un appel serveur (défi Lasergame : classement serveur).

export interface Entry {
  name: string
  ms: number
  rooms: number
  clicks: number
  tokens?: number // jetons en fin de partie (absent des anciennes entrées)
  doors?: number // portes du temps franchies avec un effet
  at: number // horodatage, sert aussi d'identifiant
}

const KEY = 'jalapeno2shell:leaderboard'
const MAX_KEPT = 50

const sorted = (list: Entry[]) => [...list].sort((a, b) => a.ms - b.ms || a.at - b.at)

export function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return sorted(
      parsed.filter(
        (e): e is Entry =>
          typeof e?.name === 'string' && typeof e?.ms === 'number' && typeof e?.at === 'number',
      ),
    )
  } catch {
    return []
  }
}

/** Enregistre un temps et renvoie son rang (1 = meilleur). */
export function addEntry(entry: Entry): number {
  const all = sorted([...loadEntries(), entry]).slice(0, MAX_KEPT)
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* stockage indisponible : le rang reste calculé en mémoire */
  }
  return all.findIndex((e) => e.at === entry.at && e.name === entry.name) + 1
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 100))
  const tenths = total % 10
  const s = Math.floor(total / 10) % 60
  const m = Math.floor(total / 600)
  return `${m}:${String(s).padStart(2, '0')}.${tenths}`
}
