// Médias du jeu stockés dans le bucket S3 d'esiea.cloud (privé), servis par l'API :
//   GET /api/media/<chemin>  →  objet S3_PREFIX + <chemin> du bucket S3_BUCKET
// Variables : S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_PREFIX (prod/ ou preprod/),
//             S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY.
// Seuls les images, sons, vidéos et polices sont servis (jamais de HTML ni de script).
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname } from 'node:path'
import type { Readable } from 'node:stream'
import { GetObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3'

const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
}

const BUCKET = process.env.S3_BUCKET ?? ''
const PREFIX = process.env.S3_PREFIX ?? ''
const s3 =
  BUCKET && process.env.S3_ACCESS_KEY_ID
    ? new S3Client({
        endpoint: process.env.S3_ENDPOINT ?? 'https://bucket.esiea.cloud',
        region: process.env.S3_REGION ?? 'ivry',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        },
      })
    : null

export const mediaEnabled = () => s3 !== null

function fail(res: ServerResponse, status: number, error: string) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify({ error }))
}

/** Chemin demandé → clé S3, ou null s'il est invalide (pas de .., pas de caractères de contrôle). */
export function mediaKey(rawPath: string): string | null {
  let path: string
  try {
    path = decodeURIComponent(rawPath)
  } catch {
    return null
  }
  if (!path || path.length > 512 || /[\p{C}\\]/u.test(path)) return null
  const parts = path.split('/')
  if (parts.some((p) => p === '' || p === '.' || p === '..')) return null
  if (!TYPES[extname(path).toLowerCase()]) return null
  return PREFIX + path
}

export async function serveMedia(req: IncomingMessage, res: ServerResponse, rawPath: string) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return fail(res, 405, 'Méthode non permise')
  }
  if (!s3) return fail(res, 503, 'Stockage des médias non configuré')
  const key = mediaKey(rawPath)
  if (!key) return fail(res, 404, 'Introuvable')

  try {
    const obj = await s3.send(
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: key,
        IfNoneMatch: req.headers['if-none-match'],
        Range: req.headers.range, // lecture partielle pour l'audio / la vidéo
      }),
    )
    const headers: Record<string, string> = {
      'Content-Type': TYPES[extname(key).toLowerCase()],
      'Cache-Control': 'public, max-age=86400',
      'Accept-Ranges': 'bytes',
      // un SVG ouvert seul ne peut exécuter aucun script
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    }
    if (obj.ContentLength !== undefined) headers['Content-Length'] = String(obj.ContentLength)
    if (obj.ETag) headers.ETag = obj.ETag
    if (obj.LastModified) headers['Last-Modified'] = obj.LastModified.toUTCString()
    if (obj.ContentRange) headers['Content-Range'] = obj.ContentRange
    res.writeHead(obj.ContentRange ? 206 : 200, headers)
    const body = obj.Body as Readable | undefined
    if (req.method === 'HEAD' || !body) {
      body?.destroy()
      res.end()
      return
    }
    body.on('error', () => res.destroy())
    body.pipe(res)
  } catch (e) {
    const status = e instanceof S3ServiceException ? e.$metadata.httpStatusCode : undefined
    if (status === 304) {
      res.writeHead(304, { 'Cache-Control': 'public, max-age=86400' })
      res.end()
      return
    }
    if (status === 404 || status === 403) return fail(res, 404, 'Introuvable')
    if (status === 416) return fail(res, 416, 'Plage invalide')
    throw e
  }
}
