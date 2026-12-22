import { bands, domain, stackLayout, tipProps, toneFill, toneInk, toneStroke, toneWash, type Tone } from '../chart'
import { Reveal } from './reveal'

export type LineSeries = {
  values: Array<number | null>
  tone: Tone
  dashed?: boolean
  /** Dikte in px; standaard 2. */
  width?: number
}

export type LineMark = {
  index: number
  /** Op welke lijn; standaard de eerste. */
  line?: number
  tone: Tone
  hollow?: boolean
  label?: string
  /** Waar het label staat ten opzichte van het punt. */
  labelSide?: 'left' | 'right' | 'above' | 'below'
  tip?: string
}

export type LineRule = {
  value: number
  label?: string
  tone?: Tone
  dashed?: boolean
  /** Waar het label op de lijn staat. */
  align?: 'left' | 'right'
}

export type LineVertical = { index: number; label?: string; dashed?: boolean }

export type LineNote = { index: number; value: number; text: string; tone?: Tone }

export type LineStack = { values: number[]; tone: Tone }

export type LineAreaProps = {
  'aria-label': string
  /** Een of twee lijnen; de eerste is de hoofdlijn. Leeg mag, met `stacks`. */
  lines: LineSeries[]
  /** Vlakken op elkaar onder de lijnen, van onder naar boven, zoals de delen van een totaal. */
  stacks?: LineStack[]
  /**
   * Het vlak. Bij twee lijnen tussen de lijnen, bij een lijn tussen de lijn en `baseline` (of de
   * onderkant). `above` geldt waar de eerste lijn hoger ligt, `below` waar hij lager ligt.
   */
  fill?: { above: Tone; below?: Tone }
  /** De drempel voor het vlak bij een lijn, zoals wat je betaalde. */
  baseline?: number
  /** Per punt een tooltip, via een onzichtbare strook over de hele hoogte. */
  tips?: string[]
  height?: number
  min?: number
  max?: number
  includeZero?: boolean
  rules?: LineRule[]
  verticals?: LineVertical[]
  marks?: LineMark[]
  notes?: LineNote[]
  xLabels?: { index: number; text: string; strong?: boolean }[]
}

/**
 * Een of twee lijnen met het vlak ertussen gekleurd, ook anders boven en onder een drempel. De
 * lijnen zijn svg die meerekt (`preserveAspectRatio="none"`, de lijndikte blijft gelijk); punten,
 * labels en drempels zijn HTML erboven, zodat 12 px overal 12 px is. Je hoeft geen punt te
 * raken: onzichtbare stroken geven het dichtstbijzijnde punt.
 */
