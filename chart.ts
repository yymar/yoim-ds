/**
 * Het rekenwerk achter de grafieken in `components/`: schalen en vormen als pure functies, zodat
 * ze te testen zijn en de componenten alleen nog tekenen. Niets hier kent geld of een app.
 */

/** Kleur als rol. De componenten vertalen dit naar een variabele van yoim. */
export type Tone = 'accent' | 'ink' | 'muted' | 'soft' | 'success' | 'danger' | 'expected'

const VULLING: Record<Tone, string> = {
  accent: 'var(--accent)',
  ink: 'var(--text-muted)',
  muted: 'var(--text-subtle)',
  soft: 'var(--border-strong)',
  success: 'var(--success)',
  danger: 'var(--danger)',
  expected: 'var(--surface-raised)',
}

/** Een tekst die op de vulling leesbaar is. */
const OP_VULLING: Record<Tone, string> = {
  accent: 'var(--accent-fg)',
  ink: 'var(--surface-raised)',
  muted: 'var(--text)',
  soft: 'var(--text)',
  success: 'var(--surface-raised)',
  danger: 'var(--surface-raised)',
  expected: 'var(--text)',
}

export const toneFill = (tone: Tone) => VULLING[tone]
export const toneText = (tone: Tone) => OP_VULLING[tone]

/** Een lijn of tekst in een rol: `soft` en `expected` zijn als lijn te licht, die worden inkt. */
export const toneStroke = (tone: Tone) =>
  tone === 'soft' ? 'var(--border-strong)' : tone === 'expected' ? 'var(--text-muted)' : VULLING[tone]

/** Tekst in een rol, naast een vlak of los: accent als tekst is het diepe accent (4,5:1). */
export const toneInk = (tone: Tone | undefined) =>
  tone === 'accent'
    ? 'var(--olijf-diep)'
    : tone === 'success'
      ? 'var(--success)'
      : tone === 'danger'
        ? 'var(--danger)'
        : tone === 'ink'
          ? 'var(--text)'
          : 'var(--text-muted)'

/** Een vlak onder of tussen lijnen: een zachte tint van de rol. */
export const toneWash = (tone: Tone) =>
  tone === 'accent' || tone === 'success' || tone === 'danger'
    ? `color-mix(in srgb, ${VULLING[tone]} 16%, transparent)`
    : 'color-mix(in srgb, var(--text) 6%, transparent)'

/** `wanneer|hoeveel|ten opzichte van wat`, voorgelezen als een zin. */
export const tipText = (tip: string) => tip.split('|').filter(Boolean).join(', ')

/** De attributen van een vlak of punt met een tooltip: bereikbaar met Tab en voorgelezen. */
export function tipProps(tip: string | undefined) {
  if (!tip) return {}
  return { 'data-tip': tip, tabIndex: 0, role: 'img' as const, 'aria-label': tipText(tip) }
}

/** De vertraging van het n-de van `count` stukken: hooguit 45 ms per stuk en 360 ms in totaal. */
export function stagger(index: number, count: number) {
  return Math.round(index * Math.min(45, 360 / Math.max(1, count)))
}

/** Een getal als fractie van 0 tot 1, buiten het bereik afgekapt. */
export const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0)

export type WaterfallStep = { value: number; kind: 'total' | 'delta' }

/**
 * Waar elke kolom van een waterval begint en eindigt, als fractie van de hoogte, met de nullijn.
 * Een totaal staat op nul, een delta bouwt verder op het lopende totaal. Negatief kan: dan ligt
 * de nullijn hoger dan de onderkant.
 */
export function waterfallLayout(steps: WaterfallStep[]) {
  let loop = 0
  const ruw = steps.map((s) => {
    const van = s.kind === 'total' ? 0 : loop
    const tot = s.kind === 'total' ? s.value : loop + s.value
    loop = tot
    return { from: van, to: tot }
  })
  const min = Math.min(0, ...ruw.flatMap((r) => [r.from, r.to]))
  const max = Math.max(0, ...ruw.flatMap((r) => [r.from, r.to]))
  const span = max - min
  const y = (v: number) => (span > 0 ? (v - min) / span : 0)
  return {
    zero: y(0),
    columns: ruw.map((r) => ({
      bottom: y(Math.min(r.from, r.to)),
      height: y(Math.max(r.from, r.to)) - y(Math.min(r.from, r.to)),
      top: y(r.to),
    })),
  }
}

/**
 * Liggende balken rond een nullijn: waar de nullijn staat en per waarde waar de balk begint en hoe
 * breed hij is, als fractie van de baan. Alles nul geeft een nullijn in het midden en geen balken.
 */
export function divergingLayout(values: number[]) {
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const span = max - min
  if (span === 0) return { zero: 0.5, bars: values.map(() => ({ left: 0.5, width: 0 })) }
  const x = (v: number) => (v - min) / span
  return {
    zero: x(0),
    bars: values.map((v) => ({ left: x(Math.min(0, v)), width: Math.abs(v) / span })),
  }
}

/** Een domein dat alle waarden en eventueel nul omvat, met wat lucht erboven en eronder. */
export function domain(values: number[], { includeZero = false, pad = 0.06 } = {}) {
  const echte = values.filter(Number.isFinite)
  if (!echte.length) return { min: 0, max: 1 }
  let min = Math.min(...echte)
  let max = Math.max(...echte)
  if (includeZero) {
    min = Math.min(0, min)
    max = Math.max(0, max)
  }
  if (min === max) return { min: min - 1, max: max + 1 }
  const lucht = (max - min) * pad
  return { min: includeZero && min === 0 ? 0 : min - lucht, max: includeZero && max === 0 ? 0 : max + lucht }
}

