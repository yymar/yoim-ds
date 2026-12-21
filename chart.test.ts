import { describe, expect, it } from 'vitest'

import { bands, divergingLayout, domain, stagger, waterfallLayout } from './chart'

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
