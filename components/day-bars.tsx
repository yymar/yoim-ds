'use client'

import { stagger, tipProps } from '../chart'
import { Reveal } from './reveal'

export type DayBar = {
  /** Onder de staaf, meestal het dagnummer. */
  label: string
  /** `null`: geen gegevens, zoals een dag die nog komt. */
  value: number | null
  tip?: string
}

/**
 * Staande staven rond nul, een per dag: winst omhoog in `--success`, verlies omlaag in
 * `--danger`. Met `selected` en `onSelect` is elke dag een knop; een tik kiest hem.
 */
export function DayBars({
  days,
  height = 120,
  selected,
  onSelect,
  'aria-label': ariaLabel,
}: {
  days: DayBar[]
  height?: number
  selected?: number
  onSelect?: (index: number) => void
  'aria-label': string
}) {
  const grootste = Math.max(0, ...days.map((d) => Math.abs(d.value ?? 0)))
  const heeftMin = days.some((d) => (d.value ?? 0) < 0)
  const heeftPlus = days.some((d) => (d.value ?? 0) > 0)
  // De nullijn in het midden als het allebei kan, anders onderaan of bovenaan.
  const nul = heeftMin && heeftPlus ? 0.5 : heeftMin ? 1 : 0
  const ruimte = heeftMin && heeftPlus ? 0.5 : 1
  const kies = onSelect !== undefined

  return (
    <Reveal className="grafiek flex flex-col gap-1" role={kies ? 'group' : 'img'} aria-label={ariaLabel}>
      <div className="relative flex" style={{ height }}>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-[var(--border-strong)]"
          style={{ bottom: `${nul * 100}%` }}
        />
        {days.map((d, i) => {
          const v = d.value ?? 0
          const h = grootste > 0 ? (Math.abs(v) / grootste) * ruimte * 100 : 0
          const gekozen = selected === i
          const staaf =
            d.value === null ? null : (
              <span
                data-bw={v < 0 ? 'y-boven' : 'y'}
                data-deel=""
                className="absolute left-1/2 w-[62%] max-w-3 -translate-x-1/2 rounded-[3px]"
                style={{
                  ...(v < 0 ? { top: `${(1 - nul) * 100}%` } : { bottom: `${nul * 100}%` }),
                  height: v === 0 ? 1.5 : `max(2px, ${h}%)`,
                  background: v > 0 ? 'var(--success)' : v < 0 ? 'var(--danger)' : 'var(--text-subtle)',
                  ['--d' as string]: `${stagger(i, days.length)}ms`,
                }}
                {...(kies ? {} : tipProps(d.tip))}
              />
            )
          return kies ? (
            <button
              key={i}
              type="button"
              aria-pressed={gekozen}
              aria-label={d.label}
              disabled={d.value === null}
              onClick={() => onSelect(i)}
              className={`grafiek-keuze relative h-full min-w-0 flex-1 rounded-[4px] disabled:cursor-default ${gekozen ? 'bg-[var(--surface-sunken)]' : ''}`}
            >
              {staaf}
            </button>
          ) : (
            <div key={i} className="relative h-full min-w-0 flex-1">
              {staaf}
            </div>
          )
        })}
      </div>
      <div aria-hidden="true" className="flex">
        {days.map((d, i) => (
          <span
            key={i}
            className={`min-w-0 flex-1 text-center text-[10px] leading-none tabular-nums ${selected === i ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
          >
            {days.length <= 16 || i === 0 || (i + 1) % 5 === 0 || i === selected ? d.label : ''}
          </span>
        ))}
      </div>
    </Reveal>
  )
}
