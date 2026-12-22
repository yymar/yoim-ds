import { arcPath, arcPoint, clamp01, tipProps, toneFill, type Tone } from '../chart'
import { Reveal } from './reveal'

export type ArcStep = { tone: Tone; tip?: string }
export type ArcMark = { at: number; label: string; dashed?: boolean; tip?: string }

const R = 120
const CX = 150
const CY = 150
const DIK = 18

/**
 * Een meter als halve boog, vloeiend (`value` van 0 tot 1) of in `steps`, zoals treden in een
 * schaal. Midden in de boog het antwoord met een regel eronder; links en rechts de uitersten.
 * Streepjes (`marks`) staan op de boog met hun label erbuiten. Op ware grootte: 300 bij 172.
 */
export function ArcMeter({
  value,
  steps,
  tip,
  marks = [],
  center,
  caption,
  start,
  end,
  'aria-label': ariaLabel,
}: {
  value?: number
  steps?: ArcStep[]
  /** De tooltip van de vloeiende boog. */
  tip?: string
  marks?: ArcMark[]
  center: string
  caption?: string
  start?: string
  end?: string
  'aria-label': string
}) {
  const v = clamp01(value ?? 0)
  const [ex, ey] = arcPoint(v, R, CX, CY)
  const streep = (m: ArcMark) => {
    const [x1, y1] = arcPoint(m.at, R - 12, CX, CY)
    const [x2, y2] = arcPoint(m.at, R + 12, CX, CY)
    const [tx, ty] = arcPoint(m.at, R + 26, CX, CY)
    return { x1, y1, x2, y2, tx, ty }
  }
  return (
    <Reveal className="grafiek" role="group" aria-label={ariaLabel}>
      <svg width={300} height={172} viewBox="0 0 300 172" className="mx-auto block h-auto max-w-full overflow-visible">
        <g data-bw="lijn">
          {steps ? (
            steps.map((s, i) => (
              <path
                key={i}
                d={arcPath(i / steps.length + 0.006, (i + 1) / steps.length - 0.006, R, CX, CY)}
                fill="none"
                stroke={toneFill(s.tone === 'expected' ? 'soft' : s.tone)}
                strokeOpacity={s.tone === 'expected' ? 0.45 : 1}
                strokeWidth={DIK}
                {...tipProps(s.tip)}
              />
            ))
          ) : (
            <>
              <path d={arcPath(0, 1, R, CX, CY)} fill="none" stroke="var(--surface-sunken)" strokeWidth={DIK} strokeLinecap="round" />
              {v > 0 ? (
                <path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`} fill="none" stroke="var(--accent)" strokeWidth={DIK} strokeLinecap="round" {...tipProps(tip)} />
              ) : null}
            </>
          )}
        </g>
        {marks.map((m, i) => {
          const s = streep(m)
          return (
            <g key={i}>
              <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={m.dashed ? 'var(--text-muted)' : 'var(--text)'} strokeWidth={2} strokeDasharray={m.dashed ? '3 2' : undefined} {...tipProps(m.tip)} />
              <text x={s.tx} y={s.ty} fontSize={11} fill="var(--text-muted)" textAnchor={s.tx > CX ? 'start' : 'end'}>
                {m.label}
              </text>
            </g>
          )
        })}
        <text x={CX} y={CY - 22} fontSize={40} fontWeight={600} letterSpacing={-1.4} fill="var(--text)" textAnchor="middle" className="num">
          {center}
        </text>
        {caption ? (
          <text x={CX} y={CY} fontSize={13} fill="var(--text-muted)" textAnchor="middle">
            {caption}
          </text>
        ) : null}
        {start ? (
          <text x={CX - R} y={CY + 21} fontSize={11} fill="var(--text-muted)" textAnchor="middle">
            {start}
          </text>
        ) : null}
        {end ? (
          <text x={CX + R} y={CY + 21} fontSize={11} fill="var(--text-muted)" textAnchor="middle">
            {end}
          </text>
        ) : null}
      </svg>
    </Reveal>
  )
}
