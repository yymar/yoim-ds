import { describe, expect, it } from 'vitest'

import { treemap } from './treemap'

const binnen = (r: { x: number; y: number; w: number; h: number }) =>
  r.x >= -1e-9 && r.y >= -1e-9 && r.x + r.w <= 1 + 1e-9 && r.y + r.h <= 1 + 1e-9

describe('treemap', () => {
  it('geeft elk vlak een oppervlak naar zijn waarde', () => {
    const waarden = [27791, 17101, 10767, 4619, 3391, 667]
    const som = waarden.reduce((a, b) => a + b, 0)
    const vlakken = treemap(waarden, 1.9)
    vlakken.forEach((r, i) => expect(r.w * r.h).toBeCloseTo(waarden[i] / som, 6))
  })

  it('laat niets buiten de rand vallen en vult het geheel', () => {
    for (const aspect of [0.5, 1, 1.9, 4]) {
      const vlakken = treemap([5, 3, 3, 2, 1, 1, 0.2], aspect)
      expect(vlakken.every(binnen)).toBe(true)
      expect(vlakken.reduce((t, r) => t + r.w * r.h, 0)).toBeCloseTo(1, 6)
    }
  })

  it('houdt de volgorde van de invoer, ook als die niet gesorteerd is', () => {
    const vlakken = treemap([1, 9], 1)
    expect(vlakken[0].w * vlakken[0].h).toBeCloseTo(0.1, 6)
    expect(vlakken[1].w * vlakken[1].h).toBeCloseTo(0.9, 6)
  })

  it('geeft nul en negatief een leeg vlak', () => {
    const vlakken = treemap([4, 0, -2, 4], 2)
    expect(vlakken[1]).toEqual({ x: 0, y: 0, w: 0, h: 0 })
    expect(vlakken[2]).toEqual({ x: 0, y: 0, w: 0, h: 0 })
    expect(vlakken[0].w * vlakken[0].h).toBeCloseTo(0.5, 6)
  })

  it('geeft bij alles nul alleen lege vlakken', () => {
    expect(treemap([0, 0], 1).every((r) => r.w === 0 && r.h === 0)).toBe(true)
    expect(treemap([], 1)).toEqual([])
  })

  it('maakt de vlakken op het scherm niet extreem smal', () => {
    const aspect = 1.9
    const vlakken = treemap([30, 20, 15, 10, 8, 5], aspect)
    for (const r of vlakken) {
      const breed = r.w * aspect
      expect(Math.max(breed / r.h, r.h / breed)).toBeLessThan(4)
    }
  })
})