export type Band = { sign: 1 | -1; points: Array<[number, number]> }

/**
 * Het vlak tussen twee lijnen, in stukken waar `a` boven of onder `b` ligt. Op een kruising wordt
 * het stuk gesplitst op het snijpunt, zodat boven en onder elk een eigen kleur kunnen krijgen.
 * Punten zijn `[x, y]` in de eenheden van de invoer; `null` onderbreekt.
 */
export function bands(xs: number[], a: Array<number | null>, b: Array<number | null>): Band[] {
  const uit: Band[] = []
  let boven: Array<[number, number]> = []
  let onder: Array<[number, number]> = []
  let teken: 1 | -1 | 0 = 0

  const sluit = () => {
    if (boven.length > 1 && teken !== 0) uit.push({ sign: teken, points: [...boven, ...onder.reverse()] })
    boven = []
    onder = []
  }

  for (let i = 0; i < xs.length; i++) {
    const ai = a[i]
    const bi = b[i]
    if (ai === null || bi === null || ai === undefined || bi === undefined) {
      sluit()
      teken = 0
      continue
    }
    const nu: 1 | -1 | 0 = ai > bi ? 1 : ai < bi ? -1 : 0
    const vorige = boven.length ? i - 1 : -1
    if (vorige >= 0 && teken !== 0 && nu !== 0 && nu !== teken) {
      const pa = a[vorige] as number
      const pb = b[vorige] as number
      const t = (pa - pb) / (pa - pb - (ai - bi))
      const x = xs[vorige] + (xs[i] - xs[vorige]) * t
      const y = pa + (ai - pa) * t
      boven.push([x, y])
      onder.push([x, y])
      sluit()
      boven.push([x, y])
      onder.push([x, y])
    }
    boven.push([xs[i], ai])
    onder.push([xs[i], bi])
    if (nu !== 0) teken = nu
  }
  sluit()
  return uit
}

/**
 * Bezit en schuld op dezelfde grond, als fractie van de hoogste kolom. De delen van bezit liggen
 * van onder naar boven op elkaar; het verschil is het gat: op de bezitkolom als er meer schuld is,
 * op de schuldkolom als er meer bezit is.
 */
export function balanceLayout(parts: number[], debt: number) {
  const assets = parts.reduce((t, v) => t + Math.max(0, v), 0)
  const schuld = Math.max(0, debt)
  const top = Math.max(assets, schuld)
  const f = (v: number) => (top > 0 ? v / top : 0)
  let onder = 0
  const segments = parts.map((v) => {
    const s = { bottom: onder, height: f(Math.max(0, v)) }
    onder += s.height
    return s
  })
  const gap =
    assets < schuld
      ? { side: 'assets' as const, bottom: f(assets), height: f(schuld) - f(assets) }
      : assets > schuld
        ? { side: 'debt' as const, bottom: f(schuld), height: f(assets) - f(schuld) }
        : null
  return { assets: f(assets), debt: f(schuld), net: assets - schuld, segments, gap }
}

/** Een punt op een halve boog van links (0) naar rechts (1), met het midden op `cx, cy`. */
export function arcPoint(fraction: number, r: number, cx: number, cy: number): [number, number] {
  const hoek = Math.PI * (1 - clamp01(fraction))
  return [cx + r * Math.cos(hoek), cy - r * Math.sin(hoek)]
}

/** Het svg-pad van een stuk boog, van fractie `a` tot `b`. */
export function arcPath(a: number, b: number, r: number, cx: number, cy: number) {
  const [x1, y1] = arcPoint(a, r, cx, cy)
  const [x2, y2] = arcPoint(b, r, cx, cy)
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

/** Een datum (`2026-12-22`) als fractie tussen `from` en `to`, buiten het venster afgekapt. */
export function dateFraction(date: string, from: string, to: string) {
  const t = Date.parse(date)
  const a = Date.parse(from)
  const b = Date.parse(to)
  return b > a ? clamp01((t - a) / (b - a)) : 0
}

export type StepRun = { from: number; to: number; value: number; kind: 'past' | 'firm' | 'expected' }

/**
 * Een trap over de tijd als horizontale stukken: elke stap geldt tot de volgende. Een stuk wordt
 * gesplitst op `now` (wat geweest is) en `firm` (tot waar het vastligt); daarna is het verwacht.
 * Tijden zijn fracties van 0 tot 1. Wat voor 0 begint, begint op 0.
 */
export function stepRuns(points: Array<{ at: number; value: number }>, now: number, firm = now): StepRun[] {
  const grens = Math.max(now, firm)
  const uit: StepRun[] = []
  points.forEach((p, i) => {
    const van = Math.max(0, p.at)
    const tot = Math.min(1, i < points.length - 1 ? points[i + 1].at : 1)
    if (tot <= van) return
    for (const [a, b, kind] of [
      [van, Math.min(tot, now), 'past'],
      [Math.max(van, now), Math.min(tot, grens), 'firm'],
      [Math.max(van, grens), tot, 'expected'],
    ] as const) {
      if (b > a) uit.push({ from: a, to: b, value: p.value, kind })
    }
  })
  return uit
}

/** Reeksen op elkaar: per punt de onder- en bovenkant van elke reeks. Negatief telt als nul. */
export function stackLayout(series: number[][]) {
  const n = Math.max(0, ...series.map((s) => s.length))
  const onder = Array.from({ length: n }, () => 0)
  return series.map((s) =>
    Array.from({ length: n }, (_, i) => {
      const lo = onder[i]
      onder[i] = lo + Math.max(0, s[i] ?? 0)
      return { lo, hi: onder[i] }
    }),
  )
}
