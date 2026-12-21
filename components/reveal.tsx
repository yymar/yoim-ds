'use client'

import { useEffect, useRef } from 'react'

/**
 * Speelt de beweging van een grafiek één keer af als hij voor een derde in beeld komt. Wat
 * beweegt, zegt de grafiek zelf met `data-bw` (en `data-bw-label` voor labels, die na 260 ms
 * volgen); `styles/grafiek.css` doet de rest. Zonder JavaScript of met "minder beweging" staat
 * alles er meteen: hij verbergt pas iets als hij zelf draait.
 */
export function Reveal({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let klaar: ReturnType<typeof setTimeout> | undefined
    el.dataset.speel = 'wacht'
    const kijker = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        kijker.disconnect()
        el.dataset.speel = 'nu'
        // Daarna weg, zodat een themawissel of een nieuwe render niets opnieuw afspeelt.
        klaar = setTimeout(() => delete el.dataset.speel, 1400)
      },
      { threshold: 0.3 },
    )
    kijker.observe(el)
    return () => {
      kijker.disconnect()
      clearTimeout(klaar)
      delete el.dataset.speel
    }
  }, [])

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  )
}
