import { dateFraction, domain, stepRuns, tipProps, toneInk, type Tone } from '../chart'
import { Reveal } from './reveal'

export type StepPoint = {
  /** Vanaf wanneer dit bedrag geldt, `2027-04-01`. */
  date: string
  value: number
  tip: string
  /** Een rondje op de stap: open (zoals een periodiek) of dicht (zoals een verhoging). */
  mark?: 'open' | 'filled'
  /** De rand van het rondje, standaard inkt. */
  tone?: Tone
  /** Boven het rondje, vet: "€ 2.832". */
  label?: string
}

/**
 * Een bedrag als trap over echte tijd. Vol tot nu, met een vlak eronder; vol tot `firm` (tot waar
 * het vastligt, zoals een cao); daarna gestippeld. Nu is een oranje stip. Lijnen zijn svg die
 * meerekt, rondjes en labels HTML, zodat 12 px overal 12 px is.
 */
export function StepPath({
  points,
  from,
  to,
  now,
  firm,
  height = 150,
  xLabels = [],
  'aria-label': ariaLabel,
}: {
  points: StepPoint[]
  from: string
  to: string
  now: string
  firm?: string
  height?: number
  xLabels?: { date: string; text: string; strong?: boolean }[]
  'aria-label': string
}) {
  const fx = (d: string) => (Date.parse(d) < Date.parse(from) ? -1 : dateFraction(d, from, to))
  const pts = points.map((p) => ({ ...p, at: fx(p.date) }))
  const nu = dateFraction(now, from, to)
  const runs = stepRuns(pts, nu, firm ? dateFraction(firm, from, to) : nu)
  const d = domain(points.map((p) => p.value))
  const X = (f: number) => f * 100
  const Y = (v: number) => 88 - ((v - d.min) / (d.max - d.min)) * 66
  const pad = (kind: string) =>
    runs
      .map((r, i) => {
        const vorige = runs[i - 1]
        const aan = vorige && Math.abs(vorige.to - r.from) < 1e-9
        if (r.kind !== kind) return ''
        return `M${X(r.from).toFixed(2)} ${Y(aan ? vorige.value : r.value).toFixed(2)}V${Y(r.value).toFixed(2)}H${X(r.to).toFixed(2)}`
      })
      .join('')
  const verleden = runs.filter((r) => r.kind === 'past')
  const vlak = verleden.length
    ? `M${X(verleden[0].from)} 100${verleden.map((r) => `V${Y(r.value).toFixed(2)}H${X(r.to).toFixed(2)}`).join('')}V100Z`
    : ''
  const huidig = [...pts].reverse().find((p) => p.at <= nu) ?? pts[0]
  const uitlijn = (x: number) => (x < 8 ? 'translate-x-0' : x > 88 ? '-translate-x-full' : '-translate-x-1/2')

  return (
    <Reveal className="grafiek flex flex-col gap-1.5" role="group" aria-label={ariaLabel}>
      <div className="relative" style={{ height }}>
        <div data-bw="lijn" className="absolute inset-0">
          <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {vlak ? <path d={vlak} fill="var(--surface-sunken)" /> : null}
            <path d={pad('past')} fill="none" stroke="var(--text-muted)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={pad('firm')} fill="none" stroke="var(--text)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={pad('expected')} fill="none" stroke="var(--text-muted)" strokeWidth={2} strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 border-t border-[var(--border-strong)]" />
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {pts.map((p, i) => {
            const a = Math.max(0, p.at)
            const b = i < pts.length - 1 ? Math.max(0, pts[i + 1].at) : 1
            return b > a ? <rect key={i} className="strook" x={X(a)} y={0} width={X(b - a)} height={100} data-tip={p.tip} /> : null
          })}
        </svg>
        {pts.map((p, i) =>
          p.mark && p.at > nu && p.at <= 1 ? (
            <span key={i} data-punt="" className="absolute z-10" style={{ left: `${X(p.at)}%`, top: `${Y(p.value)}%` }}>
              <span
                data-bw-label=""
                className="absolute block size-[11px] -translate-1/2 rounded-full border-[1.8px]"
                style={{ background: p.mark === 'filled' ? 'var(--text)' : 'var(--surface-raised)', borderColor: p.tone === 'accent' ? 'var(--accent)' : 'var(--text)' }}
                {...tipProps(p.tip)}
              />
              {p.label ? (
                <span data-bw-label="" className={`absolute bottom-2.5 text-[13px] font-semibold whitespace-nowrap ${uitlijn(X(p.at))}`} style={{ color: toneInk('ink') }}>
                  {p.label}
                </span>
              ) : null}
            </span>
          ) : null,
        )}
        {huidig ? (
          <span
            data-punt=""
            className="absolute z-10 block size-3.5 -translate-1/2 rounded-full border-2 border-[var(--surface-raised)] bg-[var(--accent)]"
            style={{ left: `${X(nu)}%`, top: `${Y(huidig.value)}%` }}
            {...tipProps(huidig.tip)}
          />
        ) : null}
      </div>
      {xLabels.length ? (
        <div aria-hidden="true" className="relative h-4">
          {xLabels.map((l, i) => {
            const x = X(dateFraction(l.date, from, to))
            return (
              <span key={i} className={`absolute text-[12px] whitespace-nowrap ${uitlijn(x)} ${l.strong ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'}`} style={{ left: `${x}%` }}>
                {l.text}
              </span>
            )
          })}
        </div>
      ) : null}
    </Reveal>
  )
}
