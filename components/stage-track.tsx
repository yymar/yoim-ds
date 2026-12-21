import { stagger, tipProps, toneInk, type Tone } from '../chart'
import { Reveal } from './reveal'

export type Stage = {
  /** `done`: gehaald. `now`: hier staat het, of hier kan nu iets. `open`: nog niet. */
  state: 'done' | 'now' | 'open'
  tip?: string
}

export type StageRow = {
  label: string
  stages: Stage[]
  value?: string
  valueTone?: Tone
  /** Onder de baan, in accent: wat je nu kunt doen. */
  note?: string
}

/**
 * Rijen met stations, gevuld tot het laatste dat gehaald is. Bovenaan de namen van de stations.
 * Een gehaald station is een vinkje, het station van nu een gevulde stip, de rest een open ring.
 */
export function StageTrack({
  stages,
  rows,
  'aria-label': ariaLabel,
}: {
  stages: string[]
  rows: StageRow[]
  'aria-label': string
}) {
  const n = Math.max(1, stages.length - 1)
  const plek = (i: number) => `${(i / n) * 100}%`

  return (
    <Reveal className="grafiek grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3" role="img" aria-label={ariaLabel}>
      <span />
      <div aria-hidden="true" className="relative mx-[9px] h-5">
        {stages.map((s, i) => (
          <span
            key={i}
            className={`absolute top-0 text-[12px] whitespace-nowrap text-[var(--text-muted)] ${i === 0 ? '' : i === stages.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: plek(i) }}
          >
            {s}
          </span>
        ))}
      </div>
      <span />

      {rows.map((r, ri) => {
        const gehaald = r.stages.reduce((t, s, i) => (s.state === 'done' ? i : t), -1)
        return (
          <div key={ri} className="contents">
            <span className="text-[14px] font-semibold">{r.label}</span>
            <div className="flex flex-col py-2">
              <div className="relative mx-[9px] h-[18px]">
                <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--border)]" />
                {gehaald > 0 ? (
                  <span
                    data-bw="x"
                    className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full bg-[var(--success)]"
                    style={{ width: plek(gehaald), ['--d' as string]: `${stagger(ri, rows.length)}ms` }}
                  />
                ) : null}
                {r.stages.map((s, i) => (
                  <Station key={i} stage={s} left={plek(i)} />
                ))}
              </div>
              {r.note ? (
                <span className="mt-1 text-[12px] font-semibold" style={{ color: toneInk('accent') }}>
                  {r.note}
                </span>
              ) : null}
            </div>
            <span
              className="text-right text-[15px] font-semibold whitespace-nowrap"
              style={{ color: r.valueTone ? toneInk(r.valueTone) : 'var(--text)' }}
            >
              {r.value}
            </span>
          </div>
        )
      })}
    </Reveal>
  )
}

function Station({ stage, left }: { stage: Stage; left: string }) {
  const basis = 'absolute top-1/2 z-10 grid size-[18px] -translate-1/2 place-items-center rounded-full'
  if (stage.state === 'done')
    return (
      <span data-bw="tegel" className={`${basis} bg-[var(--success)]`} style={{ left }} {...tipProps(stage.tip)}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 5.2 4.2 7.4 8 3" fill="none" stroke="var(--surface-raised)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  if (stage.state === 'now')
    return <span data-bw="tegel" className={`${basis} bg-[var(--accent)]`} style={{ left }} {...tipProps(stage.tip)} />
  return (
    <span
      data-bw="tegel"
      className={`${basis} border-2 border-[var(--border-strong)] bg-[var(--surface-raised)]`}
      style={{ left }}
      {...tipProps(stage.tip)}
    />
  )
}
