/** Een vlak van de treemap, als fractie van de breedte en de hoogte (0 tot 1). */
export type TreemapRect = { x: number; y: number; w: number; h: number }

/**
 * De indeling van een treemap: elk vlak zo groot als zijn waarde, zo vierkant als het lukt
 * (squarified, Bruls e.a.). `aspect` is breedte gedeeld door hoogte van het geheel, zodat de
 * vlakken op het scherm vierkant ogen. De rechthoeken komen terug in de volgorde van de invoer;
 * een waarde van nul of minder krijgt een leeg vlak.
 */
export function treemap(values: number[], aspect = 1): TreemapRect[] {
  const uit: TreemapRect[] = values.map(() => ({ x: 0, y: 0, w: 0, h: 0 }))
  const items = values.map((v, i) => ({ v: Math.max(0, v), i })).filter((it) => it.v > 0)
  const som = items.reduce((t, it) => t + it.v, 0)
  if (!som || aspect <= 0) return uit
  items.sort((p, q) => q.v - p.v)

  // Rekenen in een ruimte van aspect bij 1, terugschalen naar fracties aan het eind.
  let vrij = { x: 0, y: 0, w: aspect, h: 1 }
  const schaal = (aspect * 1) / som
  let rij: typeof items = []

  const slechtste = (r: typeof items, zijde: number) => {
    const opp = r.reduce((t, it) => t + it.v * schaal, 0)
    const groot = Math.max(...r.map((it) => it.v * schaal))
    const klein = Math.min(...r.map((it) => it.v * schaal))
    return Math.max((zijde * zijde * groot) / (opp * opp), (opp * opp) / (zijde * zijde * klein))
  }

  const leg = (r: typeof items) => {
    const opp = r.reduce((t, it) => t + it.v * schaal, 0)
    const liggend = vrij.w >= vrij.h
    if (liggend) {
      const breed = opp / vrij.h
      let y = vrij.y
      for (const it of r) {
        const h = (it.v * schaal) / breed
        uit[it.i] = { x: vrij.x, y, w: breed, h }
        y += h
      }
      vrij = { x: vrij.x + breed, y: vrij.y, w: vrij.w - breed, h: vrij.h }
    } else {
      const hoog = opp / vrij.w
      let x = vrij.x
      for (const it of r) {
        const w = (it.v * schaal) / hoog
        uit[it.i] = { x, y: vrij.y, w, h: hoog }
        x += w
      }
      vrij = { x: vrij.x, y: vrij.y + hoog, w: vrij.w, h: vrij.h - hoog }
    }
  }

  for (const it of items) {
    const zijde = Math.min(vrij.w, vrij.h)
    if (!rij.length || slechtste([...rij, it], zijde) <= slechtste(rij, zijde)) {
      rij.push(it)
    } else {
      leg(rij)
      rij = [it]
    }
  }
  if (rij.length) leg(rij)

  return uit.map((r) => ({ x: r.x / aspect, y: r.y, w: r.w / aspect, h: r.h }))
}
