import { stagger, tipProps, toneFill, type Tone } from '../chart'
import { Reveal } from './reveal'

export type ZoomPart = { value: number; tone: Tone; tip?: string }
export type ZoomDetail = ZoomPart & { label?: string; text?: string }

/**
 * Een balk met een deel eronder uitvergroot. Boven de hele som; een waaier wijst van het deel
 * `zoom` (van, tot en met) naar de volle breedte, en daar staat dat deel in stukken met hun
 * label. `expected` is gearceerd: wat eraf gaat of nog niet vastligt.
 */
export function ZoomBar({
  parts,
  zoom,
  detail,
  'aria-label': ariaLabel,
}: {
  parts: ZoomPart[]
  zoom: [number, number]
  detail: ZoomDetail[]
  'aria-label': string
}) {
  const totaal = parts.reduce((t, p) => t + Math.max(0, p.value), 0)
  const fr = (v: number) => (totaal > 0 ? Math.max(0, v) / totaal : 0)
  const begin = parts.slice(0, zoom[0]).reduce((t, p) => t + fr(p.value), 0)
  const eind = begin + parts.slice(zoom[0], zoom[1] + 1).reduce((t, p) => t + fr(p.value), 0)
  const dTot = detail.reduce((t, p) => t + Math.max(0, p.value), 0)
  const balk = (lijst: ZoomPart[], som: number) => (
    <div className="flex h-[30px] gap-[1.5px]">
      {lijst.map((p, i) => (
        <div
          key={i}
          data-bw="x"
          data-deel=""
          className={`h-full rounded-[4px] ${p.tone === 'expected' ? 'arcering border border-[var(--text-subtle)]' : ''}`}
          style={{
            width: `${som > 0 ? (Math.max(0, p.value) / som) * 100 : 0}%`,
            minWidth: p.value > 0 ? 3 : 0,
            background: p.tone === 'expected' ? undefined : toneFill(p.tone),
            ['--d' as string]: `${stagger(i, lijst.length)}ms`,
          }}
          {...tipProps(p.tip)}
        />
      ))}
    </div>
  )
  return (
    <Reveal className="grafiek flex flex-col" role="group" aria-label={ariaLabel}>
      {balk(parts, totaal)}
      <svg aria-hidden="true" className="h-[31px] w-full" viewBox="0 0 100 31" preserveAspectRatio="none">
        <path d={`M${begin * 100} 3L0 31H100L${eind * 100} 3Z`} fill="var(--accent-soft)" opacity={0.7} />
      </svg>
      {balk(detail, dTot)}
      <div className="flex gap-[1.5px] pt-1.5">
        {detail.map((p, i) => {
          const f = dTot > 0 ? Math.max(0, p.value) / dTot : 0
          return (
            <div key={i} className="flex min-w-0 flex-col" style={{ width: `${f * 100}%` }}>
              {f > 0.15 && p.label ? <span className="truncate text-[12px] text-[var(--text-muted)]">{p.label}</span> : null}
              {f > 0.15 && p.text ? <span className="text-[13px] font-semibold text-[var(--text)]">{p.text}</span> : null}
            </div>
          )
        })}
      </div>
    </Reveal>
  )
}
