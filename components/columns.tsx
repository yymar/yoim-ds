'use client'

import { useRef } from 'react'

import { stagger, toneFill, toneInk, toneStroke, tipProps, type Tone } from '../chart'
import { Reveal } from './reveal'

export type ColumnSegment = {
  value: number
  tone: Tone
  tip?: string
}

export type Column = {
  /** Onder de kolom, kort: een maand of een jaar. */
  label: string
  /** Van onder naar boven. */
  segments: ColumnSegment[]
  /** Boven de kolom, bijvoorbeeld het bedrag. */
  top?: string
  /** In de kolom rechtsboven, bij `shape="step"` het verschil met de vorige trede. */
  note?: string
  /** Op de lijn van de kolom, als `reference` per kolom verschilt. */
  reference?: number
  /** Een open rondje op de nullijn: er had iets moeten staan. */
  missing?: boolean
  /** Nog niet af, zoals de lopende maand: een stippelrand. */
  dashed?: boolean
  /** Het label vet, zonder keuze. */
  strong?: boolean
}

export type ColumnsProps = {
  'aria-label': string
  columns: Column[]
  /** Hoogte van het vlak met kolommen, zonder labels. */
  height?: number
  /** De top van de schaal; anders de hoogste kolom of lijn. */
  max?: number
  /** `bar`: losse kolommen. `step`: treden zonder ruimte ertussen, met een dikke bovenrand. */
  shape?: 'bar' | 'step'
  /** Een lijn over de hele breedte, zoals een vast bedrag. */
  reference?: number
  referenceLabel?: string
  referenceTone?: Tone
  /** De lijn gestippeld: verwacht, of een gewone maand om tegen af te zetten. */
  referenceDashed?: boolean
  /** Met beide is elke kolom een knop. Een tik kiest; de tooltip blijft dan weg. */
  selected?: number
  onSelect?: (index: number) => void
}

const som = (c: Column) => c.segments.reduce((t, s) => t + Math.max(0, s.value), 0)

/**
 * Kolommen, per kolom gestapeld in segmenten. Breedtes en hoogtes zijn percentages, dus één
 * versie voor elke breedte. Met `selected` en `onSelect` kies je een kolom; de rest van de kaart
 * laat dan zien wat erin zit.
 */
