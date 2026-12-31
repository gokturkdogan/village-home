// Bakes the light of the garage into vertex colours. The scene itself has no lights.
// Long fluorescent lines give direct light with soft shadows, the room gives the rest.
import { add, cross, unit } from './avlu-sekil.mjs'
import { clamp, dot, smooth, sub } from './avlu-kati.mjs'

// A tree of boxes around shadow triangles. Only asks whether anything is in the way.
export class Shadows {
  constructor(points) {
    const count = points.length / 3
    this.low = new Float64Array(count * 3)
    this.tri = new Float64Array(count * 9)
    const middle = new Float64Array(count * 3),
      box = new Float64Array(count * 6)
    for (let t = 0; t < count; t++) {
      const [a, b, c] = [points[t * 3], points[t * 3 + 1], points[t * 3 + 2]]
      for (let k = 0; k < 3; k++) {
        this.tri[t * 9 + k] = a[k]
        this.tri[t * 9 + 3 + k] = b[k] - a[k]
        this.tri[t * 9 + 6 + k] = c[k] - a[k]
        box[t * 6 + k] = Math.min(a[k], b[k], c[k])
        box[t * 6 + 3 + k] = Math.max(a[k], b[k], c[k])
        middle[t * 3 + k] = (box[t * 6 + k] + box[t * 6 + 3 + k]) / 2
      }
    }
    this.order = Uint32Array.from({ length: count }, (_, i) => i)
    this.nodes = []
    const build = (from, to) => {
      const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
      for (let i = from; i < to; i++)
        for (let k = 0; k < 3; k++) {
          b[k] = Math.min(b[k], box[this.order[i] * 6 + k])
          b[k + 3] = Math.max(b[k + 3], box[this.order[i] * 6 + 3 + k])
        }
      const id = this.nodes.length
      this.nodes.push(null)
      if (to - from <= 4) this.nodes[id] = [...b, from, to, 0]
      else {
        const k = [0, 1, 2].reduce((m, n) => (b[n + 3] - b[n] > b[m + 3] - b[m] ? n : m), 0)
        this.order.subarray(from, to).sort((p, q) => middle[p * 3 + k] - middle[q * 3 + k] || p - q)
        const half = (from + to) >> 1
        build(from, half)
        const right = build(half, to)
        this.nodes[id] = [...b, right, 0, 1]
      }
      return id
    }
    if (count) build(0, count)
    this.flat = Float64Array.from(this.nodes.flat())
    this.stack = new Uint32Array(64)
  }
  // Distance to the first hit, or `far`. With `any`, any hit will do. `last` is the triangle.
  hit(ox, oy, oz, dx, dy, dz, far, any) {
    const { flat, tri, order, stack } = this
    if (!flat.length) return far
    const ix = 1 / (dx || 1e-12),
      iy = 1 / (dy || 1e-12),
      iz = 1 / (dz || 1e-12)
    let top = 1
    stack[0] = 0
    while (top) {
      const id = stack[--top],
        n = id * 9
      const ax = (flat[n] - ox) * ix,
        bx = (flat[n + 3] - ox) * ix,
        ay = (flat[n + 1] - oy) * iy,
        by = (flat[n + 4] - oy) * iy,
        az = (flat[n + 2] - oz) * iz,
        bz = (flat[n + 5] - oz) * iz
      const near = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz)),
        last = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz))
      if (last < 0 || near > last || near > far) continue
      if (flat[n + 8]) {
        stack[top++] = flat[n + 6]
        stack[top++] = id + 1
        continue
      }
      for (let i = flat[n + 6]; i < flat[n + 7]; i++) {
        const t = order[i] * 9
        const ex = tri[t + 3],
          ey = tri[t + 4],
          ez = tri[t + 5],
          fx = tri[t + 6],
          fy = tri[t + 7],
          fz = tri[t + 8]
        const px = dy * fz - dz * fy,
          py = dz * fx - dx * fz,
          pz = dx * fy - dy * fx,
          det = ex * px + ey * py + ez * pz
        if (det > -1e-9 && det < 1e-9) continue
        const sx = ox - tri[t],
          sy = oy - tri[t + 1],
          sz = oz - tri[t + 2],
          u = (sx * px + sy * py + sz * pz) / det
        if (u < 0 || u > 1) continue
        const qx = sy * ez - sz * ey,
          qy = sz * ex - sx * ez,
          qz = sx * ey - sy * ex,
          v = (dx * qx + dy * qy + dz * qz) / det
        if (v < 0 || u + v > 1) continue
        const d = (fx * qx + fy * qy + fz * qz) / det
        if (d < 0.05 || d >= far) continue
        if (any) return d
        far = d
        this.last = order[i]
      }
    }
    return far
  }
}

// Cosine weighted directions around +z, the same for every point.
const AROUND = Array.from({ length: 14 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 14),
    a = i * 2.399963
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]
})

