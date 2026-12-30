// Bakes the light of the rooms into vertex colours: soft light from everywhere, spots in the
// ceiling, light lines and the fire. The scene itself has no lights. Sizes are plan centimetres.
import { add, cross, unit } from './avlu-sekil.mjs'
import { Shadows } from './avlu-isik.mjs'
import { clamp, dot } from './avlu-kati.mjs'

export const WARM = [1, 0.86, 0.66],
  LINE = [1, 0.8, 0.45],
  FIRE = [1, 0.42, 0.1]
const around = (count) =>
    Array.from({ length: count }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / count),
        a = i * 2.399963
      return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]
    }),
  FEW = around(16),
  REACH = 135

// `lamps`: { at, tone, power, dir, beam }. Without `dir` a lamp shines to every side. `soft` is the
// strength of the light from everywhere, less than 1 in rooms that live from their lamps.
export class Rooms {
  constructor(solids, lamps = [], rays = 40, soft = 1) {
    this.soft = soft
    this.rays = around(rays)
    this.shadows = new Shadows(solids)
    this.lamps = lamps
    this.cache = new Map()
  }
  open([x, y, z], n, rays) {
    const side = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
      other = cross(n, side)
    let sum = 0
    for (const [a, b, c] of rays) {
      const near = this.shadows.hit(
        x,
        y,
        z,
        side[0] * a + other[0] * b + n[0] * c,
        side[1] * a + other[1] * b + n[1] * c,
        side[2] * a + other[2] * b + n[2] * c,
        REACH,
        false,
      )
      sum += near >= REACH ? 1 : (near / REACH) ** 0.6
    }
    return sum / rays.length
  }
  // How strongly each colour is lit. 1 is a free place in the middle of a room.
  measure(p, n, lift = 0.8, rays = this.rays) {
    const at = add(p, n, lift),
      k = this.soft * (0.1 + 0.9 * this.open(at, n, rays) ** 1.15),
      out = [k, k * 0.985, k * 0.965]
    for (const { at: from, tone, power, dir, beam = 1 } of this.lamps) {
      const way = [from[0] - at[0], from[1] - at[1], from[2] - at[2]],
        d2 = dot(way, way),
        d = Math.sqrt(d2) || 1,
        faces = dot(way, n) / d
      if (faces <= 0) continue
      const sent = dir ? Math.max(0, -dot(way, dir) / d) ** beam : 1,
        v = (power * faces * sent) / (d2 / 1e4 + 0.03)
      if (v < 0.006) continue
      if (d > 4 && this.shadows.hit(...at, way[0] / d, way[1] / d, way[2] / d, d - 3, true) < d - 3)
        continue
      for (let q = 0; q < 3; q++) out[q] += v * tone[q]
    }
    return out
  }
  // Whether a board lies right on this place, such as the frame of a door on its wall.
  covered(p, n) {
    return this.shadows.hit(...add(p, n, 0.1), ...n, 4, true) < 4
  }
  // Nearby points of small things share one measurement.
  near(p, n) {
    const key = [...p.map((v) => Math.round(v / 5)), ...n.map((v) => Math.round(v * 2))].join()
    if (!this.cache.has(key)) this.cache.set(key, this.measure(p, n, 2, FEW))
    return this.cache.get(key)
  }
}

// Bright places run softly into white and keep their colour.
export function ease(colour) {
  const m = Math.max(...colour)
  if (m <= 190) return colour
  const k = (190 + 65 * (1 - Math.exp((190 - m) / 90))) / m
  return colour.map((v) => v * k)
}
// Final colours of a kit from scripts/avlu-kati.mjs. A negative gloss keeps the colour as it is,
// for lamps, screens and glass. On glass it is also the strength of the sheet.
export function bake(kit, light, { small = false } = {}) {
  const parts = new Map()
  for (const [material, { p, n, t, c, g, i }] of kit.parts) {
    if (!g.length) continue
    const colours = new Array(g.length * 4)
    for (let k = 0; k < g.length; k++) {
      let colour = c.slice(k * 3, k * 3 + 3)
      if (g[k] >= 0) {
        const at = p.slice(k * 3, k * 3 + 3),
          up = n.slice(k * 3, k * 3 + 3),
          lit = small ? light.near(at, up) : light.measure(at, up)
        colour = ease(colour.map((v, q) => (v + 60 * g[k]) * lit[q]))
      }
      for (let q = 0; q < 3; q++) colours[k * 4 + q] = clamp(Math.round(colour[q]), 0, 255)
      colours[k * 4 + 3] = material === 'Cam' && g[k] < 0 ? Math.round(Math.min(1, -g[k]) * 255) : 255
    }
    parts.set(material, { p, t, c: colours, i })
  }
  return { parts }
}