export function Columns({
  columns,
  height = 140,
  max,
  shape = 'bar',
  reference,
  referenceLabel,
  referenceTone = 'ink',
  referenceDashed = false,
  selected,
  onSelect,
  'aria-label': ariaLabel,
}: ColumnsProps) {
  const top = Math.max(
    max ?? 0,
    ...columns.map(som),
    ...columns.map((c) => c.reference ?? 0),
    reference ?? 0,
  )
  const pct = (v: number) => (top > 0 ? (Math.max(0, v) / top) * 100 : 0)
  const trap = shape === 'step'
  const kies = onSelect !== undefined
  const ref = useRef<HTMLDivElement>(null)
  // Pijltjes lopen door de kolommen en kiezen meteen; Enter en spatie doet de knop zelf.
  const stap = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? columns.length - 1 - i : 0
    if (!d || !onSelect) return
    e.preventDefault()
    const n = Math.min(columns.length - 1, Math.max(0, i + d))
    onSelect(n)
    ref.current?.querySelectorAll<HTMLButtonElement>('button')[n]?.focus()
  }

  return (
    <Reveal
      className="grafiek flex flex-col gap-1.5"
      role={kies ? 'group' : 'img'}
      aria-label={ariaLabel}
    >
      <div className="relative" style={{ height }}>
        {reference === undefined ? null : (
          <div
            aria-hidden="true"
            data-deel=""
            className={`absolute inset-x-0 z-10 ${referenceDashed ? 'border-t-[1.5px] border-dashed' : 'border-t-2'}`}
            style={{ bottom: `${pct(reference)}%`, borderColor: toneStroke(referenceTone) }}
          >
            {referenceLabel ? (
              <span
                data-bw-label=""
                className="absolute bottom-0.5 left-0 text-[11px] font-semibold whitespace-nowrap"
                style={{ color: toneInk(referenceTone) }}
              >
                {referenceLabel}
              </span>
            ) : null}
          </div>
        )}
        <div ref={ref} className={`absolute inset-0 flex items-end ${trap ? '' : 'gap-[clamp(3px,1.5%,8px)]'}`}>
          {columns.map((c, i) => {
            const totaal = som(c)
            const gekozen = selected === i
            const inhoud = (
              <>
                {trap ? (
                  <Trede column={c} hoogte={pct(totaal)} delay={stagger(i, columns.length)} />
                ) : (
                  <div
                    className={`segmenten relative flex w-full flex-col-reverse overflow-hidden rounded-[5px] ${c.dashed ? 'outline outline-1 outline-dashed outline-offset-1 outline-[var(--text-subtle)]' : ''}`}
                    style={{ height: `${pct(totaal)}%`, ['--d' as string]: `${stagger(i, columns.length)}ms` }}
                    data-deel=""
                    data-bw="y"
                  >
                    {c.segments.map((s, j) => (
                      <div
                        key={j}
                        data-deel=""
                        className={`w-full shrink-0 ${s.tone === 'expected' ? 'arcering' : ''} ${j > 0 ? 'border-b-[1.5px] border-[var(--surface-raised)]' : ''}`}
                        style={{
                          height: totaal > 0 ? `${(Math.max(0, s.value) / totaal) * 100}%` : 0,
                          background: s.tone === 'expected' ? undefined : toneFill(s.tone),
                        }}
                        {...(kies ? {} : tipProps(s.tip))}
                      />
                    ))}
                  </div>
                )}
                {c.top && !trap ? (
                  <span
                    data-bw-label=""
                    data-punt=""
                    className="absolute left-1/2 mb-1 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap"
                    style={{ bottom: `${pct(totaal)}%`, color: gekozen ? 'var(--text)' : 'var(--text-muted)' }}
                  >
                    {c.top}
                  </span>
                ) : null}
                {c.reference === undefined ? null : (
                  <span
                    aria-hidden="true"
                    data-punt=""
                    className="absolute inset-x-0 z-10 border-t-2"
                    style={{ bottom: `${pct(c.reference)}%`, borderColor: toneStroke(referenceTone) }}
                  />
                )}
                {c.missing ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 size-2.5 -translate-x-1/2 rounded-full border-[1.5px] border-[var(--text-muted)] bg-[var(--surface-raised)]"
                  />
                ) : null}
              </>
            )
            return kies ? (
              <button
                key={i}
                type="button"
                aria-pressed={gekozen}
                aria-label={c.label}
                tabIndex={selected === undefined ? (i === 0 ? 0 : -1) : gekozen ? 0 : -1}
                onClick={() => onSelect(i)}
                onKeyDown={(e) => stap(e, i)}
                className="grafiek-keuze relative flex h-full min-w-0 flex-1 items-end"
              >
                {inhoud}
              </button>
            ) : (
              <div key={i} className="relative flex h-full min-w-0 flex-1 items-end">
                {inhoud}
              </div>
            )
          })}
        </div>
      </div>
      <div aria-hidden="true" className={`flex ${trap ? '' : 'gap-[clamp(3px,1.5%,8px)]'}`}>
        {columns.map((c, i) => (
          <span
            key={i}
            className={`min-w-0 flex-1 truncate text-[12px] ${trap ? 'px-2 text-left' : 'text-center'} ${selected === i || c.strong ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
          >
            {c.label}
          </span>
        ))}
      </div>
    </Reveal>
  )
}

/** Een trede: licht vlak met een dikke bovenrand, het bedrag erboven en het verschil erin. */
function Trede({ column, hoogte, delay }: { column: Column; hoogte: number; delay: number }) {
  const tone = column.segments.at(-1)?.tone ?? 'ink'
  const accent = tone === 'accent'
  return (
    <div
      data-bw="y"
      data-deel=""
      className="relative w-full border-t-[3px]"
      style={{
        height: `${hoogte}%`,
        borderColor: toneStroke(tone),
        background: accent ? 'var(--accent-soft)' : 'color-mix(in srgb, var(--text) 4%, transparent)',
        ['--d' as string]: `${delay}ms`,
      }}
      {...tipProps(column.segments.at(-1)?.tip)}
    >
      {column.top ? (
        <span
          data-bw-label=""
          className="absolute bottom-full left-2 mb-1 text-[15px] font-semibold whitespace-nowrap"
          style={{ color: 'var(--text)' }}
        >
          {column.top}
        </span>
      ) : null}
      {column.note ? (
        <span
          data-bw-label=""
          className="absolute top-1.5 right-2 text-[12px] font-semibold"
          style={{ color: toneInk(tone) }}
        >
          {column.note}
        </span>
      ) : null}
    </div>
  )
}
