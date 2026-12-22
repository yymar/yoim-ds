import { clamp01, tipProps, toneFill, type Tone } from '../chart'
import { Reveal } from './reveal'

export type UsedRow = {
  label: string
  /** Rechts boven de balk: "maand 7 van 60". */
  text: string
  /** Hoeveel er op is, als fractie van 0 tot 1. */
  value: number
  tone: Tone
  tip?: string
  /** Waar je uitkomt: een gestippeld vak van `value` tot hier, met `expectedLabel` erin. */
  expected?: number
  expectedLabel?: string
  expectedTip?: string
}

/**
 * Balken op een schaal van 0 tot 100%, zoals tijd tegen gebruik. Het streepje (`marker`) staat op
 * de laatste balk: blijft die ervoor, dan zit je goed.
 */
export function UsedBars({
  rows,
  marker,
  'aria-label': ariaLabel,
}: {
  rows: UsedRow[]
  marker?: number
  'aria-label': string
}) {
  return (
    <Reveal className="grafiek flex flex-col gap-3" role="group" aria-label={ariaLabel}>
      {rows.map((r, i) => {
        const v = clamp01(r.value)
        const e = r.expected === undefined ? null : clamp01(r.expected)
        const laatste = i === rows.length - 1
        return (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="flex justify-between gap-3 text-[12px] text-[var(--text-muted)]">
              <span>{r.label}</span>
              <span className="num">{r.text}</span>
            </div>
            <div className="relative h-5 rounded-[6px] bg-[var(--surface-sunken)]">
              {e !== null && e > v ? (
                <div
                  data-bw-label=""
                  data-deel=""
                  className="absolute inset-y-px flex items-center justify-end rounded-[6px] border-[1.5px] border-dashed border-[var(--text-subtle)] pr-2 text-[12px] whitespace-nowrap text-[var(--text-muted)]"
                  style={{ left: `${v * 100}%`, width: `${(e - v) * 100}%` }}
                  {...tipProps(r.expectedTip)}
                >
                  {e - v > 0.25 ? r.expectedLabel : null}
                </div>
              ) : null}
              <div
                data-bw="x"
                data-deel=""
                className="absolute inset-y-0 left-0 rounded-[6px]"
                style={{ width: `${v * 100}%`, minWidth: r.value > 0 ? 6 : 0, background: toneFill(r.tone) }}
                {...tipProps(r.tip)}
              />
              {laatste && marker !== undefined ? (
                <span aria-hidden="true" className="absolute -inset-y-[5px] w-0.5 -translate-x-1/2 rounded-full bg-[var(--text)]" style={{ left: `${clamp01(marker) * 100}%` }} />
              ) : null}
            </div>
          </div>
        )
      })}
    </Reveal>
  )
}
