// Serveur du classement (défi Lasergame « Dédale ») : Node 24 sans dépendance.
//   node server/index.ts          → API sur http://localhost:8787 (et le jeu compilé s'il existe)
// Variables : PORT, SCORES_DB (fichier SQLite), ALLOWED_ORIGIN (CORS, si le jeu est hébergé ailleurs).
//
//   GET  /api/health
//   GET  /api/scores?by=score|time&limit=10   → { entries, total }
//   POST /api/scores { name, ms, rooms, clicks, tokens, doors, seed? } → { id, rank, total, score }
//
// Le score est recalculé ici : le client n'envoie que les mesures de la partie.

import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { computeScore } from '../src/score.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT ?? 8787)
const DB_PATH = process.env.SCORES_DB ?? join(ROOT, 'server', 'data', 'scores.sqlite')
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? ''
const DIST = join(ROOT, 'dist')
const MAX_BODY = 2048
const NAME_MAX = 16

// ---------- Base de données ----------
mkdirSync(dirname(DB_PATH), { recursive: true })
const db = new DatabaseSync(DB_PATH)
db.exec(`
  CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ms INTEGER NOT NULL,
    rooms INTEGER NOT NULL,
    clicks INTEGER NOT NULL,
    tokens INTEGER NOT NULL,
    doors INTEGER NOT NULL,
    seed INTEGER,
    score INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS scores_by_score ON scores (score DESC, ms ASC, id ASC);
  CREATE INDEX IF NOT EXISTS scores_by_time ON scores (ms ASC, id ASC);
`)
const insert = db.prepare(
  'INSERT INTO scores (name, ms, rooms, clicks, tokens, doors, seed, score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
)
const countAll = db.prepare('SELECT COUNT(*) AS n FROM scores')
const rankByScore = db.prepare('SELECT COUNT(*) AS n FROM scores WHERE score > ? OR (score = ? AND (ms < ? OR (ms = ? AND id < ?)))')
const rankByTime = db.prepare('SELECT COUNT(*) AS n FROM scores WHERE ms < ? OR (ms = ? AND id < ?)')
const topByScore = db.prepare('SELECT id, name, ms, rooms, clicks, tokens, doors, score, created_at FROM scores ORDER BY score DESC, ms ASC, id ASC LIMIT ?')
const topByTime = db.prepare('SELECT id, name, ms, rooms, clicks, tokens, doors, score, created_at FROM scores ORDER BY ms ASC, id ASC LIMIT ?')

// ---------- Validation ----------
type Run = { name: string; ms: number; rooms: number; clicks: number; tokens: number; doors: number; seed: number | null }

const int = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null)

function parseRun(body: unknown): Run | string {
  if (!body || typeof body !== 'object') return 'Corps JSON attendu'
  const b = body as Record<string, unknown>
  // nom : lettres, chiffres, espaces et ponctuation simple ; pas de caractères de contrôle
  const name = typeof b.name === 'string' ? b.name.normalize('NFC').replace(/[\p{C}]/gu, '').trim().slice(0, NAME_MAX) : ''
  if (!name) return 'Nom manquant'
  const ms = int(b.ms, 1000, 36_000_000) // de 1 s à 10 h
  const rooms = int(b.rooms, 1, 1000)
  const clicks = int(b.clicks, 0, 1_000_000)
  const tokens = int(b.tokens, 0, 1_000_000)
  const doors = int(b.doors ?? 0, 0, 10_000)
  const seed = b.seed === undefined || b.seed === null ? null : int(b.seed, 0, 2 ** 32)
  if (ms === null || rooms === null || clicks === null || tokens === null || doors === null) return 'Mesures invalides'
  if (b.seed !== undefined && b.seed !== null && seed === null) return 'Graine invalide'
  if (clicks + 1 < rooms) return 'Partie incohérente' // chaque salle demande au moins une action
  return { name, ms, rooms, clicks, tokens, doors, seed }
}

// ---------- Limitation du débit (par adresse, en mémoire) ----------
const WINDOW_MS = 60_000
const MAX_POSTS = 10
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 10_000) hits.clear() // garde-fou mémoire
  return list.length > MAX_POSTS
}

