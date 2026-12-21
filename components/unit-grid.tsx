import { clamp01, stagger, tipProps, toneFill, toneText, type Tone } from '../chart'
import { Reveal } from './reveal'

export type Unit = {
  /** `full`: gevuld in `tone`. `empty`: leeg. `now`: waar het nu is. `expected`: komt nog. */
  state: 'full' | 'empty' | 'now' | 'expected'
  tone?: Tone
  /** Bij `full` het deel dat gevuld is, 0 tot 1, van onder af. */
  fill?: number
  /** Een teken in het vakje: `dot` voor een stip, anders kort, zoals "2×". */
  mark?: string
  tip?: string
}

/**
 * Vakjes in rijen: van elke honderd euro, termijnen, maanden of dagen. Een vakje is een eenheid,
 * dus tellen kan met het oog. Met `rowLabels` staat voor elke rij een label.
 */
export function UnitGrid({
  units,
  columns,
  rowLabels,
  gap = 4,
  radius = 6,
  'aria-label': ariaLabel,
}: {
  units: Unit[]
  columns: number
  rowLabels?: string[]
  gap?: number
  radius?: number
  'aria-label': string
}) {
  const rijen = Math.ceil(units.length / Math.max(1, columns))

  return (
    <Reveal className="grafiek flex flex-col" style={{ gap }} role="img" aria-label={ariaLabel}>
      {Array.from({ length: rijen }, (_, r) => (
        <div key={r} className="flex items-center" style={{ gap }}>
          {rowLabels ? (
            <span className="w-10 shrink-0 text-[12px] text-[var(--text-muted)]">{rowLabels[r]}</span>
          ) : null}
          <div className="grid min-w-0 flex-1" style={{ gap, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {units.slice(r * columns, (r + 1) * columns).map((u, j) => (
              <Vak key={j} unit={u} radius={radius} delay={stagger(r * columns + j, units.length)} />
            ))}
          </div>
        </div>
      ))}
    </Reveal>
  )
}

// Op een wit kaartvlak is --surface-sunken bijna onzichtbaar; een tint van de tekst niet.
const LEEG = 'color-mix(in srgb, var(--text) 9%, var(--surface-raised))'

function Vak({ unit, radius, delay }: { unit: Unit; radius: number; delay: number }) {
  const tone = unit.tone ?? 'accent'
  const vol = unit.state === 'full'
  const deel = vol ? clamp01(unit.fill ?? 1) : 0
  const kleur = toneFill(tone)
  const achter =
    unit.state === 'now'
      ? 'var(--accent-soft)'
      : unit.state === 'expected'
        ? 'transparent'
        : deel >= 1
          ? kleur
          : deel > 0
            ? `linear-gradient(to top, ${kleur} ${deel * 100}%, ${LEEG} ${deel * 100}%)`
            : LEEG
  const rand =
    unit.state === 'now'
      ? '1.5px solid var(--accent)'
      : unit.state === 'expected'
        ? '1.5px dashed var(--border-strong)'
        : undefined

  return (
    <span
      data-bw="tegel"
      data-deel=""
      className="grid aspect-square min-w-0 place-items-center text-[11px] font-semibold"
      style={{
        background: achter,
        border: rand,
        borderRadius: radius,
        color: vol && deel >= 0.5 ? toneText(tone) : 'var(--text)',
        ['--d' as string]: `${delay}ms`,
      }}
      {...tipProps(unit.tip)}
    >
      {unit.mark === 'dot' ? (
        <span aria-hidden="true" className="size-[22%] min-h-1 min-w-1 rounded-full bg-current" />
      ) : unit.mark ? (
        <span aria-hidden="true">{unit.mark}</span>
      ) : null}
    </span>
  )
}
