import { stagger, tipProps, toneFill, toneText, type Tone } from '../chart'
import { treemap } from '../treemap'
import { Reveal } from './reveal'

export type TreemapItem = {
  label: string
  value: number
  /** Het bedrag als tekst; zonder staat alleen het label er. */
  valueLabel?: string
  /** Een regel onder het label, zoals de volle naam. Valt als eerste weg. */
  sub?: string
  tone: Tone
  /** Hoe vol de kleur is, 0 tot 1; licht voor weinig, vol (standaard) voor veel. */
  strength?: number
  tip?: string
}

/**
 * Vlakken naar grootte. `aspect` is de verhouding waarvoor de indeling rekent (breedte gedeeld
 * door hoogte); de vlakken zelf zijn percentages, dus op een andere breedte rekken ze mee. Een
 * vlak dat te klein is voor zijn tekst, toont hem niet; geef het dan een tooltip.
 */
export function Treemap({
  items,
  height = 170,
  aspect = 1.9,
  'aria-label': ariaLabel,
}: {
  items: TreemapItem[]
  height?: number
  aspect?: number
  'aria-label': string
}) {
  const vlakken = treemap(
    items.map((i) => i.value),
    aspect,
  )

  return (
    <Reveal className="grafiek relative" style={{ height }} role="img" aria-label={ariaLabel}>
      {items.map((item, i) => {
        const r = vlakken[i]
        if (!r.w || !r.h) return null
        const verwacht = item.tone === 'expected'
        const sterk = Math.max(0.3, Math.min(1, item.strength ?? 1))
        return (
          <div
            key={i}
            data-deel=""
            className="absolute p-px"
            style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` }}
          >
            <div
              data-bw="tegel"
              className={`treemap-vlak h-full overflow-hidden rounded-[10px] ${verwacht ? 'border border-dashed border-[var(--border-strong)] bg-[var(--surface-raised)]' : ''}`}
              style={{
                background: verwacht ? undefined : sterk < 1 ? `color-mix(in oklab, ${toneFill(item.tone)} ${Math.round(sterk * 100)}%, var(--surface-raised))` : toneFill(item.tone),
                color: sterk < 0.6 ? 'var(--text)' : toneText(item.tone),
                ['--d' as string]: `${stagger(i, items.length)}ms`,
              }}
              {...tipProps(item.tip)}
            >
              <div className="treemap-tekst flex flex-col px-2.5 py-2 leading-tight">
                <span className="truncate text-[12px] font-semibold">{item.label}</span>
                {item.sub ? <span className="treemap-sub truncate text-[11px] opacity-75">{item.sub}</span> : null}
                {item.valueLabel ? (
                  <span className="mt-0.5 truncate text-[15px] font-semibold tracking-[-0.01em]">{item.valueLabel}</span>
                ) : null}
              </div>
            </div>
          </div>
        )
      })}
    </Reveal>
  )
}
