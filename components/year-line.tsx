import Link from 'next/link'

import { stagger, tipProps, toneFill, toneInk, toneText, type Tone } from '../chart'
import { Reveal } from './reveal'

export type YearMoment = {
  /** Bij `months` de maand, 0 tot 11; zonder `months` een plek van 0 tot 1. */
  at: number
  label: string
  value?: string
  tone: Tone
  /** Boven de lijn (standaard) of eronder. */
  side?: 'above' | 'below'
  /** Open rondje: telt niet mee, of komt misschien. */
  hollow?: boolean
  /** Groot: een rondje van 56 met `icon` erin, label en bedrag eronder. */
  large?: boolean
  icon?: React.ReactNode
  /** Verwacht, nog niet binnen: een stippelrand. */
  expected?: boolean
  tip?: string
  href?: string
}

const BOVEN = 46
const ONDER_KLEIN = 34

/**
 * Een jaar op een lijn met momenten erop. Met `months` staat elke maand als stipje met een letter
 * eronder; momenten in dezelfde maand delen het punt en krijgen elk een eigen label. Zonder
 * `months` en met `large` momenten is het een korte lijn met een paar grote stations.
 */
export function YearLine({
  months,
  moments,
  strongMonths = [],
  'aria-label': ariaLabel,
}: {
  months?: string[]
  moments: YearMoment[]
  /** Maanden die vet staan, zoals die met een moment of de huidige. */
  strongMonths?: number[]
  'aria-label': string
}) {
  const groot = moments.some((m) => m.large)
  // Zonder maanden en met grote stations blijft er aan de randen ruimte voor het halve rondje.
  const x = (at: number) => (months ? ((at + 0.5) / months.length) * 100 : groot ? 12 + at * 76 : 4 + at * 92)
  const boven = moments.filter((m) => (m.side ?? 'above') === 'above' && !m.large)
  const onder = moments.filter((m) => m.side === 'below' && !m.large)
  const lijnHoogte = groot ? 64 : 22
  // Labels die te dicht bij elkaar staan, krijgen een eigen regel: de eerste regel waarop het
  // vorige label ver genoeg weg staat.
  const rijen = (lijst: YearMoment[]) => {
    const eind: number[] = []
    const rij = new Map<YearMoment, number>()
    for (const m of [...lijst].sort((a, b) => a.at - b.at)) {
      let r = eind.findIndex((e) => x(m.at) - e >= ruimte)
      if (r < 0) r = eind.push(0) - 1
      eind[r] = x(m.at)
      rij.set(m, r)
    }
    return rij
  }
  const ruimte = 24
  const rijBoven = rijen(boven)
  const rijOnder = rijen(onder)
  const rang = (lijst: YearMoment[], m: YearMoment) => (lijst === boven ? rijBoven : rijOnder).get(m) ?? 0
  const stapels = (lijst: YearMoment[]) => Math.max(0, ...lijst.map((m) => rang(lijst, m) + 1))
  const hoogBoven = boven.length ? stapels(boven) * BOVEN : 0
  const hoogOnder = (months ? 18 : 0) + (onder.length ? stapels(onder) * ONDER_KLEIN : 0) + (groot ? 44 : 0)

  const uitlijn = (pos: number) =>
    pos < 12 ? 'translate-x-0 text-left' : pos > 88 ? '-translate-x-full text-right' : '-translate-x-1/2 text-center'

  const label = (m: YearMoment, i: number, top: number) => {
    const pos = x(m.at)
    const inhoud = (
      <>
        <span className="text-[12px] whitespace-nowrap text-[var(--text-muted)]">{m.label}</span>
        {m.value ? (
          <span className="text-[13px] font-semibold whitespace-nowrap" style={{ color: toneInk(m.tone) }}>
            {m.value}
          </span>
        ) : null}
      </>
    )
    const cls = `absolute flex flex-col leading-tight ${uitlijn(pos)}`
    const style = { left: `${pos}%`, top }
    return m.href ? (
      <Link key={i} data-bw-label="" href={m.href} className={cls} style={style} {...tipProps(m.tip)}>
        {inhoud}
      </Link>
    ) : (
      <span key={i} data-bw-label="" className={cls} style={style} {...tipProps(m.tip)}>
        {inhoud}
      </span>
    )
  }

  return (
    <Reveal className="grafiek relative" style={{ height: hoogBoven + lijnHoogte + hoogOnder }} role="img" aria-label={ariaLabel}>
      {boven.map((m, i) => label(m, i, hoogBoven - (rang(boven, m) + 1) * BOVEN + 4))}

      <div data-bw="lijn" className="absolute inset-x-0" style={{ top: hoogBoven, height: lijnHoogte }}>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--surface-sunken)]"
        />
        {months?.map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute top-1/2 size-1.5 -translate-1/2 rounded-full bg-[var(--border-strong)]"
            style={{ left: `${x(i)}%` }}
          />
        ))}
      </div>

      {moments.map((m, i) => {
        const maat = m.large ? 56 : 16
        return (
          <span
            key={i}
            data-bw="tegel"
            data-punt=""
            className="absolute z-10 grid -translate-1/2 place-items-center rounded-full text-[13px] font-semibold"
            style={{
              left: `${x(m.at)}%`,
              top: hoogBoven + lijnHoogte / 2,
              width: maat,
              height: maat,
              background: m.hollow ? 'var(--surface-raised)' : m.expected ? 'var(--accent-soft)' : toneFill(m.tone),
              border: m.hollow
                ? `3px solid ${toneFill(m.tone)}`
                : m.expected
                  ? `1.5px dashed ${toneFill(m.tone)}`
                  : `2px solid var(--surface-raised)`,
              color: m.expected ? toneInk(m.tone) : toneText(m.tone),
              ['--d' as string]: `${stagger(i, moments.length)}ms`,
            }}
            {...(m.large ? {} : tipProps(m.tip))}
          >
            {m.large ? m.icon : null}
          </span>
        )
      })}

      {months ? (
        <div aria-hidden="true" className="absolute inset-x-0" style={{ top: hoogBoven + lijnHoogte }}>
          {months.map((mnd, i) => (
            <span
              key={i}
              className={`absolute -translate-x-1/2 text-[12px] ${strongMonths.includes(i) ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'}`}
              style={{ left: `${x(i)}%` }}
            >
              {mnd}
            </span>
          ))}
        </div>
      ) : null}

      {onder.map((m, i) =>
        label(m, i, hoogBoven + lijnHoogte + (months ? 18 : 0) + rang(onder, m) * ONDER_KLEIN + 4),
      )}

      {moments
        .filter((m) => m.large)
        .map((m, i) => {
          const pos = x(m.at)
          return (
            <span
              key={i}
              data-bw-label=""
              className={`absolute flex flex-col leading-tight ${uitlijn(pos)}`}
              style={{ left: `${pos}%`, top: hoogBoven + lijnHoogte + 6 }}
              {...tipProps(m.tip)}
            >
              {m.value ? <span className="text-[15px] font-semibold whitespace-nowrap">{m.value}</span> : null}
              <span className="text-[12px] whitespace-nowrap text-[var(--text-muted)]">{m.label}</span>
            </span>
          )
        })}
    </Reveal>
  )
}
