import type { ReactNode } from 'react'

import { balanceLayout, stagger, tipProps, toneFill, toneInk, type Tone } from '../chart'
import { Reveal } from './reveal'

export type BalancePart = {
  value: number
  tone: Tone
  tip?: string
  /** De regel naast de kolom, zoals een link naar de pagina van dit deel. */
  row: ReactNode
}

export type BalanceDebt = {
  value: number
  tip?: string
  /** In de kolom, vet: "studie". */
  label?: string
  /** In de kolom eronder: "36,5k". */
  short?: string
}

const RIJ = 44
const KOP = 26
const LIJN = 28
const TUSSEN = 8
// Smal genoeg dat de regels ernaast op een telefoon passen.
const KOLOM = 'clamp(48px,17%,72px)'

/**
 * Bezit en schuld als twee kolommen op dezelfde grond. Bezit is gestapeld uit zijn delen, van
 * onder naar boven; elk deel heeft links een regel met een lijntje naar zijn stuk. Het verschil
 * is een gestippeld vak: op bezit als er meer schuld is, op schuld als er meer bezit is. Een deel
 * van nul heeft geen stuk en geen regel; een heel klein deel is minstens 3 px.
 */
export function BalanceColumns({
  parts,
  debt,
  gapLabel,
  gapTip,
  assetsLabel = 'bezit',
  debtLabel = 'schuld',
  height = 236,
  'aria-label': ariaLabel,
}: {
  parts: BalancePart[]
  debt: BalanceDebt
  /** In het gestippelde vak: "−6,5k". */
  gapLabel?: string
  gapTip?: string
  assetsLabel?: string
  debtLabel?: string
  height?: number
  'aria-label': string
}) {
  const echt = parts.filter((p) => p.value > 0)
  const l = balanceLayout(
    echt.map((p) => p.value),
    debt.value,
  )
  const schaal = height - KOP
  // Van onder naar boven in px, met 1,5 px lucht tussen de stukken en minstens 3 px per stuk.
  let onder = 0
  const stukken = l.segments.map((s, i) => {
    const h = Math.max(3, s.height * schaal - (i ? 1.5 : 0))
    const st = { bottom: onder + (i ? 1.5 : 0), height: h }
    onder = st.bottom + h
    return st
  })
  const rijY = (i: number) => height - 4 - RIJ * i - RIJ / 2
  const stukY = (i: number) => height - stukken[i].bottom - stukken[i].height / 2
  const gat = l.gap
  const schuldH = l.debt * schaal

  return (
    <Reveal className="grafiek" role="group" aria-label={ariaLabel}>
      <div className="grid items-end" style={{ gridTemplateColumns: `minmax(0,1fr) ${LIJN}px ${KOLOM} ${TUSSEN}px ${KOLOM}`, height }}>
        <div className="flex min-w-0 flex-col-reverse self-end pb-1">
          {echt.map((p, i) => (
            <div key={i} className="flex min-w-0 items-center" style={{ height: RIJ }}>
              {p.row}
            </div>
          ))}
        </div>
        <svg aria-hidden="true" width={LIJN} height={height} className="overflow-visible">
          {echt.map((_, i) => {
            const a = rijY(i)
            const b = stukY(i)
            return <path key={i} d={`M2 ${a}C${LIJN / 2} ${a} ${LIJN / 2 - 4} ${b} ${LIJN - 3} ${b}`} fill="none" stroke="var(--border-strong)" strokeWidth={1.5} />
          })}
        </svg>
        <div className="relative h-full">
          <span className="absolute top-0 inset-x-0 text-center text-[12px] text-[var(--text-muted)]">{assetsLabel}</span>
          {echt.map((p, i) => (
            <div
              key={i}
              data-bw="y"
              data-deel=""
              className="absolute inset-x-0"
              style={{
                bottom: stukken[i].bottom,
                height: stukken[i].height,
                background: toneFill(p.tone),
                borderRadius: i === 0 ? 5 : 3,
                ['--d' as string]: `${stagger(i, echt.length)}ms`,
              }}
              {...tipProps(p.tip)}
            />
          ))}
          {gat?.side === 'assets' ? <Gat bottom={onder + 1.5} height={Math.max(0, schuldH - onder - 3)} label={gapLabel} tip={gapTip} /> : null}
        </div>
        <span />
        <div className="relative h-full">
          <span className="absolute top-0 inset-x-0 text-center text-[12px] text-[var(--text-muted)]">{debtLabel}</span>
          {debt.value > 0 ? (
            <div
              data-bw="y"
              data-deel=""
              className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center rounded-[5px] border border-[var(--border-strong)] bg-[var(--surface-sunken)] text-[12px] text-[var(--text)]"
              style={{ height: Math.max(3, schuldH) }}
              {...tipProps(debt.tip)}
            >
              {schuldH > 40 && debt.label ? <b data-bw-label="" className="font-semibold">{debt.label}</b> : null}
              {schuldH > 40 && debt.short ? <span data-bw-label="">{debt.short}</span> : null}
            </div>
          ) : null}
          {gat?.side === 'debt' ? <Gat bottom={schuldH + 1.5} height={Math.max(0, gat.height * schaal - 3)} label={gapLabel} tip={gapTip} /> : null}
        </div>
      </div>
    </Reveal>
  )
}

/** Het verschil: een gestippeld vak met het netto erin. */
function Gat({ bottom, height, label, tip }: { bottom: number; height: number; label?: string; tip?: string }) {
  return (
    <div
      data-bw-label=""
      data-deel=""
      className="absolute inset-x-0 flex items-center justify-center rounded-[5px] border-[1.5px] border-dashed border-[var(--accent)] text-[13px] font-semibold"
      style={{ bottom, height, color: toneInk('accent') }}
      {...tipProps(tip)}
    >
      {height > 18 ? label : null}
    </div>
  )
}
