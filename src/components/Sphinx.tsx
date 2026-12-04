import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ANSWER_MAX, ANSWER_MIN, SPHINX_PENALTY_MS, questionText, type SphinxQuestion } from '../data/sphinx'
import { SPHINX } from '../data/sprites'
import { askSphinx, type Verdict } from '../sphinx'
import { useGame } from '../store'
import { Pixel } from './Pixel'

// Le Sphinx, père de Jalapeño, garde la porte de sortie. Une question sur la visite, une réponse
// libre en texte, un verdict de l'IA. Le chronomètre est arrêté pendant toute la rencontre.
export function SphinxDialog() {
  const close = useGame((s) => s.closeOverlay)
  const finish = useGame((s) => s.finish)
  const verdictOf = useGame((s) => s.sphinxVerdict)
  const next = useGame((s) => s.sphinx.question) // après un refus : la question suivante
  const fails = useGame((s) => s.sphinx.fails)
  const [question, setQuestion] = useState<SphinxQuestion | null>(next)
  const [round, setRound] = useState(fails) // nombre d'échecs au moment où la question affichée a été posée
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if (!verdict) field.current?.focus()
  }, [verdict, question])

  if (!question) return null
  const ready = answer.trim().length >= ANSWER_MIN

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!ready || busy) return
    setBusy(true)
    const v = await askSphinx(question, answer.trim())
    if (!alive.current) return // fenêtre fermée pendant le jugement : la réponse est ignorée
    verdictOf(v.accepted)
    setVerdict(v)
    setBusy(false)
  }

  const onKey = (e: KeyboardEvent) => {
    // Entrée envoie la réponse, Maj+Entrée va à la ligne
    if (e.key === 'Enter' && !e.shiftKey) void submit(e)
  }

  const retry = () => {
    setQuestion(next)
    setRound(fails)
    setAnswer('')
    setVerdict(null)
  }

  const intro = round === 0 ? 'Je suis le Sphinx, père de Jalapeño. Nul ne franchit cette porte sans avoir répondu à ma question.' : 'Tu reviens ? Soit. Voici une autre question.'

  return (
    <div className="veil">
      <div className="cartel sphinx" role="dialog" aria-modal="true" aria-labelledby="sphinx-title">
        <div className="sphinx-head">
          <div className="sphinx-portrait">
            <Pixel rows={SPHINX} size={150} title="Le Sphinx, père de Jalapeño" />
          </div>
          <div className="sphinx-body">
            <span className="tag">LE SPHINX · GARDIEN DE LA SORTIE · LE CHRONOMÈTRE EST ARRÊTÉ</span>
            <span className="cartel-title" id="sphinx-title">
              Halte, voyageur !
            </span>
            <span className="cartel-text">{intro}</span>
            <p className="sphinx-question">{questionText(question)}</p>
          </div>
        </div>

        {!verdict && (
          <form className="sphinx-form" onSubmit={submit}>
            <label className="field">
              <span>Ta réponse</span>
              <textarea ref={field} rows={3} value={answer} maxLength={ANSWER_MAX} disabled={busy} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onKey} />
            </label>
            <div className="row sphinx-row">
              <span className="cartel-meta sphinx-count" role="status" aria-live="polite">
                {busy ? 'Le Sphinx réfléchit…' : `${answer.length}/${ANSWER_MAX} · Entrée : répondre · refus = +${SPHINX_PENALTY_MS / 1000} s`}
              </span>
              <button type="button" className="btn ghost" onClick={close} disabled={busy}>
                Retourner au musée
              </button>
              <button type="submit" className="btn" disabled={!ready || busy}>
                Répondre au Sphinx
              </button>
            </div>
          </form>
        )}

        {verdict && (
          <div className="sphinx-form">
            <p className={`sphinx-verdict ${verdict.accepted ? 'ok' : 'ko'}`} role="status" aria-live="polite">
              <span className="tag">{verdict.accepted ? 'RÉPONSE ACCEPTÉE' : `RÉPONSE REFUSÉE · +${SPHINX_PENALTY_MS / 1000} S`}</span>
              {verdict.comment}
            </p>
            {verdict.source === 'local' && <span className="cartel-meta">L’IA du Sphinx est injoignable : jugement simplifié, par mots-clés.</span>}
            <div className="row">
              {verdict.accepted ? (
                <button type="button" className="btn" autoFocus onClick={finish}>
                  Franchir la porte
                </button>
              ) : (
                <>
                  <button type="button" className="btn ghost" onClick={close}>
                    Retourner au musée
                  </button>
                  <button type="button" className="btn" autoFocus onClick={retry}>
                    Nouvelle question
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
