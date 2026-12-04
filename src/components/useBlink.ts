import { useEffect, useState } from 'react'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Clignement des yeux de temps en temps (image « yeux fermés »). */
export function useBlink() {
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    if (reducedMotion()) return
    let t = 0
    const schedule = () => {
      t = window.setTimeout(() => {
        setClosed(true)
        t = window.setTimeout(() => {
          setClosed(false)
          schedule()
        }, 160)
      }, 2500 + Math.random() * 3000)
    }
    schedule()
    return () => window.clearTimeout(t)
  }, [])
  return closed
}
