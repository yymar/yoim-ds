'use client'

import { useEffect, useRef, useState } from 'react'

type Stand = { regels: string[]; left: number; top: number } | null

/**
 * Eén tooltip voor de hele app, voor elk element met `data-tip="wanneer|hoeveel|ten opzichte van wat"`.
 * Zo kan een server component een staaf, segment of punt een tooltip geven met alleen een attribuut.
 * Muis en toetsenbord tonen hem bij aanwijzen; op touch toont een tik hem tot je ergens anders tikt.
 * Zit het punt in een link, dan toont de eerste tik de tip en volgt pas de tweede de link.
 */
export function TipLayer() {
  const [stand, setStand] = useState<Stand>(null)
  const ref = useRef<HTMLDivElement>(null)
  const doelRef = useRef<Element | null>(null)

  useEffect(() => {
    const doel = (e: Event) => (e.target instanceof Element ? e.target.closest('[data-tip]') : null)
    let aanraking = false
    // Welke tip zichtbaar was vóór deze tik: op touch komt pointerover vóór de klik.
    let zichtbaar: Element | null = null
    let voorTik: Element | null = null
    // De tip is de beschrijving van wat de focus heeft (ARIA-tooltip); pas bij aanwijzen, dus na de hydratie.
    const verberg = () => {
      zichtbaar?.removeAttribute('aria-describedby')
      zichtbaar = null
      setStand(null)
    }
    const toon = (el: Element) => {
      zichtbaar?.removeAttribute('aria-describedby')
      el.setAttribute('aria-describedby', 'tip-laag')
      zichtbaar = el
      doelRef.current = el
      const r = el.getBoundingClientRect()
      setStand({ regels: (el.getAttribute('data-tip') ?? '').split('|'), left: r.left + r.width / 2, top: r.top })
    }
    // Touch heeft geen zweven: wat zichtbaar was vóór pointerover telt. Een pen zweeft wel: daar telt pointerdown.
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'touch') voorTik = zichtbaar
      const el = doel(e)
      if (el) toon(el)
    }
    const uit = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && doel(e)) verberg()
    }
    const neer = (e: PointerEvent) => {
      aanraking = e.pointerType !== 'mouse'
      if (e.pointerType === 'pen') voorTik = zichtbaar
      if (!doel(e)) verberg()
    }
    const klik = (e: MouseEvent) => {
      const el = doel(e)
      if (!aanraking || !el?.closest('a') || voorTik === el) return
      e.preventDefault()
      toon(el)
    }
    const focus = (e: FocusEvent) => {
      const el = doel(e)
      if (el) toon(el)
    }
    const weg = verberg
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', uit)
    document.addEventListener('pointerdown', neer)
    document.addEventListener('click', klik, true)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', weg)
    window.addEventListener('scroll', weg, { passive: true })
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', uit)
      document.removeEventListener('pointerdown', neer)
      document.removeEventListener('click', klik, true)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', weg)
      window.removeEventListener('scroll', weg)
    }
  }, [])

  // Na het tekenen pas de plek: midden boven het element, binnen het scherm, eronder als boven geen ruimte is.
  useEffect(() => {
    const tip = ref.current
    const el = doelRef.current
    if (!tip || !el || !stand) return
    const r = el.getBoundingClientRect()
    const left = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2))
    const boven = r.top - tip.offsetHeight - 8
    tip.style.left = `${left}px`
    tip.style.top = `${boven > 8 ? boven : r.bottom + 8}px`
    tip.style.visibility = 'visible'
  }, [stand])

  if (!stand) return null
  const [wanneer, hoeveel, waarvan] = stand.regels
  return (
    <div ref={ref} id="tip-laag" role="tooltip" className="tip" style={{ visibility: 'hidden' }}>
      {wanneer && <span className="tip-klein">{wanneer}</span>}
      {hoeveel && <span className="tip-groot">{hoeveel}</span>}
      {waarvan && <span className="tip-klein">{waarvan}</span>}
    </div>
  )
}
