import { stagger, tipProps, toneFill, toneInk, waterfallLayout, type Tone } from '../chart'
import { Reveal } from './reveal'

export type WaterfallItem = {
  label: string
  /** Een totaal staat op nul; een delta bouwt verder op wat ervoor kwam. */
  kind: 'total' | 'delta'
  value: number
  /** Boven de kolom, kort: "39,7k" of "−4,5k". */
  valueLabel: string
  tone: Tone
  tip?: string
}

/**
 * Een waterval: kolommen die op elkaar verder bouwen, van een totaal via wat erbij en eraf gaat
 * naar het volgende totaal. Stippellijntjes verbinden het eind van de ene met het begin van de
 * volgende.
 */
export function Waterfall({
  items,
  height = 150,
  'aria-label': ariaLabel,
}: {
  items: WaterfallItem[]
  height?: number
  'aria-label': string
}) {
  const { zero, columns } = waterfallLayout(items)
  const breedte = 100 / Math.max(1, items.length)

  return (
    <Reveal className="grafiek flex flex-col gap-1.5" role="img" aria-label={ariaLabel}>
      <div className="relative mt-5" style={{ height }}>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-[var(--border-strong)]"
          style={{ bottom: `${zero * 100}%` }}
        />
        {items.map((item, i) => {
          const k = columns[i]
          const volgende = columns[i + 1]
          return (
            <div
              key={i}
              className="absolute inset-y-0"
              style={{ left: `${i * breedte}%`, width: `${breedte}%` }}
            >
              <div
                data-bw={item.value < 0 && item.kind === 'delta' ? 'y-boven' : 'y'}
                data-deel=""
                className={`absolute inset-x-[14%] rounded-[5px] ${item.tone === 'expected' ? 'arcering' : ''}`}
                style={{
                  bottom: `${k.bottom * 100}%`,
                  height: `max(3px, ${k.height * 100}%)`,
                  background: item.tone === 'expected' ? undefined : toneFill(item.tone),
                  ['--d' as string]: `${stagger(i, items.length)}ms`,
                }}
                {...tipProps(item.tip)}
              />
              <span
                data-bw-label=""
                className="absolute inset-x-0 mb-1 text-center text-[12px] font-semibold whitespace-nowrap"
                style={{
                  bottom: `${(k.bottom + k.height) * 100}%`,
                  color: item.tone === 'accent' ? toneInk('accent') : 'var(--text)',
                }}
              >
                {item.valueLabel}
              </span>
              {volgende ? (
                <span
                  aria-hidden="true"
                  className="absolute border-t border-dashed border-[var(--text-subtle)]"
                  style={{ left: '86%', width: '28%', bottom: `${k.top * 100}%` }}
                />
              ) : null}
            </div>
          )
        })}
      </div>
      <div aria-hidden="true" className="flex">
        {items.map((item, i) => (
          <span key={i} className="min-w-0 flex-1 truncate text-center text-[12px] text-[var(--text-muted)]">
            {item.label}
          </span>
        ))}
      </div>
    </Reveal>
  )
}
