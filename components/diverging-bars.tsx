import { divergingLayout, stagger, tipProps, toneFill, toneInk, type Tone } from '../chart'
import { Reveal } from './reveal'

export type DivergingRow = {
  label: string
  value: number
  /** Het bedrag als tekst, met teken: "+€ 13", "−€ 104". */
  valueLabel: string
  tone: Tone
  tip?: string
}

/**
 * Liggende balken links en rechts van een nullijn. `labels="left"`: het label voor de baan en het
 * bedrag aan het eind van de balk. `labels="above"`: label en bedrag op een regel boven de balk,
 * voor langere labels.
 */
export function DivergingBars({
  rows,
  labels = 'left',
  barHeight = 22,
  'aria-label': ariaLabel,
}: {
  rows: DivergingRow[]
  labels?: 'left' | 'above'
  barHeight?: number
  'aria-label': string
}) {
  const { zero, bars } = divergingLayout(rows.map((r) => r.value))
  const links = rows.some((r) => r.value < 0)
  const rechts = rows.some((r) => r.value > 0)
  // Ruimte voor het bedrag naast de balk, alleen aan de kant waar een balk kan eindigen.
  const ruimte = labels === 'left' ? '4.75rem' : '0px'

  return (
    <Reveal className="grafiek flex flex-col" role="img" aria-label={ariaLabel}>
      {rows.map((r, i) => {
        const b = bars[i]
        const neg = r.value < 0
        const kleur = toneInk(r.tone === 'soft' || r.tone === 'muted' ? 'ink' : r.tone)
        const baan = (
          <div className={`relative min-w-0 ${labels === 'left' ? 'flex-1' : ''}`} style={{ height: barHeight + 12 }}>
            <div
              className="absolute inset-y-0"
              style={{ left: links ? ruimte : 0, right: rechts ? ruimte : 0 }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 border-l border-[var(--text)]"
                style={{ left: `${zero * 100}%` }}
              />
              <div
                data-bw={neg ? 'x-rechts' : 'x'}
                data-deel=""
                className={`absolute top-1/2 -translate-y-1/2 rounded-[5px] ${r.tone === 'expected' ? 'arcering' : ''}`}
                style={{
                  left: `${b.left * 100}%`,
                  width: `${b.width * 100}%`,
                  minWidth: r.value === 0 ? 0 : 3,
                  height: barHeight,
                  background: r.tone === 'expected' ? undefined : toneFill(r.tone),
                  ['--d' as string]: `${stagger(i, rows.length)}ms`,
                }}
                {...tipProps(r.tip)}
              />
              {labels === 'left' ? (
                <span
                  data-bw-label=""
                  data-punt=""
                  className="absolute top-1/2 -translate-y-1/2 px-1.5 text-[13px] font-semibold whitespace-nowrap"
                  style={
                    neg
                      ? { right: `${(1 - b.left) * 100}%`, color: kleur }
                      : { left: `${(b.left + b.width) * 100}%`, color: kleur }
                  }
                >
                  {r.valueLabel}
                </span>
              ) : null}
            </div>
          </div>
        )
        return labels === 'left' ? (
          <div key={i} className="flex items-center gap-3">
            <span className="w-10 shrink-0 text-[14px] font-semibold">{r.label}</span>
            {baan}
          </div>
        ) : (
          <div key={i} className="flex flex-col pt-1">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="text-[var(--text-muted)]">{r.label}</span>
              <span className="font-semibold" style={{ color: kleur }}>
                {r.valueLabel}
              </span>
            </div>
            {baan}
          </div>
        )
      })}
    </Reveal>
  )
}