// ---------- HTTP ----------
function send(res: ServerResponse, status: number, data: unknown) {
  const body = JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(body)
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((ok, fail) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > MAX_BODY) {
        // on cesse de lire, mais on laisse la connexion ouverte pour répondre 413
        req.removeAllListeners('data')
        req.resume()
        fail(new Error('too-large'))
        return
      }
      chunks.push(c)
    })
    req.on('end', () => {
      try {
        ok(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        fail(new Error('bad-json'))
      }
    })
    req.on('error', fail)
  })
}

type Row = { id: number; name: string; ms: number; rooms: number; clicks: number; tokens: number; doors: number; score: number; created_at: number }
const publicEntry = (r: Row, rank: number) => ({ id: r.id, rank, name: r.name, ms: r.ms, rooms: r.rooms, clicks: r.clicks, tokens: r.tokens, doors: r.doors, score: r.score, at: r.created_at })

async function api(req: IncomingMessage, res: ServerResponse, url: URL) {
  if (url.pathname === '/api/health') return send(res, 200, { ok: true })
  if (url.pathname !== '/api/scores') return send(res, 404, { error: 'Introuvable' })

  if (req.method === 'GET') {
    const by = url.searchParams.get('by') === 'time' ? 'time' : 'score'
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 10))
    const rows = (by === 'time' ? topByTime : topByScore).all(limit) as Row[]
    const { n } = countAll.get() as { n: number }
    return send(res, 200, { by, total: n, entries: rows.map((r, i) => publicEntry(r, i + 1)) })
  }

  if (req.method === 'POST') {
    const ip = req.socket.remoteAddress ?? '?'
    if (limited(ip)) return send(res, 429, { error: 'Trop de scores envoyés, réessayez dans une minute' })
    if (!(req.headers['content-type'] ?? '').includes('application/json')) return send(res, 415, { error: 'JSON attendu' })
    let body: unknown
    try {
      body = await readBody(req)
    } catch (e) {
      return send(res, (e as Error).message === 'too-large' ? 413 : 400, { error: 'Corps invalide' })
    }
    const run = parseRun(body)
    if (typeof run === 'string') return send(res, 400, { error: run })
    const score = computeScore(run)
    const at = Date.now()
    const { lastInsertRowid } = insert.run(run.name, run.ms, run.rooms, run.clicks, run.tokens, run.doors, run.seed, score, at)
    const id = Number(lastInsertRowid)
    const { n: before } = rankByScore.get(score, score, run.ms, run.ms, id) as { n: number }
    const { n: beforeTime } = rankByTime.get(run.ms, run.ms, id) as { n: number }
    const { n: total } = countAll.get() as { n: number }
    return send(res, 201, { id, rank: before + 1, rankTime: beforeTime + 1, total, score, at })
  }

  res.setHeader('Allow', 'GET, POST')
  return send(res, 405, { error: 'Méthode non permise' })
}

// Fichiers du jeu compilé (npm run build), pour héberger le tout en un seul processus.
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
}
function serveStatic(res: ServerResponse, url: URL) {
  if (!existsSync(DIST)) return send(res, 404, { error: 'Jeu non compilé : lancez npm run build' })
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '')
  let file = resolve(DIST, rel)
  if (file !== DIST && !file.startsWith(DIST + sep)) return send(res, 403, { error: 'Interdit' })
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html')
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': file.includes(`${sep}assets${sep}`) && !file.includes(`${sep}views${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  })
  createReadStream(file).pipe(res)
}

const server = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (ALLOWED_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN)
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (url.pathname.startsWith('/api/')) {
    api(req, res, url).catch((e: unknown) => {
      console.error(e)
      if (!res.headersSent) send(res, 500, { error: 'Erreur du serveur' })
    })
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Méthode non permise' })
  serveStatic(res, url)
})

server.listen(PORT, () => console.log(`Classement : http://localhost:${PORT}/api/scores (base ${DB_PATH})`))
