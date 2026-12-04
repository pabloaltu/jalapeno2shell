import { useEffect } from 'react'

// Accessibilité des fenêtres modales (role="dialog" + aria-modal="true") :
//  - le focus clavier est déplacé dans la fenêtre à son ouverture ;
//  - Tab / Maj+Tab restent dans la fenêtre (le décor derrière n'est plus atteignable) ;
//  - à la fermeture, le focus revient sur l'élément qui l'avait avant l'ouverture.
const MODAL = '[role="dialog"][aria-modal="true"]'
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

function topModal(): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(MODAL)
  return all[all.length - 1] ?? null
}

function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0)
}

export function useDialogFocus() {
  useEffect(() => {
    let lastOutside: HTMLElement | null = null // dernier élément focalisé hors d'une modale
    let wasOpen = false
    let queued = false

    const onFocusIn = (e: FocusEvent) => {
      const t = e.target
      if (t instanceof HTMLElement && !t.closest(MODAL)) lastOutside = t
    }

    const sync = () => {
      queued = false
      const modal = topModal()
      if (modal) {
        wasOpen = true
        if (!modal.contains(document.activeElement)) (focusables(modal)[0] ?? modal).focus({ preventScroll: true })
      } else if (wasOpen) {
        wasOpen = false
        if (lastOutside?.isConnected) lastOutside.focus({ preventScroll: true })
      }
    }

    const observer = new MutationObserver(() => {
      if (queued) return
      queued = true
      requestAnimationFrame(sync)
    })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const modal = topModal()
      if (!modal) return
      const items = focusables(modal)
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!modal.contains(active)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('keydown', onKeyDown, true)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('keydown', onKeyDown, true)
      observer.disconnect()
    }
  }, [])
}
