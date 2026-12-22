import { describe, expect, it } from 'vitest'

import { arcPath, arcPoint, balanceLayout, bands, dateFraction, divergingLayout, domain, stackLayout, stagger, stepRuns, waterfallLayout } from './chart'

describe('waterfallLayout', () => {
  it('bouwt een delta verder op het lopende totaal', () => {
    const { zero, columns } = waterfallLayout([
      { value: 100, kind: 'total' },
      { value: -20, kind: 'delta' },
      { value: 10, kind: 'delta' },
      { value: 90, kind: 'total' },
    ])
    expect(zero).toBe(0)
    expect(columns[0]).toEqual({ bottom: 0, height: 1, top: 1 })
    expect(columns[1].bottom).toBeCloseTo(0.8)
    expect(columns[1].height).toBeCloseTo(0.2)
    expect(columns[1].top).toBeCloseTo(0.8)
    expect(columns[2].bottom).toBeCloseTo(0.8)
    expect(columns[2].top).toBeCloseTo(0.9)
    expect(columns[3].height).toBeCloseTo(0.9)
  })

  it('zet de nullijn hoger als het onder nul gaat', () => {
    const { zero, columns } = waterfallLayout([
      { value: 50, kind: 'total' },
      { value: -150, kind: 'delta' },
    ])
    expect(zero).toBeCloseTo(2 / 3)
    expect(columns[1].bottom).toBeCloseTo(0)
    expect(columns[1].height).toBeCloseTo(1)
    expect(columns[1].top).toBeCloseTo(0)
  })

  it('geeft bij alles nul platte kolommen op nul, zonder te delen door nul', () => {
    const { zero, columns } = waterfallLayout([
      { value: 0, kind: 'total' },
      { value: 0, kind: 'delta' },
    ])
    expect(zero).toBe(0)
    expect(columns.every((c) => c.height === 0 && Number.isFinite(c.bottom))).toBe(true)
  })
})

describe('divergingLayout', () => {
  it('zet de nullijn naar verhouding en de balken eraan vast', () => {
    const { zero, bars } = divergingLayout([-100, 300])
    expect(zero).toBeCloseTo(0.25)
    expect(bars[0]).toEqual({ left: 0, width: 0.25 })
    expect(bars[1].left).toBeCloseTo(0.25)
    expect(bars[1].width).toBeCloseTo(0.75)
  })

  it('zet de nullijn links bij alleen positief en rechts bij alleen negatief', () => {
    expect(divergingLayout([1, 2]).zero).toBe(0)
    expect(divergingLayout([-1, -2]).zero).toBe(1)
  })

  it('geeft bij alles nul een nullijn in het midden en geen balken', () => {
    expect(divergingLayout([0, 0])).toEqual({ zero: 0.5, bars: [{ left: 0.5, width: 0 }, { left: 0.5, width: 0 }] })
  })
})

describe('domain', () => {
  it('neemt nul mee als dat gevraagd is, zonder lucht onder nul', () => {
    expect(domain([10, 20], { includeZero: true }).min).toBe(0)
  })
  it('maakt van één waarde een bereik', () => {
    expect(domain([5])).toEqual({ min: 4, max: 6 })
  })
})

describe('bands', () => {
  it('splitst het vlak op de kruising', () => {
    const delen = bands([0, 1, 2], [1, 1, -1], [0, 0, 0])
    expect(delen.map((d) => d.sign)).toEqual([1, -1])
    const kruis = delen[0].points.find(([x, y]) => x > 1 && y === 0)
    expect(kruis?.[0]).toBeCloseTo(1.5)
  })

  it('breekt af op een gat', () => {
    expect(bands([0, 1, 2, 3], [1, 1, null, 1], [0, 0, 0, 0])).toHaveLength(1)
  })
})

describe('stagger', () => {
  it('blijft binnen 360 ms', () => {
    expect(stagger(99, 100)).toBeLessThanOrEqual(360)
    expect(stagger(3, 4)).toBe(135)
  })
})

describe('balanceLayout', () => {
  it('zet het gat op bezit als de schuld groter is', () => {
    const l = balanceLayout([30, 10], 50)
    expect(l.debt).toBe(1)
    expect(l.assets).toBeCloseTo(0.8)
    expect(l.segments[1]).toEqual({ bottom: 0.6, height: 0.2 })
    expect(l.gap).toMatchObject({ side: 'assets', bottom: 0.8 })
    expect(l.gap!.height).toBeCloseTo(0.2)
    expect(l.net).toBe(-10)
  })
  it('zet het gat op schuld als bezit groter is', () => {
    expect(balanceLayout([80], 20).gap).toEqual({ side: 'debt', bottom: 0.25, height: 0.75 })
  })
  it('telt negatief als nul en geeft bij alles nul geen gat', () => {
    const l = balanceLayout([-5, 0], 0)
    expect(l.gap).toBeNull()
    expect(l.segments).toEqual([{ bottom: 0, height: 0 }, { bottom: 0, height: 0 }])
  })
})

describe('arcPath', () => {
  it('loopt van links naar rechts over de bovenkant', () => {
    expect(arcPoint(0, 10, 50, 50)).toEqual([40, 50])
    const [x, y] = arcPoint(0.5, 10, 50, 50)
    expect(x).toBeCloseTo(50)
    expect(y).toBeCloseTo(40)
    expect(arcPoint(2, 10, 50, 50)[0]).toBeCloseTo(60)
    expect(arcPath(0, 1, 10, 50, 50)).toBe('M40.00 50.00A10 10 0 0 1 60.00 50.00')
  })
})

describe('dateFraction', () => {
  it('rekent een datum naar het venster, afgekapt', () => {
    expect(dateFraction('2026-07-02', '2026-01-01', '2027-01-01')).toBeCloseTo(0.5, 2)
    expect(dateFraction('2020-01-01', '2026-01-01', '2027-01-01')).toBe(0)
    expect(dateFraction('2026-01-01', '2026-01-01', '2026-01-01')).toBe(0)
  })
})

describe('stepRuns', () => {
  it('splitst op nu en op de grens van wat vastligt', () => {
    const r = stepRuns(
      [
        { at: -0.2, value: 1 },
        { at: 0.4, value: 2 },
      ],
      0.3,
      0.6,
    )
    expect(r).toEqual([
      { from: 0, to: 0.3, value: 1, kind: 'past' },
      { from: 0.3, to: 0.4, value: 1, kind: 'firm' },
      { from: 0.4, to: 0.6, value: 2, kind: 'firm' },
      { from: 0.6, to: 1, value: 2, kind: 'expected' },
    ])
  })
  it('geeft bij één punt één stuk en zonder punten niets', () => {
    expect(stepRuns([{ at: 0, value: 5 }], 1)).toEqual([{ from: 0, to: 1, value: 5, kind: 'past' }])
    expect(stepRuns([], 0.5)).toEqual([])
  })
})

describe('stackLayout', () => {
  it('stapelt reeksen en telt negatief als nul', () => {
    expect(stackLayout([[1, 2], [3, -1]])).toEqual([
      [{ lo: 0, hi: 1 }, { lo: 0, hi: 2 }],
      [{ lo: 1, hi: 4 }, { lo: 2, hi: 2 }],
    ])
    expect(stackLayout([])).toEqual([])
  })
})
