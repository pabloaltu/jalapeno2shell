import { useEffect, useRef } from 'react'
import { quizReady, useQuiz, type Joker } from '../quiz'
import { useGame } from '../store'
import { JaloSprite } from './Jalo'

// Le Grand Quiz du Colonel : graphisme seulement. Les questions, les réponses justes et la
// progression viennent de src/colonel.ts, qui pilote l'écran par src/quiz.ts.

/** Le colonel dans le décor : il barre la porte, puis s'écarte et la désigne une fois le quiz gagné. */
export function ColonelStage() {
  const room = useGame((s) => s.current)
  const done = useGame((s) => s.quizDone.includes(s.current))
  const openQuiz = useGame((s) => s.openQuiz)
  const asking = useGame((s) => s.overlay?.type === 'quiz') // le colonel parle déjà dans l'écran du quiz
  if (done) {
    return (
      <div className="colonel colonel-open" aria-hidden="true">
        <JaloSprite sheet="colonelOuvre" scale={3} play duration={0.9} />
        <div className="jalo-say">La porte est à vous, soldat. Rompez !</div>
      </div>
    )
  }
  return (
    <div className="colonel colonel-block">
      <button
        type="button"
        className="jhot"
        aria-label="Le colonel barre la porte : répondre à ses questions"
        onClick={(e) => {
          e.stopPropagation() // pas de tir sur le colonel
          openQuiz(room)
        }}
      >
        <JaloSprite sheet="colonelBloque" scale={3} play duration={0.9} />
      </button>
      {!asking && <div className="jalo-say">Halte ! Personne ne passe sans répondre.</div>}
    </div>
  )
}

const LETTERS = ['A', 'B', 'C', 'D']

/** Écran du quiz, piloté par le colonel (useQuiz). */
export function QuizPanel({ room }: { room: string }) {
  const close = useGame((s) => s.closeOverlay)
  const openQuizDoor = useGame((s) => s.openQuizDoor)
  const q = useQuiz()
  const ready = quizReady()
  const first = useRef<HTMLButtonElement>(null)

  // à l'ouverture : écran remis à zéro, puis l'IA pose sa première question
  useEffect(() => {
    useQuiz.getState().reset()
    useQuiz.getState().handlers.start?.(room)
    return () => useQuiz.getState().handlers.stop?.() // fermeture : plus de rappel en attente
  }, [room])
  useEffect(() => first.current?.focus(), [q.phase, q.step])

  const pass = () => {
    openQuizDoor(room)
    close()
  }
  const answerClass = (i: number) => {
    if (q.removed.includes(i)) return 'ans gone'
    if (q.phase === 'reveal' && q.selected === i) return 'ans sel'
    if ((q.phase === 'right' || q.phase === 'won' || q.phase === 'lost') && q.correct === i) return 'ans ok'
    if (q.phase === 'lost' && q.selected === i) return 'ans ko'
    return 'ans'
  }
  const joker = (kind: Joker) => q.handlers.joker?.(kind)

  return (
    <div className="table-layer quiz-layer">
      <ol className="ladder" aria-label="Échelle des gains">
        {q.ladder.map((v, i) => (
          <li
            key={i}
            className={`rung${i === q.step && q.phase !== 'won' ? ' cur' : ''}${i < q.step || q.phase === 'won' ? ' done' : ''}${q.safe.includes(i) ? ' safe' : ''}`}
            aria-current={i === q.step ? 'step' : undefined}
          >
            <span>{i + 1}</span>
            <span>{v}</span>
          </li>
        ))}
      </ol>

      <div className="quiz-panel" role="dialog" aria-label="Le Grand Quiz du Colonel">
        <div className="quiz-host">
          <div className="quiz-portrait">
            <JaloSprite sheet="colonelQuestion" scale={3} play={q.phase === 'ask' || q.phase === 'reveal'} duration={0.8} />
          </div>
          <span className="quiz-name">LE COLONEL</span>
        </div>
        <div className="quiz-body">
          <span className="quiz-line" role="status" aria-live="polite">
            « {ready ? q.line : 'Mes questions ne sont pas encore arrivées, soldat. Pour cette fois, je vous laisse passer.'} »
          </span>
          <div className="quiz-question">
            {ready ? q.question || 'Le colonel prépare sa question…' : 'Questions du colonel : pas encore branchées.'}
          </div>
          {ready && q.answers.length > 0 && q.phase !== 'won' && (
            <div className="quiz-answers">
              {q.answers.slice(0, 4).map((a, i) => (
                <button
                  key={i}
                  type="button"
                  ref={i === 0 ? first : undefined}
                  className={answerClass(i)}
                  disabled={q.phase !== 'ask' || q.removed.includes(i)}
                  aria-label={`Réponse ${LETTERS[i]} : ${a}`}
                  onClick={() => q.handlers.answer?.(i)}
                >
                  <b>{LETTERS[i]}</b>
                  <span>{a}</span>
                </button>
              ))}
            </div>
          )}
          <div className="quiz-actions">
            {ready && q.phase === 'ask' && (
              <>
                <button type="button" className="btn" disabled={!q.jokers['5050']} onClick={() => joker('5050')}>
                  50 : 50
                </button>
                <button type="button" className="btn" disabled={!q.jokers.jalo} onClick={() => joker('jalo')}>
                  Appel à Jalo
                </button>
              </>
            )}
            {ready && q.phase === 'lost' && (
              <button type="button" className="btn" ref={first} onClick={() => q.handlers.restart?.()}>
                Recommencer
              </button>
            )}
            {(q.phase === 'won' || !ready) && (
              <button type="button" className="btn go" ref={q.phase === 'won' || !ready ? first : undefined} onClick={pass}>
                Passer la porte
              </button>
            )}
            {q.hint && <span className="quiz-hint">Jalo : « {q.hint} »</span>}
            <button type="button" className="btn ghost" onClick={close}>
              Partir
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
