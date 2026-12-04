import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

// Carrousel : une page à la fois, sans défilement. Flèches « précédent / suivant », points
// cliquables et touches ← → du clavier. Utilisé par l'accueil et par les fiches des salles.
export function Carousel({
  slides,
  label,
  className = '',
  onIndex,
  footer,
}: {
  slides: { key: string; title?: string; node: ReactNode }[]
  label: string
  className?: string
  onIndex?: (i: number, last: boolean) => void
  footer?: (i: number, last: boolean) => ReactNode // boutons ajoutés à droite de la navigation
}) {
  const [index, setIndex] = useState(0)
  const n = slides.length
  const last = index === n - 1
  const go = (i: number) => setIndex(Math.max(0, Math.min(n - 1, i)))

  useEffect(() => onIndex?.(index, last), [index, last, onIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setIndex((i) => Math.min(n - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIndex((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n])

  const slide = slides[index] ?? slides[0]
  return (
    <div className={`carousel ${className}`} role="region" aria-roledescription="carrousel" aria-label={label}>
      <div className="carousel-page" key={slide.key} role="group" aria-roledescription="page" aria-label={`${index + 1} sur ${n}${slide.title ? ` : ${slide.title}` : ''}`}>
        {slide.node}
      </div>
      <div className="carousel-nav">
        <button type="button" className="btn ghost carousel-arrow" disabled={index === 0} aria-label="Page précédente (←)" onClick={() => go(index - 1)}>
          <Icon name="left" size={18} />
        </button>
        {n > 1 && (
          <div className="carousel-dots" role="tablist" aria-label="Pages">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="tab"
                className={`carousel-dot${i === index ? ' on' : ''}`}
                aria-selected={i === index}
                aria-label={`Page ${i + 1}${s.title ? ` : ${s.title}` : ''}`}
                title={s.title}
                onClick={() => go(i)}
              />
            ))}
          </div>
        )}
        <span className="carousel-count" aria-hidden="true">
          {index + 1}/{n}
        </span>
        <button type="button" className="btn ghost carousel-arrow" disabled={last} aria-label="Page suivante (→)" onClick={() => go(index + 1)}>
          <Icon name="right" size={18} />
        </button>
        {footer?.(index, last)}
      </div>
    </div>
  )
}
