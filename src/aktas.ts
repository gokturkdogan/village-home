// Aktaş köyü as it is: relief, land cover, roads, buildings and single trees from src/aktas-veri.ts.
// All places are plan centimetres of our house, see docs/HARITA.md.
import { unzlibSync } from 'fflate'
import { AREA, COVER, RELIEF, packed } from './aktas-veri.ts'

export type Point = readonly [number, number]
const bytes = (text: string) => unzlibSync(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)))
const words = (text: string) => new Int16Array(bytes(text).slice().buffer)
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
// Our house stands on a hill of its own, this much above the place the map has for it. The house
// keeps its heights, so the village lies lower. All heights written down in the plans of the village
// (src/ince.ts to src/tepe.ts) still count from that place, whoever reads them takes this off.
export const RAISE = 1350

const relief = (() => {
  const { wide, high, unit } = RELIEF,
    step = words(packed.height),
    out = new Float32Array(step.length)
  for (let j = 0; j < high; j++)
    for (let i = 0; i < wide; i++) {
      const k = j * wide + i,
        left = i ? out[k - 1] : 0,
        above = j ? out[k - wide] : 0
      out[k] = step[k] + (i && j ? left + above - out[k - wide - 1] : left || above)
    }
  return out.map((v) => v * unit)
})()
// The bare slope without roads, a smooth surface through the measured heights (cubic B-spline).
export function slope(x: number, y: number) {
  const { wide, high, step } = RELIEF,
    a = clamp((x - RELIEF.x) / step, 1, wide - 2.001),
    b = clamp((y - RELIEF.y) / step, 1, high - 2.001),
    i = Math.floor(a),
    j = Math.floor(b),
    u = a - i,
    v = b - j,
    side = (t: number) => (1 - t) ** 3 / 6,
    mid = (t: number) => (3 * t ** 3 - 6 * t * t + 4) / 6,
    p = [side(u), mid(u), mid(1 - u), side(1 - u)],
    q = [side(v), mid(v), mid(1 - v), side(1 - v)]
  let sum = 0
  for (let n = 0; n < 4; n++) {
    const row = (j - 1 + n) * wide + i - 1
    sum +=
      q[n] *
      (p[0] * relief[row] + p[1] * relief[row + 1] + p[2] * relief[row + 2] + p[3] * relief[row + 3])
  }
  return sum - RAISE
}

// What covers the ground: 0 open green, tea for the most part, 1 forest, 2 dry grass, 3 bare earth.
export const cover = bytes(packed.cover)
// How much of one kind lies around a place, 0 to 1.
export function share(kind: number, x: number, y: number) {
  const a = clamp((x - COVER.x) / COVER.step - 0.5, 0, COVER.wide - 1.001),
    b = clamp((y - COVER.y) / COVER.step - 0.5, 0, COVER.high - 1.001),
    i = Math.floor(a),
    j = Math.floor(b),
    k = j * COVER.wide + i,
    is = (n: number) => (cover[n] === kind ? 1 : 0),
    top = is(k) + (is(k + 1) - is(k)) * (a - i),
    low = is(k + COVER.wide) + (is(k + COVER.wide + 1) - is(k + COVER.wide)) * (a - i)
  return top + (low - top) * (b - j)
}

// Rounds the corners of a line, twice.
const round = (line: Point[]) => {
  for (let n = 0; n < 2; n++)
    line = line.flatMap((p, k): Point[] => {
      const q = line[k + 1]
      if (!q) return [p]
      const at = (t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      if (k === 0) return [p, at(0.75)]
      return k === line.length - 2 ? [at(0.25)] : [at(0.25), at(0.75)]
    })
  return line
}
// 0 main road, 1 concrete lane, 2 dirt track.
export const ways: { kind: 0 | 1 | 2; line: Point[] }[] = []
{
  const all = words(packed.roads)
  for (let k = 0; k < all.length; ) {
    const kind = all[k] as 0 | 1 | 2,
      line: Point[] = []
    let [x, y] = [0, 0]
    for (let n = 0; n < all[k + 1]; n++) {
      x += all[k + 2 + n * 2] * 10
      y += all[k + 3 + n * 2] * 10
      line.push([x, y])
    }
    k += 2 + all[k + 1] * 2
    ways.push({ kind, line: line.length > 2 ? round(line) : line })
  }
}
// Each roof as seen from above: its middle, its two sides, its turn in degrees and its colour.
// `roof` 0 tiles, 1 sheet metal, 2 flat concrete. `use` 0 house, 1 shed, 2 İndra Village.
export type Roof = {
  at: Point
  size: Point
  a: number
  roof: number
  use: number
  tint: [number, number, number]
}
export const roofs: Roof[] = []
{
  const all = words(packed.houses)
  for (let k = 0; k < all.length; k += 10)
    roofs.push({
      at: [all[k] * 10, all[k + 1] * 10],
      size: [all[k + 2] * 10, all[k + 3] * 10],
      a: all[k + 4] / 10,
      roof: all[k + 5],
      use: all[k + 6],
      tint: [all[k + 7], all[k + 8], all[k + 9]],
    })
}
// Trees that stand alone between the tea: x, y and the half width of the crown.
export const lone: [number, number, number][] = []
{
  const all = words(packed.lone)
  for (let k = 0; k < all.length; k += 3) lone.push([all[k] * 10, all[k + 1] * 10, all[k + 2] * 10])
}
export const border: Point[] = []
{
  const all = words(packed.border)
  let [x, y] = [0, 0]
  for (let k = 0; k < all.length; k += 2) border.push([(x += all[k] * 10), (y += all[k + 1] * 10)])
}
export { AREA, COVER }
