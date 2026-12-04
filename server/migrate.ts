// Migrations de la base : chaque fichier server/migrations/NNN_description.sql est
// appliqué une seule fois, dans l'ordre des noms, et noté dans la table schema_migrations.
//
//   npm run migrate              → applique les migrations en attente
//   npm run migrate -- --status  → liste les migrations appliquées / en attente
//
// Pour changer le schéma : ajoutez un NOUVEAU fichier (ex. 002_add_country.sql),
// ne modifiez jamais un fichier déjà appliqué.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql, { type RowDataPacket } from 'mysql2/promise'
import { dbConfig } from './db.ts'

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'migrations')

export async function migrate({ statusOnly = false, log = console.log } = {}) {
  // multipleStatements : un fichier peut contenir plusieurs requêtes
  const conn = await mysql.createConnection({ ...dbConfig(), multipleStatements: true })
  try {
    await conn.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) NOT NULL PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`)
    // un seul déploiement à la fois applique les migrations
    await conn.query("SELECT GET_LOCK('schema_migrations', 60)")

    const [rows] = await conn.query<RowDataPacket[]>('SELECT version FROM schema_migrations')
    const done = new Set(rows.map((r) => r.version as string))
    const files = readdirSync(DIR).filter((f) => /^\d+_.+\.sql$/.test(f)).sort()
    const pending = files.filter((f) => !done.has(f))

    if (statusOnly) {
      for (const f of files) log(`${done.has(f) ? '[x]' : '[ ]'} ${f}`)
      return pending
    }
    for (const f of pending) {
      log(`→ ${f}`)
      await conn.query(readFileSync(join(DIR, f), 'utf8'))
      await conn.query('INSERT INTO schema_migrations (version) VALUES (?)', [f])
    }
    log(pending.length ? `${pending.length} migration(s) appliquée(s)` : 'Base à jour')
    return pending
  } finally {
    await conn.query("SELECT RELEASE_LOCK('schema_migrations')").catch(() => {})
    await conn.end()
  }
}

// Lancé directement : node server/migrate.ts
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  migrate({ statusOnly: process.argv.includes('--status') }).catch((e: unknown) => {
    console.error(e)
    process.exit(1)
  })
}