export function LineArea({
  lines,
  stacks = [],
  fill,
  baseline,
  tips,
  height = 160,
  min,
  max,
  includeZero = false,
  rules = [],
  verticals = [],
  marks = [],
  notes = [],
  xLabels = [],
  'aria-label': ariaLabel,
}: LineAreaProps) {
  const n = Math.max(...lines.map((l) => l.values.length), ...stacks.map((s) => s.values.length), 1)
  const lagen = stackLayout(stacks.map((s) => s.values))
  const alle = [
    ...lines.flatMap((l) => l.values.filter((v): v is number => v !== null)),
    ...(lagen.length ? [0, ...lagen[lagen.length - 1].map((p) => p.hi)] : []),
    ...rules.map((r) => r.value),
    ...(baseline === undefined ? [] : [baseline]),
  ]
  const d = domain(alle, { includeZero })
  const lo = min ?? d.min
  const hi = max ?? d.max
  const X = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50)
  const Y = (v: number) => (hi > lo ? 100 - ((v - lo) / (hi - lo)) * 100 : 50)
  const xs = Array.from({ length: n }, (_, i) => i)

  const pad = (values: Array<number | null>) => {
    let d = ''
    let open = false
    values.forEach((v, i) => {
      if (v === null) {
        open = false
        return
      }
      d += `${open ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(v).toFixed(2)}`
      open = true
    })
    return d
  }

  const onder = lines[1]?.values ?? xs.map(() => baseline ?? lo)
  const vlakken = fill ? bands(xs, lines[0]?.values ?? [], onder) : []
  const uitlijnX = (pos: number) =>
    pos < 8 ? 'translate-x-0 text-left' : pos > 92 ? '-translate-x-full text-right' : '-translate-x-1/2 text-center'

  return (
    <Reveal className="grafiek flex flex-col gap-1.5" role="img" aria-label={ariaLabel}>
      <div className="relative" style={{ height }}>
        <div data-bw="lijn" className="absolute inset-0">
          <svg
            className="absolute inset-0 size-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {lagen.map((laag, i) => (
              <path
                key={`laag${i}`}
                d={`M${laag.map((p, j) => `${X(j).toFixed(2)} ${Y(p.hi).toFixed(2)}`).join('L')}L${[...laag]
                  .map((p, j) => [p, j] as const)
                  .reverse()
                  .map(([p, j]) => `${X(j).toFixed(2)} ${Y(p.lo).toFixed(2)}`)
                  .join('L')}Z`}
                fill={toneFill(stacks[i].tone)}
                stroke="var(--surface-raised)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {vlakken.map((b, i) => (
              <path
                key={i}
                d={`M${b.points.map(([x, y]) => `${X(x).toFixed(2)} ${Y(y).toFixed(2)}`).join('L')}Z`}
                fill={toneWash(b.sign > 0 ? fill!.above : (fill!.below ?? fill!.above))}
              />
            ))}
            {[...lines].reverse().map((l, i) => (
              <path
                key={i}
                d={pad(l.values)}
                fill="none"
                stroke={toneStroke(l.tone)}
                strokeWidth={l.width ?? 2}
                strokeDasharray={l.dashed ? '5 4' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>

        {rules.map((r, i) => (
          <div
            key={i}
            aria-hidden="true"
            className={`absolute inset-x-0 border-t ${r.dashed ? 'border-dashed' : ''}`}
            style={{ top: `${Y(r.value)}%`, borderColor: toneStroke(r.tone ?? 'muted'), borderTopWidth: r.dashed ? 1.5 : 1 }}
          >
            {r.label ? (
              <span
                data-bw-label=""
                className={`absolute bottom-0.5 text-[12px] font-semibold whitespace-nowrap ${r.align === 'left' ? 'left-0' : 'right-0'}`}
                style={{ color: toneInk(r.tone ?? 'ink') }}
              >
                {r.label}
              </span>
            ) : null}
          </div>
        ))}

        {verticals.map((v, i) => (
          <div
            key={i}
            aria-hidden="true"
            className={`absolute inset-y-0 border-l border-[var(--text-subtle)] ${v.dashed ? 'border-dashed' : ''}`}
            style={{ left: `${X(v.index)}%` }}
          >
            {v.label ? (
              <span data-bw-label="" className="absolute top-0 left-1 text-[11px] whitespace-nowrap text-[var(--text-muted)]">
                {v.label}
              </span>
            ) : null}
          </div>
        ))}

        {tips?.length ? (
          <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {tips.map((t, i) => {
              const a = i ? (X(i - 1) + X(i)) / 2 : X(i) - 50 / n
              const b = i < tips.length - 1 ? (X(i) + X(i + 1)) / 2 : X(i) + 50 / n
              return <rect key={i} className="strook" x={a} y={0} width={Math.max(0, b - a)} height={100} data-tip={t} />
            })}
          </svg>
        ) : null}

        {notes.map((t, i) => {
          const pos = X(t.index)
          return (
            <span
              key={i}
              data-bw-label=""
              className={`pointer-events-none absolute -translate-y-1/2 text-[12px] font-semibold whitespace-nowrap ${uitlijnX(pos)}`}
              style={{ left: `${pos}%`, top: `${Y(t.value)}%`, color: toneInk(t.tone ?? 'ink') }}
            >
              {t.text}
            </span>
          )
        })}

        {marks.map((m, i) => {
          const v = lines[m.line ?? 0]?.values[m.index]
          if (v === null || v === undefined) return null
          const x = X(m.index)
          const y = Y(v)
          const kant = m.labelSide ?? (x > 50 ? 'left' : 'right')
          return (
            <span key={i} data-punt="" className="absolute z-10" style={{ left: `${x}%`, top: `${y}%` }}>
              <span
                data-bw-label=""
                className="absolute block size-3 -translate-1/2 rounded-full"
                style={{
                  background: m.hollow ? 'var(--surface-raised)' : toneFill(m.tone),
                  border: m.hollow ? `2px solid ${toneFill(m.tone)}` : '2px solid var(--surface-raised)',
                }}
                {...tipProps(m.tip)}
              />
              {m.label ? (
                <span
                  data-bw-label=""
                  className={`absolute text-[12px] font-semibold whitespace-nowrap ${
                    kant === 'left'
                      ? 'right-2.5 -translate-y-1/2'
                      : kant === 'right'
                        ? 'left-2.5 -translate-y-1/2'
                        : `${kant === 'above' ? 'bottom-2.5' : 'top-2.5'} ${x > 85 ? 'right-0' : x < 15 ? 'left-0' : '-translate-x-1/2'}`
                  }`}
                  style={{ color: toneInk(m.tone) }}
                >
                  {m.label}
                </span>
              ) : null}
            </span>
          )
        })}
      </div>

      {xLabels.length ? (
        <div aria-hidden="true" className="relative h-4">
          {xLabels.map((l, i) => {
            const pos = X(l.index)
            return (
              <span
                key={i}
                className={`absolute text-[12px] whitespace-nowrap ${uitlijnX(pos)} ${l.strong ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
                style={{ left: `${pos}%` }}
              >
                {l.text}
              </span>
            )
          })}
        </div>
      ) : null}
    </Reveal>
  )
}
