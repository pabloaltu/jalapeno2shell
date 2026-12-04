// Connexion MySQL partagée par le serveur et les migrations.
// Variables : DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (voir .env.example).
import mysql from 'mysql2/promise'

export function dbConfig() {
  return {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'jalapeville',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'jalapeville',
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
