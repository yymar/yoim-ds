'use client'

import { useRef } from 'react'

import { divergingLayout, stagger } from '../chart'
import { Reveal } from './reveal'

export type ChoiceRow = {
  label: string
  /** Het verschil met de nullijn: links negatief, rechts positief. */
  value: number
  /** Rechts in de rij: het verschil met teken, of het bedrag zelf op de nullijn. */
  valueLabel: string
  tip?: string
}

/**
 * Rijen om uit te kiezen, met per rij een balk links of rechts van nul: je ziet wat een keuze doet
 * voor je kiest. De gekozen rij is oranje. Pijltjes lopen door de rijen en kiezen meteen, zoals
 * een groep keuzerondjes.
 */
export function ChoiceBars({
  rows,
  selected,
  onSelect,
  'aria-label': ariaLabel,
}: {
  rows: ChoiceRow[]
  selected: number
  onSelect: (index: number) => void
  'aria-label': string
}) {
  const { zero, bars } = divergingLayout(rows.map((r) => r.value))
  const ref = useRef<HTMLDivElement>(null)
  const stap = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + rows.length) % rows.length
    onSelect(n)
    ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[n]?.focus()
  }
  return (
    <Reveal className="grafiek" role="radiogroup" aria-label={ariaLabel}>
      <div ref={ref} className="relative flex flex-col gap-1">
        {rows.map((r, i) => {
          const gekozen = i === selected
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={gekozen}
              tabIndex={gekozen ? 0 : -1}
              onClick={() => onSelect(i)}
              onKeyDown={(e) => stap(e, i)}
              className={`grid h-[42px] grid-cols-[4rem_minmax(0,1fr)_6.5rem] items-center gap-2 rounded-[12px] px-3 text-left transition-colors ${gekozen ? 'bg-[var(--accent-soft)]' : 'hover:bg-[color-mix(in_srgb,var(--text)_5%,transparent)]'}`}
              {...(r.tip ? { 'data-tip': r.tip } : {})}
            >
              <span className="text-[15px] font-semibold" style={{ color: gekozen ? 'var(--olijf-diep)' : 'var(--text)' }}>
                {r.label}
              </span>
              <span className="relative h-4">
                <span aria-hidden="true" className="absolute -inset-y-[13px] border-l border-[var(--border-strong)]" style={{ left: `${zero * 100}%` }} />
                <span
                  data-bw={r.value < 0 ? 'x-rechts' : 'x'}
                  data-deel=""
                  className="absolute inset-y-0 rounded-[4px]"
                  style={{
                    left: r.value === 0 ? `calc(${zero * 100}% - 1px)` : `${bars[i].left * 100}%`,
                    width: r.value === 0 ? 2 : `${bars[i].width * 100}%`,
                    minWidth: 2,
                    background: gekozen ? 'var(--accent)' : 'var(--text-subtle)',
                    ['--d' as string]: `${stagger(i, rows.length)}ms`,
                  }}
                />
              </span>
              <span className={`text-right text-[14px] whitespace-nowrap text-[var(--text)] num ${gekozen || r.value === 0 ? 'font-semibold' : ''}`}>{r.valueLabel}</span>
            </button>
          )
        })}
      </div>
    </Reveal>
  )
}
