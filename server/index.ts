// Serveur du classement (défi Lasergame « Dédale ») : Node 24 + MySQL.
//   node server/index.ts          → API sur http://localhost:8787 (et le jeu compilé s'il existe)
// Variables : PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (voir .env.example),
//             ALLOWED_ORIGIN (CORS, si le jeu est hébergé ailleurs), ESIEA_LLM_KEY (Appel à Jalo).
// Au démarrage, les migrations en attente (server/migrations) sont appliquées.
//
//   GET  /api/health
//   GET  /api/media/<chemin>                  → fichier du bucket S3 (voir server/media.ts)
//   GET  /api/scores?by=score|time&limit=10   → { entries, total }
//   POST /api/scores { name, ms, rooms, clicks, tokens, doors, seed? } → { id, rank, total, score }
//   POST /api/colonel/quiz { count, years }  → { questions }  (le colonel invente son quiz, IA : voir server/colonel.ts)
//   POST /api/colonel { question, choices }  → { letter, comment }  (joker « Appel à Jalo », IA)
//
// Le score est recalculé ici : le client n'envoie que les mesures de la partie.

import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { computeScore } from '../src/score.ts'
import { askJalo, colonelEnabled, generateQuiz, parseJaloCall, parseQuizCall } from './colonel.ts'
import { createPool, dbConfig } from './db.ts'
import { mediaEnabled, serveMedia } from './media.ts'
import { migrate } from './migrate.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT ?? 8787)
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? ''
const DIST = join(ROOT, 'dist')
const MAX_BODY = 2048
const NAME_MAX = 16

// ---------- Base de données ----------
await migrate({ log: (m) => console.log(`[migrations] ${m}`) })
const db = createPool()

const COLS = 'id, name, ms, rooms, clicks, tokens, doors, score, created_at'
async function count(sql: string, params: unknown[] = []) {
  const [rows] = await db.query<RowDataPacket[]>(sql, params)
  return Number(rows[0].n)
}
const countAll = () => count('SELECT COUNT(*) AS n FROM scores')
const rankByScore = (score: number, ms: number, id: number) =>
  count('SELECT COUNT(*) AS n FROM scores WHERE score > ? OR (score = ? AND (ms < ? OR (ms = ? AND id < ?)))', [score, score, ms, ms, id])
const rankByTime = (ms: number, id: number) => count('SELECT COUNT(*) AS n FROM scores WHERE ms < ? OR (ms = ? AND id < ?)', [ms, ms, id])
async function top(by: 'score' | 'time', limit: number) {
  const order = by === 'time' ? 'ms ASC, id ASC' : 'score DESC, ms ASC, id ASC'
  const [rows] = await db.query<RowDataPacket[]>(`SELECT ${COLS} FROM scores ORDER BY ${order} LIMIT ?`, [limit])
  return rows as Row[]
}
async function insert(run: Run, score: number, at: number) {
  const [res] = await db.query<ResultSetHeader>(
    'INSERT INTO scores (name, ms, rooms, clicks, tokens, doors, seed, score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [run.name, run.ms, run.rooms, run.clicks, run.tokens, run.doors, run.seed, score, at],
  )
  return res.insertId
}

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
const MAX_COLONEL = 12 // appels à Jalo par minute et par adresse (chaque appel coûte un appel d'IA)
const MAX_QUIZ = 6 // quiz générés par minute et par adresse (un appel d'IA chacun)
const hits = new Map<string, number[]>()

