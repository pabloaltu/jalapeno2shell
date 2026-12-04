// Envoi de la réponse au Sphinx. L'IA (serveur) juge ; si elle est injoignable, le jeu juge
// lui-même avec des mots-clés (plus strict sur la forme, mais on n'est jamais bloqué à la sortie).
import { localJudge, type SphinxQuestion } from './data/sphinx'

export interface Verdict {
  accepted: boolean
  comment: string
  source: 'ia' | 'local'
}

const API = `${import.meta.env.VITE_API_URL ?? ''}/api/sphinx`
const TIMEOUT_MS = 20_000

export async function askSphinx(question: SphinxQuestion, answer: string): Promise<Verdict> {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(String(res.status))
    const v = (await res.json()) as Partial<Verdict>
    if (typeof v.accepted !== 'boolean') throw new Error('verdict')
    return { accepted: v.accepted, comment: typeof v.comment === 'string' ? v.comment : '', source: 'ia' }
  } catch {
    return { ...localJudge(question, answer), source: 'local' }
  }
}
