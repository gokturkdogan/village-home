// Bakes the light of the sauna into vertex colours: amber lines under the benches, the fires
// and the dusk outside. The scene itself has no lights.
import { add, cross, daylight, unit } from './avlu-sekil.mjs'
import { Shadows } from './avlu-isik.mjs'
import { clamp, dot } from './avlu-kati.mjs'

export const AMBER = [1, 0.84, 0.45],
  CANDLE = [1, 0.76, 0.46],
  FIRE = [1, 0.47, 0.14]
const WARM = [1, 0.85, 0.66],
  DUSK = [0.78, 0.84, 1.02]

// Cosine weighted directions around +z.
const around = (count) =>
    Array.from({ length: count }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / count),
        a = i * 2.399963
      return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]
    }),
  MANY = around(80),
  FEW = around(24)

// `spots` are small lamps { at, dir, tone, power }. `room` is [low, high] of the inside.
export class Glow {
  constructor({ solids, spots, room }) {
    Object.assign(this, { spots, room })
    this.shadows = new Shadows(solids)
    this.cache = new Map()
  }
  indoors(p) {
    return p.every((v, k) => v > this.room[0][k] - 0.5 && v < this.room[1][k] + 0.5)
  }
  // Share of the sky seen from a point, and how open its close surroundings are.
  sky(at, n, reach, rays = MANY) {
    const side = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
      other = cross(n, side)
    let free = 0,
      open = 0
    for (const [a, b, c] of rays) {
      const d = [0, 1, 2].map((k) => side[k] * a + other[k] * b + n[k] * c),
        near = this.shadows.hit(...at, ...d, 900, false)
      if (near >= 900) free++
      open += Math.min(1, near / reach) ** 0.6
    }
    return [free / rays.length, open / rays.length]
  }
  lamps(at, n) {
    const out = [0, 0, 0]
    for (const { at: from, dir, tone, power } of this.spots) {
      const way = [from[0] - at[0], from[1] - at[1], from[2] - at[2]],
        d2 = dot(way, way),
        d = Math.sqrt(d2) || 1,
        facing = dot(way, n) / d
      if (facing <= 0) continue
      const sent = dir ? -dot(way, dir) / d : 1
      if (sent <= 0) continue
      const k = (1.35 * power * facing * sent) / (d2 + 60)
      if (k < 0.0015) continue
      if (d > 3 && this.shadows.hit(...at, way[0] / d, way[1] / d, way[2] / d, d - 2, true) < d - 2)
        continue
      for (let q = 0; q < 3; q++) out[q] += k * tone[q]
    }
    return out
  }
  measure(p, n, lift = 0.8, rays = MANY) {
    const at = add(p, n, lift),
      lamps = this.lamps(at, n)
    if (this.indoors(at)) {
      const [free, open] = this.sky(at, n, 120, rays)
      return lamps.map((v, k) => v + (0.09 + 0.3 * open) * WARM[k] + 0.6 * free * DUSK[k])
    }
    const [free] = this.sky(at, n, 200, rays),
      // There is no ground among the solids, so a free wall sees the whole sky.
      day = daylight(n, p[2]) * (0.32 + 0.68 * free)
    return lamps.map((v) => v + day)
  }
  // Nearby points of small things share one measurement.
  near(p, n) {
    const key = [...p.map((v) => Math.round(v / 5)), ...n.map((v) => Math.round(v * 2))].join()
    if (!this.cache.has(key)) this.cache.set(key, this.measure(p, n, 2, FEW))
    return this.cache.get(key)
  }
}

// Final colours of a kit as the plain parts scripts/avlu.mjs writes. A negative gloss keeps the
// colour as it is, for lamps, flames and glass. On glass -1 is the full strength of the sheet
// and -0.2 a fifth of it. `origin` moves a turning part to its hinge.
export function bake(kit, light, { small = false, origin = [0, 0, 0] } = {}) {
  const parts = new Map()
  for (const [material, { p, n, t, c, g, i }] of kit.parts) {
    if (!g.length) continue
    const colours = new Array(g.length * 4)
    for (let k = 0; k < g.length; k++) {
      const at = p.slice(k * 3, k * 3 + 3),
        up = n.slice(k * 3, k * 3 + 3)
      let colour = c.slice(k * 3, k * 3 + 3)
      if (g[k] >= 0) {
        const reach = small ? light.near(at, up) : light.measure(at, up)
        colour = colour.map((v, q) => (v + 70 * g[k]) * reach[q])
      }
      for (let q = 0; q < 3; q++) colours[k * 4 + q] = clamp(Math.round(colour[q]), 0, 255)
      colours[k * 4 + 3] = material === 'Cam' && g[k] < 0 ? Math.round(Math.min(1, -g[k]) * 255) : 255
    }
    parts.set(material, { p: p.map((v, k) => v - origin[k % 3]), t, c: colours, i })
  }
  return { parts }
}