// `room` is [low, high]. `lines` are lamps [x, from, to, z] that run along y.
export class Light {
  constructor({ room, lines, solids, tone = [1, 0.985, 0.95], bounce = [1, 0.95, 0.87] }) {
    Object.assign(this, { room, lines, tone, bounce })
    this.shadows = new Shadows(solids)
    this.cache = new Map()
    this.spots = lines.flatMap(([x, from, to, z]) =>
      Array.from({ length: 6 }, (_, i) => [
        x,
        from + ((to - from) * (i + 0.5)) / 6,
        z,
        (to - from) / 6,
      ]),
    )
  }
  // How far the walls, floor or ceiling are along a direction.
  edge(p, d) {
    let far = 1e9
    for (let k = 0; k < 3; k++) {
      if (Math.abs(d[k]) < 1e-9) continue
      const t = ((d[k] > 0 ? this.room[1][k] : this.room[0][k]) - p[k]) / d[k]
      if (t < far) far = Math.max(0, t)
    }
    return far
  }
  // Light that reaches a point: [direct, ambient].
  measure(p, n, lift = 0.6) {
    const [x, y, z] = add(p, n, lift)
    let direct = 0
    for (const [lx, ly, lz, size] of this.spots) {
      const dx = lx - x,
        dy = ly - y,
        dz = lz - z,
        d2 = dx * dx + dy * dy + dz * dz,
        d = Math.sqrt(d2),
        facing = (dx * n[0] + dy * n[1] + dz * n[2]) / d
      if (facing <= 0 || dz <= 0) continue
      const power = (facing * (dz / d) * size) / (d2 + 400)
      if (power < 1e-5) continue
      if (this.shadows.hit(x, y, z, dx / d, dy / d, dz / d, d - 1, true) < d - 1) continue
      direct += power
    }
    const side = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
      other = cross(n, side)
    let open = 0
    for (const [a, b, c] of AROUND) {
      const d = [0, 1, 2].map((k) => side[k] * a + other[k] * b + n[k] * c),
        wall = this.edge([x, y, z], d),
        near = this.shadows.hit(x, y, z, d[0], d[1], d[2], Math.min(wall, 170), false)
      open += Math.min(1, near / 170) ** 0.55
    }
    // The lamps lie in the ceiling and brighten the boards and beams right beside them.
    let spill = 0
    for (const [lx, from, to, lz] of this.lines) {
      const d = Math.hypot(
        Math.max(0, Math.abs(p[0] - lx) - 4),
        Math.max(0, from - p[1], p[1] - to),
        Math.min(0, p[2] - lz) * 1.6,
      )
      spill += 0.5 * Math.exp(-d / 26)
    }
    return [direct * 62 + spill * (n[2] > 0.5 ? 0 : 1), open / AROUND.length]
  }
  // Nearby points of small things share one measurement.
  near(p, n) {
    const key = [...p.map((v) => Math.round(v / 7)), ...n.map((v) => Math.round(v * 2))].join()
    if (!this.cache.has(key)) this.cache.set(key, this.measure(p, n, 2.5))
    return this.cache.get(key)
  }
  colour(tint, [direct, open], warm = 0) {
    return tint.map(
      (v, k) => v * (direct * this.tone[k] + (0.13 + 0.37 * open) * this.bounce[k] + warm),
    )
  }
  // What a polished surface shows when seen by someone standing beside `around`.
  mirror(p, n, eye) {
    const v = unit(sub(p, eye)),
      r = add(v, n, -2 * dot(v, n)),
      far = this.edge(p, r),
      at = add(p, r, far)
    let glow = 0
    if (r[2] > 0.02) {
      const d = (this.lines[0][3] - p[2]) / r[2],
        [x, y] = [p[0] + r[0] * d, p[1] + r[1] * d],
        blur = 26 + d * 0.05
      for (const [lx, from, to] of this.lines)
        glow +=
          (1 - smooth(4, 4 + blur, Math.abs(x - lx))) *
          smooth(from - 20, from + 10, y) *
          (1 - smooth(to - 10, to + 20, y))
    }
    const wall =
        at[2] > this.room[1][2] - 1
          ? 0.2
          : at[2] < this.room[0][2] + 1
            ? 0.1
            : 0.16 + 0.3 * smooth(-40, 200, at[2]),
      facing = clamp(-dot(v, n), 0, 1),
      fresnel = 0.05 + 0.95 * (1 - facing) ** 5
    return { glow, wall, fresnel }
  }
}

// Final colours of a kit as the plain parts scripts/avlu.mjs writes. `eye` gives the place a
// polished point is seen from. Small things use shared measurements. With `coats` the shine is left
// to src/parlak.ts: the gloss picks a coat, which takes the place of the texture, and the alpha of
// solid colours tells how open the place is.
export function bake(kit, light, { eye, coats, small = false, lift } = {}) {
  const out = new Map()
  for (const [material, { p, n, t, c, g, i }] of kit.parts) {
    const colours = new Array((c.length / 3) * 4)
    for (let k = 0; k < g.length; k++) {
      const at = [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]],
        up = [n[k * 3], n[k * 3 + 1], n[k * 3 + 2]],
        tint = [c[k * 3], c[k * 3 + 1], c[k * 3 + 2]]
      let colour = tint,
        open = 1
      if (g[k] >= 0) {
        const reach = small ? light.near(at, up) : light.measure(at, up, lift)
        colour = light.colour(tint, reach)
        if (coats) open = reach[1]
        else if (g[k] > 0) {
          const from = eye?.(at, up) ?? [at[0] + up[0] * 180 + 1, at[1] + up[1] * 180 + 1, 109],
            { glow, wall, fresnel } = light.mirror(at, up, from),
            shine =
              255 * g[k] * (0.35 + 0.65 * reach[1]) * (fresnel * wall * 1.1 + glow * (0.1 + fresnel))
          colour = colour.map((v, q) => v + shine * light.tone[q])
        }
      }
      for (let q = 0; q < 3; q++) colours[k * 4 + q] = clamp(Math.round(colour[q]), 0, 255)
      const [mirror, rough, dense = open] = coats?.[Math.max(0, g[k])] ?? []
      colours[k * 4 + 3] = Math.round(255 * dense)
      if (coats) [t[k * 2], t[k * 2 + 1]] = [mirror, rough]
    }
    out.set(material, { p, t, c: colours, i, ...(coats && { n }) })
  }
  return { parts: out }
}
