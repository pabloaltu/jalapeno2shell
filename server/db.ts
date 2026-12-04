// Connexion MySQL partagée par le serveur et les migrations.
// Variables : DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (voir .env.example),
//             DB_SSL_CA : chemin du certificat CA du serveur MySQL (ca.pem) pour vérifier sa clé.
// La connexion est toujours chiffrée (TLS) : MySQL 8.4 l'exige pour son mode d'authentification.
import { readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'

function ssl() {
  const ca = process.env.DB_SSL_CA
  // Avec le CA : chaîne vérifiée. Le certificat auto-généré par MySQL ne porte pas
  // l'adresse IP du serveur, d'où la vérification du nom désactivée.
  if (ca) return { ca: readFileSync(ca, 'utf8'), checkServerIdentity: () => undefined }
  // Sans CA (développement local) : chiffré mais non vérifié.
  return { rejectUnauthorized: false }
}

export function dbConfig() {
  return {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'jalapeville',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'jalapeville',
    ssl: ssl(),
  }
}

export function createPool() {
  return mysql.createPool({
    ...dbConfig(),
    connectionLimit: 10,
    waitForConnections: true,
    // created_at et seed sont des BIGINT : on les relit comme des nombres JS
    supportBigNumbers: true,
    bigNumberStrings: false,
  })
}