// Adresse du joueur. Derrière Apache, la socket vient toujours de 127.0.0.1 : on lit X-Forwarded-For
// et on garde l'adresse publique la plus à droite (celles de gauche peuvent être inventées par le client).
const PRIVATE = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80:)/i
function clientIp(req: IncomingMessage) {
  const direct = (req.socket.remoteAddress ?? '?').replace(/^::ffff:/, '')
  if (!/^(127\.|::1$)/.test(direct)) return direct
  const chain = String(req.headers['x-forwarded-for'] ?? '')
    .split(',')
    .map((s) => s.trim().replace(/^::ffff:/, ''))
    .filter(Boolean)
  return [...chain].reverse().find((ip) => !PRIVATE.test(ip)) ?? chain[0] ?? direct
}
function limited(ip: string, bucket = 'scores', max = MAX_POSTS) {
  const now = Date.now()
  const k = `${bucket}:${ip}`
  const list = (hits.get(k) ?? []).filter((t) => now - t < WINDOW_MS)
  list.push(now)
  hits.set(k, list)
  if (hits.size > 10_000) hits.clear() // garde-fou mémoire
  return list.length > max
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

type Row = RowDataPacket & { id: number; name: string; ms: number; rooms: number; clicks: number; tokens: number; doors: number; score: number; created_at: number }
const publicEntry = (r: Row, rank: number) => ({ id: r.id, rank, name: r.name, ms: r.ms, rooms: r.rooms, clicks: r.clicks, tokens: r.tokens, doors: r.doors, score: r.score, at: Number(r.created_at) })

// Appel à Jalo : l'IA choisit une réponse parmi celles qui restent. 503 → le jeu répond lui-même, en plus simple.
async function colonel(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { error: 'Méthode non permise' })
  }
  if (!colonelEnabled()) return send(res, 503, { error: 'IA non configurée (ESIEA_LLM_KEY)' })
  if (limited(clientIp(req), 'colonel', MAX_COLONEL)) return send(res, 429, { error: 'Le général a besoin de souffler, réessayez dans une minute' })
  if (!(req.headers['content-type'] ?? '').includes('application/json')) return send(res, 415, { error: 'JSON attendu' })
  let body: unknown
  try {
    body = await readBody(req)
  } catch (e) {
    return send(res, (e as Error).message === 'too-large' ? 413 : 400, { error: 'Corps invalide' })
  }
  const call = parseJaloCall(body)
  if (!call) return send(res, 400, { error: 'Question invalide' })
  try {
    return send(res, 200, { ...(await askJalo(call)), source: 'ia' })
  } catch (e) {
    console.error('[colonel]', (e as Error).message)
    return send(res, 503, { error: 'Le général est injoignable' })
  }
}

// Le colonel invente son quiz : une requête IA par quiz. 503 → le jeu tire ses questions localement.
async function colonelQuiz(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { error: 'Méthode non permise' })
  }
  if (!colonelEnabled()) return send(res, 503, { error: 'IA non configurée (ESIEA_LLM_KEY)' })
  if (limited(clientIp(req), 'colonel-quiz', MAX_QUIZ)) return send(res, 429, { error: 'Le colonel a besoin de souffler, réessayez dans une minute' })
  if (!(req.headers['content-type'] ?? '').includes('application/json')) return send(res, 415, { error: 'JSON attendu' })
  let body: unknown
  try {
    body = await readBody(req)
  } catch (e) {
    return send(res, (e as Error).message === 'too-large' ? 413 : 400, { error: 'Corps invalide' })
  }
  const call = parseQuizCall(body)
  if (!call) return send(res, 400, { error: 'Demande de quiz invalide' })
  try {
    return send(res, 200, { questions: await generateQuiz(call), source: 'ia' })
  } catch (e) {
    console.error('[colonel/quiz]', (e as Error).message)
    return send(res, 503, { error: 'Le colonel n’a pas préparé ses questions' })
  }
}

async function api(req: IncomingMessage, res: ServerResponse, url: URL) {
  if (url.pathname === '/api/health') {
    await db.query('SELECT 1')
    return send(res, 200, { ok: true, media: mediaEnabled(), colonel: colonelEnabled() })
  }
  if (url.pathname === '/api/colonel/quiz') return colonelQuiz(req, res)
  if (url.pathname === '/api/colonel') return colonel(req, res)
  if (url.pathname.startsWith('/api/media/')) return serveMedia(req, res, url.pathname.slice('/api/media/'.length))
  if (url.pathname !== '/api/scores') return send(res, 404, { error: 'Introuvable' })

  if (req.method === 'GET') {
    const by = url.searchParams.get('by') === 'time' ? 'time' : 'score'
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 10))
    const [rows, total] = await Promise.all([top(by, limit), countAll()])
    return send(res, 200, { by, total, entries: rows.map((r, i) => publicEntry(r, i + 1)) })
  }

  if (req.method === 'POST') {
    const ip = clientIp(req)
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
    const id = await insert(run, score, at)
    const [before, beforeTime, total] = await Promise.all([rankByScore(score, run.ms, id), rankByTime(run.ms, id), countAll()])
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
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg', // musique de fond (public/assets/audio)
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

server.listen(PORT, () => {
  const { password: _pw, ssl: _ssl, ...c } = dbConfig()
  console.log(`Classement : http://localhost:${PORT}/api/scores (MySQL ${c.user}@${c.host}:${c.port}/${c.database})`)
})

// arrêt propre (systemctl restart) : on termine les requêtes puis on ferme le pool
for (const sig of ['SIGTERM', 'SIGINT'] as const) {
  process.on(sig, () => server.close(() => void db.end().finally(() => process.exit(0))))
}
