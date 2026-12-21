'use client'

import { useEffect, useId, useRef } from 'react'

/**
 * De `i` in een groepkop: uitleg die niet onder de kaart hoort, achter een tik. Een native popover,
 * dus Enter en een tik openen hem, Escape en een tik ernaast sluiten hem. Hij hangt rechts onder
 * de knop en blijft binnen het scherm; scrollen sluit hem, zoals de tooltip.
 */
export function InfoButton({ label = 'Uitleg', children }: { label?: string; children: React.ReactNode }) {
  const id = useId()
  const knop = useRef<HTMLButtonElement>(null)
  const paneel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const p = paneel.current
    if (!p) return
    const sluit = () => p.hidePopover()
    // Vóór het tonen de plek zetten, anders staat hij één beeld lang in het midden van het scherm.
    const voor = (e: Event) => {
      if ((e as ToggleEvent).newState !== 'open') return
      const r = knop.current?.getBoundingClientRect()
      if (!r) return
      p.style.right = `${Math.max(8, innerWidth - r.right)}px`
      p.style.top = `${r.bottom + 8}px`
      addEventListener('scroll', sluit, { passive: true, capture: true, once: true })
    }
    const na = (e: Event) => {
      if ((e as ToggleEvent).newState === 'closed') removeEventListener('scroll', sluit, { capture: true })
    }
    p.addEventListener('beforetoggle', voor)
    p.addEventListener('toggle', na)
    return () => {
      p.removeEventListener('beforetoggle', voor)
      p.removeEventListener('toggle', na)
      removeEventListener('scroll', sluit, { capture: true })
    }
  }, [])

  return (
    <>
      <button ref={knop} type="button" className="info-knop" popoverTarget={id} aria-label={label}>
        i
      </button>
      <div ref={paneel} id={id} popover="auto" role="note" className="info-uitleg">
        {children}
      </div>
    </>
  )
}
